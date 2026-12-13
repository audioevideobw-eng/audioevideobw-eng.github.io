// bw-ig-direct — comentário → direct do @bwhubpro (13/12/2026, Claude). Substitui a automação do ManyChat.
// A cada 2 min (pg_cron, docs/sql/2026-12-13-ig-direct.sql): lê os posts dos últimos 7 dias, os comentários novos e,
// quando o comentário tem a palavra de uma regra (bw_ig_regras: AULA, MUSE…), manda UMA resposta privada com o link de
// Todos os materiais + o código de origem (o=...). Regras do Instagram: 1 resposta por comentário, até 7 dias depois.
// Token: Secret IG_TOKEN (Instagram User access token, Business Login for Instagram) → copiado para bw_ig_estado e
// renovado sozinho a cada 20 dias (vale 60). Nada de quem comenta é guardado além do id do comentário.
// Chamada sem login = rodada (ignora se a anterior foi há < 50 s). {"modo":"status"} com login de ADM = situação + posts recentes.
// Deploy: Supabase → Edge Functions → bw-ig-direct (Verify JWT DESLIGADO — a função confere o login ela mesma).
import { createClient } from "jsr:@supabase/supabase-js@2";

const SITE = "https://audioevideobw-eng.github.io/";
const API = "https://graph.instagram.com/v25.0";
const env = (k: string) => Deno.env.get(k) ?? "";
const ORIGENS_OK = ["https://audioevideobw-eng.github.io", "https://bwhubpro.com.br", "https://www.bwhubpro.com.br"];
const cors: Record<string, string> = { "Access-Control-Allow-Origin": ORIGENS_OK[0], "Access-Control-Allow-Headers": "authorization, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", "Vary": "Origin" };
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "Content-Type": "application/json", ...cors } });

type L = Record<string, any>;
const MAX_ENVIOS = 30;          // por rodada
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
export function escolheRegra(regras: L[], texto: string, mediaId: string): L | null {
  const casam = regras.filter((r) => r.ativa !== false && temPalavra(texto, r.palavra));
  return casam.find((r) => r.media_id === mediaId) || casam.find((r) => !r.media_id) || null;
}
export function mensagem(r: L): string {
  return `Oi! Aqui está o material ${r.material}. É só tocar e baixar, não precisa de cadastro:\n${SITE}materiais.html?m=todos&o=${r.codigo}`;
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
  let token: string = est.token || env("IG_TOKEN");

  // ---- status para o ADM (painel) ----
  if (corpo.modo === "status" || corpo.modo === "ping") {
    if (corpo.modo === "ping") return json({ pronta: !!token });
    const jwt = (req.headers.get("authorization") || "").replace(/^Bearer\s+/i, "");
    const usr = createClient(env("SUPABASE_URL"), env("SUPABASE_ANON_KEY"), { global: { headers: { Authorization: "Bearer " + jwt } } });
    const { data: adm } = await usr.rpc("is_bw_admin");
    if (adm !== true) return json({ erro: "SO_ADM" }, 403);
    const { data: resp } = await db.from("bw_ig_respostas").select("palavra,codigo,ok,erro,quando").order("quando", { ascending: false }).limit(30);
    let posts: L[] = [];
    if (token && est.ig_id) {
      try { posts = (await ig(`/${est.ig_id}/media?fields=id,caption,timestamp,permalink&limit=12`, token)).data || []; } catch (e) { return json({ pronta: true, usuario: est.usuario, ultima: est.ultima, erro: String(e) }); }
    }
    return json({ pronta: !!token, usuario: est.usuario || null, ultima: est.ultima || null, ultimo_erro: est.ultimo_erro || null,
      respostas: resp || [], posts: posts.map((p) => ({ id: p.id, quando: p.timestamp, link: p.permalink, legenda: String(p.caption || "").slice(0, 80) })) });
  }

  // ---- rodada ----
  if (!token) return json({ pronta: false, motivo: "falta o Secret IG_TOKEN" });
  if (est.ultima && Date.now() - Date.parse(est.ultima) < 50000) return json({ pulou: "rodada recente" });
  const agora = new Date().toISOString();
  await db.from("bw_ig_estado").upsert({ id: 1, ultima: agora });

  const res: L = { enviados: 0, falhas: 0, posts: 0, vistos: 0 };
  try {
    // renova o token (vale 60 dias; renova com 20)
    if (!est.token_renovado || Date.now() - Date.parse(est.token_renovado) > 20 * 86400000) {
      const r = await ig(`https://graph.instagram.com/refresh_access_token?grant_type=ig_refresh_token&access_token=${encodeURIComponent(token)}`, token);
      if (r.access_token) { token = r.access_token; await db.from("bw_ig_estado").upsert({ id: 1, token, token_renovado: agora }); res.renovou = true; }
    }
    if (!est.ig_id) {
      const me = await ig(`/me?fields=user_id,username`, token);
      est.ig_id = String(me.user_id || me.id); est.usuario = me.username || "";
      await db.from("bw_ig_estado").upsert({ id: 1, ig_id: est.ig_id, usuario: est.usuario });
    }
    const { data: regras } = await db.from("bw_ig_regras").select("*").eq("ativa", true);
    if (!regras || !regras.length) { await db.from("bw_ig_estado").upsert({ id: 1, ultimo_erro: null }); return json({ ...res, motivo: "sem regras ativas" }); }

    const limite = Date.now() - SETE_DIAS;
    const media: L[] = ((await ig(`/${est.ig_id}/media?fields=id,timestamp&limit=12`, token)).data || [])
      .filter((m: L) => Date.parse(m.timestamp) > limite);
    res.posts = media.length;

    for (const m of media) {
      if (res.enviados >= MAX_ENVIOS) break;
      const coms: L[] = ((await ig(`/${m.id}/comments?fields=id,text,timestamp,username&limit=50`, token)).data || [])
        .filter((c: L) => Date.parse(c.timestamp) > limite && c.username !== est.usuario);
      res.vistos += coms.length;
      const candidatos = coms.map((c) => ({ c, r: escolheRegra(regras, c.text, m.id) })).filter((x) => x.r);
      if (!candidatos.length) continue;
      const { data: ja } = await db.from("bw_ig_respostas").select("comment_id").in("comment_id", candidatos.map((x) => x.c.id));
      const feitos = new Set((ja || []).map((x: L) => x.comment_id));
      for (const { c, r } of candidatos) {
        if (feitos.has(c.id) || res.enviados >= MAX_ENVIOS) continue;
        let ok = false, erro: string | null = null;
        try {
          await ig(`/${est.ig_id}/messages`, token, { method: "POST", body: JSON.stringify({ recipient: { comment_id: c.id }, message: { text: mensagem(r!) } }) });
          ok = true; res.enviados++;
        } catch (e) { erro = String(e).slice(0, 300); res.falhas++; }
        // grava mesmo com erro: o Instagram só aceita uma resposta por comentário, não adianta insistir
        await db.from("bw_ig_respostas").insert({ comment_id: c.id, media_id: m.id, palavra: r!.palavra, codigo: r!.codigo, ok, erro });
      }
    }
    await db.from("bw_ig_estado").upsert({ id: 1, ultimo_erro: null });
    return json(res);
  } catch (e) {
    await db.from("bw_ig_estado").upsert({ id: 1, ultimo_erro: String(e).slice(0, 300) });
    return json({ ...res, erro: String(e) }, 502);
  }
});
