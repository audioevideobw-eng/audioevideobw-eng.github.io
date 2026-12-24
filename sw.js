/* Service Worker do Brightway — offline-first.
   Estratégia:
   - shell (index.html, manifest, ícones): cache-first com atualização em 2º plano
   - fontes de dados (milhas.json): network-first, cai no cache sem rede
   - APIs externas (BCB, er-api): NUNCA cacheadas — passam direto
   Versão no nome do cache: subir CACHE a cada publicação de conteúdo. */
const CACHE = "bw-mesa-v548";
/* 11/12/2026 (dono: "o app parece pesado e lento ao abrir"): a lista tinha 42 arquivos (2,9 MB) que o aparelho baixava de novo A CADA
   publicação do site, junto com a abertura do app. Agora só o mínimo entra na instalação; cada página visitada continua sendo
   guardada na hora (rede primeiro, abaixo) e abre sem internet depois. */
const SHELL = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icons/app-192.png",
  "./icons/apple-touch-icon.png",
];

/* 23/12/2026 (dono, com vídeo do aparelho: ferramentas demorando a abrir → "sim"): CÓDIGO COM VERSÃO (.js/.css com ?v=) sai do APARELHO na hora e é
   conferido na rede POR TRÁS (a resposta nova fica guardada para a próxima abertura). As PÁGINAS continuam "rede primeiro" — são elas que trazem o ?v=
   novo, então código velho não gruda: arquivo mudado com ?v= novo é outro endereço; arquivo mudado SEM subir o ?v= dura no máximo UMA abertura.
   Este guarda-volumes não é apagado a cada publicação (senão o ganho sumia toda vez); ao guardar uma versão, as outras versões do mesmo arquivo saem. */
const ATIVOS = "bw-ativos-v2";
function limparVersoes(c, url) {
  return c.keys().then(ks => Promise.all(ks.filter(k => { const u = new URL(k.url); return u.pathname === url.pathname && u.search !== url.search; }).map(k => c.delete(k)))).catch(() => {});
}

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(k => Promise.all(k.filter(x => x !== CACHE && x !== ATIVOS).map(x => caches.delete(x))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET") return;

  /* FORA do site: só as bibliotecas do CDN usam cache. Todo o resto (Supabase,
     BCB, câmbio, notícias…) vai DIRETO para a rede. (13/11/2026) Antes, as
     leituras do Supabase caíam no "cache primeiro" e cada aparelho via a
     nuvem DESATUALIZADA — a principal causa dos dados "sumindo". */
  if (url.origin !== location.origin) {
    if (!/(^|\.)cdn\.jsdelivr\.net$/.test(url.hostname)) return;
    e.respondWith(
      caches.match(e.request).then(hit => {
        const rede = fetch(e.request).then(r => {
          if (r && r.ok) { const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); }
          return r;
        }).catch(() => hit);
        return hit || rede;
      })
    );
    return;
  }

  /* código com versão: do aparelho na hora + conferência por trás (ver ATIVOS no alto) */
  if (url.origin === location.origin && /\.(js|css)$/.test(url.pathname) && /[?&]v=[0-9a-z]/i.test(url.search)) {
    /* 24/12 (iPhone do dono: colagem abriu sem código — tela preta, sem botões): no Safari, chamar e.waitUntil DEPOIS, de dentro da promessa, pode
       dar erro e a resposta inteira falhava. Agora a espera é pedida NA HORA (síncrona) e QUALQUER falha deste caminho cai para a rede comum. */
    let solta = null;
    try { e.waitUntil(new Promise(ok => { solta = ok; })); } catch (_) { solta = null; }
    const fim = () => { if (solta) { const f = solta; solta = null; f(); } };
    e.respondWith(
      caches.open(ATIVOS).then(c => c.match(e.request).then(hit => {
        const rede = fetch(e.request.url, { cache: "no-cache", credentials: "same-origin" }).then(r => {
          if (r && r.ok) { const cp = r.clone(); return c.put(e.request.url, cp).then(() => limparVersoes(c, url)).catch(() => {}).then(() => r); }
          return r;
        });
        rede.then(fim, fim);
        if (hit && hit.ok) return hit;
        return rede.catch(() => caches.match(e.request, { ignoreSearch: true }).then(x => x || fetch(e.request)));
      })).catch(() => { fim(); return fetch(e.request); })
    );
    return;
  }

  /* páginas e código do próprio site: REDE PRIMEIRO, cache só sem internet.
     (13/11/2026) O "cache primeiro" deixava aparelhos rodando versão velha
     do site — inclusive a sincronia antiga que sobrescrevia a nuvem. */
  if (url.origin === location.origin &&
      (e.request.mode === "navigate" || /\.(html|js|css|json)$/.test(url.pathname) || url.pathname.endsWith("/"))) {
    e.respondWith(
      fetch(e.request).then(r => {
        const cp = r.clone();
        caches.open(CACHE).then(c => c.put(e.request, cp));
        return r;
      }).catch(() => caches.match(e.request, { ignoreSearch: true }))
    );
    return;
  }

  /* vídeo e áudio (exemplos do BW Reels Pro, 17/11): direto na rede. O Safari do iPhone pede o vídeo em pedaços
     (Range/206) e uma resposta inteira vinda do cache faz o vídeo não tocar. */
  if (e.request.headers.has("range") || /\.(mp4|webm|mov|m4v|mp3|m4a|zip|exe|pdf)$/i.test(url.pathname)) return;

  /* dados da automação (milhas.json): rede primeiro, cache como reserva */
  if (url.pathname.endsWith("milhas.json")) {
    e.respondWith(
      fetch(e.request)
        .then(r => {
          const cp = r.clone();
          caches.open(CACHE).then(c => c.put(e.request, cp));
          return r;
        })
        .catch(() => caches.match(e.request))
    );
    return;
  }

  /* shell do app: cache primeiro, atualiza em 2º plano */
  e.respondWith(
    caches.match(e.request).then(hit => {
      const rede = fetch(e.request).then(r => {
        const cp = r.clone();
        caches.open(CACHE).then(c => c.put(e.request, cp));
        return r;
      }).catch(() => hit);
      return hit || rede;
    })
  );
});

/* PUSH: notificação quando um alerta de preço dispara */
self.addEventListener("push", e => {
  let d = {};
  try { d = e.data.json(); } catch (err) { d = { title: "Brightway", body: (e.data && e.data.text()) || "" }; }
  e.waitUntil(self.registration.showNotification(d.title || "Brightway", {
    body: d.body || "",
    tag: d.tag || "bw-alerta",
    icon: "icons/icon-192.png",
    badge: "icons/icon-192.png",
    data: { url: d.url || "./" }
  }));
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  const alvo = (e.notification.data && e.notification.data.url) || "./";
  e.waitUntil(clients.matchAll({ type: "window" }).then(cs => {
    for (const c of cs) if (c.url.includes(alvo)) return c.focus();
    return clients.openWindow(alvo);
  }));
});