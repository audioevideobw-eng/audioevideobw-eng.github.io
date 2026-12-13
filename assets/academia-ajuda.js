/* BW ACADEMIA IA — "Pergunte para a IA da BW" (13/12/2026). A ÚNICA saída da Academia para a internet: a Edge Function bw-ia,
   só com a pessoa logada (limite diário da conta, FREE/PRO), levando o texto da AULA (catálogo público) e a pergunta — nada da conta dela. */
(function () {
  "use strict";
  var FN = "https://zdtnetplvdonogmdvarx.supabase.co/functions/v1/bw-ia";
  var KEY = "sb_publishable_qJ2mIx1hcn_ZH75-yxJiDA_OI-EHyIU";
  var ERROS = { sem_login: "Entre na sua conta para perguntar à IA.", limite: "O limite diário de IA da sua conta acabou. Amanhã libera de novo — as dúvidas comuns acima continuam valendo.",
    ocupada: "A IA está ocupada agora. Tente em alguns segundos.", rede: "Sem internet agora." };
  function limpa(t) { return String(t || "").replace(/\*\*|__|#{1,6}\s?|`/g, "").trim(); }
  async function perguntar(aula, trilha, pergunta) {
    var s = null;
    try { var c = window.BWSync && BWSync.cliente(); var r0 = c ? await c.auth.getSession() : null; s = r0 && r0.data && r0.data.session; } catch (e) { }
    if (!s) return { erro: ERROS.sem_login };
    var ctx = "AULA: " + aula.t + "\nRESUMO: " + (aula.r || "") + "\nTEXTO: " + (aula.x || []).join(" ") +
      (aula.ps ? "\nPASSOS NO APP: " + aula.ps.join(" → ") : "") + (aula.app ? "\nAPP DA AULA: " + aula.app[0] : "");
    var sistema = "Você é o tutor da BW Academia IA, dentro do app Brightway. Responda em português do Brasil, simples e direto, para quem está começando: " +
      "no máximo 6 frases curtas ou 5 passos numerados, sem markdown. Use só o que está no contexto da aula e conhecimento geral de IA; " +
      "não invente botões, recursos ou preços do app nem de outras IAs. Nada no app é automático: a pessoa confirma cada envio ou lançamento. " +
      "Se não souber, diga que não sabe e sugira escrever para brightwayhubpro@gmail.com. Nunca peça senha, cartão ou documento.\n\nCONTEXTO\n" + ctx.slice(0, 3500);
    try {
      var r = await fetch(FN, { method: "POST", headers: { "Content-Type": "application/json", "Authorization": "Bearer " + s.access_token, "apikey": KEY },
        body: JSON.stringify({ sistema: sistema, pedido: String(pergunta).slice(0, 600), max: 450, nivel: "rapido" }) });
      var j = await r.json().catch(function () { return {}; });
      if (!r.ok) return { erro: ERROS[j.erro] || ("A IA não respondeu agora (" + (j.erro || r.status) + ").") };
      return { texto: limpa(j.texto) || "", modelo: j.modelo };
    } catch (e) { return { erro: ERROS.rede }; }
  }
  window.BWAcademiaAjuda = { perguntar: perguntar };
})();
