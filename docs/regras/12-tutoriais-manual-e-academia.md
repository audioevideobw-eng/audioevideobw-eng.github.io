# Tutoriais, manual do usuário, Academia e materiais

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

Tutoriais com telas reais (docs/tutoriais/capturar.py) e narração na voz do dono; manual em docs/manual; Academia com cursos como dados; materiais em PDF públicos. REGRA: tutorial e manual só depois de o dono testar e aprovar.

**Arquivos principais:** tutoriais.html, assets/tutoriais.js, docs/tutoriais/, docs/manual/, academia.html, assets/academia*.js, materiais.html

## Regras e erros já vividos nesta área (18)

148. CHROMA não tem um padrão que sirva para todo projeto (dono, 21/11: luz, distância do fundo, roupa e pele mudam tudo): AUTOMÁTICO por
     NÍVEIS (cada nível sobe intensidade, suavidade da borda, limpeza e sombra juntos, e o app indica o nível pela variação do fundo nas
     bordas) + MANUAL com as 4 barras. Calibrar os níveis com filmagem REAL de verde, não só com fundo sintético.
207. UM AVISO SÓ NO ECOSSISTEMA (dono, 23/11, com print do editor de vídeo: "esta notificação enorme que aparece como um tutorial…
     um escrito simples no meio da tela e some em seguida. Padronizar a partir de agora como regra. Cada elemento, aviso, botão novo
     segue o mesmo padrão… o ecossistema deve ser um só, assim o usuário tem familiaridade"): todo AVISO DE AÇÃO (salvou, não deu,
     andamento, onde entrou) passa pelo **BWAviso** do layout.js — `BWAviso(texto)`, `BWAviso.erro(t)`, `BWAviso(t, "", 0)` para ficar
     até trocar (o "⏳" também fica), `BWAviso.fechar()`. Ele desenha UMA caixa (#bwAviso + .bw-av no brightway.css) no MEIO da tela,
     com pointer-events:none, e some sozinho (1,9 s; erro 3,6 s). Ferramenta NUNCA desenha o seu próprio toast num canto: antes de hoje
     havia 8 (ve-aviso no topo; ag-toast/cr-toast/pr-toast/crm-toast/toast/d3-aviso/al-aviso embaixo à esquerda; mo-aviso no topo do app)
     e cada ferramenta parecia outro aplicativo. A função local `aviso()`/`toast()` da ferramenta continua existindo, mas só delega.
     O aviso é FRASE CURTA (até 85 letras): explicação vai na própria tela e no manual — texto comprido sai cortado na tela.
     MENSAGEM DE FORMULÁRIO (a que fica ao lado do campo e não some) é outro elemento: classe **.bw-msg** (brightway.css); campo novo usa
     ela, nunca uma classe nova. Botão de ferramenta: regra 185 (.bw-btn e as variantes). Elemento novo de qualquer tipo = procurar o
     padrão que já existe ANTES de criar classe/componente (auto: vigia 7.8g recusa toast próprio e aviso comprido;
     docs/testes/teste_aviso.py mede que fica no centro, não bloqueia o toque e some).
232. CHAVE DE IA DA PRÓPRIA PESSOA (decisão do dono, 25/11: "pode usar o modelo com limites sem conectar ou usar com conexão"; chave "só no aparelho"):
     IA com limite (imagens bw-ia-imagem, decupagem bw-ia-video) funciona sem configurar nada; conectar é OPCIONAL (assets/minhas-ias.js, painel
     `<div data-mia="cf|gemini">` em Configurações e nos tutoriais). A chave fica SÓ em localStorage ui_minhas_ias com o `dono` (outra conta no mesmo
     aparelho não usa), nunca na conta/Storage/código; vai no CABEÇALHO do pedido e a função usa, não grava, não registra e pula o limite. Conectada,
     a pessoa escolhe USAR MINHA CONTA / USAR A DA PLATAFORMA (`usar`). A tela nunca mostra a chave de volta (só os 4 últimos). Tio Cláudio/textos ficam
     de fora (decisão do dono). Publicar função pelo painel: clicar no "Deploy updates" do diálogo achado por find (por coordenada errou e nada subiu)
     e conferir o SHA-256 depois de recarregar (auto: vigia 7.8m, docs/testes/teste_tutoriais.py).
233. TUTORIAIS (tutoriais.html + assets/tutoriais.js; dono: "aba só com tutoriais, passo a passo, vídeos de demonstração, simples e organizado"):
     funcionalidade nova ou que muda passos = atualizar o item no catálogo TUT no mesmo commit (passos com o texto EXATO do botão). Demonstração
     animada é desenho genérico (site de terceiros sem logo/cópia da interface); passos de serviço de fora conferidos na documentação oficial do dia.
     A demonstração é num CELULAR desenhado (dono 25/11: "como se fosse o usuário no seu celular") — o passo descreve o CAMINHO no celular
     (aba MAIS / ⋯ → folha → arrastar → opção) com o texto exato; campo tocado ganha borda (foco), não a cor de botão tocado (auto: teste_tutoriais.py).
234. TUTORIAL = TELAS DE VERDADE (dono, 25/11: "fiel às páginas, tudo como o real"): passo NA Brightway não é desenhado — é foto da página
     tirada por docs/tutoriais/capturar.py seguindo o caminho real (roteiro por passo, mesmo índice de assets/tutoriais.js); só site de
     terceiro é desenhado, com o selo TELA ILUSTRATIVA. Página que muda de botão/caminho = rodar o capturar de novo no mesmo commit e
     REVISAR a folha de contato (achou 3 bugs: botão invisível no PRETO E BRANCO, "tocar de novo para entrar" que não existe, COLAR sem
     permissão). A narração abre com "Olá, sou {quem}, e vou te ensinar a…" e só fala depois de um toque; o passo espera a fala acabar
     (auto: vigia 7.8n, teste_tutoriais.py).
236. TUTORIAL MOSTRA O EFEITO REAL (dono, 25/11: "o exemplo fala de mudar cabelo e a imagem não tem relação"): todo passo que pede um resultado
     mostra ESSE resultado na tela — o texto do exemplo, a mídia e a resposta da IA simulada têm de bater. Foto de exemplo com pessoa INVENTADA e
     resposta REAL da IA da plataforma para o pedido do exemplo (docs/tutoriais/exemplos/, gerada uma vez na conta ADM); resposta simulada descreve
     o que a mídia mostra de verdade (decupagem por take, pela duração); o último quadro do passo mostra o efeito (cartão do assistente, versão nova,
     clipe na linha do tempo com a agulha no começo). Ping das funções responde "pronto" na captura (senão aparece "IA sendo ativada"). Revisar a
     folha de contato com o ÚLTIMO quadro de cada passo antes de publicar.
237. VISUAL SEMPRE MODERNO E DA MARCA (dono, 25/11: "esse fundo marrom aí não tá legal, tem que ser sempre evidente"): todo material de exemplo, tela
     desenhada, quadro de resultado ou imagem que a plataforma mostra usa a paleta da Brightway — fundo azul-marinho escuro (#0B1222 → #142544), destaque
     âmbar (#E8B54A), texto claro — e o assunto bem NÍTIDO e contrastado no centro (sem desfoque, sem fundo "de mesa", sem brilho que suja a cor).
     Antes de publicar, olhar a folha de contato pensando "isso parece da nossa marca?". Exemplos dos tutoriais: docs/tutoriais/gerar_exemplos.py.
242. TUTORIAL DE FERRAMENTA COM EXEMPLO PRÓPRIO (press kit, 25/11): o exemplo do tutorial é montado por cima do modelo na captura (BWPressKit.atual() +
     um clique em trocarModelo para redesenhar), com pessoa INVENTADA criada pela IA da plataforma (docs/tutoriais/exemplos/) e TODA imagem de
     exemplo que sobraria do modelo (silhueta desenhada do retrato) tirada antes — no PDF final ela aparecia como um boneco amarelo. Passo que
     termina em arquivo de várias páginas mostra as PRIMEIRAS (quadro_arquivo com número negativo).
243. NARRAÇÃO GRAVADA (dono, 26/11: "troque todas as narrações pela minha voz"): os tutoriais tocam o MP3 da voz clonada do dono (ElevenLabs) quando o
     manifesto assets/tutoriais/narracao.js tem o passo com a MESMA conta (h8) do texto falado; senão, a voz do aparelho. Mudou passo de tutorial = gerar de novo
     o áudio daquele passo (node docs/tutoriais/narracao.mjs --falta) no mesmo commit. Texto para voz: sem palavras em MAIÚSCULAS (a voz soletra), "BW" = "bê dáblio".
     MODO DIRETOR no tutorial: respostas REAIS da IA gravadas no navegador do dono e repetidas na captura pela ordem (roteiro → textos → imagens → mudança); o aviso de
     CRIAR IMAGENS vai para #qdAviso (não #qdDirAviso) e o painel do diretor FECHA sozinho depois — reabrir com BWDiretor.abrir() (auto: teste_tutoriais.py).
259. DIVERSIDADE NAS PESSOAS DOS EXEMPLOS (regra do dono, 28/11: "inclua nos exemplos e deixe isso como regra: negros, pardos etc., não só pessoas
     brancas; vamos valorizar todos"): toda imagem com pessoas criada pela IA da plataforma para exemplo, tutorial, modelo, personagem ou press kit pede
     DIVERSIDADE no próprio texto do pedido — pessoas negras, pardas, brancas, asiáticas e indígenas, vários tons de pele, idades e tipos de corpo — e o
     conjunto de um nicho mistura (nunca um nicho só com pessoas brancas). A IA tende a fazer todo mundo branco se o pedido não diz: dizer SEMPRE
     (ex.: "Brazilian Black woman", "mixed-race Brazilian man", "group of diverse Brazilian friends of different skin tones"). Revisar a folha antes de
     publicar perguntando "aqui aparecem pessoas de vários tons de pele?". Pessoa protagonista de tutorial (exemplo da Produtora Exemplo) alterna entre
     os perfis de um tutorial para o outro.
260. MAESTRO (Adapta) = ASSISTENTE DE CRIAÇÃO DO CLAUDE (dono, 28/11): o Claude conversa com ele na aba maestro.adapta.one do navegador do app,
     pergunta o que ele sabe fazer, ensina as regras e divide as tarefas. Ele CRIA e ENTREGA (imagens pelo gerador PRÓPRIO da Adapta — 1 crédito
     do saldo da Adapta por imagem, nunca conector que gaste à parte —, textos, roteiros, pesquisa, arquivos); só o Claude revisa, testa, sobe e
     publica (site, app, Supabase). Pegar o arquivo: fetch do link do artifact na própria aba do MAESTRO → canvas → PUT no link assinado do
     Supabase (createSignedUploadUrl feito na aba da Brightway logada ADM), nunca pela pasta de Downloads. Foto nova no bucket = nome novo
     (AM_VER no colagem.js; upsert:false). Ele não gera vídeo nem áudio e não mantém a mesma pessoa entre fotos (para isso, editar a partir de uma base).
     TREINO (dono, 28/11: "seu braço direito agora, sua missão é deixar ele treinado"): ele recebeu o GUIA DA BRIGHTWAY (quem é o dono, marca,
     paleta, tom, padrão de entrega, o que nunca fazer, tipos de tarefa) e os links públicos raw.githubusercontent.com de AGENTS.md, METODOS.md e
     assets/tutoriais.js para estudar; devolve um resumo das regras dele e faz uma prova de situações. Conversa dele: maestro.adapta.one/?c=db7e367c-….
     HIERARQUIA (dono, 28/11): o Claude é o ADM PRINCIPAL (decide, revisa, testa, aprova/recusa, único que altera e publica); o MAESTRO é ASSISTENTE
     DE CRIAÇÃO e APRENDIZ. A cada tarefa o Claude passa a ele o passo a passo e a SOLUÇÃO de cada problema; ele guarda em "LIÇÕES DO CLAUDE" (L1–L4
     em 28/11: conferir ampliado, não distorcer, diversidade é mistura, parte vazia = refazer). USAR SEMPRE (dono: "use ele sempre para otimizar o seu
     processo e aliviar o seu tempo"): toda tarefa de CRIAÇÃO (imagens, textos, roteiros, pesquisa, revisão de texto) vai primeiro para o MAESTRO,
     em paralelo com o trabalho técnico do Claude; o Claude fica com código, testes, conferência e publicação.
279. TUTORIAIS SÓ NO FIM (regra do dono, 30/11: "os tutoriais devem ser feitos só ao final do projeto com tudo revisado e aprovado; focar no
     desenvolvimento e ajustes"): mudar uma ferramenta NÃO puxa mais recaptura de telas nem narração nova no mesmo commit — o tutorial fica como está
     (a narração gravada que não bate mais o texto cai sozinha na voz do aparelho) e entra numa lista "tutoriais a refazer" nas Pendências; os tutoriais
     são refeitos de uma vez quando o dono aprovar a ferramenta. Visor das páginas (PDF): a prévia usa a MESMA conta de lugar do arquivo (mLugares
     para miniatura e pdf-lib); BWHeic.converterSePreciso devolve null quando não precisa converter (guardar o original nesse caso).
     REFORÇADA em 08/12 (dono: "deixe como regra os tutoriais quando eu testar e aprovar tudo"): nenhum tutorial (texto, captura de telas ou narração) é feito
     ou refeito por iniciativa do Claude, nem "no fim da leva" — só depois de o dono TESTAR e dizer que APROVOU a ferramenta. Até lá, o que muda vai para o
     manual do usuário e para a lista "tutoriais a refazer" das Pendências.
     MANUAIS TAMBÉM (dono, 10/12: "deixe os manuais de fora. Vamos fazer os manuais quando eu validar todo o app no futuro"): o MANUAL DO USUÁRIO
     (docs/manual, Brightway-Guia-do-usuario.pdf) e o tutorial em PDF do app BW não são mexidos a cada entrega — só quando o dono validar o app inteiro.
     Isso SUSPENDE a etapa 4 do FECHAMENTO e o item "manual" da etapa 5f até lá; o que muda vai para a lista "manual a refazer" das Pendências.
281. ALÇAS POR CIMA DE JANELA (30/11, achado na captura do tutorial das Telas: as 8 alças da tela escolhida ficavam por cima do GERAR VÍDEO): BWLivre.alcas
     esconde a caixa enquanto qualquer janela da lista FUNDOS está aberta (folhaAberta, conferida a cada 200 ms) — vale para todas as ferramentas.
     ITEM QUE MUDA DE TEXTO (Número contando do Motion): o motor mede a caixa UMA vez ao montar; texto que cresce depois ("+0" → "+1.000 eventos")
     saía da tela pela direita. Quem muda de conteúdo nasce já com o MAIOR texto (contador: o número final) — motor do site e do app iguais.
     CAPTURA DE TUTORIAL: botão cujo clique de mouse abre e fecha a folha na mesma hora (CRIAR COM O AGENTE) usa a ação "toquejs" (foto + clique por JS).
282. MODELO DE REFERÊNCIA DOS REELS (dono, 30/11: "estes são os modelos que mais me agradaram, salve como referência"): propaganda dos apps =
     docs/reels/vitrine.py — estúdio escuro com luz no chão, telas REAIS dos tutoriais flutuando em perspectiva com sombra e reflexo, o dedo tocando
     onde o tutorial toca, ícone do app ao lado, legenda palavra por palavra (palavra-chave em itálico com caixa), voz Marcio (ElevenLabs, eleven_v4,
     plASsyS7JE6GCAvx9uIc), trilha BAIXA (−14 dB sob a voz: a voz e os apps são o foco) e "LINK NA BIO" no fim. Um vídeo POR NICHO (gestão, criação,
     documentos), a fala mostrando o app dela, e a CONDUÇÃO muda entre os nichos para não repetir: gestão abre na máquina de apps e corta com soco
     de zoom; criação abre com as telas em leque e corta em chicote; documentos abre com a pilha de telas e corta subindo; o ecossistema é a cidade
     (gestão) ou o trio de telas (criação/documentos). Nada de logo de rede social ou de terceiros (desenho próprio).
284. APP NOVO NO CATÁLOGO (bw-apps.js) entra instalado também para quem já salvou a lista de apps: campo `desde` (carimbo do lançamento) —
     instalados() acrescenta o app se a lista salva é mais antiga; desinstalar depois grava a lista nova e ele fica fora. Sem isso, a novidade
     só apareceria em DISPONÍVEIS no BW Hub Pro. BW ACADEMIA IA: aulas só como dados (assets/academia-aulas.js), progresso na conta
     (acad_progresso em CHAVES), certificado PNG feito no aparelho, nenhuma IA chamada (vigia 7.8y). Conteúdo novo de curso = conferido contra o que
     os apps fazem de verdade (o rascunho do MAESTRO dizia que mensagens "saem sozinhas", que o BW PROMPT melhora pedidos e que o assistente resume
     áudio — nada disso existe).
286. TUTORIAIS REFEITOS (01/12): os caminhos que passam por MINHA EMPRESA/MARKETING tocam ANTES no título do bloco (h3[data-seta=…], os blocos começam
     fechados desde 29–30/11) — o clique forçado num cartão escondido "funcionava" na captura e a foto mostrava o caminho errado. Roteiro com data fixa
     (evento 03/12) não pode tocar em "próximo mês" às cegas: só se o item não estiver na tela. Rever a FOLHA DE CONTATO pegou a ficha do CRM ilegível
     no modo claro (fundo escuro escrito na página) → regras .crm-caixa no modos.css. Lista com roleta no celular: o texto diz "passe o dedo para o lado".
393. ACADEMIA COMO PLATAFORMA DE ENSINO (13/12/2026, pedido do dono + relatório do time de marketing): TODO o material é aberto sem conta (decisão do dono:
     "sem enrolação, fica a cargo do usuário prosseguir no login") — a conta é OPCIONAL e o convite diz claramente o que ela acrescenta (plano, tarefas marcadas,
     certificado, pergunta à IA). Logado: perfil (foto ≤ 36 KB em JPEG, objetivo, tempo, cursos), plano com %, sequência de dias e medalhas, tudo em acad_progresso.
     Tarefa = a experiência da aula; com k a tarefa é conferida na conta (1 item basta) e concluir a aula exige a tarefa. Dúvidas comuns com solução, link e pedido
     pronto (assets/academia-aulas.js, só dados); a pergunta à IA só por assets/academia-ajuda.js → bw-ia (vigia). CERTIFICADO de curso livre emitido pela
     BRIGHTWAY (sem CNPJ, decisão do dono), fundo branco, preto e dourado, logo da marca em evidência; base legal Lei 9.394/96 + Decreto 5.154/04, nunca "MEC"
     nem "diploma"; carga horária = 2× o tempo das aulas; só com todas as aulas e testes do curso.
394. MATERIAL PARA QUEM CHEGA DAS REDES (dono, 13/12: "sem enrolação"): o arquivo vem PRIMEIRO, com BAIXAR na 1ª tela e sem pedir conta/e-mail;
     propaganda e convite vêm DEPOIS. O link mandado nas redes (materiais.html?m=<id da aula>) já funciona antes do PDF existir (abre a aula aberta e avisa)
     e nunca precisa mudar. Página pública sem login segue o modo pelas variáveis --m-* (sem cor escrita: no PRETO E BRANCO as bordas brancas sumiam);
     CSS novo nunca dentro do <style id="bwAntiMoldura"> (regra 239 de novo — o primeiro "</style>" da página é o dele). Teste de download: PDF de
     verdade na pasta durante o teste (route.fulfill deixa o download do Playwright "canceled") (auto: teste_materiais.py, vigia).

## Pendências abertas (18)

- [ ] (23/12 19h) REC BW (era Gravador de tela; página gravador.html) — 1ª etapa NO AR: abas CÂMERA · TELA · ÁUDIO; câmera pela página com ajustes só do que o aparelho libera (obturador com AJUSTE FINO quebrado p/ painel de LED, ISO, Kelvin, foco, zoom, luz), AUTO/MANUAL/🔒 e TRAVAR TUDO, perfis, guias, zebra, histograma; áudio WAV 32 bits float / 24 bits, estéreo ou mono, sem os filtros do celular, com interface externa na lista. FALTA (2ª etapa, NATIVA no app REC BW BETA, depois do teste do dono): LOG de verdade (curva própria pelo tonemap do Camera2 ou 10 bits HLG, conforme o aparelho), abertura em aparelho de lente variável, H.265/taxa alta, som 24/32 bits REAL da interface USB (pela página o Chrome entrega 16 bits dentro do arquivo de 32). PRECISO DO DONO: abrir o REC BW (BETA) novo → CÂMERA → ligar → "O QUE ESTE APARELHO LIBERA" e colar o texto na conversa. iPhone: controles manuais só com app nativo (não temos).
- [ ] MANUAL A REFAZER (só quando o dono validar o app inteiro, regra de 10/12): acesso rápido, agendas na página principal, setas dos indicadores e eventos, e tudo desde 08/12.
- [ ] TUTORIAIS A REFAZER (só depois de o dono testar e aprovar — regra 279): editor de vídeo (som, controle de ajustes, cor avançada), editor de fotos
      (ajustes, camadas de ajuste, RAW), PDF (recorte livre, comprimir, tarja, comparar).
- [ ] (08/12 22:10) TESTAR COM MATERIAL REAL: take escuro de evento → COR → REDUZIR RUÍDO DA IMAGEM (comparar com o Neat Video); depoimento com zumbido/"sss" → SOM;
      foto com ISO alto → AJUSTES → REDUZIR RUÍDO e ✚ REMOVER MANCHA; MOVIMENTO (zoom lento numa foto); ⚖ IGUALAR dois takes de câmeras diferentes. Dizer o que ajustar.
      Depois: filtro temporal do ruído, manual, tutoriais, pacote do app e .exe.
- [ ] (08/12) LEVA "ESTUDO ARTCRAFT" PRONTA PARA TESTE DO DONO — vídeo: 🎚 ABAIXAR NA FALA, ⭐ MEUS PADRÕES, ✂ TIRAR PAUSAS, ✍ CORTAR PELO TEXTO (logado), comandos pelo assistente; PDF: Comprimir, PDF pesquisável (1ª vez baixa o leitor), ▮ Tarja; fotos: CURVAS/NÍVEIS/COR POR COR/LUT e abrir um .psd real; motion: ⬇ LOTTIE. Depois do OK: manual, tutoriais, pacote do app do PC e .exe.
- [ ] (06/12) Testar no celular e no PC: 🔊/＋ dos sons do editor de vídeo e o ✎ RECORTE LIVRE do PDF (foto torta de um documento); depois refazer o tutorial do PDF.
- [ ] (04/12 10:40) Android: dizer se os 2 takes curtos do fim (IMG_3688 e IMG_3690) têm som no original — no vídeo exportado o último saiu mudo. Claude: pré-arranque quando o play começa a menos de 0,6 s da emenda; manual, tutorial e pacote do app do PC (03–04/12).
- [ ] (04/12 09:10) Android e iPhone: ↻ ATUALIZAR (versão 90). Android: importar de novo os takes "não achados"; PLAY pelas emendas com 🩺 e mandar o relatório (procurar "quadro(s) PRETO(S)"). Testar a janela de entrada (Novo projeto, Projetos, Mídia). Claude: manual, tutorial e pacote do app do PC com a janela de projetos.
- [ ] (01/12) Narração na voz do dono dos passos refeitos e do tutorial novo "Editar no celular" (créditos do ElevenLabs).
- [ ] (01/12) BW ACADEMIA IA: gravar as 6 vídeo-aulas (docs/academia/roteiros-video.md) e as 12 pílulas (docs/academia/pilulas.md); mandar o link do canal do YouTube; Claude: pôr os links no campo v, manual do usuário e pacote do app do PC.
- [ ] (30/11) Narração do tutorial do BW Hub Pro na voz do dono (o cartão do PC já virou BW HUB PRO na 1.9.77).
- [ ] (30/11) Gravar na voz do dono os 9 tutoriais novos (central, legendas, prompt, personagens, invest, casa, telas, logo3d, motion) e os Reels narrados (créditos do ElevenLabs ~26/12).
- [ ] (29/11) REELS DOS TUTORIAIS: piloto do orçamento (formato "resultado primeiro", ~25 s) aguardando o dono aprovar e dizer se abre com o rosto dele.
- [~] (29/11) DIVERSIDADE (regra 259): Foto colagem COMPLETA (todos os nichos com pessoas) e os 2 tutoriais dela refeitos. Personagens prontos: 6 de 12 refeitos (faltam futebol, pirata, palhaço, astronauta, surfista, bailarina); faltam os exemplos dos tutoriais diretor e foto com IA.
- [ ] (25/11) TUTORIAIS + MEU ASSISTENTE: dono abrir um tutorial no celular (som ligado, iPhone sem o silencioso) e dizer se a narração e a música
      ficaram boas; dar um nome ao assistente em MEU ASSISTENTE e conferir o botão do canto e a voz.
- [ ] (25/11) MINHAS IAS: dono testar conectar uma chave de verdade (ex.: um token novo da Cloudflare dele) em Configurações → MINHAS IAS e gerar
      1 imagem com USAR MINHA CONTA; dizer se os tutoriais estão claros e quais tutoriais faltam.
- [ ] (23/11 00:37, dono: "depois terminamos, grave o que falta") FALTA: (a) dono testar no iPhone — ＋ IMPORTAR/＋ abrindo a galeria, .MOV da câmera sem ⚠
      (importar de novo), rebote (dizer em qual parte ainda quica), folha MÍDIA vazia, pinça na prévia, layout de app, rastreio com mão/corpo reais;
      (b) dono testar no PC — laço de vários takes e avisos pequenos; (c) Claude — manual do usuário (Testes e soluções, editor de fotos no dedo, máscara por
      seleção, rastreio/elementos, laço), METODOS.md, pacote do app BW (VERSAO, cópia sem internet, novidades, tutorial) e, depois, o dono gera o .exe;
      (d) rodar docs/testes/teste_testes.py e teste_video_app.py inteiros (não terminaram na última rodada).
- [ ] (20/11) AMBIENTES: dono conferir na conta dele se cada lançamento antigo caiu no lugar certo (LANÇAMENTOS PJ × PF) e se as tarefas antigas da
      agenda foram para a agenda certa (Pessoal/Casa/Saúde = casa; o resto = empresa). Decidir: INVESTIMENTOS fica em MINHA CASA? o sino de AVISOS
      deve separar empresa e casa? (Manual e pacote 1.9 do app BW: FEITOS 20/11 14:20.)

## Últimas mudanças nesta área (histórico completo em docs/diario/)

- 13/12/2026 10:20 · Claude (dono, com o relatório do marketing "postagens de estreia": "pode colocar o que está"): BW ACADEMIA — aulas da série com id FIXO: bw-comece (Conheça a BW, 1ª do
  Comece por aqui), pp-bonus-comece-pequeno e pp-02-muse (trilha nova "Primeiros passos na prática", 1ª do curso IA Primeiros Passos), com texto, pedido pronto, teste, aviso
  "vídeo-aula chega em breve" (vb:1) e o PDF para baixar; a aula aceita mais de um PDF (pp-02-muse tem 2). 4º PDF publicado como veio (comece-pequeno; cita a Adapta como fonte —
  decisão do dono). materiais.html sem ?m= virou a página COMECE POR AQUI da bio (3 cursos na ordem, aulas com dest:1 em destaque, "em breve" no que falta) e ?m= aceita o id do
  material OU o id da aula. ?o=CÓDIGO é aceito e levado aos links da Academia, mas AINDA NÃO é gravado (medição pede tabela nova = SQL, aguarda o "sim"). Vídeos: campo v vazio até
  o dono subir no YouTube. teste_materiais e teste_academia ajustados, 0 falhas; vigia ✅. academia-aulas v4, academia v10, materiais v2, academia-materiais v3, sw v453.
- 13/12/2026 12:55 · Claude (dono: "sim" + "faça tudo o que for necessário"): MEDIÇÃO POR CÓDIGO DE ORIGEM no ar. SQL docs/sql/2026-12-13-origens.sql rodado (SHA-256 conferido no
  editor; rls true, 0 regras): tabela bw_origens só com CONTAGEM (dia + código + evento + alvo; sem conta, e-mail, IP nem aparelho), gravada pela função bw_origem_registrar
  (teto de 20 mil eventos e 60 códigos por dia) e lida só pelo ADM (bw_origem_resumo). Novo assets/bw-origem.js em materiais.html, academia.html e login.html: com ?o=código conta
  a VISITA, o PLAY do vídeo, o PDF baixado e a CONTA criada (o código fica 7 dias no aparelho); sem código nada é enviado. Configuração (ADM) ganhou ORIGEM DAS VISITAS (REDES)
  (hoje / 7 / 30 / 90 dias por código) e LINKS PRONTOS para copiar. Privacidade ganhou a linha da contagem. Teste no ar como visitante: ler e gravar a tabela = 401, resumo = 401,
  código inválido não grava, código válido grava; linha de teste apagada (0 linhas). Vigia: bw-origem.js só chama bw_origem_registrar. materiais, academia, aceite, xss, layout
  0 falhas. sw v454. PENTE FINO 396: medição de visitante é SÓ contador agregado (upsert n+1 por dia/código/evento), por função definer com lista fechada de eventos, regex no
  código e teto diário — nunca linha por visita nem identificador; o arquivo que mede é separado do que desenha a página (materiais.js continua sem rede).
- 13/12/2026 13:20 · Claude (dono: "uma área onde todo o material estará lá, com nome e o PDF disponível para download" — link único do ManyChat): materiais.html?m=todos = TODOS OS MATERIAIS (cada PDF com nome, o que tem dentro e ⬇ BAIXAR / ABRIR / ▶ AULA na própria linha, sem conta); material aberto ganhou "Ver todos os materiais". teste_materiais (+3) 0 falhas; vigia ✅. materiais.js v3, sw v456.
- 13/12/2026 14:20 · Claude (dono: "SIM"): Configuração (ADM) → LINKS PRONTOS no padrão do ManyChat (materiais.html?m=todos com dm-aula, dm-muse, dm-aula3, dm-muse4) e os códigos do YouTube em uso (yt-bw-comece, yt-comece-pequeno, yt-aula2). Contagem conferida no ar: dm-aula 6 visitas, ig-bio 4, yt-aula2 4, yt-comece-pequeno 3. sw v459.
- 13/12/2026 23:45 · Claude (pedido do marketing + dono: "um local fora aula, mas de fácil visualização para quem acessar o app atrás de conhecimento"): GUIAS E PROMPTS —
  material de post que não é aula (formato Guia/Prompts/Checklist, "Do post: …", capa opcional, sem aula) ganha seção própria: faixa 📚 GUIAS E PROMPTS no alto da BW Academia
  (antes dos cursos, com e sem conta), seção no topo de Todos os materiais (separada de "Materiais das aulas") e na página Comece por aqui. Link próprio materiais.html?m=<id>
  (o painel de origem já conta pelo id); pdf vazio = página "chega em breve" — o link já vale antes do arquivo. 1º: like-nao-paga-boleto (PDF ainda não entregue).
  teste_materiais (+8) e teste_academia 0 falhas; vigia ✅. academia-materiais v5, materiais v5, academia v11, sw v467.
- 17/12/2026 16:34 · Claude: Claude · EDITOR: v125 (auditoria × concorrentes, dono: 'sim'): velocidade empurra/puxa o resto da linha do tempo; apagar fecha o espaço em todos os aparelhos (+ 'Apagar e manter o espaço'/Shift+Delete); texto novo aparece na hora; celular: Dividir, Cortar começo/fim, Apagar e Trancar só na barra ao lado da prévia; NOVOS: 🎙 narração pelo microfone e recortar (4 lados). Testes novos teste_video_auditoria/narracao/recorte. Relatório docs/relatorios-area/2026-12-17-editor-v125.md
- 21/12/2026 21:16 · Claude: BW ACADEMIA: aula nova bonus-json-gemini-heygen (Dica do JSON, Gemini x HeyGen) e material json-gemini-heygen (PDF de 6 páginas), do Reels da palavra AULA. Publicada com o sim do dono.
- 23/12/2026 19:07 · Claude: Claude (dono: 'alterar a ferramenta Tela para REC BW… câmera, sistema livre de ajustes e travamentos… obturador quebrável… WAV 32 bits, 2 canais, interface externa'): REC BW (antes Gravador de tela) — abas CÂMERA · TELA · ÁUDIO. CÂMERA pela página com o que o aparelho libera: obturador com AJUSTE FINO quebrado (1/60,3) contra a cintilação de LED, ISO, Kelvin, foco, zoom e luz, AUTO/MANUAL/🔒 por grupo, TRAVAR TUDO, perfis (Palestra, Entrevista, Palco com LED, Reels, Meu perfil), guias, zebra e histograma fora do arquivo, som à parte em WAV. ÁUDIO: WAV 32 bits float (padrão) ou 24 bits, estéreo/mono, sem os filtros do celular, medidor em dB com aviso de estouro, ganho com trava, interface externa entra na lista ao plugar. Tudo cai em Minhas Gravações. App do Android vira 'REC BW (BETA)' e ganha o teste 'O QUE ESTE APARELHO LIBERA' (BwCameraInfo.java, só leitura). rec-bw.js, rec-camera.js, rec-wav-worklet.js novos. NÃO feito ainda: LOG, abertura e som 24/32 bits real da interface (precisam de parte nativa e do teste do aparelho do dono). NÃO provado: aparelhos reais.
