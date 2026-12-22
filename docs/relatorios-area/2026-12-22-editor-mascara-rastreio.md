# Editor de vídeo — a MÁSCARA SEGUE O OBJETO (22/12/2026)

Feito pela sessão da **PLATAFORMA** (liberação do dono para a máscara; pedidos: "faça o rastreio" e "o rastreio deve funcionar
profissionalmente, então use projetos validados como base").

## Em que projetos validados isto se apoia
Nada foi copiado de código de terceiros; os MÉTODOS são publicados, usados há anos e foram reescritos em JS puro dentro de `assets/bw-rastreio.js`
(nada é baixado e o vídeo não sai do aparelho).

| Peça | De onde vem | O que faz aqui |
|---|---|---|
| Lucas–Kanade em pirâmide | Bouguet (2000); é o `calcOpticalFlowPyrLK` do OpenCV (Apache-2.0) | acha para onde cada pontinho da imagem foi, do grosso para o fino (3 níveis, janela 11×11) |
| Median Flow | Kalal, Mikolajczyk, Matas, "Forward-Backward Error" (ICPR 2010); `TrackerMedianFlow` do OpenCV | grade de 12×12 pontos dentro da máscara; cada ponto vai e VOLTA; a metade pior sai; movimento = mediana; tamanho = mediana da razão das distâncias entre pares; giro = mediana da diferença de ângulo |
| Retrato 16×16 com correlação normalizada | o "patch" normalizado do TLD (Kalal, 2012) | confere se a caixa ainda está em cima do MESMO objeto; quando perde, procura de novo e retoma |
| Mão e rosto | MediaPipe Hand/Pose Landmarker (Google, Apache-2.0) — já estava no app | a máscara vai até o rosto ou a mão e segue |

Como os editores de mesa fazem (para comparar): o rastreio de máscara do Premiere tem três modos (posição · posição e giro · posição, escala e giro);
o Resolve rastreia a janela em deslocamento, zoom e giro; ambos acompanham a ÁREA, não um ponto. É o desenho adotado aqui.

## O que mudou
- **Painel MÁSCARA › SEGUIR O OBJETO** (só em take de vídeo): 🎯 O que está dentro da máscara · 🙂 Rosto · ✋ Mão.
  Depois de rastrear: **Só posição · Posição e tamanho (padrão) · Posição, tamanho e giro**, *Suavizar o caminho*, **↻ RASTREAR DE NOVO DAQUI**, **✕ PARAR DE SEGUIR**.
- Rastreia o take INTEIRO a partir da agulha, para a frente e para trás, com % na tela e CANCELAR.
- **Não inventa:** se algo passa na frente, o trecho fica marcado como perdido (o painel mostra a %), a máscara segue na velocidade que vinha
  e o rastreio RETOMA sozinho quando o objeto reaparece.
- Arrastar, esticar ou girar a máscara na prévia continua valendo com o rastreio ligado (vira deslocamento em relação ao objeto, sem salto).
- Vale na prévia e no ARQUIVO exportado (a conta depende só do tempo).
- Dados: `c.selm.rastro = {modo: area|corpo|mao, usa: p|pt|ptg, suave, fps, fw, fh, pts: [[x, y, tamanho, achou, giro]], achou, x0, y0, s0, r0}`.
  Ao rastrear, os pontos ◆ de posição/tamanho/giro da máscara saem (ficam no valor da agulha); os de borda e cantos continuam.
- O rastreio de PONTO de textos e elementos não mudou (mesmos 4 valores por quadro; `em()` agora também devolve `r`).

## Arquivos
`assets/bw-rastreio.js` (modo novo `area`: `piramide`, `lkPonto`, `passoArea`, `retrato`, `rastrearArea`; `em()` e `preencher()` com o giro) ·
`assets/video-editor.js` (`comSelRastro`, `selRastrear`, `selRebase`, painel, `__video.mascEm`) ·
`docs/testes/teste_video_mascara_rastreio.py` (novo) · `docs/testes/teste_video_rastreio.py` (passa a gerar o vídeo que usa).

## Testes rodados
- `teste_video_mascara_rastreio.py` (PC 1280 e celular 390, vídeo de verdade, sem detector falso): **tudo certo**.
  Objeto que anda, cresce 40% e gira 24°: erro de posição ≤ 0,2% do quadro, tamanho ≤ 0,5%, giro ≤ 0,6°. Objeto que some quase todo atrás de uma
  barra por 2,4 s: perdeu 33% do take (avisado), continuou no caminho (erro 0,2%) e retomou sozinho (erro 1,2%). Arquivo exportado conferido com ffmpeg.
- `teste_video_selecao`, `teste_video_mascara_export`, `teste_video_keyframes`: 0 falhas.

## O que NÃO foi provado
- Aparelho de verdade (iPhone e Android): velocidade e memória. A conta é leve (imagem de 480 px), mas o vídeo é lido quadro a quadro:
  estimativa de 1 a 2 s de espera por segundo de take no celular. Take acima de 40 s é lido a 20 quadros/s e acima de 90 s a 15.
- Vídeo real de evento (pouca luz, borrão de movimento, câmera na mão). O teste usa vídeo sintético com textura.
- Rosto e Mão na máscara: usam o detector que já existia; aqui só foi testado que os botões existem (o modelo não é baixado no teste).
- Objeto liso (parede, céu) não tem o que acompanhar: o rastreio avisa que não conseguiu.

## Riscos e limites conhecidos
- Oclusão longa com o objeto mudando muito de tamanho atrás do obstáculo pode não retomar: a pessoa leva a agulha para depois e usa ↻ RASTREAR DE NOVO DAQUI.
- `teste_video_rastreio.py` (rastreio de elementos) já falhava ANTES desta mudança em "o fogo aparece na prévia" — está desatualizado em relação ao
  painel atual; fica como pendência do projeto do Editor.

## Próximos passos sugeridos
Rastreio em perspectiva (4 cantos, para colar algo numa placa/tela) · mostrar na linha do tempo os trechos perdidos · rastrear só um trecho do take.
