// IA Brightway (Edge Function "bw-ia") — 15/11/2026, Claude
// Recebe {sistema, pedido, max} de um usuário LOGADO, chama a Groq com a chave guardada no Supabase
// (Secret GROQ_API_KEY) e devolve {texto}. Também transcreve áudio (Content-Type audio/*) com whisper-large-v3-turbo. A chave nunca vai para o site. Limite: 60 pedidos/dia por conta.
// 05/12/2026: ?palavras=1 → devolve também {palavras:[{i,f,w}]} (tempo de cada palavra) para a legenda automática.
// {ping:true} só diz se está pronta (tem chave). Nada do texto é gravado.
// 22/11/2026: níveis RÁPIDO/INTELIGENTE (BW Smart) com cadeia de reserva — ver CADEIAS.
// 19/11/2026 (PROMPT IA, com o "sim" do dono): {imagem:"data:image/jpeg;base64,…", sistema, pedido} → modelo com VISÃO da Groq lê a imagem
// (cópia pequena feita no site, só depois de a pessoa confirmar) e devolve {texto}. A imagem não é gravada. Conta no mesmo limite diário.
// 11/12/2026 (BW SMART · PRO, com o "sim" do dono): texto passa a ser respondido pelo CLAUDE (Secret ANTHROPIC_API_KEY, créditos da conta do dono).
// O plano vem da tabela bw_planos (só o ADM muda). FREE = Haiku até 30/dia; PRO = Haiku no rápido e Sonnet no inteligente, até 300/dia.
// Passou do limite, passou do TETO do mês ou o Claude falhou → Groq, como antes. Áudio e imagem continuam na Groq.
import { createClient } from "jsr:@supabase/supabase-js@2";

const LIMITE_DIA = 60;          // textos por dia (conta junto com os pedaços de áudio)
const LIMITE_AUDIO_DIA = 200;   // pedaços de ~3 min de áudio por dia (~10 h)
// 22/11/2026 (BW SMART, com o "sim" do dono): o site manda {nivel:"rapido"|"inteligente"} (o BW Smart decide no aparelho pelo tipo de pedido;
// sem nivel = inteligente, como sempre). Cada nível tem uma CADEIA de reserva: se um modelo falha (cota, fora do ar, nome trocado), vai para o
// próximo e, se todos falharem, devolve o motivo de CADA um. Modelos de produção da Groq conferidos em console.groq.com/docs/models (22/11).
const CADEIAS: Record<string, string[]> = {
  rapido: ["openai/gpt-oss-20b", "llama-3.1-8b-instant", "openai/gpt-oss-120b"],
  inteligente: ["openai/gpt-oss-120b", "llama-3.3-70b-versatile", "openai/gpt-oss-20b"],
};
// modelos com visão, na ordem de tentativa (a Groq troca os nomes de tempos em tempos — conferir em console.groq.com/docs/vision)
const MODELOS_VISAO = ["qwen/qwen3.8-27b", "meta-models/muse-spark-open"];
// Claude: modelos e preços (US$ por milhão de tokens, conferidos em platform.claude.com/docs/en/about-claude/pricing em 11/12/2026)
const CLAUDE = {
  haiku: { id: "claude-haiku-5-5", ent: 0.10, sai: 0.50 },
  sonnet: { id: "claude-sonnet-5-5", ent: 2, sai: 10 },
};
const LIMITE_FREE = 30, LIMITE_PRO = 300;
const TETO_MES = 180_000_000;   // micro-dólares: para de usar o Claude em US$ 180 no mês (créditos são US$ 200)
const CORS = {
  "Access-Control-Allow-Origin": "https://audioevideobw-eng.github.io",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const resp = (obj: unknown, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { ...CORS, "Content-Type": "application/json" } });

const ORIGENS_OK = ["https://audioevideobw-eng.github.io", "https://bwhubpro.com.br", "https://www.bwhubpro.com.br"];
// 27/12/2026 (regra 455): conta com verificação em duas etapas só usa o serviço com a sessão completa (código digitado, aal2). Conta sem duas etapas segue igual.
// O getUser() já conferiu a assinatura do token; aqui só se lê o nível dele. Na dúvida, recusa.
function faltaCodigo(u: { factors?: { status?: string }[] }, req: Request): boolean {
  if (!(u.factors || []).some((f) => f.status === "verified")) return false;
  try {
    const p = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "").split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(p)).aal !== "aal2";
  } catch { return true; }
}
Deno.serve(async (req) => {
  // 11/12/2026: dois endereços do site durante a troca para bwhubpro.com.br (o navegador só aceita UM valor por resposta).
  { const o = req.headers.get("origin") || ""; (CORS as Record<string, string>)["Access-Control-Allow-Origin"] = ORIGENS_OK.includes(o) ? o : ORIGENS_OK[0]; (CORS as Record<string, string>)["Vary"] = "Origin"; }
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return resp({ erro: "metodo" }, 405);

  const url = Deno.env.get("SUPABASE_URL")!;
  const anon = Deno.env.get("SUPABASE_ANON_KEY")!;
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
  const chave = Deno.env.get("GROQ_API_KEY");

  const auth = req.headers.get("Authorization") || "";
  const usuario = createClient(url, anon, { global: { headers: { Authorization: auth } } });
  const { data: u } = await usuario.auth.getUser();
  if (!u?.user || faltaCodigo(u.user, req)) return resp({ erro: "sem_login" }, 401);

  // TRANSCRIÇÃO: o site manda um pedaço de áudio (WAV 16 kHz, até ~3 min) e recebe o texto com os tempos.
  const tipo = req.headers.get("Content-Type") || "";
  if (tipo.startsWith("audio/")) {
    if (!chave) return resp({ erro: "sem_chave" }, 503);
    const audio = await req.arrayBuffer();
    if (audio.byteLength > 20 * 1024 * 1024) return resp({ erro: "grande" }, 413);
    const admA = createClient(url, service);
    const { data: okA, error: eA } = await admA.rpc("bw_ia_contar", { p_dono: u.user.id, p_limite: LIMITE_AUDIO_DIA });
    if (eA) return resp({ erro: "contador" }, 500);
    if (!okA) return resp({ erro: "limite" }, 429);
    const lang = (new URL(req.url).searchParams.get("lang") || "").slice(0, 2);
    const fd = new FormData();
    fd.append("file", new Blob([audio], { type: tipo }), "audio.wav");
    fd.append("model", "whisper-large-v3-turbo");
    fd.append("response_format", "verbose_json");
    fd.append("timestamp_granularities[]", "segment");
    const palavras = new URL(req.url).searchParams.get("palavras") === "1";   // 05/12/2026: legenda automática do editor de vídeo pede o tempo de cada palavra
    if (palavras) fd.append("timestamp_granularities[]", "word");
    fd.append("temperature", "0");
    if (lang) fd.append("language", lang);
    const r = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", { method: "POST", headers: { "Authorization": `Bearer ${chave}` }, body: fd });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) return resp({ erro: r.status === 429 ? "ocupada" : "groq", detalhe: j?.error?.message?.slice(0, 200) }, r.status === 429 ? 429 : 502);
    const saida: Record<string, unknown> = { texto: j.text || "", trechos: (j.segments || []).map((s: { start: number; end: number; text: string }) => ({ i: s.start, f: s.end, t: s.text })) };
    if (palavras) saida.palavras = (j.words || []).map((w: { start: number; end: number; word: string }) => ({ i: w.start, f: w.end, w: w.word }));
    return resp(saida);
  }

  let corpo: { ping?: boolean; sistema?: string; pedido?: string; max?: number; imagem?: string; nivel?: string } = {};
  try { corpo = await req.json(); } catch { return resp({ erro: "corpo" }, 400); }
  if (corpo.ping) return resp({ pronto: !!chave, niveis: Object.keys(CADEIAS), claude: !!Deno.env.get("ANTHROPIC_API_KEY") });
  if (!chave && !Deno.env.get("ANTHROPIC_API_KEY")) return resp({ erro: "sem_chave" }, 503);

  const pedido = String(corpo.pedido || "").slice(0, 14000);
  const sistema = String(corpo.sistema || "").slice(0, 6000);   // 11/12: o texto do assistente passou de 2000 letras e as REGRAS do fim eram cortadas
  const max = Math.min(Math.max(Number(corpo.max) || 600, 100), 1200);
  if (!pedido.trim()) return resp({ erro: "vazio" }, 400);

  const adm = createClient(url, service);
  // limite diário da Groq (60): conta só quando a Groq vai responder (imagem, ou texto sem o Claude)
  const contarGroq = async () => {
    const { data: ok, error: e1 } = await adm.rpc("bw_ia_contar", { p_dono: u.user.id, p_limite: LIMITE_DIA });
    if (e1) return resp({ erro: "contador" }, 500);
    if (!ok) return resp({ erro: "limite" }, 429);
    return null;
  };

  // VISÃO: imagem em data URL (JPEG/PNG/WEBP, até ~1,5 MB de texto base64)
  const imagem = String(corpo.imagem || "");
  if (imagem) {
    const bloqueio = await contarGroq(); if (bloqueio) return bloqueio;
    if (!/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(imagem) || imagem.length > 2_000_000) return resp({ erro: "imagem" }, 400);
    const falhas: string[] = [];
    for (const modelo of MODELOS_VISAO) {
      const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "Authorization": `Bearer ${chave}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: modelo,
          messages: [{ role: "system", content: sistema }, { role: "user", content: [{ type: "text", text: pedido }, { type: "image_url", image_url: { url: imagem } }] }],
          temperature: 0.4,
          max_completion_tokens: max + 3000,   // o modelo de visão também "pensa" antes de responder
        }),
      });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { falhas.push(modelo + ": " + String(j?.error?.message || r.status).slice(0, 160)); continue; }   // modelo trocado/ocupado: tenta o próximo
      const texto = j?.choices?.[0]?.message?.content || "";
      if (texto.trim()) return resp({ texto, modelo });
      falhas.push(modelo + ": resposta vazia (" + String(j?.choices?.[0]?.finish_reason || "?") + ")");
    }
    return resp({ erro: "visao", detalhe: falhas.join(" | ").slice(0, 500) }, 502);   // mostra o motivo de CADA modelo, não só do último
  }

  const nivel = corpo.nivel === "rapido" ? "rapido" : "inteligente";

  // BW SMART · PRO: Claude primeiro (se houver chave, crédito e limite do dia), Groq de reserva
  const chaveClaude = Deno.env.get("ANTHROPIC_API_KEY");
  let plano = "free", motivoClaude = "";
  if (chaveClaude) {
    const hoje = new Date(Date.now() - 3 * 3600_000).toISOString().slice(0, 10);   // dia em Brasília
    const { data: pl } = await adm.from("bw_planos").select("plano, ate").eq("dono", u.user.id).maybeSingle();
    if (pl?.plano === "pro" && (!pl.ate || pl.ate >= hoje)) plano = "pro";
    const m = plano === "pro" && nivel === "inteligente" ? CLAUDE.sonnet : CLAUDE.haiku;
    const { data: podeC } = await adm.rpc("bw_ia_claude_contar", { p_dono: u.user.id, p_limite: plano === "pro" ? LIMITE_PRO : LIMITE_FREE, p_teto: TETO_MES });
    if (podeC) {
      try {
        const r = await fetch("https://api.anthropic.com/v1/messages", {
          method: "POST",
          headers: { "x-api-key": chaveClaude, "anthropic-version": "2023-06-01", "content-type": "application/json" },
          // 11/12: respostas chegavam CORTADAS no meio do JSON (o limite de saída acabava antes do fim) — folga de 2000, como já existe na Groq
          body: JSON.stringify({ model: m.id, max_tokens: max + 2000, system: sistema || undefined, messages: [{ role: "user", content: pedido }] }),
        });
        const j = await r.json().catch(() => ({}));
        if (r.ok) {
          const texto = (j?.content || []).filter((c: { type: string }) => c.type === "text").map((c: { text: string }) => c.text).join("");
          const custo = Math.round((j?.usage?.input_tokens || 0) * m.ent + (j?.usage?.output_tokens || 0) * m.sai);
          await adm.rpc("bw_ia_claude_gasto", { p_dono: u.user.id, p_custo: custo });
          if (texto.trim()) return resp({ texto, modelo: m.id, nivel, plano, motor: "claude", reserva: false, fim: j?.stop_reason || "", saida: j?.usage?.output_tokens || 0 });
          motivoClaude = "resposta vazia";
        } else motivoClaude = String(j?.error?.message || r.status).slice(0, 140);
      } catch (e) { motivoClaude = String(e).slice(0, 140); }
    } else motivoClaude = "limite do dia";
  }

  const bloqueioT = await contarGroq(); if (bloqueioT) return bloqueioT;
  const cadeia = CADEIAS[nivel], falhasT: string[] = [];
  for (const modelo of cadeia) {
    const oss = modelo.startsWith("openai/gpt-oss");
    const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { "Authorization": `Bearer ${chave}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: modelo,
        messages: [{ role: "system", content: sistema }, { role: "user", content: pedido }],
        temperature: 0.5,
        // gpt-oss "pensa" antes de responder (o texto final cabe em `max`); os Llama não aceitam os campos de raciocínio
        ...(oss ? { max_completion_tokens: max + 1500, reasoning_effort: nivel === "rapido" ? "low" : "medium", include_reasoning: false } : { max_completion_tokens: max }),
      }),
    });
    const j = await r.json().catch(() => ({}));
    if (r.status === 401) return resp({ erro: "groq", detalhe: String(j?.error?.message || "Invalid API Key").slice(0, 200) }, 502);   // chave inválida vale para todos
    if (!r.ok) { falhasT.push(modelo + ": " + String(j?.error?.message || r.status).slice(0, 140)); continue; }
    const texto = j?.choices?.[0]?.message?.content || "";
    if (texto.trim()) return resp({ texto, modelo, nivel, plano, motor: "groq", reserva: !!chaveClaude || modelo !== cadeia[0], motivo: motivoClaude || undefined });
    falhasT.push(modelo + ": resposta vazia (" + String(j?.choices?.[0]?.finish_reason || "?") + ")");
  }
  return resp({ erro: "ocupada", detalhe: falhasT.join(" | ").slice(0, 500) }, 503);
});
