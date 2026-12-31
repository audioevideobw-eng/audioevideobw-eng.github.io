// Teste da rodada do bw-ig-direct com Instagram e banco SIMULADOS: nenhum direct sai de verdade (27/12).
// Uso (na raiz): node docs/testes/teste_ig_rodada.mjs [arquivo.ts]
import fs from "node:fs";
import { stripTypeScriptTypes } from "node:module";
const arq = process.argv[2] || "docs/supabase/functions/bw-ig-direct/index.ts";
const js = stripTypeScriptTypes(fs.readFileSync(arq, "utf8")).replace(/^import .*supabase-js.*$/m, "const createClient = globalThis.__createClient;");

const DIA = 86400000, ha = (d) => new Date(Date.now() - d * DIA).toISOString();
let mundo;
const com = (id, user, text, dias, respostaDe) => ({ id, username: user, text, timestamp: ha(dias), ...(respostaDe ? { replies: { data: [{ username: respostaDe }] } } : {}) });
const post = (id, sc, dias) => ({ id, timestamp: ha(dias), permalink: `https://www.instagram.com/reel/${sc}/` });

globalThis.__createClient = () => ({ from(tab) {
  const q = { _f: null, select: () => q, eq: () => q, order: () => q, limit: () => q, maybeSingle: () => q,
    in: (_k, v) => { q._in = v; return q; },
    upsert: (row) => { if (tab === "bw_ig_estado") Object.assign(mundo.estado, row); return q; },
    insert: (row) => { mundo.gravadas.push(row); return q; },
    then: (ok) => ok({ data: tab === "bw_ig_estado" ? { ...mundo.estado } : tab === "bw_ig_regras" ? mundo.regras : tab === "bw_ig_posts" ? mundo.lista
      : tab === "bw_ig_respostas" ? mundo.gravadas.filter((x) => (q._in || []).includes(x.comment_id)) : [], error: null }) };
  return q; } });
let handler;
globalThis.Deno = { env: { get: () => "" }, serve: (f) => { handler = f; } };
globalThis.fetch = async (url, init = {}) => {
  const u = new URL(url), p = u.pathname.replace(/^\/v[\d.]+/, ""), r = (o, s = 200) => new Response(JSON.stringify(o), { status: s });
  if (init.method === "POST") {
    if (p.endsWith("/messages")) { const b = JSON.parse(init.body); mundo.directs.push(b.recipient.comment_id); (mundo.textos ||= []).push(b.message.text); }
    return r({ id: "x" });
  }
  const pagina = (arr, tam) => { const i = +(u.searchParams.get("de") || 0); const n = new URL(u); n.searchParams.set("de", i + tam);
    return r({ data: arr.slice(i, i + tam), paging: i + tam < arr.length ? { next: n.href } : {} }); };
  if (p.endsWith("/media")) return pagina(mundo.posts, +u.searchParams.get("limit"));
  if (p.endsWith("/comments")) { const id = p.split("/")[1]; if (mundo.quebrado === id) return r({ error: { message: "post apagado" } }, 400);
    return pagina(mundo.coms[id] || [], 50); }
  return r({});
};
await import("data:text/javascript;base64," + Buffer.from(js).toString("base64"));

const F = []; const ok = (c, m) => { console.log((c ? "✓ " : "✗ ") + m); if (!c) F.push(m); };
async function rodar(m) {
  mundo = { estado: { id: 1, token: "EAAteste", ig_id: "1", usuario: "bwhubpro", desde: ha(30) }, lista: [], gravadas: [], directs: [], coms: {}, ...m };
  const res = await (await handler(new Request("https://x/", { method: "POST", body: '{"modo":"cron"}' }))).json();
  return { res, d: mundo.directs.slice().sort() };
}
const R = (palavra, shortcode, extra = {}) => ({ palavra, codigo: "c-" + palavra, material: "teste", ativa: true, shortcode, antes_ok: true, resposta_publica: "Te mandei no direct!", ...extra });
const G = R("aula", null, { codigo: "dm-aula", antes_ok: false });
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// 1) post de 10 dias com regra própria continua respondendo; comentário com mais de 7 dias não
let x = await rodar({ regras: [R("aula", "VELHO1")], posts: [post("p1", "VELHO1", 10)], coms: { p1: [com("novo", "ana", "Aula", 1), com("vencido", "bia", "aula", 8)] } });
ok(igual(x.d, ["novo"]), `post antigo com regra responde só o comentário dentro de 7 dias ${x.d}`);
// 2) post antigo sem regra própria não entra, nem pela regra geral
x = await rodar({ regras: [G], posts: [post("p2", "SEMREGRA", 10)], coms: { p2: [com("a", "ana", "aula", 1)] } });
ok(igual(x.d, []), `post antigo sem regra própria fica de fora ${x.d}`);
// 3) post novo com regra geral segue como antes
x = await rodar({ regras: [G], posts: [post("p3", "NOVO1", 2)], coms: { p3: [com("a", "ana", "aula", 1)] } });
ok(igual(x.d, ["a"]), `post novo com regra geral segue respondendo ${x.d}`);
// 4) em post antigo, a regra geral não pega carona na regra do post
x = await rodar({ regras: [R("muse", "VELHO2"), G], posts: [post("p4", "VELHO2", 10)], coms: { p4: [com("a", "ana", "aula", 1), com("m", "bia", "muse", 1)] } });
ok(igual(x.d, ["m"]), `post antigo usa só a própria regra ${x.d}`);
// 5) quem a conta já respondeu não recebe: o mesmo comentário e o outro comentário da mesma pessoa
x = await rodar({ regras: [R("aula", "VELHO3")], posts: [post("p5", "VELHO3", 10)], coms: { p5: [
  com("manual", "ana", "Aula", 1, "bwhubpro"), com("seg", "beto", "aula", 1, "bwhubpro"), com("pri", "beto", "Aula.", 2),
  com("outro", "caio", "aula", 1, "amigo"), com("pront", "duda", "Pront", 2, "bwhubpro"), com("depois", "duda", "aula", 1)] } });
ok(igual(x.d, ["depois", "outro"]), `não repete para quem já foi respondido ${x.d}`);
ok(x.res.ja_respondidos === 3, `conta os já respondidos (${x.res.ja_respondidos})`);
// 5b) resposta que vem sem o nome da conta, só com o id, também conta
x = await rodar({ regras: [R("aula", "VELHO4")], posts: [post("p5b", "VELHO4", 10)], coms: { p5b: [{ ...com("a", "ana", "aula", 1), replies: { data: [{ from: { id: "1" } }] } }] } });
ok(igual(x.d, []), `reconhece a resposta da conta pelo id ${x.d}`);
// 6) post com regra muito atrás na lista (além dos 12 e da 1ª página) é achado
x = await rodar({ regras: [R("aula", "FUNDO")], posts: [...Array.from({ length: 70 }, (_, i) => post("n" + i, "POSTX" + i, 9)), post("pf", "FUNDO", 40)], coms: { pf: [com("a", "ana", "aula", 1)] } });
ok(igual(x.d, ["a"]), `acha o post da regra nas páginas seguintes ${x.d}`);
// 7) mais de 50 comentários: lê a página seguinte
x = await rodar({ regras: [R("aula", "CHEIO")], posts: [post("p7", "CHEIO", 3)], coms: { p7: [...Array.from({ length: 55 }, (_, i) => com("o" + i, "u" + i, "top", 1)), com("fim", "ana", "aula", 2)] } });
ok(igual(x.d, ["fim"]), `comentário na 2ª página é respondido ${x.d}`);
// 8) post marcado ManyChat continua pulado, mesmo antigo
x = await rodar({ regras: [R("aula", "MCPOST1")], lista: [{ shortcode: "MCPOST1", quem: "manychat" }], posts: [post("p8", "MCPOST1", 10)], coms: { p8: [com("a", "ana", "aula", 1)] } });
ok(igual(x.d, []), `post do ManyChat continua pulado ${x.d}`);
// 9) um post com erro não para os outros, e o erro fica anotado no painel
x = await rodar({ quebrado: "r", regras: [R("aula", "RUIM11"), R("muse", "BOMBOM1")], posts: [post("r", "RUIM11", 10), post("b", "BOMBOM1", 10)], coms: { b: [com("m", "ana", "muse", 1)] } });
ok(igual(x.d, ["m"]) && /RUIM11/.test(mundo.estado.ultimo_erro || ""), `erro num post não para a rodada ${x.d}`);
// 10) o que já está gravado não é reenviado
x = await rodar({ regras: [R("aula", "VELHO1")], gravadas: [{ comment_id: "a" }], posts: [post("p1", "VELHO1", 10)], coms: { p1: [com("a", "ana", "aula", 1)] } });
ok(igual(x.d, []), `comentário já gravado não repete ${x.d}`);

console.log("\n" + (F.length ? `❌ ${F.length} falha(s)` : "✅ 0 falhas"));
// 27/31-12: o link do direct sai no endereço que vale
x = await rodar({ regras: [R("escudo", "ESCUDO1", { link: "materiais.html?m=escudo" })], posts: [post("p9", "ESCUDO1", 1)], coms: { p9: [com("a", "ana", "Escudo", 0.5)] } });
ok((mundo.textos || []).join(" ").includes("https://bwhubpro.com.br/materiais.html?m=escudo&o=c-escudo"), "link no endereço novo");
process.exit(F.length ? 1 : 0);
