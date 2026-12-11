/* CONEXÕES — lançar o cachê recebido nas contas de QUEM RECEBEU (11/12/2026).
   Só no aparelho, só com o toque da pessoa: Minha empresa (neg_fluxo, Entrada) ou Minha casa (casa_orcamento, Receita).
   id "cx_<cartão>" = o mesmo cachê nunca entra duas vezes; lançamento feito à mão antes pode ser LIGADO ao cachê (cxRef) em vez de duplicar.
   Data = a do trabalho (ou hoje, se o trabalho ainda vai acontecer). Grava com BWSync.antesDeSalvar (sobe para a conta dela).
   Nada de rede aqui (vigia 7.8cx). */
(function () {
  "use strict";
  var K = { pj: "neg_fluxo", pf: "casa_orcamento" };
  function ler(k) { try { var o = JSON.parse(localStorage.getItem("bw_" + k + "_v1") || "null"); var v = o && o.value !== undefined ? o.value : o; return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function gravar(k, v) {
    try { if (window.BWSync && typeof BWSync.antesDeSalvar === "function") BWSync.antesDeSalvar(k, 1, v); } catch (e) {}
    try { localStorage.setItem("bw_" + k + "_v1", JSON.stringify(v)); } catch (e) { return false; }
    try { window.dispatchEvent(new CustomEvent("bw-dados", { detail: { chave: k } })); } catch (e) {}
    return true;
  }
  function n(x) { return window.__bwNum ? __bwNum(x) : parseFloat(String(x).replace(/\./g, "").replace(",", ".")) || 0; }
  function vale(onde, x) { return onde === "pj" ? n(x.c2) : n(x.c3); }
  function dataDo(onde, x) { return String((onde === "pj" ? x.c0 : (x.data || x.c4)) || "").slice(0, 10); }
  /* onde está o lançamento deste cachê (feito pelo botão ou ligado a um feito à mão) */
  function achar(id) {
    var alvo = "cx_" + id;
    for (var o in K) { var l = ler(K[o]); for (var j = 0; j < l.length; j++) { var x = l[j]; if (x && (x.id === alvo || x.cxRef === String(id))) return { onde: o, k: K[o], lista: l, j: j, x: x }; } }
    return null;
  }
  function ja(id) { return !!achar(id); }
  function quando(i, hoje) { var d = String((i.dados && (i.dados.pagoEm || i.dados.data)) || "").slice(0, 10); return /^\d{4}-\d\d-\d\d$/.test(d) && d <= hoje ? d : hoje; }
  function marca(x, i, val) { x.cxRef = String(i.id); x.cxVal = val; x.cxEmp = String(i.empresa || "").slice(0, 60); x.cxEv = String((i.dados && i.dados.evento) || "").slice(0, 90); x.cxData = String((i.dados && i.dados.data) || "").slice(0, 10); return x; }
  function lancar(i, onde, v, hoje) {
    if (onde !== "pj" && onde !== "pf") throw new Error("ONDE");
    if (ja(i.id)) return "ja";
    if (!(v > 0)) throw new Error("SEM_VALOR");
    var d = quando(i, hoje), val = String(Math.round(v * 100) / 100), desc = "Cachê — " + String((i.dados && i.dados.evento) || "trabalho").slice(0, 90) + " (" + String(i.empresa || "conexão").slice(0, 60) + ")";
    if (onde === "pj") { var f = ler("neg_fluxo"); f.push(marca({ id: "cx_" + i.id, c0: d, c1: "Entrada", c2: val, c3: desc, origem: "conexoes" }, i, val)); gravar("neg_fluxo", f); }
    else { var o = ler("casa_orcamento"); o.push(marca({ id: "cx_" + i.id, c0: desc, c1: "Trabalho", c2: "Receita", c3: val, c4: d.slice(0, 7), data: d, origem: "conexoes" }, i, val)); gravar("casa_orcamento", o); }
    return "ok";
  }
  /* lançamento feito À MÃO que parece ser este cachê (mesmo valor, até 25 dias da data do trabalho, sem ligação) */
  function parecido(i, v, hoje) {
    if (!(v > 0)) return null;
    var base = new Date(quando(i, hoje) + "T12:00:00").getTime();
    for (var o in K) { var l = ler(K[o]);
      for (var j = 0; j < l.length; j++) { var x = l[j]; if (!x || x.cxRef || x.origem === "conexoes") continue;
        if (o === "pj" ? x.c1 !== "Entrada" : x.c2 !== "Receita") continue;
        if (Math.abs(vale(o, x) - v) > 0.009) continue;
        var dt = dataDo(o, x); if (!dt) continue; if (dt.length === 7) dt += "-15";
        if (Math.abs(new Date(dt + "T12:00:00").getTime() - base) > 25 * 864e5) continue;
        return { onde: o, id: x.id, desc: String((o === "pj" ? x.c3 : x.c0) || "").slice(0, 80), data: dataDo(o, x), valor: vale(o, x) }; } }
    return null;
  }
  function ligar(i, onde, idEntrada) {
    if (ja(i.id)) return "ja";
    var l = ler(K[onde] || ""), x = l.filter(function (y) { return y && y.id === idEntrada; })[0]; if (!x) throw new Error("NAO_ACHEI");
    marca(x, i, String(vale(onde, x))); gravar(K[onde], l); return "ok";
  }
  function info(id) { var a = achar(id); return a ? { onde: a.onde, valor: vale(a.onde, a.x), botao: a.x.origem === "conexoes", data: dataDo(a.onde, a.x) } : null; }
  function valor(id) { var a = achar(id); return a ? vale(a.onde, a.x) : null; }
  function atualizar(id, v) { var a = achar(id); if (!a || !(v > 0)) return false; var val = String(Math.round(v * 100) / 100);
    if (a.onde === "pj") a.x.c2 = val; else a.x.c3 = val; a.x.cxVal = val; gravar(a.k, a.lista); return true; }
  /* feito pelo botão → sai; feito à mão e ligado → só desliga (o lançamento dela fica) */
  function remover(id) { var a = achar(id); if (!a) return "";
    if (a.x.origem === "conexoes") { a.lista.splice(a.j, 1); gravar(a.k, a.lista); return "removido"; }
    delete a.x.cxRef; delete a.x.cxVal; delete a.x.cxEmp; delete a.x.cxEv; delete a.x.cxData; gravar(a.k, a.lista); return "desligado"; }
  function mover(id, onde) { var a = achar(id); if (!a || a.onde === onde || a.x.origem !== "conexoes" || !K[onde]) return false;
    var x = a.x, v = vale(a.onde, x), d = dataDo(a.onde, x), desc = a.onde === "pj" ? x.c3 : x.c0, val = String(Math.round(v * 100) / 100);
    var nv = onde === "pj" ? { id: x.id, c0: d, c1: "Entrada", c2: val, c3: desc, origem: "conexoes" } : { id: x.id, c0: desc, c1: "Trabalho", c2: "Receita", c3: val, c4: d.slice(0, 7), data: d, origem: "conexoes" };
    ["cxRef", "cxVal", "cxEmp", "cxEv", "cxData"].forEach(function (c) { if (x[c] != null) nv[c] = x[c]; });
    var dest = ler(K[onde]); dest.push(nv); gravar(K[onde], dest);   /* cria no destino e SÓ ENTÃO apaga a origem (regra 97) */
    a.lista.splice(a.j, 1); gravar(a.k, a.lista); return true; }
  /* tudo o que ela já lançou de conexões — fica mesmo depois que a conexão acaba (histórico privado dela) */
  function lista() { var out = []; for (var o in K) ler(K[o]).forEach(function (x) { if (x && x.cxRef) out.push({ ref: x.cxRef, onde: o, valor: vale(o, x), data: x.cxData || dataDo(o, x), empresa: x.cxEmp || "", evento: x.cxEv || "" }); }); return out; }
  window.BWConexoesLancar = { ja: ja, lancar: lancar, valor: valor, parecido: parecido, ligar: ligar, info: info, atualizar: atualizar, remover: remover, mover: mover, lista: lista };
})();
