/* BOAS-VINDAS DA BW ACADEMIA (25/12/2026, pedido do dono): nas páginas com aula, o vídeo no alto, logo abaixo o bloco
   "Seu negócio inteiro num app só" e só depois os materiais e as aulas. Só desenha: não usa login, não grava nada, não chama a internet. */
(function () {
  "use strict";
  var TELAS = [["tela-01", "Seu negócio num app só, com um assistente"], ["tela-03", "Painel da empresa e da casa"], ["tela-04", "Clientes e vendas organizados"],
    ["tela-05", "Carrossel e colagens para postar"], ["tela-06", "Vídeo com IA"], ["tela-07", "Fotos melhores em um toque"], ["tela-08", "Foto vira PDF"], ["tela-02", "Todos os apps num só lugar"]];

  function botoes(criar) {
    return (criar ? '<a class="bv-bt pri bv-criar" href="login.html?app=academia&amp;volta=academia.html">CRIAR MINHA CONTA</a>' : "") +
      '<a class="bv-bt" href="downloads.html">BAIXAR O APP</a>';
  }

  /* O vídeo toca sozinho, mudo e em repetição (a legenda está no próprio vídeo); o botão volta do começo com som. */
  function video() {
    return '<section class="bv"><div class="bv-tela"><video src="materiais/boas-vindas.mp4" poster="materiais/boas-vindas.jpg" autoplay muted loop playsinline preload="auto" aria-label="Vídeo de boas-vindas da BW Academia IA"></video></div>' +
      '<div class="bv-bts"><button class="bv-bt pri bv-som" type="button">🔊 Tocar com som</button><a class="bv-bt" href="downloads.html">⬇ Baixar o app da BW</a></div></section>';
  }

  function ligar(raiz) {
    var v = raiz && raiz.querySelector(".bv video"); if (!v) return;
    var som = raiz.querySelector(".bv-som");
    function tocar() { var p = v.play(); if (p && p.catch) p.catch(function () { v.controls = true; }); }
    v.muted = true; tocar();
    som.addEventListener("click", function () { v.muted = false; v.loop = false; v.controls = true; v.currentTime = 0; som.hidden = true; tocar(); });
  }

  function app(criar) {
    return '<section class="bv-app"><div><small>FEITO PELA BRIGHTWAY</small><h2>Seu negócio inteiro num app só</h2>' +
      '<p>Gestão, criação e documentos com um assistente que entende o que você pede. Você confere e confirma cada lançamento.</p>' +
      '<ul><li>💼 Lançamentos, eventos, orçamentos e painel da empresa</li><li>🎬 Vídeo, fotos, colagens e Reels</li><li>📄 PDF, leitor de contas e assinatura</li><li>🎓 BW Academia: aulas abertas sobre IA</li></ul>' +
      '<div class="bv-bts">' + botoes(criar) + '</div></div>' +
      '<div class="bv-telas" tabindex="0" aria-label="Telas reais do app">' + TELAS.map(function (t) {
        return '<figure><img src="assets/vitrine/' + t[0] + '.webp" alt="' + t[1] + '" loading="lazy" width="540" height="960"><figcaption>' + t[1] + '</figcaption></figure>';
      }).join("") + '</div></section>';
  }

  window.BWBoas = { video: video, ligar: ligar, app: app };
  /* página que só reserva o lugar (academia.html) */
  var lugar = document.getElementById("bwBoas");
  if (lugar) { lugar.innerHTML = video() + app(true); ligar(lugar); }
})();
