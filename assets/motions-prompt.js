/* MOTIONS COM PROMPT (14/12/2026): vitrine dos motions da biblioteca bw-motions-lib.js, cada um com o prompt para pedir a uma IA,
   onde fazer e como juntar com o vídeo da pessoa. Só desenha na tela: nada é enviado nem gravado. */
(function () {
  var V = window.BWMotionsVitrine; if (!V) return; var L = V.lista, $ = function (id) { return document.getElementById(id); };
  var DPR = Math.min(2, window.devicePixelRatio || 1), alvos = [], filtro = "", t0 = performance.now();
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return {"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;"}[c]; }); }
  var DICA = {"Motion blur": "rastro de movimento (motion blur) feito com várias cópias apagando atrás do objeto", "Recuo de câmera": "câmera se afastando (pullback) com transformação de escala no tempo", "Parallax": "camadas em velocidades diferentes (parallax) para dar profundidade",
    "Passa do ponto": "curva de movimento que passa do ponto e volta (overshoot / mola)", "Cascata": "cada peça entra com um pequeno atraso em relação à anterior (stagger)", "Glow": "brilho em volta (glow) com sombra colorida", "Peso e gravidade": "física simples: queda acelerada, quique e assentamento"};
  function prompt(m) {
    return "Crie uma animação em HTML com canvas 2D, num arquivo só e sem bibliotecas de fora.\n" +
      "Formato vertical 1080×1920 (9:16), " + m.dur + " segundos em laço, 30 quadros por segundo.\n" +
      "Fundo liso #0E1116 e cor de destaque azul neon #1FB6FF.\n\n" +
      "Efeito: " + m.nome + ". " + m.frase + "\n" + (DICA[m.fam] ? "Técnica: " + DICA[m.fam] + ".\n" : "") +
      "No lugar do cartão, use: [SEU TEXTO, SUA LOGO OU SUA FOTO].\n\n" +
      "Regras: cada quadro depende só do tempo t (uma função desenhar(t)), para eu poder gravar em vídeo;\n" +
      "deixe uma constante FUNDO no começo do código, para eu trocar o fundo por verde #00FF00 quando quiser recortar;\n" +
      "textos em português, letra grande e legível no celular.";
  }
  function onde(m) {
    return '<ol><li><b>Pronto, sem IA:</b> <a href="video.html">Editor de vídeo</a> → aba <b>Elementos</b> → <b>Efeitos de tela</b> → toque em “' + esc(m.nome) + '”.</li>' +
      '<li><b>Com IA:</b> copie o prompt, cole no Claude ou no ChatGPT e peça o arquivo .html. Troque o que está entre [colchetes].</li>' +
      '<li><b>Virar vídeo:</b> no app BW do computador, use <b>Animação por código</b> com fundo verde ou transparente.</li>' +
      '<li><b>Juntar com você:</b> no editor de vídeo, importe o seu vídeo e o motion, ponha o motion por cima e ligue o <b>Chroma key</b> se ele tiver fundo verde.</li></ol>';
  }
  function canvasDe(m) { var cv = document.createElement("canvas"); alvos.push({m: m, cv: cv, c: cv.getContext("2d")}); return cv; }
  function cartao(m) { var d = document.createElement("article"); d.className = "mp-card"; d.dataset.id = m.id; d.appendChild(canvasDe(m));
    var i = document.createElement("div"); i.className = "mp-in"; i.innerHTML = "<em>" + esc(m.fam.toUpperCase()) + "</em><b>" + esc(m.nome) + "</b><p>" + esc(m.frase) + "</p>" +
      '<div class="mp-bts"><button class="mp-bt pri" type="button" data-copiar>⧉ COPIAR PROMPT</button><a class="mp-bt" href="video.html?motion=vt-' + encodeURIComponent(m.id) + '">USAR NO EDITOR</a></div>' +
      "<details><summary>VER O PROMPT</summary><pre>" + esc(prompt(m)) + "</pre></details><details><summary>ONDE E COMO FAZER</summary>" + onde(m) + "</details>"; d.appendChild(i); return d; }
  function desenharLista() { var car = $("mpCar"), gr = $("mpGrade"); alvos = []; car.innerHTML = ""; gr.innerHTML = "";
    var ls = L.filter(function (m) { return !filtro || m.fam === filtro; }); ls.forEach(function (m) { car.appendChild(cartao(m)); });
    L.forEach(function (m) { var b = document.createElement("button"); b.type = "button"; b.className = "mp-mini"; b.dataset.ir = m.id; b.appendChild(canvasDe(m)); b.insertAdjacentHTML("beforeend", "<span><small>" + esc(m.fam.toUpperCase()) + "</small>" + esc(m.nome) + "</span>"); gr.appendChild(b); });
    $("mpConta").textContent = ls.length + " motions" + (filtro ? " em " + filtro : "") + " · " + L.length + " no total"; meio(); }
  function chips() { var fams = []; L.forEach(function (m) { if (fams.indexOf(m.fam) < 0) fams.push(m.fam); });
    $("mpChips").innerHTML = ['<button class="mp-chip on" type="button" data-f="">TODOS</button>'].concat(fams.map(function (f) { return '<button class="mp-chip" type="button" data-f="' + esc(f) + '">' + esc(f.toUpperCase()) + "</button>"; })).join("");
    $("mpChips").addEventListener("click", function (e) { var b = e.target.closest("[data-f]"); if (!b) return; filtro = b.dataset.f; [].forEach.call($("mpChips").children, function (c) { c.classList.toggle("on", c === b); }); desenharLista(); $("mpCar").scrollLeft = 0; }); }
  function meio() { var car = $("mpCar"), r = car.getBoundingClientRect(), cx = r.left + r.width / 2, best = null, bd = 1e9; [].forEach.call(car.children, function (c) { var q = c.getBoundingClientRect(), d = Math.abs(q.left + q.width / 2 - cx); if (d < bd) { bd = d; best = c; } }); [].forEach.call(car.children, function (c) { c.classList.toggle("meio", c === best); }); }
  function andar(n) { var car = $("mpCar"), c = car.querySelector(".mp-card"); if (c) car.scrollBy({left: n * (c.getBoundingClientRect().width + 18), behavior: "smooth"}); }
  document.addEventListener("click", function (e) {
    var cp = e.target.closest("[data-copiar]"); if (cp) { var id = cp.closest(".mp-card").dataset.id, m = L.filter(function (q) { return q.id === id; })[0], txt = prompt(m);
      (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { if (window.BWAviso) BWAviso("✓ Prompt copiado"); }, function () { if (window.BWAviso) BWAviso.erro("Não deu para copiar: abra VER O PROMPT e copie"); }); return; }
    var ir = e.target.closest("[data-ir]"); if (ir) { filtro = ""; [].forEach.call($("mpChips").children, function (c) { c.classList.toggle("on", !c.dataset.f); }); desenharLista(); var alvo = $("mpCar").querySelector('[data-id="' + ir.dataset.ir + '"]'); if (alvo) { window.scrollTo({top: 0, behavior: "smooth"}); alvo.scrollIntoView({behavior: "smooth", inline: "center", block: "nearest"}); } } });
  $("mpAnt").onclick = function () { andar(-1); }; $("mpProx").onclick = function () { andar(1); };
  $("mpCar").addEventListener("scroll", function () { clearTimeout(meio.t); meio.t = setTimeout(meio, 60); }, {passive: true});
  $("mpCar").addEventListener("keydown", function (e) { if (e.key === "ArrowRight") andar(1); if (e.key === "ArrowLeft") andar(-1); });
  var quieto = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var ultQ = 0;
  function quadro(now) { var s = window.__mpT != null ? window.__mpT : (now - t0) / 1000;
    if (window.__mpT == null && now - ultQ < 33) { requestAnimationFrame(quadro); return; } ultQ = now;   /* 14/12: 30 quadros por segundo (era 60, em dezenas de cartões) */
    if (!document.hidden) alvos.forEach(function (a) { var r = a.cv.getBoundingClientRect(); if (!r.width || r.right < 0 || r.left > innerWidth || r.bottom < 0 || r.top > innerHeight) return;
      var W = Math.round(r.width * DPR), H = Math.round(r.height * DPR); if (a.cv.width !== W || a.cv.height !== H) { a.cv.width = W; a.cv.height = H; }
      a.c.setTransform(DPR, 0, 0, DPR, 0, 0); a.c.save(); try { a.m.f(a.c, r.width, r.height, quieto ? a.m.dur * 0.7 : s % a.m.dur); } catch (e) {} a.c.restore(); });
    if (window.__mpT == null) requestAnimationFrame(quadro); }
  chips(); desenharLista(); requestAnimationFrame(quadro);
})();
