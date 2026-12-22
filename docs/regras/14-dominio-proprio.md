# Domínio próprio bwhubpro.com.br (virada em duas fases)

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

Trocar de endereço é migração em duas fases: primeiro tudo aceita os dois endereços e os apps se atualizam; depois entra o CNAME. Fase 1 feita em 11/12; fase 2 marcada para 19/12, só com o 'sim' do dono.

**Arquivos principais:** (CNAME ainda não criado), docs/supabase/functions (ORIGENS_OK), docs/app-android, motor/app.mjs (SITES)

## Regras e erros já vividos nesta área (3)

156. Animação de abertura é DESENHO PRÓPRIO em canvas (nada de vídeo de terceiros): o mapa do globo vem do world-atlas/Natural Earth
     (domínio público) gerado uma vez em índices de uma esfera de Fibonacci (base36, ~4 KB). Vídeo do dono só se for dele (app/abertura.mp4,
     toca 1 vez por sessão e passa para o canvas). Escala de elipse em canvas nunca pode ser negativa (Math.max/abs) — o arc com raio
     negativo derrubava o quadro. Espelho: no globo, X da tela = cx − x·R (senão os continentes saem invertidos).
381. trocar o endereço do site é migração em DUAS FASES — antes da virada, tudo o que confere a origem (CORS das Edge Functions, redirect do Supabase, allowNavigation do Capacitor, SITE do app do PC, CSP, links de e-mail) passa a aceitar os dois endereços e os apps instalados se atualizam; só então entra o CNAME.
400. engajamento entre contas NUNCA é feito pelo app (curtir, comentar, seguir): o app avisa, sugere o texto e abre o post; o último toque é da pessoa dentro da rede, sem placar nem obrigação. Link vindo de outra conta só vira href depois de validado (https + domínio da rede) e sempre com rel=noopener; a IA recebe a legenda, nunca o nome de quem postou.

## Pendências abertas (2)

- [ ] (11/12) DOMÍNIO bwhubpro.com.br — FASE 2 (virada): (a) Claude: app do PC 1.9.87 aceitando os dois endereços (pacote de hoje) e esperar 2–3 dias os apps se atualizarem; (b) criar o
      arquivo CNAME + ligar HTTPS no GitHub Pages (Settings → Pages; precisa do dono logado), trocar Site URL do Supabase, origem do Google OAuth, server.url do Android, SITE das funções
      (links de e-mail), security.txt, textos do site e manifestos; avisar os usuários (entrar de novo; o que é só do aparelho não acompanha → Backup no aparelho). Dono: ativar o token de
      2 etapas no Registro.br. BW Produções passa a bwhubpro.com.br/bw-producoes até ter domínio próprio.
- [ ] (01/12) GOOGLE DRIVE/DROPBOX para o backup: só depois do domínio próprio (o Google pede página inicial e política no domínio verificado) + aprovação do app.

## Últimas mudanças nesta área (histórico completo em docs/diario/)

- 14/11/2026 · Claude: página pública `privacidade.html` (Política de Privacidade/LGPD) para a tela de consentimento do Google;
  Google Cloud → Branding: nome do app "Brightway" + página inicial + política (autorizado pelo dono).
  Google Cloud → Público: app estava em "Testando" com 0 usuários de teste (login Google bloqueado para todos) → publicado
  "Em produção" a pedido do dono. Verificação de marca não disponível: exige domínio próprio (o login usa *.supabase.co).
- 11/12/2026 14:05 · Claude (dono: "temos que providenciar um domínio e o app android" → "faça o necessário"): DOMÍNIO bwhubpro.com.br registrado pelo dono no Registro.br (CNPJ da BW, até 11/12/2028).
  FASE 1 (sem mudar nada para o usuário): zona DNS em modo avançado com 4 A (185.199.108–111.153), 4 AAAA (2606:50c0:8000–8003::153) e CNAME www → audioevideobw-eng.github.io;
  funções bw-ia, bw-ia-imagem, bw-ia-video e bw-avisos republicadas aceitando os dois endereços (ORIGENS_OK; SHA conferido antes/depois: 6d400735, a584f215, 0b0a4902, 626377a8; ping no ar ok);
  Supabase → URL Configuration ganhou https://bwhubpro.com.br/**; app Android aceita os dois endereços (allowNavigation + BwClient; .apk montado pelo GitHub). O arquivo CNAME do
  repositório NÃO foi criado: a virada (fase 2) só depois de o app do PC (motor/app.mjs SITE único → aceitar os dois) e o Android novo estarem nos aparelhos.
  Regra 381: trocar o endereço do site é migração em DUAS FASES — antes da virada, tudo o que confere a origem (CORS das Edge Functions, redirect do Supabase, allowNavigation do
  Capacitor, SITE do app do PC, CSP, links de e-mail) passa a aceitar os dois endereços e os apps instalados se atualizam; só então entra o CNAME.
- 11/12/2026 14:20 · Claude (dono: "vamos lá"): APP BW 1.9.87 a partir do pacote PUBLICADO 1.9.86 — o app do PC aceita os DOIS endereços (SITES em motor/app.mjs; ponte, uso sem internet e Electron), páginas fiscal/conexoes/pro na cópia sem internet (refeita com o site de hoje), novidades; teste-app ✓; pacote 86,4 MB. BW-Setup.exe 1.9.87 gerado pelo Claude no PC e publicado (48,6 MB, versão conferida dentro do .exe). Fase 1 do domínio completa; falta os apps instalados se atualizarem antes da virada.
- 22/12/2026 16:03 · Claude: Claude (dono: 'Sim'): FOTO COLAGEM — 52 modelos novos de NATAL (35) e ANO NOVO (17), feitos a partir do formato das referências do dono, com desenho e textos próprios; 34 grades, fundos (pinheiro, luzes, noite de neve, xadrez, tricô…), 8 estilos de moldura e dezenas de peças; de novembro a janeiro abrem a lista e o ano se atualiza sozinho. PERSONAGENS VIVOS: Papai e Mamãe Noel, boneco de neve, rena, biscoito e trenó reagem ao toque e acenam no vídeo; tocar no fundo solta neve ou fogos. CARTÃO INTERATIVO em tela cheia e em arquivo .html sem internet, com música de domínio público. Item ATRÁS DAS FOTOS. colagem-natal.js novo, teste_colagem_natal novo. NÃO provado: iPhone real; no iPhone o .html aberto pelo WhatsApp pode ficar parado.
