# Relatório de área — 17/12/2026 — BW Editor de vídeo — Auditoria do editor × concorrentes

**Pedido do dono:** "faça uma varredura completa no editor de vídeo… procure algo que não faça sentido, comparando com os concorrentes… testes práticos em emuladores… busque melhorias. Não publique nada sem me explicar e emitir relatório."
**Commit:** nenhum (só auditoria; nada foi mudado nem publicado) · **Versão auditada:** video-editor v124 (main d69046f)

## Como foi testado
- Editor rodando local (mesmo código do site), no Chromium com três aparelhos simulados: **PC 1280×800**, **Android 390×800 (Pixel 8)** e **iPhone 390×844**. Atenção: o "iPhone" aqui é o Chromium fingindo ser iPhone, não o Safari de verdade.
- 4 vídeos de teste gerados pelo ffmpeg (4 s cada, cor e som diferentes). Nada de conta, nuvem ou dado real.
- Bateria oficial: `teste_video.py` → **85 ✓, 0 falhas**; `teste_video_render.py` (arquivo exportado conferido no ffprobe: cores na ordem, 360 quadros, som nos 4 takes) → **0 falhas**.
- Testes próprios da auditoria (dividir, apagar, desfazer, velocidade, congelar, texto, exportar, recarregar a página): **0 erros de JS** nos três aparelhos; o projeto continua igual depois de recarregar.
- Comparação feita com CapCut, InShot, VN, Clipchamp e Premiere no celular (o Premiere Rush foi encerrado pela Adobe e trocado pelo app Premiere).

## A. Coisas que NÃO fazem sentido (defeitos achados, com prova)

### A1. Mudar a VELOCIDADE não empurra nem puxa os takes seguintes — GRAVE
- **0,5× (câmera lenta):** o take passa de 4 s para 8 s, mas o take seguinte continua em 4 s. Os dois ficam no mesmo lugar da mesma camada e **o take seguinte cobre a metade final da câmera lenta**. Medido: em 6,5 s a prévia mostra o take 2, não o take 1 lento.
- **2× (acelerado):** o take vira 2 s e fica **um buraco preto de 2 s** (medido: pixel 0,0,0 em 3,0 s).
- Incoerente com o próprio editor: o CONGELAR QUADRO empurra os seguintes, a velocidade não. CapCut, InShot e VN sempre empurram/puxam na camada principal.
- Onde: `mudarVel()` em `assets/video-editor.js`. Vale para PC, Android e iPhone (todos chamam a mesma função).
- Conserto proposto: na camada do take, mover tudo o que vem depois pela diferença de duração (igual ao `congelar`), e avisar "Os takes seguintes andaram X s".

### A2. Texto novo aparece invisível
- O ＋ TEXTO coloca o texto exatamente na agulha, mas com "entra suave" de 0,3 s. No ponto da agulha a opacidade é 0, então a pessoa toca em Texto e **não vê nada na prévia** até mexer a agulha. Print: celular, 1,0 s sem texto; 2,0 s com texto.
- No CapCut o texto aparece na hora.
- Conserto proposto: enquanto o texto estiver selecionado/sendo editado, mostrar sem a animação de entrada (ou pôr a agulha 0,3 s à frente).

### A3. APAGAR funciona diferente no PC e no celular
- Celular (botão Excluir da faixa): apaga e **fecha o espaço**.
- PC: a tecla Delete e o "Apagar" do botão direito **deixam buraco preto** (o botão 🗑 fecha). Fechar o espaço com o teclado só com Shift+Delete.
- (Correção depois do teste: o botão 🗑 do PC já fechava o espaço; a diferença era a tecla Delete e o menu.)
- A regra da casa diz "o que vale para um aparelho vai para todos". Sugestão: manter o Delete do PC como está (jeito Premiere), mas quando sobrar buraco na camada de vídeo mostrar um aviso curto "Ficou um espaço vazio — Shift+Delete fecha" ou um botão "fechar espaço" no próprio buraco (como no CapCut).

### A4. Celular: botões repetidos e com nomes diferentes
- Com um take escolhido aparecem **três lugares para a mesma ação**: a barra flutuante do lado direito da prévia (dividir, cortar começo, cortar fim, apagar, trancar), a faixa de baixo (Dividir, Aparar início, Aparar fim, Excluir) e o menu Mais (Cortar na agulha, Cortar o começo até a agulha…).
- Mesma ação com nomes diferentes: "Cortar o começo" × "Aparar início"; "Excluir" × "Apagar"; "Dividir" × "Cortar na agulha".
- (Correção: medindo de novo, a barra fica ao lado da prévia e não cobre o vídeo no 9:16; ela foi pedida pelo dono em 01/12.)
- Sugestão: um nome só por ação em todo o editor; tirar a barra flutuante no celular (a faixa já tem tudo) ou deixar só Desfazer/Refazer nela.

### A5. PC: as alças do take saem da prévia e passam por cima dos painéis
- Vídeo 16:9 num projeto 9:16 (encher a tela): a moldura laranja de seleção é desenhada no tamanho real do vídeo e **atravessa os painéis MÍDIA e AJUSTES**. Parece defeito para quem não sabe.
- Sugestão: cortar o desenho das alças na borda da área da prévia (CapCut mostra só um contorno fraco fora do quadro).

### A6. Celular: o ＋ da linha do tempo cobre a alça do fim do take
- Quando um take (ex.: texto) termina perto da borda direita, o botão ＋ fica em cima da alça de esticar o fim. Sugestão: o ＋ só aparece quando nada está selecionado, ou fica acima da linha do tempo.

### A7. EXPORTAR: nomes dos prontos enganam em projeto em pé
- Num projeto 9:16 o pronto "YOUTUBE FULL HD 1080p" sai **1080×1920 (em pé)**. O nome faz pensar em vídeo deitado do YouTube.
- Sugestão: mostrar primeiro os prontos do formato do projeto e escrever o tamanho real no cartão ("sai 1080×1920 em pé"). Não testei o que acontece com "FEED 4:5" num projeto 9:16 (corte ou faixa preta) — vale um teste.
- O aviso "leva: o tempo do vídeo — deixe a tela aberta" é honesto, mas o CapCut no PC exporta mais rápido que o tempo real; fica como melhoria de motor, não de tela.

### A8. Pequenos
- Velocidade só de 0,25× a 3× (CapCut vai de 0,1× a 100×).
- Congelar quadro sempre 2 s (dá para esticar depois, mas o CapCut já pergunta/usa 3 s).
- Título "AJUSTES" duas vezes seguidas no painel do PC (cabeçalho do painel e da seção).

## B. O que falta perto dos concorrentes (ordem de prioridade para o público da BW: aftermovie, reels, evento)

| # | Função | CapCut | InShot | VN | Clipchamp | Premiere (app) | BW hoje | Esforço |
|---|---|---|---|---|---|---|---|---|
| 1 | **Gravar narração pelo microfone** direto na linha do tempo | ✔ | ✔ | ✔ | ✔ | ✔ | ✗ (nenhum uso de microfone no editor) | baixo |
| 2 | **Recortar a imagem** (crop: tirar bordas/zoom fixo por lados) | ✔ | ✔ | ✔ | ✔ | ✔ | ✗ (só encaixe e tamanho) | baixo |
| 3 | **Curva de velocidade** (rampa: rápido → lento → rápido) | ✔ | ✔ | ✔ | — | ✔ | ✗ (só velocidade fixa) | médio |
| 4 | **Marcar batidas da música** e encaixar cortes | ✔ | ✔ | ✔ | — | — | ✗ (tem marcador M à mão) | médio |
| 5 | **Reverso** (tocar ao contrário) | ✔ | ✔ | ✔ | ✔ | — | ✗ | médio (gerar cópia invertida no motor/proxy) |
| 6 | **Reenquadrar sozinho 16:9 → 9:16** seguindo a pessoa | ✔ | — | — | ✔ | ✔ | ✗ (mas já temos rastreio e Pessoa IA, dá para juntar) | médio |
| 7 | **Estabilizar** vídeo tremido | ✔ | — | — | — | ✔ | ✗ | alto |
| 8 | Ponto ◆ (keyframe) nos ajustes de cor | ✔ | — | ✔ | — | ✔ | ✗ (já era pendência) | médio |

Onde a BW já está **à frente** dos apps de celular: cortar pelo texto (jeito Descript), tirar pausas, abaixar a música na fala, normalizar em LUFS, limpeza de voz com equalizador e eco, cor avançada com nós e LUT, chroma, máscara por IA, seguir ponto, proxy, marcar entrada/saída, trancar take, atalhos jeito Premiere, prévia em outra tela e controle pelo celular, prontos de exportação profissionais (master, telão de LED, sequência de imagens).

## C. Plano sugerido (nada feito ainda — esperando o seu sim)
1. **Consertos A1 + A2 + A3 + A4** (um pacote só, versão 125): velocidade empurra/puxa, texto aparece na hora, aviso do buraco no PC, nomes iguais e sem barra flutuante repetida no celular. Com teste novo `teste_video_auditoria.py` medindo a prévia e o arquivo exportado.
2. **A5 + A6 + A7** (visual e exportar).
3. **Funções novas B1 e B2** (narração e recorte) — as mais pedidas e mais baratas.
4. Depois B3–B6, uma por entrega, sempre com o 🩺 no seu aparelho.

## O que NÃO foi provado
- Nada em aparelho real; o "iPhone" foi simulado no Chromium (não é o Safari). O app Android (.apk) e o app do PC não foram abertos.
- Não exportei arquivo com o defeito da velocidade (medi na prévia; o arquivo usa a mesma lista de takes, então deve sair igual — falta confirmar).
- Vídeos pesados (4K, HEVC, AVCHD) e projetos longos não entraram nesta auditoria; o desempenho já tem estudo próprio (15–16/12).
- Recursos dos concorrentes: pela documentação e lojas oficiais, não instalei os apps deles aqui.

## Riscos / pontos para a plataforma olhar
- Nenhum arquivo mudado. Os consertos propostos ficam só em arquivos do editor (`video-editor.js`, `ve-app.js`, `ve-app.css`).

## Regras novas no PENTE FINO
- Nenhuma ainda. Proposta para quando o conserto entrar: "Toda ação que muda a duração de um take (velocidade, congelar, cortar) mexe nos takes seguintes da mesma camada do mesmo jeito; teste mede a prévia no ponto da emenda."

Fontes da comparação: lojas oficiais e ajuda dos fabricantes — CapCut (apps.apple.com/app/id1500855883), aviso de fim do Premiere Rush (helpx.adobe.com/premiere-rush/premiere-rush-discontinuation.html), Clipchamp (clipchamp.com/whats-new).

---
CONFERIDO PELA PLATAFORMA:
