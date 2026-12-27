// bw-ig-direct — comentário → direct do @bwhubpro (13/12/2026, Claude). Substitui a automação do ManyChat.
// A cada 2 min (pg_cron, docs/sql/2026-12-13-ig-direct.sql): lê os posts dos últimos 7 dias e os posts que têm regra de
// palavra ativa (mesmo antigos, 27/12), os comentários dos últimos 7 dias e,
// quando o comentário tem a palavra de uma regra (bw_ig_regras: AULA, MUSE…), manda UMA resposta privada com o link de
// Todos os materiais + o código de origem (o=...). Regras do Instagram: 1 resposta por comentário, até 7 dias depois.
// Token: Secret IG_TOKEN. Aceita os dois tipos (14/12): EAA… (Facebook, login unificado, token de usuário do sistema —
// não vence, fala com graph.facebook.com) ou IGAA… (Instagram, renovado sozinho a cada 20 dias, vale 60).
// Apps novos da Meta (desde 2026) só oferecem o login unificado: o painel gera EAA… (docs/instagram-direct/RELATORIO-2026-12-14.md). Nada de quem comenta é guardado além do id do comentário.
// HÍBRIDO (13/12): bw_ig_posts diz quem atende cada post — 'manychat' = a função pula o post (o ManyChat responde);
// 'direct' com código = usa esse código no link. Post fora da lista = direct com o código da regra.
// Marco zero: só responde comentários feitos depois da 1ª rodada com token (bw_ig_estado.desde) — os antigos o ManyChat já respondeu.
// Token novo colado no Secret (outro SHA-256 do que está em token_origem) passa a valer na hora.
// Chamada sem login = rodada (ignora se a anterior foi há < 50 s). {"modo":"status"} com login de ADM = situação + posts recentes.
// Deploy: Supabase → Edge Functions → bw-ig-direct (Verify JWT DESLIGADO — a função confere o login ela mesma).
import { createClient } from "jsr:@supabase/supabase-js@2";

const SITE = "https://audioevideobw-eng.github.io/";
const API_IG = "https://graph.instagram.com/v25.0";   // token do Instagram (IGAA…, Business Login for Instagram)
const API_FB = "https://graph.facebook.com/v25.0";    // token do Facebook (EAA…, login unificado / usuário do sistema)
const IG_ID_BW = "17841440106852356";                 // id do @bwhubpro (painel da Meta, 14/12) — reserva se a API não disser
// token do Facebook (EAA…) fala com graph.facebook.com e não vence; o do Instagram (IGAA…) fala com graph.instagram.com e vence em 60 dias
export function tipoToken(t: string): "fb" | "ig" { return /^EAA/.test(String(t || "").trim()) ? "fb" : "ig"; }
export function limpaToken(t: string): string { return String(t || "").replace(/\s+/g, ""); }
let API = API_IG;
const env = (k: string) => Deno.env.get(k) ?? "";
const ORIGENS_OK = ["https://audioevideobw-eng.github.io", "https://bwhubpro.com.br", "https://www.bwhubpro.com.br"];
const cors: Record<string, string> = { "Access-Control-Allow-Origin": ORIGENS_OK[0], "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin" };
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", ...cors } });

type L = Record<string, any>;
const MAX_ENVIOS = 30;          // por rodada
const MAX_PAGINAS_POSTS = 6;    // 300 posts para achar os que têm regra
const MAX_PAGINAS_COMENTARIOS = 5;
const SETE_DIAS = 7 * 86400000;

// texto sem acento e em minúsculas, para achar a palavra inteira
export function limpa(s: string): string {
  return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}
export function temPalavra(texto: string, palavra: string): boolean {
  const t = " " + limpa(texto).replace(/[^a-z0-9]+/g, " ") + " ";
  return t.includes(" " + palavra + " ");
}
// regra do post vence a regra geral (media_id vazio)
// regra de um post só vale nele (por media_id ou pelo shortcode do link, que já se sabe antes do id)
export function doPost(r: L, mediaId: string, sc?: string): boolean { return (!!r.media_id && r.media_id === mediaId) || (!!r.shortcode && r.shortcode === sc); }
export function escolheRegra(regras: L[], texto: string, mediaId: string, sc?: string): L | null {
  const casam = regras.filter((r) => r.ativa !== false && temPalavra(texto, r.palavra));
  return casam.find((r) => doPost(r, mediaId, sc)) || casam.find((r) => !r.media_id && !r.shortcode) || null;
}
// código do post a partir do link (instagram.com/p/XXXX/, /reel/XXXX/, /tv/XXXX/)
export function shortcode(link: string): string {
  const m = String(link || "").match(/instagram\.com\/(?:[^/?#]+\/)?(?:p|reel|reels|tv)\/([A-Za-z0-9_-]{5,40})/);
  return m ? m[1] : "";
}
// quem atende o post: devolve null (ManyChat, pula) ou o código a usar no link
export function codigoDoPost(posts: L[], sc: string, regra: L): string | null {
  const p = posts.find((x) => x.shortcode === sc);
  if (p && p.quem === "manychat") return null;
  return (p && p.codigo) || regra.codigo;
}
// 27/12: o prazo de 7 dias do Instagram é do COMENTÁRIO, não do post — post com regra própria continua sendo lido
export function temRegraPropria(regras: L[], mediaId: string, sc?: string): boolean { return regras.some((r) => doPost(r, mediaId, sc)); }
// a conta já respondeu este comentário (a automação, a Muse ou o dono, à mão)?
export function respondido(c: L, conta: string, contaId?: string): boolean {
  return ((c.replies && c.replies.data) || []).some((x: L) => (!!conta && x.username === conta) || (!!contaId && !!x.from && x.from.id === contaId));
}
// quem a conta já atendeu neste post para esta palavra não recebe direct de novo, nem pelo outro comentário
export function jaAtendido(coms: L[], c: L, palavra: string, conta: string, contaId?: string): boolean {
  if (respondido(c, conta, contaId)) return true;
  return !!c.username && coms.some((o) => o.username === c.username && temPalavra(o.text, palavra) && respondido(o, conta, contaId));
}
async function sha(t: string): Promise<string> {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}
// link da regra (caminho dentro do site; vazio = Todos os materiais) com o código de origem antes do #
export function linkDe(r: L, codigo?: string): string {
  const cod = codigo || r.codigo, base = String(r.link || "materiais.html?m=todos").replace(/^\/+/, "");
  const [cam, ancora] = base.split("#");
  return SITE + cam + (cam.includes("?") ? "&" : "?") + "o=" + cod + (ancora ? "#" + ancora : "");
}
// texto próprio da regra ({link} vira o link com o código); sem texto próprio, o recado padrão dos materiais
export function mensagem(r: L, codigo?: string): string {
  if (r.mensagem) return String(r.mensagem).split("{link}").join(linkDe(r, codigo));
  return `Oi! Aqui está o material ${r.material}. É só tocar e baixar, não precisa de cadastro:\n${linkDe(r, codigo)}`;
}

async function ig(caminho: string, token: string, init: RequestInit = {}): Promise<L> {
  const url = caminho.startsWith("http") ? caminho : API + caminho;
  const r = await fetch(url, { ...init, headers: { "Authorization": "Bearer " + token, "Content-Type": "application/json", ...(init.headers || {}) } });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || j.error) throw new Error((j.error && (j.error.message || j.error.type)) || ("HTTP " + r.status));
  return j;
}

Deno.serve(async (req) => {
  { const o = req.headers.get("origin") || ""; cors["Access-Control-Allow-Origin"] = ORIGENS_OK.includes(o) ? o : ORIGENS_OK[0]; }
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const db = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"));
  let corpo: L = {};
  try { corpo = await req.json(); } catch { /* sem corpo */ }

  const { data: est0 } = await db.from("bw_ig_estado").select("*").eq("id", 1).maybeSingle();
  const est: L = est0 || { id: 1 };
  let token: string = limpaToken(est.token || env("IG_TOKEN"));
  const tokEnv = limpaToken(env("IG_TOKEN"));
  if (tokEnv) {
    const h = await sha(tokEnv);
    if (h !== est.token_origem) { // token novo colado no Secret: passa a valer agora
      token = tokEnv; est.token = tokEnv; est.token_origem = h; est.token_renovado = new Date().toISOString(); est.ig_id = null;
      await db.from("bw_ig_estado").upsert({ id: 1, token: tokEnv, token_origem: h, token_renovado: est.token_renovado, ig_id: null, ultimo_erro: null });
    }
  }

  const TIPO = tipoToken(token);
  API = TIPO === "fb" ? API_FB : API_IG;

  // ---- status para o ADM (painel) ----
  if (corpo.modo === "status" || corpo.modo === "ping") {
    if (corpo.modo === "ping") return json({ pronta: !!token });
    const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    const usr = createClient(env("SUPABASE_URL"), env("SUPABASE_ANON_KEY"), { global: { headers: { Authorization: "Bearer " + jwt } } });
    const { data: adm } = await usr.rpc("is_bw_admin");
    if (adm !== true) return json({ erro: "SO_ADM" }, 403);
    const { data: resp } = await db.from("bw_ig_respostas").select("palavra,codigo,ok,erro,quando").order("quando", { ascending: false }).limit(30);
    const { data: regras } = await db.from("bw_ig_regras").select("palavra,codigo,material,ativa,media_id,shortcode,link,mensagem,resposta_publica,antes_ok").order("palavra");
    const { data: lista } = await db.from("bw_ig_posts").select("*");
    const base = { pronta: !!token, usuario: est.usuario || null, ultima: est.ultima || null, ultimo_erro: est.ultimo_erro || null,
      token_renovado: est.token_renovado || null, desde: est.desde || null, respostas: resp || [], regras: regras || [], lista: lista || [] };
    let posts: L[] = [];
    if (token && est.ig_id) {
      try { posts = (await ig(`/${est.ig_id}/media?fields=id,caption,timestamp,permalink&limit=12`, token)).data || []; } catch (e) { return json({ ...base, erro: String(e) }); }
    }
    return json({ ...base, posts: posts.map((p) => { const sc = shortcode(p.permalink); const l = (lista || []).find((x: L) => x.shortcode === sc);
      return { id: p.id, shortcode: sc, quando: p.timestamp, link: p.permalink, legenda: String(p.caption || "").slice(0, 80), quem: l ? l.quem : "direct", codigo: l && l.codigo || null }; }) });
  }

  // ---- rodada ----
  if (!token) return json({ pronta: false, motivo: "falta o Secret IG_TOKEN" });
  if (est.ultima && Date.now() - Date.parse(est.ultima) < 50000) return json({ pulou: "rodada recente" });
  const agora = new Date().toISOString();
  await db.from("bw_ig_estado").upsert({ id: 1, ultima: agora });

  const res: L = { enviados: 0, falhas: 0, posts: 0, vistos: 0 };
  try {
    // renova o token (vale 60 dias; renova com 20). A Meta só renova token com mais de 24 h: se falhar, tenta de novo amanhã.
    if (TIPO === "ig" && (!est.token_renovado || Date.now() - Date.parse(est.token_renovado) > 20 * 86400000)) {
      try {
        const r = await ig(`https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(token)}`, token);
        if (r.access_token) { token = r.access_token; await db.from("bw_ig_estado").upsert({ id: 1, token, token_renovado: agora }); res.renovou = true; }
      } catch (e) {
        res.renovar_erro = String(e).slice(0, 200);
        await db.from("bw_ig_estado").upsert({ id: 1, token_renovado: new Date(Date.now() - 19 * 86400000).toISOString() });
      }
    }
    if (!est.ig_id) {
      if (TIPO === "ig") {
        const me = await ig(`/me?fields=user_id,username`, token);
        est.ig_id = String(me.user_id || me.id); est.usuario = me.username || "";
      } else {
        // token do Facebook: a conta do Instagram vem da Página ligada; se não houver, usa o id do @bwhubpro
        let id = "", nome = "";
        try { const pg = await ig(`/me/accounts?fields=instagram_business_account{id,username}`, token);
          const c = ((pg.data || []) as L[]).map((x) => x.instagram_business_account).find((x) => x && x.id);
          if (c) { id = String(c.id); nome = c.username || ""; } } catch { /* sem Página: segue para a reserva */ }
        if (!id) id = IG_ID_BW;
        if (!nome) { try { nome = (await ig(`/${id}?fields=username`, token)).username || ""; } catch { /* sem nome */ } }
        est.ig_id = id; est.usuario = nome;
      }
      await db.from("bw_ig_estado").upsert({ id: 1, ig_id: est.ig_id, usuario: est.usuario });
    }
    // marco zero: a 1ª rodada só marca a hora; dali em diante responde o que for comentado depois
    if (!est.desde) { await db.from("bw_ig_estado").upsert({ id: 1, desde: agora, ultimo_erro: null }); return json({ ...res, marco_zero: agora }); }
    const desde = Date.parse(est.desde);
    const { data: regras } = await db.from("bw_ig_regras").select("*").eq("ativa", true);
    const { data: lista } = await db.from("bw_ig_posts").select("shortcode,quem,codigo");
    if (!regras || !regras.length) { await db.from("bw_ig_estado").upsert({ id: 1, ultimo_erro: null }); return json({ ...res, motivo: "sem regras ativas" }); }

    const limite = Date.now() - SETE_DIAS;
    let erroPost: string | null = null;
    const pulados: string[] = [];
    // os 12 mais recentes valem como antes (até 7 dias); os com regra própria são procurados nas páginas seguintes
    const porLink = new Set(regras.map((r: L) => r.shortcode).filter(Boolean));
    const porId = new Set(regras.map((r: L) => r.media_id).filter(Boolean));
    const todos: L[] = [];
    let url = `/${est.ig_id}/media?fields=id,timestamp,permalink&limit=50`;
    for (let pag = 0; url && pag < MAX_PAGINAS_POSTS; pag++) {
      const j = await ig(url, token);
      for (const m of (j.data || []) as L[]) { m.sc = shortcode(m.permalink); todos.push(m); porLink.delete(m.sc); porId.delete(m.id); }
      url = porLink.size || porId.size ? (j.paging && j.paging.next) || "" : "";
    }
    const media: L[] = todos
      .filter((m: L, i: number) => (i < 12 && Date.parse(m.timestamp) > limite) || temRegraPropria(regras, m.id, m.sc))
      .filter((m: L) => { const p = (lista || []).find((x: L) => x.shortcode === m.sc);
        if (p && p.quem === "manychat") { pulados.push(m.sc); return false; } return true; });
    res.manychat = pulados.length;
    res.posts = media.length;
    if (porLink.size || porId.size) res.nao_achados = [...porLink, ...porId];

    for (const m of media) {
      if (res.enviados >= MAX_ENVIOS) break;
      // um post com problema (apagado, sem permissão) não pode parar os outros
      const brutos: L[] = [];
      try {
        let pg = `/${m.id}/comments?fields=id,text,timestamp,username,replies{username,from}&limit=50`;
        for (let n = 0; pg && n < MAX_PAGINAS_COMENTARIOS; n++) {
          const j = await ig(pg, token);
          const d = (j.data || []) as L[];
          brutos.push(...d);
          // vêm do mais novo para o mais velho: passou dos 7 dias, não precisa de outra página
          pg = d.some((c) => Date.parse(c.timestamp) <= limite) ? "" : (j.paging && j.paging.next) || "";
        }
      } catch (e) { res.posts_com_erro = (res.posts_com_erro || 0) + 1; erroPost = m.sc + ": " + String(e).slice(0, 200); continue; }
      const coms: L[] = brutos.filter((c: L) => Date.parse(c.timestamp) > limite && c.username !== est.usuario);
      res.vistos += coms.length;
      // antes do marco zero só entra regra do próprio post marcada antes_ok (quem comentou antes de ligar)
      // em post antigo (mais de 7 dias) só vale a regra do próprio post, nunca a geral
      const antigo = Date.parse(m.timestamp) <= limite;
      const candidatos = coms.map((c) => ({ c, r: escolheRegra(regras, c.text, m.id, m.sc) }))
        .filter((x) => x.r && (!antigo || doPost(x.r, m.id, m.sc)) && (Date.parse(x.c.timestamp) > desde || (x.r.antes_ok && doPost(x.r, m.id, m.sc))))
        .filter((x) => { if (!jaAtendido(coms, x.c, x.r!.palavra, est.usuario, est.ig_id)) return true; res.ja_respondidos = (res.ja_respondidos || 0) + 1; return false; });
      if (!candidatos.length) continue;
      const { data: ja } = await db.from("bw_ig_respostas").select("comment_id").in("comment_id", candidatos.map((x) => x.c.id));
      const feitos = new Set((ja || []).map((x: L) => x.comment_id));
      for (const { c, r } of candidatos) {
        if (feitos.has(c.id) || res.enviados >= MAX_ENVIOS) continue;
        let ok = false, erro: string | null = null;
        try {
          await ig(`/${est.ig_id}/messages`, token, { method: "POST", body: JSON.stringify({ recipient: { comment_id: c.id }, message: { text: mensagem(r!, codigoDoPost(lista || [], m.sc, r!) || r!.codigo) } }) });
          ok = true; res.enviados++;
        } catch (e) { erro = String(e).slice(0, 300); res.falhas++; }
        // resposta pública no comentário só depois do direct dar certo (nunca "te mandei" sem ter mandado)
        if (ok && r!.resposta_publica) {
          try { await ig(`/${c.id}/replies`, token, { method: "POST", body: JSON.stringify({ message: String(r!.resposta_publica).slice(0, 300) }) }); res.publicas = (res.publicas || 0) + 1; }
          catch (e) { erro = "pública: " + String(e).slice(0, 280); }
        }
        // grava mesmo com erro: o Instagram só aceita uma resposta por comentário, não adianta insistir
        await db.from("bw_ig_respostas").insert({ comment_id: c.id, media_id: m.id, palavra: r!.palavra, codigo: codigoDoPost(lista || [], m.sc, r!) || r!.codigo, ok, erro });
      }
    }
    await db.from("bw_ig_estado").upsert({ id: 1, ultimo_erro: erroPost });
    return json(res);
  } catch (e) {
    await db.from("bw_ig_estado").upsert({ id: 1, ultimo_erro: String(e).slice(0, 300) });
    return json({ ...res, erro: String(e) }, 502);
  }
});
