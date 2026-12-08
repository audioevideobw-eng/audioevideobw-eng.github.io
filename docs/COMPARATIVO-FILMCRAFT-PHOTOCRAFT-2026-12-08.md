# Comparativo técnico — FilmCraft e PhotoCraft × Brightway (08/12/2026)

Pedido do dono: comparar, com rigor, as tecnologias de ajuste e as ferramentas dos dois apps livres abertos no PC
(FilmCraft, projeto Demo; PhotoCraft) com as nossas. Olhei os painéis ao vivo (Gradação de cor, Som essencial,
Efeitos, menus Imagem/Ajustes, Filtro e Selecionar) e conferi o nosso código (video-editor.js, bw-cor.js,
bw-cor-nos.js, fotos.js, fotos-cor.js, fotos-efeitos.js). Complementa docs/ESTUDO-ARTCRAFT-2026-12-08.md.
Licença deles: MIT/Apache-2.0 — fórmulas podem ser portadas com crédito (docs/CREDITOS.md); nada de nomes/ícones.

## 1. Cor no vídeo

| Ferramenta | FilmCraft | Brightway | Situação |
|---|---|---|---|
| Correção básica (temperatura, tonalidade, saturação, exposição, contraste, realces, sombras, brancos, pretos) | sim | sim (COR por take + nó) | igual |
| LUT de entrada + LUT de visual com intensidade | sim | sim (nó LUT .cube com mistura; nó ENTRADA LOG de 9 câmeras) | **nós à frente** (LOG) |
| Criativo: filme desbotado, nitidez, vivacidade | sim | sim | igual |
| Curvas RGB (mestre, R, G, B) | sim | sim | igual |
| Curvas matiz×saturação, matiz×matiz, matiz×luminância, luminância×saturação, saturação×saturação | **5 curvas** | não | **falta** |
| Rodas sombras / meios-tons / realces | 3 rodas | rodas primárias (lift/gamma/gain/offset) + rodas log | **nós à frente** |
| Correspondência de cores entre takes, protegendo tons de pele | sim | não (só copiar ajustes) | **falta** |
| HSL secundário: escolher uma cor (matiz, intervalo, sat./lum. mín. e máx., suavizar), ver a máscara, limpar (ruído, desfoque) e corrigir só ela | sim | não no vídeo (COR POR COR só nas fotos, 8 faixas fixas) | **falta** |
| Vinheta com quantidade, ponto médio, arredondamento, difusão | 4 controles | 1 controle | parcial |
| Escopos (waveform, parade, vectorscope) | sim | sim | igual |
| Balanço de branco por conta-gotas, correção automática, criar LUT dos ajustes | não vi | sim | **nós à frente** |
| Fluxo livre por nós | não (pilha fixa) | sim | **nós à frente** |

## 2. Som no vídeo

| Ferramenta | FilmCraft | Brightway | Situação |
|---|---|---|---|
| Tipo do take: Diálogo / Música / Efeitos / Ambiente, com predefinições salvas | sim | não (tudo igual) | **falta** |
| Loudness automático por tipo | sim | NORMALIZAR + volume padrão no export (−14/−16/−23 LUFS) | igual |
| Reduzir ruído | barra 0–10 | 3 níveis | parcial |
| Reduzir ronco (grave) | barra própria | embutido no "reduzir ruído" | parcial |
| Remover zumbido 50 Hz / 60 Hz (filtro em nota e harmônicos) | sim | não (só corta-grave) | **falta** |
| Remover sibilância (de-esser) | sim | não | **falta** |
| Reduzir reverberação | sim | não | **falta** (difícil no navegador) |
| Dinâmica, equalizador com predefinições (voz equilibrada…), aprimorar fala grave/aguda | sim | REALÇAR VOZ (1 botão) + compressor fixo | parcial |
| Reverberação criativa (sala pequena…) | sim | não | **falta** |
| Medidor ao vivo M / S / I em LUFS e pico real (dBTP) | sim | só medimos no export | **falta** |
| Abaixar a música na fala | sim | sim, com prévia e padrão do usuário | igual |
| Tirar pausas, cortar pelo texto, legenda por palavra | sim | sim | igual |

## 3. Clipe e linha do tempo

| Ferramenta | FilmCraft | Brightway | Situação |
|---|---|---|---|
| Keyframe (◇) em posição, escala, rotação, opacidade, corte | em toda propriedade | só na força dos efeitos (transformação com keyframe só no Motion) | **falta** |
| Cortar por lado (esquerda, superior, direita, inferior %) | sim | máscara por seleção / divisão de tela | parcial |
| Ponto de ancoragem, filtro anticintilação | sim | não | falta (pouco uso) |
| Modo de mescla por take | sim | só nos efeitos e nas fotos | **falta** |
| Biblioteca de efeitos em pastas (ajustar, desfoque e nitidez, distorcer, gerar, chaveamento, luzes, ruído e granulação, perspectiva) com busca | sim | abas por tipo, sem busca | parcial — **busca falta** |
| Marcadores coloridos, histórico em lista, monitor de referência, notas do projeto | sim | marcador simples | parcial |
| Celular, proxy automático, cópia nativa no Android, render sem tocar, modelos prontos, chroma por níveis, pessoa/fundo por IA, rastreio | não | sim | **nós à frente** |

## 4. Fotos (PhotoCraft)

| Ferramenta | PhotoCraft | Brightway | Situação |
|---|---|---|---|
| Brilho/contraste, níveis, curvas, exposição, vibração, matiz/saturação | sim | sim | igual |
| Equilíbrio de cores, filtro de fotos, misturador de canais, preto e branco por canal, mapa de degradê, posterizar, limiar, inverter, equalizar | sim | não | **falta** (contas simples por pixel) |
| Sombras/realces (local), tonalização HDR | sim | sombras/realces globais | parcial |
| Corresponder cores, substituir cor, cor seletiva | sim | COR POR COR (8 faixas) | parcial |
| Camadas de ajuste não destrutivas, filtros inteligentes | sim | ajuste por foto (não é camada) | **falta** |
| Revelação RAW, correção de lente, grande angular, ponto de fuga | sim | não | falta (RAW pesa no navegador) |
| Liquefazer | sim | não | **falta** |
| Seleções: varinha, laço, intervalo de cores, área de foco, assunto, céu, máscara rápida, refinar | sim | máscaras prontas + pincel; pessoa/cabelo/roupa por IA | parcial — **intervalo de cores, céu e laço faltam** |
| Carimbo, correção de mancha, borracha, degradê, desfoque/nitidez locais, caneta e formas vetoriais | sim | não | **falta** (remover mancha é o mais pedido) |
| Remover fundo num toque | sim | sim (MODNet + MediaPipe) | igual |
| Canais, demarcadores, variáveis/lote de dados | sim | não | falta (nicho) |
| Bordas, adesivos, overlays, textos prontos, presets, kit MINHA MARCA, carrossel, pacote para redes, IA criativa, celular no dedo | não | sim | **nós à frente** |

## 5. O que vale trazer — por utilidade para quem usa

1. **Limpar a fala de verdade** (vídeo): tipo do take + remover zumbido 50/60 Hz + de-esser + EQ de voz com predefinições. Filtros WebAudio que já usamos; vale no play e no export.
2. **Keyframes de posição, escala, giro e opacidade no editor de vídeo** (zoom lento na foto, logo que entra). O motor do Motion já faz essa conta.
3. **Cor de um assunto só** (HSL secundário com máscara à vista) e **igualar a cor de dois takes** protegendo a pele — resolve câmeras diferentes no mesmo evento.
4. **Medidor de volume ao vivo em LUFS** ao lado da linha do tempo (a conta BS.1770 já existe no export).
5. **Fotos: remover mancha/objeto pequeno (carimbo e correção)** e **camadas de ajuste**.
6. **Fotos: ajustes que faltam** (equilíbrio de cores, P&B por canal, misturador, mapa de degradê, limiar) e **seleção por intervalo de cores / céu**.
7. **Curvas por matiz** e vinheta completa no vídeo; **busca** e **modo de mescla** por take.
8. Depois: liquefazer, reverberação, reduzir reverberação, RAW.

Limites desta análise: vi os painéis e os menus; não medi a qualidade dos algoritmos deles com arquivos reais
(ex.: quanto o "reduzir reverberação" limpa de fato). No projeto Demo do FilmCraft ficou um clipe (City_Night_Drive)
marcado como Diálogo, sem nenhum ajuste ligado — o botão "Limpar tipo de áudio" não respondeu ao clique remoto.
