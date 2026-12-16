/* 16/12/2026 (dono): MEU CNPJ — os dados mais comuns da empresa num lugar só + ENVIAR dados de recebimento (chaves Pix e conta bancária)
   ou os dados de cadastro pelo WhatsApp / compartilhar.
   Dado da conta: neg_cnpj (em CHAVES do bw-sync) = [{id:"cfg", valor:{empresa…, pix:[…], contas:[…]}}].
   O que é só do aparelho: ui_cnpj_envio (as escolhas da tela ENVIAR). Nada é enviado sozinho: a mensagem sai pelo toque da pessoa.
   LER O CARTÃO CNPJ (PDF da Receita): lido NO APARELHO com o pdf.js; nada vai para a internet. */
(function () {
  "use strict";
  var CH = "neg_cnpj";
  var LIB_PDF = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs";
  var LIB_PDF_W = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs";
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function lerLista(k) { try { var v = JSON.parse(localStorage.getItem("bw_" + k + "_v1") || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function gravarLista(k, v) {
    try { if (window.BWSync && typeof BWSync.antesDeSalvar === "function") BWSync.antesDeSalvar(k, 1, v); } catch (e) { }
    try { localStorage.setItem("bw_" + k + "_v1", JSON.stringify(v)); return true; } catch (e) { return false; }
  }
  function aviso(t, erro) { if (window.BWAviso) { if (erro) BWAviso.erro(t); else BWAviso(t); } }
  function num(v) { return window.__bwNum ? window.__bwNum(v) : (parseFloat(String(v).replace(/\./g, "").replace(",", ".")) || 0); }
  function brl(n) { return "R$ " + (Number(n) || 0).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace(/ /g, " "); }
  function novoId(p) { return p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }

  /* ---------- os campos da empresa (uma lista só: formulário, cartão, mensagem e leitura do PDF) ---------- */
  var CAMPOS = [
    { k: "razao", g: "id", r: "Razão social (nome empresarial)", max: 160, largo: 1 },
    { k: "fantasia", g: "id", r: "Nome fantasia", max: 120 },
    { k: "cnpj", g: "id", r: "CNPJ", max: 20, ph: "00.000.000/0001-00", modo: "numeric" },
    { k: "abertura", g: "id", r: "Data de abertura", max: 12, ph: "dd/mm/aaaa" },
    { k: "porte", g: "id", r: "Porte", max: 40, ph: "ME, EPP, MEI…" },
    { k: "natureza", g: "id", r: "Natureza jurídica", max: 120 },
    { k: "situacao", g: "id", r: "Situação cadastral", max: 40, ph: "Ativa" },
    { k: "ie", g: "insc", r: "Inscrição estadual", max: 30, ph: "ou Isento" },
    { k: "im", g: "insc", r: "Inscrição municipal", max: 30 },
    { k: "cnae", g: "ativ", r: "Atividade principal (CNAE)", max: 220, largo: 1 },
    { k: "cnaes", g: "ativ", r: "Atividades secundárias (uma por linha)", max: 4000, area: 1, largo: 1 },
    { k: "cep", g: "end", r: "CEP", max: 12, modo: "numeric" },
    { k: "logradouro", g: "end", r: "Rua / avenida", max: 140 },
    { k: "numero", g: "end", r: "Número", max: 12 },
    { k: "compl", g: "end", r: "Complemento", max: 60 },
    { k: "bairro", g: "end", r: "Bairro", max: 80 },
    { k: "cidade", g: "end", r: "Cidade", max: 80 },
    { k: "uf", g: "end", r: "UF", max: 2 },
    { k: "resp", g: "cont", r: "Responsável", max: 100 },
    { k: "tel", g: "cont", r: "Telefone", max: 40, modo: "tel" },
    { k: "whats", g: "cont", r: "WhatsApp", max: 40, modo: "tel" },
    { k: "email", g: "cont", r: "E-mail", max: 120, modo: "email" },
    { k: "site", g: "cont", r: "Site", max: 120 },
    { k: "insta", g: "cont", r: "Instagram", max: 60, ph: "@suaempresa" }
  ];
  var GRUPOS = [["id", "IDENTIFICAÇÃO"], ["insc", "INSCRIÇÕES"], ["ativ", "ATIVIDADES"], ["end", "ENDEREÇO"], ["cont", "CONTATO"]];
  var PIX_TIPOS = [["cnpj", "CNPJ"], ["cpf", "CPF"], ["cel", "Celular"], ["email", "E-mail"], ["ale", "Chave aleatória"]];
  var CONTA_TIPOS = ["Conta corrente", "Conta poupança", "Conta de pagamento"];
  /* os bancos mais usados por empresas (código COMPE); a pessoa pode digitar outro */
  var BANCOS = [["001", "Banco do Brasil"], ["033", "Santander"], ["104", "Caixa"], ["237", "Bradesco"], ["341", "Itaú"], ["756", "Sicoob"], ["748", "Sicredi"],
    ["260", "Nubank"], ["077", "Inter"], ["336", "C6 Bank"], ["208", "BTG Pactual"], ["422", "Safra"], ["290", "PagBank"], ["323", "Mercado Pago"], ["403", "Cora"], ["197", "Stone"], ["085", "Ailos"], ["041", "Banrisul"]];

  function dados() {
    var c = lerLista(CH).filter(function (x) { return x && x.id === "cfg"; })[0];
    var v = Object.assign({ pix: [], contas: [] }, (c && c.valor) || {});
    if (!Array.isArray(v.pix)) v.pix = []; if (!Array.isArray(v.contas)) v.contas = [];
    return v;
  }
  function salvar(v) { v.atualizado = new Date().toISOString(); var l = lerLista(CH).filter(function (x) { return x && x.id !== "cfg"; }); l.push({ id: "cfg", valor: v }); return gravarLista(CH, l); }
  function temEmpresa(v) { return !!(v.razao || v.fantasia || v.cnpj); }

  /* ---------- CNPJ / CPF ---------- */
  function soDig(s) { return String(s || "").replace(/\D/g, ""); }
  function fmtCnpj(s) { var d = soDig(s); return d.length === 14 ? d.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5") : String(s || "").trim(); }
  function fmtCpf(s) { var d = soDig(s); return d.length === 11 ? d.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4") : String(s || "").trim(); }
  function cnpjValido(s) {
    var d = soDig(s); if (d.length !== 14 || /^(\d)\1+$/.test(d)) return false;
    function dv(n) { var p = n - 7, soma = 0; for (var i = 0; i < n; i++) { soma += (+d[i]) * p--; if (p < 2) p = 9; } var r = soma % 11; return r < 2 ? 0 : 11 - r; }
    return dv(12) === +d[12] && dv(13) === +d[13];
  }
  function cpfValido(s) {
    var d = soDig(s); if (d.length !== 11 || /^(\d)\1+$/.test(d)) return false;
    function dv(n) { var soma = 0; for (var i = 0; i < n; i++) soma += (+d[i]) * (n + 1 - i); var r = (soma * 10) % 11; return r === 10 ? 0 : r; }
    return dv(9) === +d[9] && dv(10) === +d[10];
  }
  function nomeEmp(v) { return String(v.razao || v.fantasia || "").trim(); }
  function endereco(v) {
    var l1 = [v.logradouro, v.numero].filter(Boolean).join(", ") + (v.compl ? " — " + v.compl : "");
    var l2 = [v.bairro, [v.cidade, v.uf].filter(Boolean).join("/")].filter(Boolean).join(" · ");
    return [l1, l2, v.cep ? "CEP " + v.cep : ""].filter(Boolean);
  }

  /* ---------- PIX copia e cola (BR Code do Banco Central: campos + CRC16) ---------- */
  function semAcento(s) { return String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9 .\-]/g, " ").replace(/\s+/g, " ").trim(); }
  function campo(id, v) { v = String(v); return id + (v.length < 10 ? "0" : "") + v.length + v; }
  function crc16(s) {
    var c = 0xFFFF; for (var i = 0; i < s.length; i++) { c ^= s.charCodeAt(i) << 8; for (var j = 0; j < 8; j++) c = (c & 0x8000) ? ((c << 1) ^ 0x1021) & 0xFFFF : (c << 1) & 0xFFFF; }
    return ("0000" + c.toString(16).toUpperCase()).slice(-4);
  }
  function chavePix(p) {
    var k = String(p.chave || "").trim();
    if (p.tipo === "cnpj" || p.tipo === "cpf") return soDig(k);
    if (p.tipo === "cel") { var d = soDig(k); if (d.length === 10 || d.length === 11) d = "55" + d; return d ? "+" + d : ""; }
    if (p.tipo === "email") return k.toLowerCase();
    return k;
  }
  function chaveMostra(p) {
    if (p.tipo === "cnpj") return fmtCnpj(p.chave); if (p.tipo === "cpf") return fmtCpf(p.chave);
    return String(p.chave || "").trim();
  }
  function pixCopiaCola(p, nome, cidade, valor) {
    var k = chavePix(p); if (!k) return "";
    var n = semAcento(nome).slice(0, 25) || "RECEBEDOR", c = semAcento(cidade).slice(0, 15).toUpperCase() || "BRASIL";
    var s = campo("00", "01") + campo("26", campo("00", "br.gov.bcb.pix") + campo("01", k)) + campo("52", "0000") + campo("53", "986") +
      (valor > 0 ? campo("54", valor.toFixed(2)) : "") + campo("58", "BR") + campo("59", n) + campo("60", c) + campo("62", campo("05", "***")) + "6304";
    return s + crc16(s);
  }
  function tipoPixNome(t) { var x = PIX_TIPOS.filter(function (a) { return a[0] === t; })[0]; return x ? x[1] : "Chave"; }

  /* ---------- as mensagens ---------- */
  /* o = {pix:[ids], contas:[ids], valor, ref, cola (bool), cabecalho (bool)} — no jeito que o dono mandou de exemplo (16/12) */
  function textoReceb(v, o) {
    o = o || {}; var L = [], nome = nomeEmp(v), val = num(o.valor);
    var px = v.pix.filter(function (p) { return !o.pix || o.pix.indexOf(p.id) > -1; }), ct = v.contas.filter(function (c) { return !o.contas || o.contas.indexOf(c.id) > -1; });
    if (!px.length && !ct.length) return "";
    var um = ct.length === 1 && !px.length ? ct[0] : null;
    L.push("Aqui estão os dados " + (um && um.banco ? "da minha conta no " + um.banco : "para pagamento") + ": 💰"); L.push("");
    if (nome && o.cabecalho !== false) L.push("*" + nome + "*");
    if (v.cnpj && o.cabecalho !== false) L.push("CNPJ: " + fmtCnpj(v.cnpj));
    if (val > 0) L.push("Valor: " + brl(val));
    if (String(o.ref || "").trim()) L.push("Referente a: " + String(o.ref).trim());
    if (L[L.length - 1] !== "") L.push("");
    px.forEach(function (p) {
      L.push("*Pix* (" + tipoPixNome(p.tipo) + "): " + chaveMostra(p));
      var ex = [p.banco ? "Banco: " + p.banco : "", p.titular ? "Titular: " + p.titular : ""].filter(Boolean); if (ex.length) L.push(ex.join(" · "));
      L.push("");
    });
    ct.forEach(function (c) {
      if (px.length || ct.length > 1) L.push("*Conta bancária*");
      L.push("Banco" + (c.banco ? " " + c.banco : "") + (c.codigo ? ": " + c.codigo : ""));
      if (c.agencia) L.push("Agência" + (/sicoob|sicredi|ailos|cresol|unicred/i.test(c.banco || "") ? "/Cooperativa" : "") + ": " + c.agencia);
      if (c.conta) L.push("Conta: " + c.conta);
      if (c.tipo) L.push("Tipo: " + c.tipo);
      var tit = c.titular || nome; if (tit && (o.cabecalho === false || c.titular)) L.push("Titular: " + tit);
      if (c.doc && (o.cabecalho === false || soDig(c.doc) !== soDig(v.cnpj))) L.push((soDig(c.doc).length === 11 ? "CPF: " + fmtCpf(c.doc) : "CNPJ: " + fmtCnpj(c.doc)));
      L.push("");
    });
    if (o.cola && px.length) { var cc = pixCopiaCola(px[0], nome, v.cidade, val); if (cc) { L.push("Pix copia e cola" + (val > 0 ? " (" + brl(val) + ")" : "") + ":"); L.push(cc); L.push(""); } }
    while (L.length && L[L.length - 1] === "") L.pop();
    return L.join("\n");
  }
  /* o = {campos: {k: bool}} — sem nada, vai o cadastro comum (o que um cliente ou fornecedor pede) */
  function textoEmpresa(v, o) {
    o = o || {}; var q = o.campos || {}, L = [];
    function quer(k, padrao) { return q[k] == null ? padrao !== false : !!q[k]; }
    if (!temEmpresa(v)) return "";
    L.push("Seguem os dados da empresa: 🏢"); L.push("");
    if (v.razao) L.push("*" + v.razao + "*");
    if (v.fantasia && v.fantasia !== v.razao) L.push("Nome fantasia: " + v.fantasia);
    if (v.cnpj) L.push("CNPJ: " + fmtCnpj(v.cnpj));
    if (v.ie && quer("ie")) L.push("Inscrição estadual: " + v.ie);
    if (v.im && quer("im")) L.push("Inscrição municipal: " + v.im);
    if (quer("end")) { var e = endereco(v); if (e.length) { L.push(""); L.push("Endereço: " + e[0]); e.slice(1).forEach(function (x) { L.push(x); }); } }
    var ct = [];
    if (v.resp && quer("resp")) ct.push("Responsável: " + v.resp);
    if (v.tel && quer("tel")) ct.push("Telefone: " + v.tel);
    if (v.whats && quer("tel") && soDig(v.whats) !== soDig(v.tel)) ct.push("WhatsApp: " + v.whats);
    if (v.email && quer("email")) ct.push("E-mail: " + v.email);
    if (v.site && quer("site", false)) ct.push("Site: " + v.site);
    if (ct.length) { L.push(""); ct.forEach(function (x) { L.push(x); }); }
    if (quer("ativ", false) && v.cnae) { L.push(""); L.push("Atividade principal: " + v.cnae); }
    if (quer("extra", false)) { var ex = [v.porte ? "Porte: " + v.porte : "", v.natureza ? "Natureza jurídica: " + v.natureza : "", v.abertura ? "Abertura: " + v.abertura : ""].filter(Boolean); if (ex.length) { L.push(""); ex.forEach(function (x) { L.push(x); }); } }
    return L.join("\n");
  }

  /* ---------- LER O CARTÃO CNPJ (comprovante de inscrição da Receita) ----------
     itens = [{s, x, y, p}] (texto, posição na página, página). O cartão é uma grade: o RÓTULO em cima e o VALOR logo abaixo,
     na mesma coluna. Para cada rótulo conhecido pega o que está abaixo dele até a próxima linha de rótulos, entre o x dele e o do rótulo vizinho. */
  var ROT = [
    ["NUMERO DE INSCRICAO", "cnpj"], ["DATA DE ABERTURA", "abertura"], ["NOME EMPRESARIAL", "razao"], ["TITULO DO ESTABELECIMENTO", "fantasia"], ["PORTE", "porte"],
    ["CODIGO E DESCRICAO DA ATIVIDADE ECONOMICA PRINCIPAL", "cnae"], ["CODIGO E DESCRICAO DAS ATIVIDADES ECONOMICAS SECUNDARIAS", "cnaes"],
    ["CODIGO E DESCRICAO DA NATUREZA JURIDICA", "natureza"], ["LOGRADOURO", "logradouro"], ["NUMERO", "numero"], ["COMPLEMENTO", "compl"], ["CEP", "cep"],
    ["BAIRRO/DISTRITO", "bairro"], ["MUNICIPIO", "cidade"], ["UF", "uf"], ["ENDERECO ELETRONICO", "email"], ["TELEFONE", "tel"],
    ["ENTE FEDERATIVO RESPONSAVEL", "_"], ["SITUACAO CADASTRAL", "situacao"], ["DATA DA SITUACAO CADASTRAL", "_"], ["MOTIVO DE SITUACAO CADASTRAL", "_"],
    ["SITUACAO ESPECIAL", "_"], ["DATA DA SITUACAO ESPECIAL", "_"], ["DATA DE INSCRICAO NO CNPJ", "abertura"], ["DATA DE CONSTITUICAO", "_"], ["COMPROVANTE DE INSCRICAO E DE SITUACAO", "_"],
    ["CADASTRAL", "_"], ["MATRIZ", "_"], ["FILIAL", "_"], ["CODIGO QR", "_"], ["CODIGO DE BARRAS", "_"]
  ];
  function chaveRot(s) { return String(s).replace(/\(.*?\)/g, "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase().replace(/[^A-Z0-9\/ ]/g, " ").replace(/\s+/g, " ").trim(); }
  function titulo(s) { return String(s || "").toLowerCase().replace(/(^|[\s\-\/(])([a-zà-ú])/g, function (m, a, b) { return a + b.toUpperCase(); }).replace(/\b(De|Da|Do|Das|Dos|E)\b/g, function (m) { return m.toLowerCase(); }); }
  function lerItens(itens) {
    var out = {}, sec = [];
    var pags = {}; (itens || []).forEach(function (it) { var s = String(it.s || "").trim(); if (!s) return; (pags[it.p || 1] = pags[it.p || 1] || []).push({ s: s, x: +it.x || 0, y: +it.y || 0, w: +it.w || 0 }); });
    Object.keys(pags).sort(function (a, b) { return a - b; }).forEach(function (pn) {
      /* linhas (y de cima para baixo; no PDF o y cresce para cima) e trechos colados na horizontal */
      var linhas = [];
      pags[pn].sort(function (a, b) { return b.y - a.y || a.x - b.x; }).forEach(function (it) {
        var l = linhas[linhas.length - 1]; if (!l || Math.abs(l.y - it.y) > 2.5) { l = { y: it.y, t: [] }; linhas.push(l); }
        l.t.push(it);
      });
      linhas.forEach(function (l) {
        l.t.sort(function (a, b) { return a.x - b.x; });
        var seg = [], at = null;
        l.t.forEach(function (it) {
          if (at && it.x - (at.x + at.w) < 9 && !rotDe(it.s)) { at.s += (it.x - (at.x + at.w) > 1 ? " " : "") + it.s; at.w = it.x + it.w - at.x; }
          else { at = { s: it.s, x: it.x, w: it.w || it.s.length * 4 }; seg.push(at); }
        });
        l.seg = seg; l.rots = seg.filter(function (s) { return !!rotDe(s.s); });
      });
      function rotDe(s) { var k = chaveRot(s); for (var i = 0; i < ROT.length; i++) if (ROT[i][0] === k) return ROT[i]; return null; }
      for (var i = 0; i < linhas.length; i++) {
        var l = linhas[i]; if (!l.rots.length) continue;
        l.rots.forEach(function (r) {
          var campoK = rotDe(r.s)[1]; if (campoK === "_") return;
          var prox = l.seg.filter(function (s) { return s.x > r.x + 2 && rotDe(s.s); })[0], x0 = r.x - 6, x1 = prox ? prox.x - 6 : 1e9, val = [];
          for (var j = i + 1; j < linhas.length; j++) {
            var m = linhas[j];
            if (m.rots.some(function (s) { return Math.abs(s.x - r.x) < 12; })) break;
            if (l.y - m.y > (campoK === "cnaes" ? 900 : 40)) break;
            var t = m.seg.filter(function (s) { return s.x >= x0 && s.x < x1 && !rotDe(s.s); }).map(function (s) { return s.s; }).join(" ").trim();
            if (/^about:blank|^\d+\/\d+$|^Aprovado pela|^Emitido no dia|^P.gina:/i.test(t)) continue;
            if (t) val.push(t);
            if (campoK !== "cnaes" && campoK !== "cnae" && val.length) break;
          }
          if (campoK === "cnaes" || campoK === "cnae") {
            var lst = []; val.forEach(function (t) { if (/^\d{2}\.\d{2}-\d-\d{2}\s*-/.test(t) || !lst.length) lst.push(t); else lst[lst.length - 1] += " " + t; });
            lst = lst.filter(function (t) { return !/^\*+$/.test(t) && !/n.o informada/i.test(t); });
            if (campoK === "cnae") { if (!out.cnae && lst[0]) out.cnae = lst[0]; } else lst.forEach(function (t) { if (sec.indexOf(t) < 0) sec.push(t); });
            return;
          }
          var v = val.join(" ").replace(/\s+/g, " ").trim(); if (!v || /^\*+$/.test(v)) return;
          if (!out[campoK]) out[campoK] = v;
        });
      }
    });
    if (sec.length) out.cnaes = sec.join("\n");
    if (!out.cnpj) (itens || []).some(function (it) { var mm = String(it.s || "").match(/\d{2}\.\d{3}\.\d{3}\/\d{4}-\d{2}/); if (mm) out.cnpj = mm[0]; return !!mm; });
    if (out.cnpj) { var m = out.cnpj.match(/\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}/); out.cnpj = m ? fmtCnpj(m[0]) : ""; if (!out.cnpj) delete out.cnpj; }
    if (out.abertura) { var d = out.abertura.match(/\d{2}\/\d{2}\/\d{4}/); if (d) out.abertura = d[0]; else delete out.abertura; }
    if (out.cep) { var c = soDig(out.cep); out.cep = c.length === 8 ? c.slice(0, 5) + "-" + c.slice(5) : out.cep; }
    if (out.natureza) out.natureza = out.natureza.replace(/^\d{3}-\d\s*-\s*/, "");
    if (out.email) out.email = out.email.toLowerCase();
    if (out.uf) out.uf = out.uf.toUpperCase().slice(0, 2);
    ["logradouro", "bairro", "cidade", "situacao", "compl"].forEach(function (k) { if (out[k]) out[k] = titulo(out[k]); });
    if (out.logradouro) out.logradouro = out.logradouro.replace(/^R /, "Rua ").replace(/^Av /, "Avenida ").replace(/^Al /, "Alameda ").replace(/^Pc /, "Praça ").replace(/^Rod /, "Rodovia ").replace(/^Tv /, "Travessa ");
    return out;
  }
  async function lerPdf(arquivo) {
    var m = await import(LIB_PDF); m.GlobalWorkerOptions.workerSrc = LIB_PDF_W;
    var doc = await m.getDocument({ data: await arquivo.arrayBuffer(), isEvalSupported: false }).promise, itens = [];
    for (var i = 1; i <= Math.min(doc.numPages, 4); i++) {
      var tc = await (await doc.getPage(i)).getTextContent();
      tc.items.forEach(function (it) { if (it.str && it.str.trim()) itens.push({ s: it.str, x: it.transform[4], y: it.transform[5], w: it.width, p: i }); });
    }
    return lerItens(itens);
  }

  /* o que já existe em outras telas (orçamento e configuração fiscal) — só preenche o que está VAZIO */
  function deOutrasTelas() {
    var o = {}, e = (lerLista("neg_prop_config").filter(function (x) { return x && x.id === "empresa"; })[0] || {}).valor || {};
    var f = (lerLista("neg_fiscal").filter(function (x) { return x && x.id === "cfg"; })[0] || {}).valor || {};
    function p(k, v) { v = String(v || "").trim(); if (v && !o[k]) o[k] = v; }
    p("razao", e.razao); p("fantasia", e.fantasia); p("cnpj", e.cnpj); p("resp", e.resp); p("tel", e.tel); p("email", e.email); p("site", e.site);
    p("razao", f.razao); p("cnpj", f.cnpj);
    var cid = String(e.cidade || f.municipio || "").trim(), mm = cid.match(/^(.*?)\s*[\/\-–]\s*([A-Za-z]{2})$/);
    if (mm) { p("cidade", mm[1]); p("uf", mm[2].toUpperCase()); } else p("cidade", cid);
    if (o.cnpj) o.cnpj = fmtCnpj(o.cnpj);
    if (String(e.pix || "").trim()) o._pix = { tipo: { cnpj: "cnpj", cpf: "cpf", telefone: "cel", celular: "cel", email: "email", aleatoria: "ale" }[e.pixTipo] || "ale", chave: String(e.pix).trim() };
    return o;
  }

  window.BWCnpj = { dados: dados, salvar: salvar, textoReceb: textoReceb, textoEmpresa: textoEmpresa, pixCopiaCola: pixCopiaCola, crc16: crc16, cnpjValido: cnpjValido, cpfValido: cpfValido,
    fmtCnpj: fmtCnpj, lerItens: lerItens, lerPdf: lerPdf, deOutrasTelas: deOutrasTelas, CAMPOS: CAMPOS };
  if (!$("cjCorpo")) return;

  /* ====================== A TELA ====================== */
  var ABA = "enviar", ENV = { oque: "receb", pix: null, contas: null, valor: "", ref: "", cola: false, cabecalho: true, campos: {}, fone: "" }, LIDO = null, EDIT = null, TXT_MEXIDO = false;
  try { var g = JSON.parse(localStorage.getItem("ui_cnpj_envio") || "null"); if (g) { ENV.oque = g.oque || "receb"; ENV.cola = !!g.cola; ENV.cabecalho = g.cabecalho !== false; ENV.campos = g.campos || {}; } } catch (e) { }
  function guardaEnv() { try { localStorage.setItem("ui_cnpj_envio", JSON.stringify({ oque: ENV.oque, cola: ENV.cola, cabecalho: ENV.cabecalho, campos: ENV.campos })); } catch (e) { } }
  function copiar(t, msg) {
    function fim() { aviso(msg || "✓ Copiado"); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(fim, velho); else velho();
    function velho() { var a = document.createElement("textarea"); a.value = t; a.style.cssText = "position:fixed;left:-999px;top:0"; document.body.appendChild(a); a.select(); try { document.execCommand("copy"); fim(); } catch (e) { aviso("Não deu para copiar", 1); } a.remove(); }
  }

  function abas() {
    var v = dados(), n = v.pix.length + v.contas.length;
    $("cjAbas").innerHTML = [["enviar", "📤 ENVIAR"], ["empresa", "🏢 EMPRESA"], ["receb", "💳 PIX E CONTAS" + (n ? " · " + n : "")]].map(function (a) {
      return '<button type="button" class="bw-btn' + (ABA === a[0] ? " on" : "") + '" data-aba="' + a[0] + '">' + a[1] + "</button>";
    }).join("");
  }
  function cartao(v) {
    if (!temEmpresa(v)) return "";
    var inv = v.cnpj && !cnpjValido(v.cnpj), sit = String(v.situacao || "").trim();
    function l(r, t, larga) { return t ? '<button type="button" class="cj-l' + (larga ? " larga" : "") + '" data-copia="' + esc(t) + '" title="Tocar copia"><small>' + r + "</small><b>" + esc(t) + '</b><i aria-hidden="true">⧉</i></button>' : ""; }
    var e = endereco(v);
    return '<section class="cj-cx cj-cartao" data-bw-card="cnpj"><div class="cj-ct"><div class="cj-selo">CNPJ</div><div class="cj-nome"><b>' + esc(v.razao || v.fantasia) + "</b>" +
      (v.fantasia && v.razao && v.fantasia !== v.razao ? "<span>" + esc(v.fantasia) + "</span>" : "") + "</div>" +
      (sit ? '<span class="tag ' + (/ativa/i.test(sit) ? "up" : "mid") + '">' + esc(sit.toUpperCase()) + "</span>" : "") + "</div>" +
      (inv ? '<p class="cj-al dn">O CNPJ digitado não fecha com os dígitos de conferência — confira o número.</p>' : "") +
      '<div class="cj-linhas">' + l("CNPJ", v.cnpj ? fmtCnpj(v.cnpj) : "") + l("INSCRIÇÃO ESTADUAL", v.ie) + l("INSCRIÇÃO MUNICIPAL", v.im) + l("ABERTURA", v.abertura) + l("PORTE", v.porte) +
      l("TELEFONE", v.tel) + l("WHATSAPP", v.whats) + l("E-MAIL", v.email) + l("ENDEREÇO", e.join(" · "), 1) + l("ATIVIDADE PRINCIPAL", v.cnae, 1) + "</div>" +
      '<p class="cj-nota">Toque em qualquer linha para copiar.</p></section>';
  }

  /* ---------- ENVIAR ---------- */
  function texto() {
    var v = dados(), a = ENV.oque !== "emp" ? textoReceb(v, { pix: ENV.pix, contas: ENV.contas, valor: ENV.valor, ref: ENV.ref, cola: ENV.cola, cabecalho: ENV.oque === "tudo" ? false : ENV.cabecalho }) : "";
    var b = ENV.oque !== "receb" ? textoEmpresa(v, { campos: ENV.campos }) : "";
    return [b, a].filter(Boolean).join("\n\n");
  }
  function telaEnviar() {
    var v = dados(), h = "", temR = v.pix.length + v.contas.length > 0;
    if (!temEmpresa(v) && !temR) {
      return '<section class="cj-cx cj-vazio"><h3>COMECE POR AQUI</h3><p>Guarde aqui os dados da sua empresa e as formas de receber. Depois é só tocar em <b>ENVIAR</b> para mandar a chave Pix, a conta bancária ou o cadastro da empresa pelo WhatsApp.</p>' +
        '<div class="cj-acoes"><button type="button" class="bw-btn pri" data-aba="empresa">🏢 PREENCHER A EMPRESA</button><button type="button" class="bw-btn" data-aba="receb">💳 PÔR PIX E CONTA</button></div></section>';
    }
    if (ENV.pix == null) ENV.pix = v.pix.map(function (p) { return p.id; });
    if (ENV.contas == null) ENV.contas = v.contas.map(function (c) { return c.id; });
    var ops = [["receb", "💰 DADOS PARA RECEBER", "Pix e conta bancária"], ["emp", "🏢 DADOS DA EMPRESA", "Cadastro, nota fiscal"], ["tudo", "📋 TUDO JUNTO", "Empresa + recebimento"]];
    h += '<section class="cj-cx"><h3>O QUE VOCÊ QUER ENVIAR?</h3><div class="cj-ops">' + ops.map(function (o) {
      return '<button type="button" class="cj-op' + (ENV.oque === o[0] ? " sel" : "") + '" data-oque="' + o[0] + '"><b>' + o[1] + "</b><span>" + o[2] + "</span></button>";
    }).join("") + "</div>";
    if (ENV.oque !== "emp") {
      if (!temR) h += '<p class="cj-al mid">Você ainda não pôs chave Pix nem conta. <button type="button" class="cj-link" data-aba="receb">Pôr agora</button></p>';
      else {
        h += "<h4>O QUE VAI</h4><div class=\"cj-cks\">" + v.pix.map(function (p) {
          return '<label class="cj-ck"><input type="checkbox" data-ckpix="' + esc(p.id) + '"' + (ENV.pix.indexOf(p.id) > -1 ? " checked" : "") + "><span><b>Pix · " + esc(tipoPixNome(p.tipo)) + "</b> " + esc(chaveMostra(p)) + (p.banco ? " · " + esc(p.banco) : "") + "</span></label>";
        }).join("") + v.contas.map(function (c) {
          return '<label class="cj-ck"><input type="checkbox" data-ckct="' + esc(c.id) + '"' + (ENV.contas.indexOf(c.id) > -1 ? " checked" : "") + "><span><b>Conta · " + esc(c.banco || "Banco") + "</b> " + esc([c.agencia ? "ag. " + c.agencia : "", c.conta ? "conta " + c.conta : ""].filter(Boolean).join(" · ")) + "</span></label>";
        }).join("") + "</div>" +
          '<div class="cj-grade"><label class="cj-campo"><span>Valor (opcional)</span><input id="cjValor" inputmode="decimal" placeholder="1.500,00" value="' + esc(ENV.valor) + '"></label>' +
          '<label class="cj-campo"><span>Referente a (opcional)</span><input id="cjRef" maxlength="120" placeholder="Evento do dia 20, sinal de 50%…" value="' + esc(ENV.ref) + '"></label></div>' +
          (v.pix.length ? '<label class="cj-ck"><input type="checkbox" id="cjCola"' + (ENV.cola ? " checked" : "") + "><span><b>Incluir o Pix copia e cola</b> — a pessoa cola no app do banco e o valor já vem preenchido (usa a 1ª chave marcada).</span></label>" : "") +
          (ENV.oque === "receb" && temEmpresa(v) ? '<label class="cj-ck"><input type="checkbox" id="cjCab"' + (ENV.cabecalho ? " checked" : "") + "><span>Começar com o nome da empresa e o CNPJ</span></label>" : "");
      }
    }
    if (ENV.oque !== "receb") {
      if (!temEmpresa(v)) h += '<p class="cj-al mid">Os dados da empresa ainda estão vazios. <button type="button" class="cj-link" data-aba="empresa">Preencher agora</button></p>';
      else {
        var cs = [["ie", "Inscrição estadual", v.ie], ["im", "Inscrição municipal", v.im], ["end", "Endereço", endereco(v).length], ["resp", "Responsável", v.resp], ["tel", "Telefone / WhatsApp", v.tel || v.whats], ["email", "E-mail", v.email], ["site", "Site", v.site, 0], ["ativ", "Atividade principal", v.cnae, 0], ["extra", "Porte, natureza e abertura", v.porte || v.natureza || v.abertura, 0]];
        h += "<h4>DA EMPRESA, VAI TAMBÉM</h4><div class=\"cj-cks dois\">" + cs.filter(function (c) { return !!c[2]; }).map(function (c) {
          var on = ENV.campos[c[0]] == null ? c[3] !== 0 : !!ENV.campos[c[0]];
          return '<label class="cj-ck"><input type="checkbox" data-ckemp="' + c[0] + '"' + (on ? " checked" : "") + "><span>" + c[1] + "</span></label>";
        }).join("") + "</div>";
      }
    }
    var t = texto();
    h += "</section>";
    if (t) {
      h += '<section class="cj-cx cj-res"><h3>A MENSAGEM</h3><textarea id="cjTexto" class="cj-texto" rows="' + Math.min(18, Math.max(6, t.split("\n").length + 1)) + '" spellcheck="false" aria-label="Mensagem que será enviada"></textarea>' +
        '<p class="cj-nota">Pode mexer no texto antes de mandar. Nada é enviado sozinho — você escolhe o contato e toca em enviar.</p>' +
        '<label class="cj-campo cj-fone"><span>WhatsApp de quem vai receber (opcional — em branco, você escolhe o contato)</span><input id="cjFone" inputmode="tel" maxlength="24" placeholder="(31) 99999-0000" value="' + esc(ENV.fone) + '"></label>' +
        '<div class="cj-acoes"><button type="button" class="bw-btn pri" id="cjZap">WHATSAPP</button>' + (navigator.share ? '<button type="button" class="bw-btn" id="cjShare">↗ COMPARTILHAR</button>' : "") +
        '<button type="button" class="bw-btn" id="cjCopia">⧉ COPIAR</button></div></section>';
    }
    return h + cartao(v);
  }

  /* ---------- EMPRESA ---------- */
  function telaEmpresa() {
    var v = dados(), h = "", outras = deOutrasTelas(), faltaAlgo = Object.keys(outras).some(function (k) { return k[0] !== "_" && !v[k]; });
    h += '<section class="cj-cx"><h3>PREENCHER MAIS RÁPIDO</h3><div class="cj-acoes" style="margin-top:0">' +
      '<label class="bw-btn pri cj-arq" for="cjPdf">📄 LER O CARTÃO CNPJ (PDF)<input type="file" id="cjPdf" accept="application/pdf,.pdf"></label>' +
      (faltaAlgo ? '<button type="button" class="bw-btn" id="cjPuxar">⇩ PUXAR O QUE JÁ TENHO NO APP</button>' : "") + "</div>" +
      '<p class="cj-nota">O cartão CNPJ é o <b>Comprovante de Inscrição e de Situação Cadastral</b>, que você baixa em PDF no site da Receita Federal. O arquivo é lido aqui no aparelho — não é enviado a lugar nenhum.</p>' +
      '<div id="cjLido"></div></section>';
    GRUPOS.forEach(function (g) {
      h += '<section class="cj-cx"><h3>' + g[1] + '</h3><div class="cj-grade tres">' + CAMPOS.filter(function (c) { return c.g === g[0]; }).map(function (c) {
        var val = v[c.k] == null ? "" : v[c.k], extra = "";
        if (c.k === "cnpj" && val && !cnpjValido(val)) extra = '<small class="cj-erro">Confira: os dígitos não fecham.</small>';
        return '<label class="cj-campo' + (c.largo ? " largo" : "") + '"><span>' + c.r + "</span>" +
          (c.area ? '<textarea data-c="' + c.k + '" rows="4" maxlength="' + c.max + '">' + esc(val) + "</textarea>" :
            '<input data-c="' + c.k + '" maxlength="' + c.max + '"' + (c.modo ? ' inputmode="' + c.modo + '"' : "") + (c.ph ? ' placeholder="' + esc(c.ph) + '"' : "") + ' value="' + esc(val) + '">') + extra + "</label>";
      }).join("") + "</div></section>";
    });
    h += '<p class="cj-nota" style="margin:0 4px 12px">Salva sozinho a cada campo. Fica na sua conta — só você vê.</p>';
    return h;
  }
  function mostraLido() {
    var cx = $("cjLido"); if (!cx) return;
    if (!LIDO) { cx.innerHTML = ""; return; }
    var ks = CAMPOS.filter(function (c) { return LIDO[c.k]; });
    if (!ks.length) { cx.innerHTML = '<p class="cj-al dn">Não achei os dados neste PDF. Use o comprovante de inscrição baixado no site da Receita (não serve foto ou PDF escaneado).</p>'; return; }
    cx.innerHTML = '<div class="cj-lido"><h4>ACHEI ISTO NO CARTÃO — MARQUE O QUE QUER USAR</h4>' + ks.map(function (c) {
      return '<label class="cj-ck"><input type="checkbox" data-lido="' + c.k + '" checked><span><b>' + c.r.replace(/ \(.*\)$/, "") + ":</b> " + esc(String(LIDO[c.k]).split("\n").slice(0, 3).join(" · ")) + (String(LIDO[c.k]).split("\n").length > 3 ? " … (" + String(LIDO[c.k]).split("\n").length + " atividades)" : "") + "</span></label>";
    }).join("") + '<p class="cj-nota">E-mail e telefone do cartão costumam ser os da contabilidade — desmarque se não forem os seus.</p>' +
      '<div class="cj-acoes"><button type="button" class="bw-btn pri" id="cjUsar">✓ USAR ESTES DADOS</button><button type="button" class="bw-btn" id="cjNaoUsar">CANCELAR</button></div></div>';
  }

  /* ---------- PIX E CONTAS ---------- */
  function formPix(p) {
    p = p || { tipo: "cnpj", chave: "", banco: "", titular: "" };
    return '<div class="cj-form" data-form="pix"><div class="cj-grade tres"><label class="cj-campo"><span>Tipo da chave</span><select id="fpTipo">' + PIX_TIPOS.map(function (t) { return '<option value="' + t[0] + '"' + (p.tipo === t[0] ? " selected" : "") + ">" + t[1] + "</option>"; }).join("") + "</select></label>" +
      '<label class="cj-campo"><span>Chave</span><input id="fpChave" maxlength="90" value="' + esc(p.chave) + '"></label>' +
      '<label class="cj-campo"><span>Banco (opcional)</span><input id="fpBanco" maxlength="40" list="cjBancos" value="' + esc(p.banco) + '"></label>' +
      '<label class="cj-campo largo"><span>Titular (opcional — em branco, vale o nome da empresa)</span><input id="fpTit" maxlength="100" value="' + esc(p.titular) + '"></label></div>' +
      '<div class="cj-acoes"><button type="button" class="bw-btn pri" id="fpSalvar">✓ SALVAR A CHAVE</button><button type="button" class="bw-btn" data-cancela="1">CANCELAR</button></div><div class="bw-msg" id="fpMsg"></div></div>';
  }
  function formConta(c) {
    c = c || { banco: "", codigo: "", agencia: "", conta: "", tipo: CONTA_TIPOS[0], titular: "", doc: "" };
    return '<div class="cj-form" data-form="conta"><div class="cj-grade tres"><label class="cj-campo"><span>Banco</span><input id="fcBanco" maxlength="40" list="cjBancos" placeholder="Sicoob, Itaú, Nubank…" value="' + esc(c.banco) + '"></label>' +
      '<label class="cj-campo"><span>Código do banco</span><input id="fcCod" maxlength="6" inputmode="numeric" placeholder="756" value="' + esc(c.codigo) + '"></label>' +
      '<label class="cj-campo"><span>Agência / cooperativa</span><input id="fcAg" maxlength="12" inputmode="numeric" value="' + esc(c.agencia) + '"></label>' +
      '<label class="cj-campo"><span>Conta (com o dígito)</span><input id="fcConta" maxlength="20" inputmode="numeric" value="' + esc(c.conta) + '"></label>' +
      '<label class="cj-campo"><span>Tipo</span><select id="fcTipo">' + CONTA_TIPOS.map(function (t) { return "<option" + (c.tipo === t ? " selected" : "") + ">" + t + "</option>"; }).join("") + "</select></label>" +
      '<label class="cj-campo"><span>CNPJ ou CPF do titular (opcional)</span><input id="fcDoc" maxlength="20" inputmode="numeric" value="' + esc(c.doc) + '"></label>' +
      '<label class="cj-campo largo"><span>Titular (opcional — em branco, vale o nome da empresa)</span><input id="fcTit" maxlength="100" value="' + esc(c.titular) + '"></label></div>' +
      '<div class="cj-acoes"><button type="button" class="bw-btn pri" id="fcSalvar">✓ SALVAR A CONTA</button><button type="button" class="bw-btn" data-cancela="1">CANCELAR</button></div><div class="bw-msg" id="fcMsg"></div></div>';
  }
  function telaReceb() {
    var v = dados(), h = '<datalist id="cjBancos">' + BANCOS.map(function (b) { return '<option value="' + b[1] + '">'; }).join("") + "</datalist>";
    h += '<section class="cj-cx"><h3>CHAVES PIX</h3>' + (v.pix.length ? v.pix.map(function (p) {
      if (EDIT && EDIT.t === "pix" && EDIT.id === p.id) return formPix(p);
      return '<div class="cj-item" data-bw-card="' + esc(p.id) + '"><div class="cj-it"><b>' + esc(tipoPixNome(p.tipo)) + '</b><button type="button" class="cj-mini" data-ed="pix:' + esc(p.id) + '">✎ ALTERAR</button><button type="button" class="cj-mini x" data-del="pix:' + esc(p.id) + '" aria-label="Excluir a chave">✕</button></div>' +
        '<button type="button" class="cj-l larga" data-copia="' + esc(chaveMostra(p)) + '"><small>CHAVE</small><b>' + esc(chaveMostra(p)) + '</b><i aria-hidden="true">⧉</i></button>' +
        (p.banco || p.titular ? '<p class="cj-nota">' + esc([p.banco, p.titular].filter(Boolean).join(" · ")) + "</p>" : "") + "</div>";
    }).join("") : '<p class="cj-nota" style="margin-top:0">Nenhuma chave ainda.</p>') +
      (EDIT && EDIT.t === "pix" && !EDIT.id ? formPix(EDIT.pre) : '<div class="cj-acoes"><button type="button" class="bw-btn pri" data-novo="pix">＋ CHAVE PIX</button>' +
        (v.cnpj && cnpjValido(v.cnpj) && !v.pix.some(function (p) { return p.tipo === "cnpj" && soDig(p.chave) === soDig(v.cnpj); }) ? '<button type="button" class="bw-btn" id="cjPixCnpj">USAR O MEU CNPJ COMO CHAVE</button>' : "") + "</div>") + "</section>";
    h += '<section class="cj-cx"><h3>CONTAS BANCÁRIAS</h3>' + (v.contas.length ? v.contas.map(function (c) {
      if (EDIT && EDIT.t === "conta" && EDIT.id === c.id) return formConta(c);
      return '<div class="cj-item" data-bw-card="' + esc(c.id) + '"><div class="cj-it"><b>' + esc(c.banco || "Banco") + (c.codigo ? " · " + esc(c.codigo) : "") + '</b><button type="button" class="cj-mini" data-ed="conta:' + esc(c.id) + '">✎ ALTERAR</button><button type="button" class="cj-mini x" data-del="conta:' + esc(c.id) + '" aria-label="Excluir a conta">✕</button></div>' +
        '<div class="cj-linhas">' + (c.agencia ? '<button type="button" class="cj-l" data-copia="' + esc(c.agencia) + '"><small>AGÊNCIA</small><b>' + esc(c.agencia) + '</b><i aria-hidden="true">⧉</i></button>' : "") +
        (c.conta ? '<button type="button" class="cj-l" data-copia="' + esc(c.conta) + '"><small>CONTA</small><b>' + esc(c.conta) + '</b><i aria-hidden="true">⧉</i></button>' : "") + "</div>" +
        '<p class="cj-nota">' + esc([c.tipo, c.titular].filter(Boolean).join(" · ")) + "</p></div>";
    }).join("") : '<p class="cj-nota" style="margin-top:0">Nenhuma conta ainda.</p>') +
      (EDIT && EDIT.t === "conta" && !EDIT.id ? formConta() : '<div class="cj-acoes"><button type="button" class="bw-btn pri" data-novo="conta">＋ CONTA BANCÁRIA</button></div>') + "</section>";
    h += '<p class="cj-nota" style="margin:0 4px 12px">Estes dados ficam na sua conta — só você vê. Eles só saem daqui quando você toca em ENVIAR.</p>';
    return h;
  }

  function desenhar() {
    abas();
    $("cjCorpo").innerHTML = ABA === "empresa" ? telaEmpresa() : ABA === "receb" ? telaReceb() : telaEnviar();
    if (ABA === "empresa") mostraLido();
    if (ABA === "enviar") { TXT_MEXIDO = false; var ta = $("cjTexto"); if (ta) ta.value = texto(); }
  }
  function soTexto() { var ta = $("cjTexto"); if (ta && !TXT_MEXIDO) { var t = texto(); ta.value = t; ta.rows = Math.min(18, Math.max(6, t.split("\n").length + 1)); } }
  function msg(id, t) { var m = $(id); if (m) { m.textContent = t; m.style.color = "#ef4444"; } }

  document.addEventListener("click", function (ev) {
    var t = ev.target.closest ? ev.target : null; if (!t) return;
    var b = t.closest("[data-aba]"); if (b) { ABA = b.getAttribute("data-aba"); EDIT = null; desenhar(); window.scrollTo(0, 0); return; }
    b = t.closest("[data-copia]"); if (b) { copiar(b.getAttribute("data-copia")); return; }
    b = t.closest("[data-oque]"); if (b) { ENV.oque = b.getAttribute("data-oque"); guardaEnv(); desenhar(); return; }
    b = t.closest("[data-novo]"); if (b) { EDIT = { t: b.getAttribute("data-novo"), id: "" }; desenhar(); var f = $(EDIT.t === "pix" ? "fpChave" : "fcBanco"); if (f) f.focus(); return; }
    b = t.closest("[data-cancela]"); if (b) { EDIT = null; desenhar(); return; }
    b = t.closest("[data-ed]"); if (b) { var pe = b.getAttribute("data-ed").split(":"); EDIT = { t: pe[0], id: pe[1] }; desenhar(); return; }
    b = t.closest("[data-del]"); if (b) {
      var pd = b.getAttribute("data-del").split(":"), v = dados(), lista = pd[0] === "pix" ? "pix" : "contas";
      if (!confirm(pd[0] === "pix" ? "Excluir esta chave Pix?" : "Excluir esta conta bancária?")) return;
      v[lista] = v[lista].filter(function (x) { return x.id !== pd[1]; }); salvar(v); ENV.pix = ENV.contas = null; desenhar(); aviso("Excluído"); return;
    }
    if (t.id === "cjPixCnpj") { var v1 = dados(); EDIT = { t: "pix", id: "", pre: { tipo: "cnpj", chave: fmtCnpj(v1.cnpj), banco: "", titular: "" } }; desenhar(); return; }
    if (t.id === "fpSalvar") {
      var v2 = dados(), p = { id: (EDIT && EDIT.id) || novoId("px"), tipo: $("fpTipo").value, chave: $("fpChave").value.trim(), banco: $("fpBanco").value.trim(), titular: $("fpTit").value.trim() };
      if (!p.chave) return msg("fpMsg", "Digite a chave.");
      if (p.tipo === "cnpj" && !cnpjValido(p.chave)) return msg("fpMsg", "Este CNPJ não fecha com os dígitos de conferência.");
      if (p.tipo === "cpf" && !cpfValido(p.chave)) return msg("fpMsg", "Este CPF não fecha com os dígitos de conferência.");
      if (p.tipo === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.chave)) return msg("fpMsg", "Confira o e-mail.");
      if (p.tipo === "cel" && soDig(p.chave).replace(/^55/, "").length < 10) return msg("fpMsg", "Digite o celular com o DDD.");
      if (p.tipo === "cnpj") p.chave = fmtCnpj(p.chave); if (p.tipo === "cpf") p.chave = fmtCpf(p.chave);
      var i = v2.pix.findIndex(function (x) { return x.id === p.id; }); if (i > -1) v2.pix[i] = p; else v2.pix.push(p);
      salvar(v2); EDIT = null; ENV.pix = null; desenhar(); aviso("✓ Chave Pix salva"); return;
    }
    if (t.id === "fcSalvar") {
      var v3 = dados(), c = { id: (EDIT && EDIT.id) || novoId("ct"), banco: $("fcBanco").value.trim(), codigo: $("fcCod").value.trim(), agencia: $("fcAg").value.trim(), conta: $("fcConta").value.trim(), tipo: $("fcTipo").value, titular: $("fcTit").value.trim(), doc: $("fcDoc").value.trim() };
      if (!c.banco || !c.conta) return msg("fcMsg", "Preencha pelo menos o banco e a conta.");
      var j = v3.contas.findIndex(function (x) { return x.id === c.id; }); if (j > -1) v3.contas[j] = c; else v3.contas.push(c);
      salvar(v3); EDIT = null; ENV.contas = null; desenhar(); aviso("✓ Conta salva"); return;
    }
    if (t.id === "cjPuxar") {
      var v4 = dados(), o = deOutrasTelas(), n = 0;
      Object.keys(o).forEach(function (k) { if (k[0] !== "_" && !v4[k]) { v4[k] = o[k]; n++; } });
      if (o._pix && !v4.pix.length) { v4.pix.push({ id: novoId("px"), tipo: o._pix.tipo, chave: o._pix.chave, banco: "", titular: "" }); n++; }
      salvar(v4); desenhar(); aviso(n ? "✓ " + n + " dado" + (n > 1 ? "s" : "") + " trazido" + (n > 1 ? "s" : "") : "Nada novo para trazer"); return;
    }
    if (t.id === "cjUsar") {
      var v5 = dados(), n5 = 0;
      document.querySelectorAll("[data-lido]").forEach(function (ck) { if (ck.checked) { v5[ck.getAttribute("data-lido")] = LIDO[ck.getAttribute("data-lido")]; n5++; } });
      salvar(v5); LIDO = null; desenhar(); aviso("✓ " + n5 + " dados do cartão salvos"); return;
    }
    if (t.id === "cjNaoUsar") { LIDO = null; mostraLido(); return; }
    if (t.id === "cjCopia") { copiar($("cjTexto").value, "✓ Mensagem copiada"); return; }
    if (t.id === "cjZap") {
      var d = soDig($("cjFone") ? $("cjFone").value : ""); if (d && d.length <= 11) d = "55" + d;
      window.open("https://wa.me/" + (d || "") + "?text=" + encodeURIComponent($("cjTexto").value), "_blank", "noopener"); return;
    }
    if (t.id === "cjShare") { try { navigator.share({ text: $("cjTexto").value }).catch(function () { }); } catch (e) { copiar($("cjTexto").value, "✓ Mensagem copiada"); } return; }
  });
  document.addEventListener("change", function (ev) {
    var t = ev.target; if (!t || !t.getAttribute) return;
    if (t.id === "cjPdf") {
      var f = t.files && t.files[0]; if (!f) return;
      aviso("⏳ Lendo o cartão…");
      window.BWCnpj.lerPdf(f).then(function (o) { LIDO = o; mostraLido(); if (window.BWAviso && BWAviso.fechar) BWAviso.fechar(); var cx = $("cjLido"); if (cx && cx.scrollIntoView) cx.scrollIntoView({ block: "nearest" }); },
        function () { LIDO = {}; mostraLido(); aviso("Não consegui abrir este PDF", 1); });
      t.value = ""; return;
    }
    var k = t.getAttribute("data-c");
    if (k) {
      var v = dados(), val = t.value.trim();
      if (k === "cnpj") { val = fmtCnpj(val); t.value = val; }
      if (k === "uf") { val = val.toUpperCase(); t.value = val; }
      if (v[k] === val || (!v[k] && !val)) return;
      v[k] = val; salvar(v); abas(); aviso("✓ Salvo");
      if (k === "cnpj") { var lb = t.closest("label"), er = lb.querySelector(".cj-erro"); if (er) er.remove(); if (val && !cnpjValido(val)) lb.insertAdjacentHTML("beforeend", '<small class="cj-erro">Confira: os dígitos não fecham.</small>'); }
      return;
    }
    if (t.hasAttribute("data-ckpix") || t.hasAttribute("data-ckct")) {
      var lista = t.hasAttribute("data-ckpix") ? "pix" : "contas", id = t.getAttribute("data-ckpix") || t.getAttribute("data-ckct");
      ENV[lista] = ENV[lista].filter(function (x) { return x !== id; }); if (t.checked) ENV[lista].push(id);
      TXT_MEXIDO = false; soTexto(); return;
    }
    if (t.hasAttribute("data-ckemp")) { ENV.campos[t.getAttribute("data-ckemp")] = t.checked; guardaEnv(); TXT_MEXIDO = false; soTexto(); return; }
    if (t.id === "cjCola") { ENV.cola = t.checked; guardaEnv(); TXT_MEXIDO = false; soTexto(); return; }
    if (t.id === "cjCab") { ENV.cabecalho = t.checked; guardaEnv(); TXT_MEXIDO = false; soTexto(); return; }
  });
  document.addEventListener("input", function (ev) {
    var t = ev.target; if (!t) return;
    if (t.id === "cjValor") { ENV.valor = t.value; TXT_MEXIDO = false; soTexto(); }
    else if (t.id === "cjRef") { ENV.ref = t.value; TXT_MEXIDO = false; soTexto(); }
    else if (t.id === "cjFone") ENV.fone = t.value;
    else if (t.id === "cjTexto") TXT_MEXIDO = true;
    else if (t.id === "fcBanco") { var b = BANCOS.filter(function (x) { return x[1].toLowerCase() === t.value.trim().toLowerCase(); })[0]; if (b && $("fcCod") && !$("fcCod").value) $("fcCod").value = b[0]; }
  });
  /* a sincronia trouxe dados de outro aparelho: redesenha (sem atrapalhar quem está digitando) */
  window.addEventListener("bw-dados", function () { var a = document.activeElement; if (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName)) return; desenhar(); });

  var v0 = dados(); if (/[?&]aba=(empresa|receb|enviar)/.test(location.search)) ABA = RegExp.$1; else if (!temEmpresa(v0) && !(v0.pix.length + v0.contas.length)) ABA = "enviar";
  desenhar();
})();
