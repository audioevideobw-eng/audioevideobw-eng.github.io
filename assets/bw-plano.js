/* MEU PLANO + VOUCHER (11/12/2026, Claude — pedido do dono: "o usuário pode alimentar com voucher o período de utilização PRO, como um
   cartão da Play Store"). Mostra o plano da conta (FREE/PRO e até quando) e ativa um voucher: o código vai para a função bw_voucher_usar
   do banco, que confere, marca como usado e SOMA os dias no PRO. Nada é decidido aqui no navegador. Não guarda nada no aparelho. */
(function () {
  "use strict";
  var cx = document.getElementById("cfgPlano"); if (!cx) return;
  var $ = function (id) { return document.getElementById(id); };
  var ERROS = { CODIGO_INVALIDO: "Não achei esse código. Confira as letras e os números.", JA_USADO: "Esse voucher já foi usado.",
    VENCIDO: "O prazo para ativar esse voucher acabou.", MUITAS_TENTATIVAS: "Muitas tentativas. Espere uma hora e tente de novo.",
    JA_SEM_PRAZO: "Sua conta já é PRO sem prazo — guarde o voucher, ele não foi usado.", SEM_LOGIN: "Entre na sua conta para ativar." };
  function dataBR(d) { var p = String(d || "").slice(0, 10).split("-"); return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : ""; }
  function diasAte(d) { var p = String(d).slice(0, 10).split("-"), a = new Date(+p[0], +p[1] - 1, +p[2]), h = new Date(); h = new Date(h.getFullYear(), h.getMonth(), h.getDate()); return Math.round((a - h) / 864e5); }
  function sb() { return window.BWSync && BWSync.cliente && BWSync.cliente(); }
  function msg(t, ok) { var m = $("plvMsg"); m.textContent = t || ""; m.hidden = !t; m.className = "bw-msg" + (t ? (ok ? " ok" : " erro") : ""); }
  function formatar(v) { v = String(v || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 14); var r = v.slice(0, 2); for (var i = 2; i < v.length; i += 4) r += "-" + v.slice(i, i + 4); return r; }

  async function mostrar() {
    var c = sb(), s = null; try { s = c ? (await c.auth.getSession()).data.session : null; } catch (e) { }
    if (!s) { $("plvSelo").textContent = "VISITANTE"; $("plvTxt").textContent = "Entre na sua conta para ver o seu plano e ativar um voucher."; $("plvForm").hidden = true; return; }
    $("plvForm").hidden = false;
    try {
      var r = await c.rpc("bw_plano_meu"), p = r.data || {};
      if (r.error) throw r.error;
      var pro = p.plano === "pro";
      $("plvSelo").textContent = pro ? "BW SMART · PRO" : "FREE"; $("plvSelo").classList.toggle("pro", pro);
      if (pro && p.ate) { var n = diasAte(p.ate); $("plvTxt").textContent = "PRO até " + dataBR(p.ate) + (n >= 0 ? " · " + (n === 0 ? "termina hoje" : n === 1 ? "falta 1 dia" : "faltam " + n + " dias") : "") + ". Um voucher novo soma os dias no fim desse prazo."; }
      else if (pro) $("plvTxt").textContent = "PRO sem prazo.";
      else $("plvTxt").textContent = "Plano grátis: o assistente responde até 30 pedidos por dia. Com o PRO são 300 por dia e a IA mais forte nos pedidos maiores.";
      /* 13/12: presente de 7 dias (o botão abre a animação do layout.js; some depois de aberto) */
      var pr = $("plvPresente");
      if (!pr) { pr = document.createElement("button"); pr.type = "button"; pr.id = "plvPresente"; pr.className = "cfg-bt"; pr.style.marginTop = "12px"; pr.onclick = function () { if (window.bwPresente) window.bwPresente(); }; $("plvForm").appendChild(pr); }
      pr.hidden = p.presente !== "novo"; pr.textContent = "🎁 ABRIR MEU PRESENTE: 7 DIAS DE PRO";
    } catch (e) { $("plvSelo").textContent = "—"; $("plvTxt").textContent = "Não consegui ler o seu plano agora. Tente de novo em instantes."; }
  }

  var campo = $("plvCodigo"), bt = $("plvAtivar");
  campo.addEventListener("input", function () { var f = formatar(this.value); if (f !== this.value) this.value = f; msg(""); });
  campo.addEventListener("keydown", function (e) { if (e.key === "Enter") bt.click(); });
  bt.addEventListener("click", async function () {
    var v = formatar(campo.value);
    if (v.length < 17) return msg("O código tem este formato: BW-XXXX-XXXX-XXXX.");
    var c = sb(); if (!c) return msg("Sem conexão com a conta agora.");
    bt.disabled = true; msg("");
    try {
      var r = await c.rpc("bw_voucher_usar", { p_codigo: v });
      if (r.error) throw r.error;
      var d = r.data || {};
      if (!d.ok) return msg(ERROS[d.erro] || "Não deu para ativar agora.");
      campo.value = ""; msg("✓ Voucher ativado: +" + d.dias + " dias de PRO. Vale até " + dataBR(d.ate) + ".", true);
      if (window.BWAviso) BWAviso("✓ PRO ativado até " + dataBR(d.ate));
      mostrar();
    } catch (e) { msg(/bw_voucher_usar|schema cache|404/i.test((e && e.message) || "") ? "Os vouchers ainda estão sendo ativados na plataforma. Tente mais tarde." : "Não deu para ativar agora. Confira a internet e tente de novo."); }
    finally { bt.disabled = false; }
  });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mostrar); else mostrar();
  window.BWPlano = { mostrar: mostrar, formatar: formatar };
})();
