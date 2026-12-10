/* 10/12 (dono, print do iPhone): na página principal, 4 LUGARES DE APP no pé do quadro do robô. Cada lugar começa vazio (＋);
   a pessoa toca, escolhe o app e ele fica ali como botão de acesso rápido. Tocar no app abre; o lápis (ou segurar / botão direito) troca ou tira.
   A escolha é do APARELHO (ui_home_apps) — nada vai para a conta nem sai do aparelho. Só mostra apps instalados (BWApps). */
(function () {
  "use strict";
  if (window.__bwHomeApps) return; window.__bwHomeApps = 1;
  var CHAVE = "ui_home_apps", N = 4, palco, fila, folha, alvo = -1;
  function ler() { try { var v = JSON.parse(localStorage.getItem(CHAVE) || "[]"); if (!Array.isArray(v)) v = []; while (v.length < N) v.push(""); return v.slice(0, N); } catch (e) { return ["", "", "", ""]; } }
  function gravar(v) { try { localStorage.setItem(CHAVE, JSON.stringify(v)); } catch (e) { } }
  function app(id) { var A = window.BWApps; if (!A || !id) return null; var a = A.porId(id); return a && a.p && a.p.length && A.instalado(id) ? a : null; }
  function curto(a) { return String(a.nome || "").replace(/^BW\s+/, ""); }
  function tile(a) { return '<span class="hat-ico" style="background:linear-gradient(145deg,' + a.cor + ',' + a.cor2 + ')">' + window.BWApps.glifo(a) + '</span>'; }
  function desenhar() {
    var v = ler(); fila.textContent = "";
    for (var i = 0; i < N; i++) (function (i) {
      var a = app(v[i]), el;
      if (a) {
        el = document.createElement("a"); el.className = "hat-app"; el.href = a.p[0] + ".html"; el.title = a.nome + " — " + a.sub;
        el.innerHTML = tile(a) + '<span class="hat-n"></span><button type="button" class="hat-ed" aria-label="Trocar este app">✎</button>';
        el.querySelector(".hat-n").textContent = curto(a);
        el.querySelector(".hat-ed").addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); escolher(i); });
        el.addEventListener("contextmenu", function (e) { e.preventDefault(); escolher(i); });
        var t = 0, seg = false;
        el.addEventListener("pointerdown", function () { seg = false; clearTimeout(t); t = setTimeout(function () { seg = true; escolher(i); }, 550); });
        ["pointerup", "pointerleave", "pointercancel"].forEach(function (n) { el.addEventListener(n, function () { clearTimeout(t); }); });
        el.addEventListener("click", function (e) { if (seg) { e.preventDefault(); seg = false; } });
      } else {
        el = document.createElement("button"); el.type = "button"; el.className = "hat-app hat-vazio"; el.setAttribute("aria-label", "Escolher um app para este lugar");
        el.innerHTML = '<span class="hat-ico">＋</span>';   /* dono: vazio = só a área apagada */
        el.addEventListener("click", function (e) { e.stopPropagation(); escolher(i); });
      }
      el.setAttribute("data-hat", String(i));
      el.addEventListener("pointerdown", function (e) { e.stopPropagation(); });   /* não vira "passar para o lado" do palco */
      fila.appendChild(el);
    })(i);
  }
  function fechar() { if (folha) folha.classList.remove("on"); alvo = -1; }
  function escolher(i) {
    var A = window.BWApps; if (!A) return;
    if (!folha) {
      folha = document.createElement("div"); folha.className = "hat-folha"; folha.setAttribute("role", "dialog"); folha.setAttribute("aria-label", "Escolher app");
      folha.addEventListener("click", function (e) { if (e.target === folha) fechar(); });
      document.body.appendChild(folha);
    }
    alvo = i; var v = ler(), usados = {}; v.forEach(function (id, k) { if (id && k !== i) usados[id] = 1; });
    var lista = A.APPS.filter(function (a) { return a.p && a.p.length && A.instalado(a.id) && !usados[a.id]; });
    var cx = document.createElement("div"); cx.className = "hat-cx";
    cx.innerHTML = '<div class="hat-cab"><b>ESCOLHA O APP</b><small>Ele fica como botão na página principal (lugar ' + (i + 1) + ' de ' + N + ').</small><button type="button" class="hat-x" aria-label="Fechar">✕</button></div><div class="hat-grade"></div>' +
      (v[i] ? '<button type="button" class="hat-tirar">✕ DEIXAR ESTE LUGAR VAZIO</button>' : "");
    var g = cx.querySelector(".hat-grade");
    lista.forEach(function (a) {
      var b = document.createElement("button"); b.type = "button"; b.className = "hat-op" + (v[i] === a.id ? " sel" : ""); b.setAttribute("data-hat-id", a.id); b.title = a.sub;
      b.innerHTML = tile(a) + '<span class="hat-n"></span>'; b.querySelector(".hat-n").textContent = curto(a);
      b.onclick = function () { var w = ler(); w[alvo] = a.id; gravar(w); fechar(); desenhar(); };
      g.appendChild(b);
    });
    cx.querySelector(".hat-x").onclick = fechar;
    var t = cx.querySelector(".hat-tirar"); if (t) t.onclick = function () { var w = ler(); w[alvo] = ""; gravar(w); fechar(); desenhar(); };
    folha.textContent = ""; folha.appendChild(cx);
    requestAnimationFrame(function () { folha.classList.add("on"); });
  }
  function montar() {
    palco = document.getElementById("hubPalco"); if (!palco || !window.BWApps) return;
    fila = document.createElement("div"); fila.className = "hat-fila"; fila.setAttribute("aria-label", "Meus apps de acesso rápido");
    palco.appendChild(fila); palco.classList.add("hat-tem"); desenhar();
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && alvo >= 0) fechar(); });
    addEventListener("storage", function (e) { if (e.key === CHAVE || (window.BWApps && e.key === window.BWApps.CHAVE)) desenhar(); });
    addEventListener("bw-dados", desenhar);
  }
  function esperar(n) { if (window.BWApps || n <= 0) return montar(); setTimeout(function () { esperar(n - 1); }, 150); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { esperar(30); }); else esperar(30);
})();
