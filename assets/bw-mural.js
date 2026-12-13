/* MURAL DAS CONEXÕES (13/12/2026, ideia do dono: "unir as redes sociais de quem faz parte do ecossistema… cada um curte e comenta o
   que o outro postou"; "o local onde a pessoa adiciona perfis a se conectar ou monitorar"; "a pessoa pode não querer ninguém da BW").
   REGRAS: o app NUNCA curte nem comenta por ninguém — ele avisa, escreve uma SUGESTÃO (PRO) e abre o post; publicar é o toque da pessoa
   dentro da rede. Sem placar: quem avisou não vê quem apoiou (os "feitos" ficam só no aparelho). Só enxerga o aviso quem tem conexão ATIVA.
   Saídas: tabela bw_mural (avisos e os MEUS perfis) e a bw-ia (só a legenda do post + o jeito de comentar da pessoa; nunca nomes). */
(function () {
  "use strict";
  if (window.BWMural) return;
  var CACHE = "ui_mural_cache", FEITOS = "ui_mural_feitos", JEITO = "ui_mural_jeito", SUG = "ui_mural_sug", FORA = "ui_mural_fora", CH = "mkt_perfis";
  var FN = "https://zdtnetplvdonogmdvarx.supabase.co/functions/v1/bw-ia", KEY = "sb_publishable_qJ2mIx1hcn_ZH75-yxJiDA_OI-EHyIU";
  var REDES = { instagram: "Instagram", youtube: "YouTube", tiktok: "TikTok", facebook: "Facebook" };
  var RE = /^https:\/\/([a-z0-9-]+\.)?(instagram\.com|youtube\.com|youtu\.be|tiktok\.com|facebook\.com|fb\.watch)\/[^\s<>"]*$/i;
  var OFICIAIS = [{ id: "of-ig", rede: "instagram", link: "https://www.instagram.com/bwhubpro/", nome: "BW Hub Pro", de: "Perfil da plataforma" },
    { id: "of-yt", rede: "youtube", link: "https://www.youtube.com/channel/UC18zm8sQxqiCTjPJpKrsbLg", nome: "Brightway no YouTube", de: "Canal da plataforma" }];
  var TONS = { leve: "Descontraído", animado: "Animado", serio: "Profissional", curto: "Curto e direto" };
  var DIAS = 3, MSG = { LIMITE_MURAL: "Limite de 10 avisos por dia.", LIMITE_PERFIS: "Limite de 8 perfis.", INATIVO: "O mural ainda está sendo ativado.", SEM_LOGIN: "Entre na sua conta.", LINK: "Cole o link do post (Instagram, YouTube, TikTok ou Facebook)." };

  function lerUi(k, p) { try { var v = JSON.parse(localStorage.getItem(k) || "null"); return v == null ? p : v; } catch (e) { return p; } }
  function gravaUi(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  function lerConta(k) { try { var o = JSON.parse(localStorage.getItem("bw_" + k + "_v1") || "null"); var v = o && o.value !== undefined ? o.value : o; return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function gravaConta(k, v) { try { if (window.BWSync && typeof BWSync.antesDeSalvar === "function") BWSync.antesDeSalvar(k, 1, v); } catch (e) { } try { localStorage.setItem("bw_" + k + "_v1", JSON.stringify(v)); } catch (e) { } }
  function cli() { return window.BWSync && BWSync.cliente ? BWSync.cliente() : null; }
  async function sessao() { var c = cli(); if (!c) return null; try { var s = await c.auth.getSession(); return (s.data && s.data.session) || null; } catch (e) { return null; } }
  function txt(v, n) { return String(v == null ? "" : v).replace(/[\u0000-\u0008\u000B-\u001F]/g, "").trim().slice(0, n || 120); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function aviso(t, erro) { try { if (window.BWAviso) { if (erro) BWAviso.erro(t); else BWAviso(t); } } catch (e) { } }
  function erroDe(e) { var m = String((e && (e.message || e.code)) || e || "");
    if (/LIMITE_MURAL|LIMITE_PERFIS|SEM_LOGIN/.test(m)) return m.match(/LIMITE_MURAL|LIMITE_PERFIS|SEM_LOGIN/)[0];
    if (/does not exist|schema cache|42P01|PGRST20/i.test(m)) return "INATIVO";
    if (/check constraint|violates/i.test(m)) return "LINK";
    return "ERRO"; }
  function msg(c) { return MSG[c] || "Não deu certo agora. Tente de novo."; }
  function linkOk(l) { l = String(l || "").trim(); if (/^(www\.|m\.)?(instagram|youtube|tiktok|facebook)\.com\//i.test(l) || /^youtu\.be\//i.test(l)) l = "https://" + l; return RE.test(l) && l.length <= 300 ? l : ""; }
  function redeDe(l) { return /instagram\.com/i.test(l) ? "instagram" : /youtu/i.test(l) ? "youtube" : /tiktok\.com/i.test(l) ? "tiktok" : /facebook\.com|fb\.watch/i.test(l) ? "facebook" : ""; }
  function ha(iso) { var m = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000)); return m < 60 ? "há " + Math.max(1, m) + " min" : m < 1440 ? "há " + Math.round(m / 60) + " h" : "há " + Math.round(m / 1440) + (Math.round(m / 1440) === 1 ? " dia" : " dias"); }
  function pro() { return window.__bwPlano === "pro"; }

  /* ---------- dados ---------- */
  function cache() { var c = lerUi(CACHE, null); return c && c.posts ? c : { posts: [], perfis: [], meusPosts: [], meusPerfis: [], t: 0, dono: "" }; }
  function feitos() { return lerUi(FEITOS, {}) || {}; }
  function pendentes() { var f = feitos(), lim = Date.now() - DIAS * 864e5; return cache().posts.filter(function (p) { return !f[p.id] && new Date(p.criado).getTime() > lim; }); }
  function novos() { return pendentes().length; }
  function acompanho() { return lerConta(CH).filter(function (p) { return p && p.id && linkOk(p.link); }); }

  async function rodada(forcar) {
    var s = await sessao(), c = cli(); if (!s || !c) return { erro: "SEM_LOGIN" };
    var eu = s.user.id, ant = cache();
    if (!forcar && ant.dono === eu && Date.now() - (ant.t || 0) < 10 * 60000) return ant;
    var r = await c.from("bw_mural").select("*").order("criado", { ascending: false }).limit(300);
    if (r.error) { var e = erroDe(r.error); return { erro: e }; }
    var cx = await c.from("bw_conexoes").select("*"), nomes = {};
    ((cx && cx.data) || []).forEach(function (x) { if (x.status !== "ativa") return; if (x.dono === eu && x.convidado) nomes[x.convidado] = x.nome_convidado || "Conexão"; if (x.convidado === eu) nomes[x.dono] = x.nome_dono || "Conexão"; });
    var novo = { dono: eu, t: Date.now(), posts: [], perfis: [], meusPosts: [], meusPerfis: [] };
    (r.data || []).forEach(function (m) {
      var l = linkOk(m.link); if (!l || !REDES[m.rede]) return;
      var it = { id: String(m.id), rede: m.rede, link: l, legenda: txt(m.legenda, 600), criado: m.criado, quem: txt(nomes[m.autor] || "Conexão", 60) };
      if (m.autor === eu) (m.tipo === "perfil" ? novo.meusPerfis : novo.meusPosts).push(it);
      else if (nomes[m.autor]) (m.tipo === "perfil" ? novo.perfis : novo.posts).push(it);
    });
    gravaUi(CACHE, novo);
    var f = feitos(), vivos = {}; novo.posts.forEach(function (p) { vivos[p.id] = 1; }); Object.keys(f).forEach(function (k) { if (!vivos[k]) delete f[k]; }); gravaUi(FEITOS, f);
    try { window.dispatchEvent(new CustomEvent("bw-mural")); } catch (e2) { }
    return novo;
  }
  async function criar(tipo, link, legenda) {
    var c = cli(), l = linkOk(link); if (!c) throw new Error("SEM_LOGIN"); if (!l) throw new Error("LINK");
    var r = await c.from("bw_mural").insert({ tipo: tipo, rede: redeDe(l), link: l, legenda: txt(legenda, 600) });
    if (r.error) throw new Error(erroDe(r.error)); return true;
  }
  async function apagar(id) { var c = cli(); var r = await c.from("bw_mural").delete().eq("id", id); if (r.error) throw new Error(erroDe(r.error)); return true; }
  function marcar(id, v) { var f = feitos(); if (v) f[id] = v; else delete f[id]; gravaUi(FEITOS, f); try { window.dispatchEvent(new CustomEvent("bw-mural")); } catch (e) { } }

  /* ---------- sugestão de comentário (PRO): UMA chamada para a fila inteira; vai só a legenda + o jeito da pessoa ---------- */
  function jeito() { var j = lerUi(JEITO, null) || {}; return { tom: TONS[j.tom] ? j.tom : "leve", emoji: j.emoji !== false, ex: txt(j.ex, 500) }; }
  function limpa(t) { return txt(String(t || "").replace(/\*\*|__|#{1,6}\s?|`/g, "").replace(/^["“”']+|["“”']+$/g, ""), 300); }
  async function sugerir(lista) {
    var s = await sessao(); if (!s) return { erro: "Entre na sua conta." };
    if (!pro()) return { erro: "PRO" };
    lista = lista.filter(function (p) { return p.legenda; }).slice(0, 12); if (!lista.length) return { n: 0 };
    var j = jeito();
    var sistema = "Você escreve SUGESTÕES de comentário para posts de redes sociais de parceiros da pessoa. Ela vai ler, ajustar e publicar com a própria mão. " +
      "Regras: português do Brasil; cada comentário com 1 ou 2 frases (até 200 letras); fale de algo ESPECÍFICO da legenda daquele post; cada comentário diferente dos outros " +
      "(começos e palavras diferentes); nada de hashtag, link, venda ou pedido; não invente fatos que a legenda não diz; sem aspas e sem markdown. " +
      "Tom: " + TONS[j.tom] + ". " + (j.emoji ? "Pode usar no máximo 1 emoji por comentário, e nem em todos." : "Sem emoji.") +
      (j.ex ? " Imite o jeito destes comentários que a pessoa costuma escrever (só o jeito, não copie): " + j.ex : "") +
      ' Responda SÓ com JSON: {"c":[{"n":1,"t":"comentário"}]} com um item para cada post recebido.';
    var pedido = JSON.stringify(lista.map(function (p, i) { return { n: i + 1, rede: REDES[p.rede], legenda: p.legenda.slice(0, 400) }; }));
    try {
      var r = await fetch(FN, { method: "POST", headers: { "Content-Type": "application/json", "Authorization": "Bearer " + s.access_token, "apikey": KEY },
        body: JSON.stringify({ sistema: sistema, pedido: pedido, max: 900, nivel: "rapido" }) });
      var d = await r.json().catch(function () { return {}; });
      if (!r.ok) return { erro: d.erro === "limite" ? "O limite de IA de hoje acabou." : "A IA não respondeu agora (" + (d.erro || r.status) + ")." };
      var m = String(d.texto || "").match(/\{[\s\S]*\}/), o = null; try { o = m ? JSON.parse(m[0]) : null; } catch (e) { }
      var sug = lerUi(SUG, {}) || {}, n = 0;
      ((o && o.c) || []).forEach(function (x) { var p = lista[(+x.n || 0) - 1], t = limpa(x && x.t); if (p && t) { sug[p.id] = t; n++; } });
      var vivos = {}; cache().posts.forEach(function (p) { vivos[p.id] = 1; }); Object.keys(sug).forEach(function (k) { if (!vivos[k]) delete sug[k]; });
      gravaUi(SUG, sug);
      return n ? { n: n, modelo: d.modelo } : { erro: "A IA não trouxe os comentários. Tente de novo." };
    } catch (e) { return { erro: "Sem internet agora." }; }
  }

  /* ---------- tela (aba MURAL das Conexões) ---------- */
  var EST = { form: false, erro: "", ocupado: false, verFeitos: false };
  function css() {
    if (document.getElementById("bwMuralCss")) return;
    var s = document.createElement("style"); s.id = "bwMuralCss";
    s.textContent = ".mu-cx{border:1px solid var(--m-linha,rgba(140,160,200,.22));background:var(--m-cartao,rgba(255,255,255,.04));border-radius:18px;padding:16px;margin-bottom:14px;min-width:0}" +
      ".mu-cx h3{margin:0 0 6px;font-size:13px;letter-spacing:.08em;color:var(--m-texto,#E6ECF7)}.mu-cx p{margin:0 0 10px;color:var(--m-texto2,#9FB0CC);font-size:13.5px;line-height:1.5}" +
      ".mu-it{border:1px solid var(--m-linha,rgba(140,160,200,.22));border-left:4px solid var(--c,#8B5CFF);border-radius:14px;padding:12px;margin-top:10px;min-width:0}" +
      ".mu-it b{color:var(--m-texto,#E6ECF7)}.mu-it small{color:var(--m-texto3,#7F8FAD);font-size:12px}.mu-leg{margin:8px 0;color:var(--m-texto2,#9FB0CC);font-size:13.5px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere;max-height:8.7em;overflow:auto}" +
      ".mu-cx textarea,.mu-cx input[type=text],.mu-cx input[type=url]{width:100%;box-sizing:border-box;min-width:0;font:inherit;font-size:16px;padding:10px 12px;border-radius:12px;border:1px solid var(--m-linha,rgba(140,160,200,.3));background:var(--m-cartao2,rgba(0,0,0,.18));color:var(--m-texto,#E6ECF7)}" +
      ".mu-cx textarea{min-height:96px;resize:vertical;line-height:1.4}.mu-ac a.bw-btn.pri{background:var(--m-dest,#FFB547)!important;color:var(--m-tinta,#0B0D14)!important;border-color:transparent!important;flex:1 1 200px;display:inline-flex;align-items:center;justify-content:center;padding:8px 14px}.mu-ac{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.mu-ac .bw-btn{min-height:40px;text-decoration:none;white-space:normal;text-align:center}" +
      ".mu-selo{display:inline-block;font-size:10.5px;letter-spacing:.06em;font-weight:800;padding:2px 8px;border-radius:999px;border:1px solid var(--m-linha,rgba(140,160,200,.3));color:var(--m-texto2,#9FB0CC);margin-right:6px;text-transform:uppercase}" +
      ".mu-lin{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 0;border-top:1px solid var(--m-linha,rgba(140,160,200,.16));min-width:0}.mu-lin:first-of-type{border-top:0}.mu-lin span{flex:1 1 160px;min-width:0;overflow-wrap:anywhere;color:var(--m-texto,#E6ECF7);font-size:13.5px}" +
      ".mu-lin .bw-btn{min-height:34px;padding:0 12px;font-size:11px;text-decoration:none}.mu-chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0 10px}.mu-nota{font-size:12.5px;color:var(--m-texto3,#7F8FAD)}" +
      ".mu-err{color:#ef4444;font-size:13px;margin-top:8px}.mu-sub{margin:14px 0 4px;font-size:11.5px;letter-spacing:.08em;font-weight:800;color:var(--m-texto2,#9FB0CC)}";
    document.head.appendChild(s);
  }
  var COR = { instagram: "#E1306C", youtube: "#FF3B30", tiktok: "#22C7D6", facebook: "#4C8DFF" };
  function abrirTxt(rede) { return "ABRIR NO " + REDES[rede].toUpperCase(); }
  function itemHtml(p, sug) {
    var t = sug[p.id] || "";
    return '<div class="mu-it" style="--c:' + COR[p.rede] + '" data-mu-item="' + esc(p.id) + '"><span class="mu-selo">' + REDES[p.rede] + '</span><b>' + esc(p.quem) + "</b> <small>· " + ha(p.criado) + "</small>" +
      (p.legenda ? '<div class="mu-leg">' + esc(p.legenda) + "</div>" : '<div class="mu-leg">Sem legenda no aviso. Abra o post para ver.</div>') +
      '<textarea data-mu-txt="' + esc(p.id) + '" maxlength="300" placeholder="Escreva o seu comentário (ou só abra e curta)" aria-label="Comentário para o post de ' + esc(p.quem) + '">' + esc(t) + "</textarea>" +
      '<div class="mu-ac"><a class="bw-btn pri" href="' + esc(p.link) + '" target="_blank" rel="noopener noreferrer" data-mu-ir="' + esc(p.id) + '">' + (t ? "⧉ COPIAR E " : "") + abrirTxt(p.rede) + '</a>' +
      '<button class="bw-btn" type="button" data-mu-pula="' + esc(p.id) + '">PULAR</button></div></div>';
  }
  function perfilLinha(p, botoes) { return '<div class="mu-lin"><span><span class="mu-selo">' + REDES[p.rede] + "</span>" + esc(p.nome || p.quem || "") + (p.de ? ' <small class="mu-nota">· ' + esc(p.de) + "</small>" : "") + "</span>" +
    '<a class="bw-btn" href="' + esc(p.link) + '" target="_blank" rel="noopener noreferrer">ABRIR</a>' + botoes + "</div>"; }
  function html(L) {
    if (!L || L.erro === "SEM_LOGIN") return '<div class="mu-cx"><p>Entre na sua Conta BW para usar o mural.</p></div>';
    if (L.erro) return '<div class="mu-cx"><p>' + esc(msg(L.erro)) + (L.erro === "INATIVO" ? " Volte daqui a pouco." : "") + "</p></div>";
    var c = cache(), f = feitos(), sug = lerUi(SUG, {}) || {}, pend = pendentes(), j = jeito(), fora = lerUi(FORA, {}) || {}, ac = acompanho(), h = "";
    var jaTenho = {}; ac.forEach(function (p) { jaTenho[p.link.replace(/\/+$/, "").toLowerCase()] = 1; });
    h += '<div class="mu-cx"><h3>MURAL DAS CONEXÕES</h3><p>Quando alguém conectado a você avisa um post, ele aparece aqui. Você abre, curte e comenta <b>com a sua mão</b>, em dois toques. ' +
      "Ninguém é obrigado e ninguém vê quem apoiou.</p>" +
      '<div class="mu-ac"><button class="bw-btn pri" type="button" data-mu="form">' + (EST.form ? "✕ FECHAR" : "＋ AVISAR UM POST MEU") + "</button></div>" +
      (EST.form ? '<div style="margin-top:12px"><input type="url" id="muLink" inputmode="url" placeholder="Cole o link do seu post" aria-label="Link do post" maxlength="300"><div style="height:8px"></div>' +
        '<textarea id="muLeg" maxlength="600" placeholder="Cole a legenda (ajuda o assistente a escrever comentários sobre o post)" aria-label="Legenda do post"></textarea>' +
        '<div class="mu-ac"><button class="bw-btn pri" type="button" data-mu="avisar" data-bw-salvar>AVISAR MINHAS CONEXÕES</button></div>' +
        '<div class="mu-nota" style="margin-top:8px">Vai para todas as suas conexões ativas: o link, a legenda e o seu nome na conexão. Limite de 10 avisos por dia.</div></div>' : "") +
      (EST.erro ? '<div class="mu-err" role="alert">' + esc(EST.erro) + "</div>" : "") + "</div>";
    h += '<div class="mu-cx"><h3>PARA APOIAR' + (pend.length ? " · " + pend.length : "") + "</h3>";
    if (!pend.length) h += "<p>Nenhum post esperando. Quando uma conexão avisar um post novo, ele aparece aqui por " + DIAS + " dias.</p>";
    else {
      var semSug = pend.filter(function (p) { return p.legenda && !sug[p.id]; }).length;
      if (pro()) h += semSug ? '<div class="mu-ac" style="margin-top:0"><button class="bw-btn" type="button" data-mu="sugerir"' + (EST.ocupado ? " disabled" : "") + ">" + (EST.ocupado ? "⏳ ESCREVENDO…" : "✨ ESCREVER OS COMENTÁRIOS (" + semSug + ")") + '</button></div><div class="mu-nota" style="margin-top:6px">O assistente lê só a legenda e escreve no seu jeito. Você ajusta e publica.</div>' : "";
      else h += '<div class="mu-nota">🔒 No PRO o assistente escreve uma sugestão de comentário no seu jeito para cada post. <a href="pro.html" style="color:var(--m-dest,#FFB547)">Conhecer o PRO</a></div>';
      h += pend.map(function (p) { return itemHtml(p, sug); }).join("");
    }
    var fs = c.posts.filter(function (p) { return f[p.id]; });
    if (fs.length) h += '<div class="mu-ac"><button class="bw-btn" type="button" data-mu="verFeitos">' + (EST.verFeitos ? "▾" : "▸") + " JÁ VISTOS · " + fs.length + "</button></div>" +
      (EST.verFeitos ? fs.map(function (p) { return '<div class="mu-lin"><span><span class="mu-selo">' + REDES[p.rede] + "</span>" + esc(p.quem) + ' <small class="mu-nota">· ' + (f[p.id] === "pulei" ? "pulado" : "aberto") + '</small></span><a class="bw-btn" href="' + esc(p.link) + '" target="_blank" rel="noopener noreferrer">ABRIR</a><button class="bw-btn" type="button" data-mu-volta="' + esc(p.id) + '">↺ VOLTAR</button></div>'; }).join("") : "");
    h += "</div>";
    if (c.meusPosts.length) h += '<div class="mu-cx"><h3>MEUS AVISOS</h3>' + c.meusPosts.slice(0, 20).map(function (p) { return '<div class="mu-lin"><span><span class="mu-selo">' + REDES[p.rede] + "</span>" + esc(p.legenda.slice(0, 70) || p.link.slice(0, 60)) + ' <small class="mu-nota">· ' + ha(p.criado) + '</small></span><button class="bw-btn perigo" type="button" data-mu-apaga="' + esc(p.id) + '">✕ TIRAR</button></div>'; }).join("") + "</div>";
    /* PERFIS */
    h += '<div class="mu-cx"><h3>PERFIS</h3><p>Os seus perfis aparecem para as suas conexões. Os que você acompanha ficam só na sua conta, como atalhos — pode ser qualquer perfil, de dentro ou de fora da Brightway.</p>' +
      '<div class="mu-sub">MEUS PERFIS (as conexões veem)</div>' + (c.meusPerfis.length ? c.meusPerfis.map(function (p) { return perfilLinha({ rede: p.rede, link: p.link, nome: p.link.replace(/^https:\/\/(www\.)?/, "").replace(/\/+$/, "") }, '<button class="bw-btn perigo" type="button" data-mu-apaga="' + esc(p.id) + '">✕</button>'); }).join("") : '<div class="mu-nota">Nenhum perfil seu cadastrado.</div>') +
      '<div class="mu-ac"><input type="url" id="muMeuPerfil" inputmode="url" placeholder="Link do seu perfil (ex.: instagram.com/seunome)" aria-label="Link do seu perfil" maxlength="300" style="flex:1 1 220px"><button class="bw-btn" type="button" data-mu="meuPerfil">＋ ADICIONAR</button></div>' +
      '<div class="mu-sub">PERFIS QUE EU ACOMPANHO (só meus)</div>' + (ac.length ? ac.map(function (p) { return perfilLinha(p, '<button class="bw-btn perigo" type="button" data-mu-tira="' + esc(p.id) + '">✕</button>'); }).join("") : '<div class="mu-nota">Nenhum ainda. Adicione o perfil de uma amiga, de um parceiro ou de um cliente.</div>') +
      '<div class="mu-ac"><input type="text" id="muAcNome" placeholder="Nome (ex.: Ana fotografia)" aria-label="Nome do perfil" maxlength="60" style="flex:1 1 150px"><input type="url" id="muAcLink" inputmode="url" placeholder="Link do perfil" aria-label="Link do perfil para acompanhar" maxlength="300" style="flex:1 1 200px"><button class="bw-btn" type="button" data-mu="acompanhar">＋ ACOMPANHAR</button></div>' +
      '<div class="mu-nota" style="margin-top:6px">O app não avisa sozinho quando esses perfis postam: é um atalho para você abrir e ver. Para receber os posts de alguém aqui, conecte-se com a pessoa (＋ CONVIDAR → REDES).</div>';
    var rec = OFICIAIS.concat(c.perfis.map(function (p) { return { id: "cx-" + p.id, rede: p.rede, link: p.link, nome: p.quem, de: "Sua conexão" }; }))
      .filter(function (p) { return !fora[p.id] && !jaTenho[p.link.replace(/\/+$/, "").toLowerCase()]; });
    if (rec.length) h += '<div class="mu-sub">RECOMENDADOS</div>' + rec.map(function (p) { return perfilLinha(p, '<button class="bw-btn" type="button" data-mu-seguir="' + esc(p.id) + '">＋ ACOMPANHAR</button><button class="bw-btn" type="button" data-mu-fora="' + esc(p.id) + '" aria-label="Não mostrar ' + esc(p.nome) + '">✕</button>'); }).join("") +
      '<div class="mu-nota" style="margin-top:6px">São só sugestões. Toque no ✕ para não ver mais.</div>';
    h += "</div>";
    /* MEU JEITO */
    h += '<div class="mu-cx"><h3>MEU JEITO DE COMENTAR</h3><p>O assistente usa isto para escrever as sugestões (PRO). Fica só neste aparelho.</p><div class="mu-chips">' +
      Object.keys(TONS).map(function (k) { return '<button class="bw-btn' + (j.tom === k ? " sel" : "") + '" type="button" data-mu-tom="' + k + '">' + TONS[k].toUpperCase() + "</button>"; }).join("") + "</div>" +
      '<label class="mu-nota" style="display:flex;gap:8px;align-items:center;margin-bottom:10px"><input type="checkbox" id="muEmoji"' + (j.emoji ? " checked" : "") + "> Pode usar emoji</label>" +
      '<textarea id="muEx" maxlength="500" placeholder="Cole 2 ou 3 comentários que você já escreveu, um por linha" aria-label="Exemplos de comentários seus">' + esc(j.ex) + "</textarea></div>";
    return h;
  }
  function recomendado(id) { var c = cache(); return OFICIAIS.concat(c.perfis.map(function (p) { return { id: "cx-" + p.id, rede: p.rede, link: p.link, nome: p.quem }; })).filter(function (p) { return p.id === id; })[0]; }
  function desenhar(box, L) {
    css(); box.innerHTML = html(L || box._muL); box._muL = L || box._muL;
    if (box._mu) return; box._mu = 1;
    function re() { box.innerHTML = html(box._muL); }
    async function recarrega() { box._muL = await rodada(true); re(); }
    window.addEventListener("bw-plano", function () { if (box.isConnected && !box.contains(document.activeElement)) re(); });
    box.addEventListener("input", function (ev) {
      var t = ev.target;
      if (t.id === "muEx" || t.id === "muEmoji") { var j = jeito(); gravaUi(JEITO, { tom: j.tom, emoji: box.querySelector("#muEmoji").checked, ex: txt(box.querySelector("#muEx").value, 500) }); return; }
      if (t.dataset && t.dataset.muTxt) { var s = lerUi(SUG, {}) || {}; s[t.dataset.muTxt] = txt(t.value, 300); gravaUi(SUG, s);
        var a = box.querySelector('[data-mu-ir="' + t.dataset.muTxt + '"]'), p = cache().posts.filter(function (x) { return x.id === t.dataset.muTxt; })[0]; if (a && p) a.textContent = (t.value.trim() ? "⧉ COPIAR E " : "") + abrirTxt(p.rede); }
    });
    box.addEventListener("click", async function (ev) {
      var ir = ev.target.closest("[data-mu-ir]");
      if (ir) {   /* o link abre pelo próprio <a> (toque da pessoa); aqui só copia o texto e marca como visto */
        var ta = box.querySelector('[data-mu-txt="' + ir.dataset.muIr + '"]'), tx = ta ? ta.value.trim() : "";
        if (tx) { try { navigator.clipboard.writeText(tx); aviso("✓ Comentário copiado. Cole no post."); } catch (e) { aviso("Copie o comentário antes de abrir", 1); } }
        var idv = ir.dataset.muIr; setTimeout(function () { marcar(idv, "abri"); re(); }, 600); return; }
      var b = ev.target.closest("[data-mu],[data-mu-pula],[data-mu-volta],[data-mu-apaga],[data-mu-tira],[data-mu-seguir],[data-mu-fora],[data-mu-tom]"); if (!b) return;
      var d = b.dataset; EST.erro = "";
      if (d.muPula) { marcar(d.muPula, "pulei"); re(); return; }
      if (d.muVolta) { marcar(d.muVolta, ""); re(); return; }
      if (d.muTom) { var j = jeito(); gravaUi(JEITO, { tom: d.muTom, emoji: j.emoji, ex: j.ex }); re(); return; }
      if (d.muFora) { var fo = lerUi(FORA, {}) || {}; fo[d.muFora] = 1; gravaUi(FORA, fo); re(); return; }
      if (d.muTira) { if (!confirm("Tirar este perfil da sua lista?")) return; gravaConta(CH, lerConta(CH).filter(function (p) { return String(p.id) !== d.muTira; })); aviso("✓ Perfil tirado"); re(); return; }
      if (d.muSeguir) { var r0 = recomendado(d.muSeguir); if (!r0) return; var l0 = lerConta(CH); l0.push({ id: "pf" + Date.now().toString(36), rede: r0.rede, link: r0.link, nome: txt(r0.nome, 60) }); gravaConta(CH, l0); aviso("✓ Acompanhando " + r0.nome); re(); return; }
      if (d.muApaga) { if (!confirm("Tirar do mural? As conexões deixam de ver.")) return; try { await apagar(d.muApaga); aviso("✓ Tirado"); await recarrega(); } catch (e) { EST.erro = msg(e.message); re(); } return; }
      if (d.mu === "form") { EST.form = !EST.form; re(); if (EST.form) { var i = box.querySelector("#muLink"); if (i) i.focus(); } return; }
      if (d.mu === "verFeitos") { EST.verFeitos = !EST.verFeitos; re(); return; }
      if (d.mu === "avisar") { var lk = box.querySelector("#muLink").value, lg = box.querySelector("#muLeg").value;
        if (!linkOk(lk)) { EST.erro = MSG.LINK; re(); return; }
        try { await criar("post", lk, lg); EST.form = false; aviso("✓ Avisado para as suas conexões"); await recarrega(); } catch (e) { EST.erro = msg(e.message); re(); } return; }
      if (d.mu === "meuPerfil") { var mp = box.querySelector("#muMeuPerfil").value; if (!linkOk(mp)) { EST.erro = "Cole o link do seu perfil no Instagram, YouTube, TikTok ou Facebook."; re(); return; }
        try { await criar("perfil", mp, ""); aviso("✓ Perfil adicionado"); await recarrega(); } catch (e) { EST.erro = msg(e.message); re(); } return; }
      if (d.mu === "acompanhar") { var al = linkOk(box.querySelector("#muAcLink").value), an = txt(box.querySelector("#muAcNome").value, 60);
        if (!al) { EST.erro = "Cole o link do perfil (Instagram, YouTube, TikTok ou Facebook)."; re(); return; }
        var la = lerConta(CH); if (la.length >= 60) { EST.erro = "Limite de 60 perfis."; re(); return; }
        la.push({ id: "pf" + Date.now().toString(36), rede: redeDe(al), link: al, nome: an || al.replace(/^https:\/\/(www\.)?/, "").replace(/\/+$/, "").slice(0, 60) }); gravaConta(CH, la); aviso("✓ Perfil adicionado"); re(); return; }
      if (d.mu === "sugerir") { if (EST.ocupado) return; EST.ocupado = true; re();
        var sg = lerUi(SUG, {}) || {}, r = await sugerir(pendentes().filter(function (p) { return !sg[p.id]; })); EST.ocupado = false;
        if (r.erro) EST.erro = r.erro === "PRO" ? "A sugestão de comentário é do PRO." : r.erro; else aviso("✓ " + r.n + (r.n === 1 ? " comentário escrito" : " comentários escritos") + ". Leia antes de publicar.");
        re(); return; }
    });
  }

  window.BWMural = { rodada: rodada, novos: novos, pendentes: pendentes, cache: cache, desenhar: desenhar, criar: criar, apagar: apagar, sugerir: sugerir, linkOk: linkOk, redeDe: redeDe, msg: msg, _html: html };
  /* em toda página logada: olha o mural no máximo a cada 10 min (o sino mostra quantos posts esperam) */
  function ir() { setTimeout(function () { rodada(false).catch(function () { }); }, 3500); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ir); else ir();
})();
