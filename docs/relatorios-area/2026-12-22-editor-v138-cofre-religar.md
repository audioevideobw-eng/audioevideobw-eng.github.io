# Relatório de área — 2026-12-22 — BW Editor de vídeo — cofre de mídias, religar e 4K no celular (v138)

**Pedido do dono:** "O render não suportou e fechou o app. Na volta, só a trilha inserida salvou, tudo aquilo de mídia se perdeu." · "identifique o porquê do projeto voltar sem a mídia na biblioteca. Não era para ocorrer isso."
**Commit:** (ver git log desta entrega) · **Versões:** video-editor v138, ve-diag v17, sw v512

## O que o 🩺 de 22/12 13:22 (Android 14, app .apk, editor v137) mostrou
- Projeto **4K vertical** (2160×3840), 5 takes, 78 s. A página caiu e recarregou (2016 s) depois de vários segundos de tela travada.
- Ao voltar: **mídias no banco: 0**. A 2ª cópia (v133, localStorage) trouxe o projeto com os 5 takes, mas os 4 vídeos não existiam mais, e o editor **tirava do projeto o take sem mídia** ao abrir. Sobrou só a música (que é do próprio editor e é refeita).
- "Armazenamento protegido: NÃO": o WebView do app recusa o `navigator.storage.persist()` da v133.
- Players abertos no máximo 4 (o conserto da v133 segurou isso). Memória JS 48 MB: o peso não é do JavaScript, é do 4K (quadros e codificador na memória de vídeo do aparelho).
- A recuperação de limpeza de voz e o recorte novos da v137 não aparecem no 🩺 desta sessão (o projeto não usava). Não dá para culpá-los aqui.

## Por que a biblioteca volta vazia (a causa)
- Vídeos e projetos do editor ficam no **IndexedDB** do site, dentro do WebView do app. Nas duas quedas (18/12 e 22/12) o IndexedDB voltou **inteiro vazio** (projetos e mídias), enquanto o **localStorage do mesmo site sobreviveu** (o 🩺 continuou a mesma gravação e a 2ª cópia estava lá).
- Esse padrão (só o IndexedDB some) é o que o Chromium faz quando encontra o banco danificado ao abrir: ele **apaga o banco do site inteiro** e começa vazio. O dano vem do app morrer no meio de gravações grandes no banco (o editor gravava ali os vídeos importados e as cópias leves feitas para o render) ou do aparelho encher no meio do render. Isso não dá para desligar nem pelo site nem pelo app. O armazenamento protegido, que evitaria a limpeza por falta de espaço, o WebView recusa.
- **Ainda não provado qual dos dois** (queda no meio da gravação ou aparelho cheio): a v138 passa a gravar no 🩺 o espaço do site no começo do render e se a mídia voltou do cofre. Ficou pedido à plataforma o motivo da queda (memória ou falha), que só o lado nativo sabe.

## O que mudou
- `assets/video-editor.js`
  - **COFRE (Android):** vídeo/foto importado e cópia leve vão para os arquivos do site (OPFS, `navigator.storage.getDirectory()/bw_video_cofre`), **fora do IndexedDB**. No banco fica só a ficha (`cofre: "m_<id>"`, sem o arquivo), e cada arquivo tem um `.json` com nome, tipo e duração. Ao abrir, a ficha lê o arquivo do cofre. Se o banco voltar vazio, **as fichas são refeitas a partir do cofre**: biblioteca e takes voltam sozinhos. Tirar da biblioteca apaga também do cofre. Com isso o render não grava mais centenas de MB no banco.
  - **Take sem arquivo não some mais:** ao abrir (começo do editor e PROJETOS/🛟), a mídia que falta vira um marcador "sem arquivo" (`off`), e os takes ficam com cortes e ajustes. A biblioteca mostra **🔗 RELIGAR N MÍDIAS SEM ARQUIVO**: na janela, ESCOLHER por take (mostra onde ele está na linha do tempo) ou ESCOLHER VÁRIOS (volta pelo nome). Importar normalmente um arquivo com o mesmo nome também religa. Exportar não começa com take sem arquivo ("Toque em 🔗 RELIGAR").
  - `P.mi` (nome, tamanho, tipo e duração de cada mídia usada) vai junto com o projeto, então o marcador mostra o nome do vídeo que falta.
  - Conserto da v133: o religar pelo nome não gravava a mídia (sumia ao reabrir). Agora grava.
  - **4K no celular:** saída acima de Full HD pergunta antes ("OK = Full HD, Cancelar = tamanho cheio").
  - 🩺: as notas do começo (queda no render, banco apagado, mídia que voltou do cofre) saem 2,5 s depois, para não se perderem. Também anota o espaço do site no começo de cada render.
- `assets/ve-diag.js`: linhas "Espaço do site no aparelho", "Cofre de mídias" (com mídias sem arquivo e queda no render).
- `docs/testes/teste_video_queda.py`: ampliado. PC: take sem arquivo continua, religar um por um e pelo nome, religado continua depois de reabrir. Android: vídeo no cofre, volta sozinho com o banco apagado, 4K → Full HD.
- PENTE FINO 430, PENDÊNCIAS (pedido à plataforma).

## Testes
- teste_video_queda (PC e Android): 0 falhas · teste_video: 0 falhas · vigia ✅ (82 páginas).
- teste_video_render_android, _copia_auto, _movel, _galeria, _render_cai, _midia: 0 falhas.

## O que NÃO foi provado
- Celular Android real: OPFS no WebView do app (o código cai para o jeito antigo se o aparelho não tiver), e o tempo de gravar vídeos grandes no cofre.
- A causa exata do banco apagado (queda × aparelho cheio): o próximo 🩺 mostra.
- O projeto do dono de 22/12: os vídeos dele não estavam no cofre (foram importados antes da v138), então precisa religar os 4 vídeos à mão (Projetos › 🛟 › "recuperado da 2ª cópia" › 🔗 RELIGAR). Aqueles takes não guardaram o nome do arquivo, então a janela mostra o horário de cada um na linha do tempo.
- iPhone: o cofre não liga (o iPhone guarda pelo caminho próprio dele). O marcador e o religar valem para todos.

## Riscos / pontos para a plataforma olhar
- **Pedido (app Android):** no `onRenderProcessGone` (BwClient.java), guardar o motivo (`didCrash`, `rendererPriorityAtExit`) e entregar à página para o 🩺.
- O backup local (`bw-backup-local.js`, da plataforma) lê só o IndexedDB: as mídias do cofre (OPFS) **não entram** no .bwbackup. Sugestão: incluir `navigator.storage.getDirectory()/bw_video_cofre`.
- Mídias antigas (importadas antes da v138) continuam dentro do banco. Não migrei, para não dobrar o espaço de uma vez.
- sw.js: só o CACHE (v512), pelo fechar.py.

## Regras novas no PENTE FINO
- 430 — no Android o IndexedDB pode sumir inteiro depois de uma queda: mídia no cofre (OPFS) com ficha; take sem mídia nunca é tirado (marcador + 🔗 RELIGAR); render acima de Full HD no celular pergunta antes.

---
CONFERIDO PELA PLATAFORMA:
