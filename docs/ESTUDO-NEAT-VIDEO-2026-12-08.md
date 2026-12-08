# Estudo — Neat Video v6 (redução de ruído) e como fazer o nosso

08/12/2026 · Fonte: guia oficial do Neat Video v6 (neatvideo.com, versão 6.0 de 18/04/2025) e páginas "how does it work" / "features".
O Neat Video é um programa PAGO e fechado: aqui fica só o JEITO de trabalhar. Nenhum código, nome, preset ou perfil dele entra na Brightway
(regras 123/178). A pasta do dono (Documentos\Neat Video v6 for Premiere) tem só `Presets` e `Profiles` (os ajustes salvos dele) — não foi aberta.

## 1. Como ele funciona (4 peças)

1. **Perfil de ruído do aparelho** — mede o ruído numa área LISA da imagem (sem detalhe, sem estouro). O AUTO PROFILE procura essa área
   sozinho no quadro e nos vizinhos e mostra a QUALIDADE do perfil (ideal > 60%). O perfil guarda o tamanho do ruído por CANAL
   (luminância, Cr, Cb) e por FAIXA DE TAMANHO (alta, média, baixa, muito baixa, ultra baixa). Sem área lisa: perfil genérico com uma barra.
   É isso que separa "ruído" de "detalhe": tudo abaixo do nível medido é tratado como ruído.
2. **Filtro temporal** (entre quadros) — compara o quadro com os vizinhos (RAIO 2 = 5 quadros). O que muda de um quadro para o outro
   dentro do nível do perfil é ruído e vira média; o que muda mais que isso é movimento e fica. Extras: cintilação (local e do quadro
   inteiro), poeira e riscos (defeito que aparece num quadro só), tremor de detalhe, ruído que muda no clipe, quadros repetidos.
3. **Filtro espacial** (dentro do quadro) — tira o que sobrou, por faixa e por canal. Padrão: luminância 40%, cor 100% (o ruído de cor
   incomoda mais e tirar não custa nitidez). Mais: remoção de pontos/linhas, suavizar bordas.
4. **Nitidez inteligente + misturar com o original** — a nitidez usa o mesmo perfil (só afia o que não é ruído); devolver um pouco do
   original evita "pele de plástico" e faixas (banding) no codec.

Peso: usa a placa (CUDA/OpenCL); Full HD pede 2 GB de VRAM, 4K pede 8 GB. Modo de qualidade ALTA é 2–3× mais lento.

## 2. O que temos hoje

- Fotos: nenhum redutor de ruído de imagem.
- Vídeo: nenhum redutor de ruído de imagem (o "reduzir ruído" do editor é do SOM).
- Peças que ajudam: COR AVANÇADA por nós em WebGL (16 bits), motor que entrega o quadro exato no render (VEMotor), "parado = qualidade total".

## 3. Como implantar (código nosso)

**Peça comum — `assets/bw-ruido.js`** (WebGL + plano B em 2D, mesma conta nos dois, teste comparando pixel):
- PERFIL: divide a imagem em blocos, escolhe os mais lisos (menor variação, sem preto/branco estourado), mede o desvio do ruído em
  Y, Cb e Cr em 4 faixas de tamanho (pirâmide: diferença entre desfoques). Devolve também a "qualidade" (quanto a área era lisa).
  Sem área lisa → barra única (genérico). Perfil salvo por câmera/ISO em MEUS PADRÕES (só no aparelho).
- ESPACIAL: separa Y/Cb/Cr, decompõe em 4 faixas (filtro "à trous", 4–5 passes de shader) e encolhe cada faixa pelo nível do perfil ×
  a quantidade. Padrão: brilho 40%, cor 100%.
- NITIDEZ pelo perfil e MISTURAR COM O ORIGINAL.

**Editor de fotos** (fase 1): aba AJUSTES → REDUZIR RUÍDO: ✦ AUTOMÁTICO (perfil + padrão), barras BRILHO / COR / DETALHE / NITIDEZ,
🎯 ESCOLHER ÁREA LISA, ANTES/DEPOIS, ⇉ USAR EM TODAS. Roda na prévia reduzida e no arquivo final. Viável em PC, Android e iPhone.

**Editor de vídeo** (fases 2 e 3):
- Fase 2 — nó REDUZIR RUÍDO na COR AVANÇADA + botão simples no grupo COR do take (automático em 3 níveis). Perfil tirado de um quadro
  do take (o da agulha) e guardado no take; ⇉ nos takes da mesma câmera. Ordem: chroma → RUÍDO → cor → efeitos (limpar antes de
  puxar a cor, senão a cor aumenta o ruído).
- Fase 3 — TEMPORAL: no render e no "parado em qualidade total" o motor entrega os quadros vizinhos (raio 1 ou 2); por pixel/bloco,
  se a diferença para o vizinho é menor que k × nível do perfil → média ponderada; senão mantém (movimento). Tocando: só o espacial leve
  (ou nada no celular), para não travar o play. Render fica mais lento — a tela diz quanto antes de começar.
- Fase 4 — cintilação (igualar o brilho médio entre quadros), poeira/riscos, ruído que muda no clipe.

**Por aparelho (regra 319):** PC/app BW = tudo, pela placa. Android/iPhone = fotos completo; vídeo com espacial no render e temporal
raio 1 só no render pela cópia leve. Sem WebGL = plano B 2D nas fotos e aviso no vídeo.

## 4. Limites (dizer ao usuário)

- Não chega ao nível do Neat Video de saída: ele tem 25 anos de ajuste, compensação de movimento fina e perfis prontos de câmera.
  O primeiro alvo é ruído de ISO alto em evento (palco escuro), que é o caso do dono.
- Temporal sem compensação de movimento deixa rastro em movimento rápido se a força for alta — por isso o corte pelo nível do perfil.
- Ruído muito forte + compressão pesada (celular à noite) melhora, mas não vira imagem limpa.
- Teste de verdade = takes reais do dono (Sony 4K ISO alto) comparados lado a lado com o resultado do Neat Video dele.
