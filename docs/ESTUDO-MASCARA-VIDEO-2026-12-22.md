# MÁSCARA DO EDITOR DE VÍDEO — estudo e pedido (22/12/2026)

Escrito pela sessão da PLATAFORMA a pedido do dono ("a máscara está muito incompleta e bugada; copie o sistema do CapCut;
veja os de código livre já validados"). A plataforma NÃO mexeu nos arquivos do editor (regra de 17/12): este arquivo é o
pedido pronto para a sessão **BW Editor de vídeo** implementar, com relatório.

## 1. Como está hoje (lido no código, video-editor.js v133)

`c.selm = {forma: ret|elipse|livre, pts, modo: frente|so|esconder, borda, inv}` — grupo "MÁSCARA POR SELEÇÃO (OBJETOS)".

| Ponto | Hoje | Problema |
|---|---|---|
| Criar | arrastar de um canto ao outro na prévia (botão DESENHAR) | não dá para MOVER, ESTICAR nem GIRAR depois: só desenhando de novo |
| Toque curto no modo desenhar | `pointerup` com área pequena faz `delete c.selm.pts` | **bug: um toque sem querer APAGA a máscara que já existia** |
| Formas | retângulo, elipse, mão livre | faltam linha (dividir a tela), espelho (faixa), coração, estrela, texto |
| Borda suave | máscara desenhada pequena e esticada (`red = 1 + borda/12`) | no padrão (20%) a borda quase não muda; no máximo fica em blocos (não é desfoque de verdade) |
| Girar | não existe | retângulo e elipse sempre retos |
| Cantos arredondados | não existe | — |
| Animar | não existe | a máscara não entra em ◆ KEYFRAMES (posição, tamanho, giro, borda) |
| Modo padrão | "objeto na frente dos textos" | quem só quer recortar não vê nada acontecer ao desenhar |
| Celular | já tem o atalho "Máscara" na faixa do take (correção de 22/12: a primeira leitura deste estudo dizia que não tinha) | — |
| Seguir objeto | o item pode seguir (c.rastro), a máscara não | — |

Teste que já existe e passa: `docs/testes/teste_video_selecao.py` (não cobre mover, girar, borda nem o toque curto).

## 2. O que os validados fazem

**CapCut (celular e PC)** — o modelo pedido pelo dono:
- Formas: Linha (horizontal/linear), Espelho, Círculo, Retângulo, Coração, Estrela; no PC também caneta/pincel (mão livre, estática).
- A máscara nasce PRONTA no meio do take; na prévia: arrastar move, pinça estica, dois dedos giram; alças próprias para
  **borda suave** (puxar a seta) e **cantos** do retângulo.
- Botão **Inverter**. Quadros-chave na máscara: círculo/coração/estrela = posição e tamanho; retângulo = + cantos; linha = posição e giro;
  borda suave também anima. Pincel não anima. Não segue objeto sozinho.

**Código livre (anos de uso, sem custo):**
- **Kdenlive** — *Alpha Shapes* (retângulo, elipse, triângulo, losango com posição, tamanho, giro e borda), *Rotoscoping* (curvas de Bézier
  com quadros-chave) e o par *(Mask) … Mask Apply*: efeitos aplicados SÓ dentro da área (ex.: desfocar um rosto ou uma placa). Operações
  entre máscaras: somar, subtrair, máximo, mínimo.
- **Shotcut** — *Mask: Simple Shape* (retângulo, elipse, triângulo, losango; largura, altura, giro, suavidade) com o "sanduíche":
  máscara → filtros → *Mask: Apply*; *Mask: From File* (imagem como máscara).
- **Final Cut (referência paga)** — "curvatura" contínua do retângulo ao círculo; borda suave para fora (positiva) ou para dentro (negativa).

## 3. Pedido de implementação (ordem sugerida)

1. **Máscara como objeto, não como desenho**: `c.selm = {forma, cx, cy, w, h, rot, raio, borda, inv, modo}` em fração do take. Escolheu a forma →
   nasce no centro (60% do take) já no modo **"mostrar só a área"**. Projetos antigos: converter `pts` → caixa (mão livre continua com `pts`).
2. **Na prévia** (mesmas alças do take, BWLivre): arrastar move · 8 alças esticam X e Y soltos · alça de GIRO · alça da BORDA SUAVE ·
   alça dos CANTOS (retângulo). Celular: um dedo move, pinça estica, dois dedos giram. Toque curto NUNCA apaga.
3. **Formas**: Linha, Espelho, Círculo, Retângulo, Coração, Estrela, Triângulo, Losango, Mão livre (caneta com pontos editáveis fica para depois).
   Em ÍCONES, uma fila que rola para o lado (igual ao editor de fotos novo).
4. **Borda suave de verdade**: máscara em tela pequena + `filter: blur()` proporcional (uma vez por mudança, guardada em cache por
   forma+medidas — não refazer a cada quadro se nada mudou). iPhone sem `ctx.filter`: cair no método atual.
5. **◆ Keyframes da máscara**: cx, cy, w, h, rot, borda (mesmo motor do c.kf). Prévia e arquivo exportado iguais.
6. **Efeito só na área** (do Kdenlive/Shotcut): além de frente/só/esconder, "DESFOCAR a área" e "COR só na área" — serve para rosto, placa, tela.
7. **Seguir objeto**: a máscara aceitar o mesmo `c.rastro` do item (o rastreio já existe em bw-rastreio.js).
8. **Celular**: atalho "Máscara" na faixa do take (ve-app.js) e no controle.html.
9. **Leveza**: reaproveitar as telas temporárias (já faz com SMC), não criar canvas por quadro; máscara em no máximo 640 px no lado maior;
   pular o `compSel` quando a área cobre o take inteiro sem borda.
10. **Testes novos** (falham sem a mudança): mover/esticar/girar pela prévia; toque curto mantém a máscara; borda suave medida no PIXEL
    (degradê entre dentro e fora); keyframe muda a posição no arquivo exportado; projeto antigo com `pts` abre igual.

Relatório em `docs/relatorios-area/AAAA-MM-DD-editor-mascara.md`, como combinado.


## 4. Feito em 22/12 (o dono liberou a sessão da plataforma: "faça você a parte de bug e construção da máscara")

Itens 1 a 6 e 10 entregues; relatório em `docs/relatorios-area/2026-12-22-editor-mascara.md`. Ficaram para depois: 7 (seguir objeto), caneta com pontos editáveis e o controle remoto (controle.html) com os gestos da máscara.
