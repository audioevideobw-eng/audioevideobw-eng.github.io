/* CONEXÕES — lançar o cachê recebido nas contas de QUEM RECEBEU (11/12/2026).
   Só no aparelho, só com o toque da pessoa: Minha empresa (neg_fluxo, Entrada) ou Minha casa (casa_orcamento, Receita).
   id "cx_<cartão>" = o mesmo cachê nunca entra duas vezes. Grava com BWSync.antesDeSalvar (sobe para a conta dela). Nada de rede aqui (vigia 7.8cx). */
(function () {
  "use strict";
  function ler(k) { try { var o = JSON.parse(localStorage.getItem("bw_" + k + "_v1") || "null"); var v = o && o.value !== undefined ? o.value : o; return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function gravar(k, v) {
    try { if (window.BWSync && typeof BWSync.antesDeSalvar === "function") BWSync.antesDeSalvar(k, 1, v); } catch (e) {}
    try { localStorage.setItem("bw_" + k + "_v1", JSON.stringify(v)); } catch (e) { return false; }
    try { window.dispatchEvent(new CustomEvent("bw-dados", { detail: { chave: k } })); } catch (e) {}
    return true;
  }
  function ja(id) { var k = "cx_" + id; return ler("neg_fluxo").some(function (x) { return x && x.id === k; }) || ler("casa_orcamento").some(function (x) { return x && x.id === k; }); }
  function lancar(i, onde, v, d) {
    if (onde !== "pj" && onde !== "pf") throw new Error("ONDE");
    if (ja(i.id)) return "ja";
    if (!(v > 0)) throw new Error("SEM_VALOR");
    var val = String(Math.round(v * 100) / 100), desc = "Cachê — " + String((i.dados && i.dados.evento) || "trabalho").slice(0, 90) + " (" + String(i.empresa || "conexão").slice(0, 60) + ")";
    if (onde === "pj") { var f = ler("neg_fluxo"); f.push({ id: "cx_" + i.id, c0: d, c1: "Entrada", c2: val, c3: desc, origem: "conexoes" }); gravar("neg_fluxo", f); }
    else { var o = ler("casa_orcamento"); o.push({ id: "cx_" + i.id, c0: desc, c1: "Trabalho", c2: "Receita", c3: val, c4: d.slice(0, 7), data: d, origem: "conexoes" }); gravar("casa_orcamento", o); }
    return "ok";
  }
  /* valor que a pessoa lançou (para quando a empresa não mostra o valor do cachê) */
  function valor(id) { var k = "cx_" + id, n = function (x) { return window.__bwNum ? __bwNum(x) : parseFloat(x) || 0; };
    var f = ler("neg_fluxo").filter(function (x) { return x && x.id === k; })[0]; if (f) return n(f.c2);
    var o = ler("casa_orcamento").filter(function (x) { return x && x.id === k; })[0]; return o ? n(o.c3) : null; }
  window.BWConexoesLancar = { ja: ja, lancar: lancar, valor: valor };
})();
