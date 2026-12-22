# MÁSCARA — estudo de usabilidade dos concorrentes (22/12/2026)

Pedido do dono: "faça um estudo de usabilidade e tipos aos concorrentes, estude o processo de cada um e entenda como e por quê de cada função".
Fontes: ajuda oficial da Adobe (Premiere), da Apple (Final Cut Mac e iPad), manual da Blackmagic (DaVinci Resolve), documentação do Kdenlive,
fórum do Shotcut e tutoriais do CapCut. Complementa `docs/ESTUDO-MASCARA-VIDEO-2026-12-22.md` (o que foi construído).

## 1. Para que serve uma máscara (os 4 trabalhos)

| Trabalho | Exemplo | O que o usuário precisa |
|---|---|---|
| **Juntar duas imagens** | tela dividida, pessoa "clonada", passagem de um vídeo para outro | meia tela (linha), borda suave, animar |
| **Destacar ou esconder um pedaço** | círculo num rosto, janela num produto, tirar um canto | forma pronta, mover/esticar rápido, inverter |
| **Aplicar um efeito só num lugar** | desfocar placa ou rosto, clarear o palco | efeito limitado à área, seguir o objeto |
| **Revelar aos poucos** | texto que aparece, "cortina", foco que abre | keyframes de posição, tamanho e borda |

Todo concorrente resolve esses 4; o que muda é QUANTOS passos custa e quanto controle fino dá.

## 2. O processo de cada um

### CapCut (celular) — o mais rápido
1. Toca no take de cima → **Máscara** → escolhe a forma numa fila de ícones. A máscara **nasce pronta no meio**.
2. Na prévia: um dedo move, pinça estica, dois dedos giram. Alças próprias: uma **seta para a borda suave** e uma para os **cantos** do retângulo.
3. **Inverter** é um botão no canto. Quadro-chave marca posição/tamanho/giro/borda.
- **Por quê funciona:** zero desenho. Quem edita no celular não tem precisão para desenhar; ajustar uma forma pronta é mais fácil que criar.
  Tudo acontece em cima da imagem — o dedo nunca sai da prévia.
- **Limite:** sem seguir objeto sozinho, uma máscara por take, pincel não anima.

### Premiere Pro — o do editor profissional
1. A máscara pertence a um **efeito** (opacidade, cor, desfoque): escolhe elipse, retângulo ou caneta dentro do efeito.
2. Na prévia: arrasta para mover; alça com **círculo = suavizar**, **quadrado = expandir**. Painel: Caminho, Suavização, Opacidade, Expansão, Invertida.
3. **Rastrear** (▶ no "Caminho da máscara") faz a máscara seguir o rosto/objeto. Várias máscaras por take.
- **Por quê de cada função:** *Suavização* esconde a emenda. *Expansão* cresce ou encolhe a área SEM redesenhar (essencial na caneta: errou por pouco,
  expande 5 px). *Opacidade da máscara* dosa o efeito sem mexer no take. *Rastrear* existe porque quase tudo em vídeo se mexe.
- **Limite:** muitos cliques; a máscara "dentro do efeito" confunde quem começa.

### DaVinci Resolve (Power Windows) — o do colorista
1. Cinco janelas: **Linear** (retângulo), **Círculo**, **Polígono**, **Curva** (caneta) e **Gradiente**.
2. Na prévia: mover, girar, esticar e **pontos magenta de suavidade**. No retângulo, **suavidade diferente em cada um dos 4 lados**; na curva,
   suavidade **para dentro e para fora** separadas.
3. Rastreador segue o objeto; janelas se combinam (somar/subtrair); botão converte forma pronta em curva editável.
- **Por quê:** *Gradiente* é a "meia tela com passagem" pronta (céu mais escuro, chão normal) — por isso é uma janela própria e não um retângulo.
  *Suavidade por lado* resolve o caso comum "borda dura embaixo (mesa), suave em cima (parede)". *Converter em curva* evita começar do zero.

### Final Cut Pro (Mac e iPad)
1. Arrasta o efeito **Máscara de forma** para o take. Controles: Raio, **Curvatura** (um botão vai do retângulo ao círculo), Suavização
   (positiva = para fora, negativa = para dentro), Opacidade do preenchimento, Inverter, **Visualizar original/mascarado**.
2. "Converter em pontos" transforma a forma em máscara desenhada. No iPad: Máscara de forma, de canto e **vinheta**, com alças na prévia.
- **Por quê:** *Curvatura* troca nove formas por um controle contínuo. *Visualizar* existe porque, com a máscara aplicada, não se vê o que ficou de fora.

### Kdenlive e Shotcut (código livre)
1. A máscara é um **filtro** na pilha: *Alpha Shapes* / *Mask: Simple Shape* (retângulo, elipse, triângulo, losango; posição, tamanho, giro, suavidade).
2. "Sanduíche": **Máscara → efeitos → Aplicar máscara**: os efeitos do meio valem só dentro da área. Operações: sobrescrever, somar, subtrair, máximo, mínimo.
3. Kdenlive: *Rotoscoping* (curvas de Bézier com quadros-chave) para contorno de pessoa/objeto.
- **Por quê:** o sanduíche deixa QUALQUER efeito virar local sem criar uma função para cada um.
- **Limite:** sem alças boas na prévia (Shotcut ajusta por números); curva de aprendizado alta.

## 3. Função por função — o que é, por que existe, e como está no BW

| Função | Por que existe | CapCut | Premiere | Resolve | Final Cut | Kdenlive/Shotcut | **BW (22/12)** |
|---|---|---|---|---|---|---|---|
| Forma nasce pronta | ninguém desenha bem no celular | ✓ | arrasta | ✓ | ✓ | ✓ | **✓** |
| Mover/esticar/girar na prévia | o olho decide, não o número | ✓ | ✓ | ✓ | ✓ | parcial | **✓** (8 bolinhas + giro, pinça) |
| Meia tela (linha/gradiente) | tela dividida e passagens | ✓ Linha | retângulo | ✓ Gradiente | canto | retângulo | **✓ Linha + 4 atalhos (cima/baixo/esq/dir)** |
| Faixa (espelho) | letterbox, faixa de destaque | ✓ | — | — | — | — | **✓** |
| Círculo, retângulo com cantos | destaque e janela | ✓ | ✓ | ✓ | ✓ curvatura | ✓ | **✓** |
| Coração, estrela | redes sociais | ✓ | — | — | — | — | **✓** |
| Triângulo, losango | setas, recortes | — | caneta | polígono | — | ✓ | **✓** |
| Mão livre / caneta | objeto de forma irregular | pincel (PC) | caneta Bézier | curva | desenhar | rotoscoping | **mão livre** (contorno único; sem pontos editáveis) |
| Borda suave | esconder a emenda | ✓ | ✓ | ✓ (por lado, dentro/fora) | ✓ (dentro/fora) | ✓ | **✓** (uma só, para os dois lados) |
| Inverter | "tudo menos isto" | ✓ | ✓ | ✓ | ✓ | ✓ | **✓** |
| Animar (keyframes) | revelar e acompanhar | ✓ | ✓ | ✓ | ✓ | ✓ | **✓** (posição, tamanho, giro, borda, cantos) |
| Efeito só na área | desfocar placa/rosto, cor local | por camada | ✓ qualquer efeito | ✓ cor | ✓ | ✓ sanduíche | **desfocar** (cor local ainda não) |
| Seguir objeto | o assunto se mexe | — | ✓ | ✓ | — | manual | **sim (22/12)**: área, rosto ou mão; posição, tamanho e giro; avisa quando perde e retoma |
| Expandir/encolher | corrigir sem redesenhar | — | ✓ | — | raio | — | **parcial** (Largura/Altura; na mão livre estica o contorno) |
| Opacidade da máscara | dosar o efeito | — | ✓ | — | ✓ | — | **não** |
| Várias máscaras / somar e subtrair | formas compostas | — | ✓ | ✓ | ✓ | ✓ | **não** (uma por take) |
| Alça de borda suave na prévia | não sair da imagem | ✓ seta | ✓ círculo | ✓ pontos | ✓ ponto | — | **não** (é barra no painel) |
| Ver original × mascarado | conferir o que ficou de fora | — | — | realce | ✓ | — | **parcial** (o botão liga/desliga do Controle de ajustes) |

## 4. O que o BW já faz melhor ou igual
- Mesmo fluxo do CapCut (nasce pronta, dedo na prévia) com MAIS formas que ele, e o modo "desfocar a área" num toque (no CapCut exige duplicar camada).
- Meia tela em um toque para os 4 lados — nos concorrentes é escolher a forma e girar.
- Giro com trava de 45 em 45° (linha reta fácil) e alça de giro que muda de lado quando sairia da tela.

## 5. O que vale fazer depois (por ganho para o usuário)
1. ~~**Máscara seguir o objeto**~~ — **FEITO em 22/12** (relatório `docs/relatorios-area/2026-12-22-editor-mascara-rastreio.md`).
2. **Alça da borda suave na prévia** (a seta do CapCut) — tira uma ida ao painel.
3. **Opacidade da máscara** e **cor só na área** (clarear/escurecer um pedaço) — baratos, usam o que já existe.
4. **Caneta com pontos editáveis** (corrigir o contorno sem refazer) e **expandir/encolher** a mão livre.
5. **Duas máscaras por take** com somar/subtrair — só se o dono sentir falta; aumenta a complexidade da tela.
6. **Suavidade por lado** (Resolve) — uso de nicho; fica por último.
