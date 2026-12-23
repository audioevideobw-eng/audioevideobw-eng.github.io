# IA: textos, imagem, vídeo, voz e chaves (Groq, Claude, Cloudflare, Gemini, ElevenLabs)

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

A IA da plataforma passa sempre por Edge Functions (chave só no Supabase): bw-ia (texto, áudio, visão; FREE/PRO com Claude e reserva Groq), bw-ia-imagem (FLUX), bw-ia-video (Gemini). IA no aparelho quando dá (MediaPipe, pdf.js, Tesseract). Erros reais: JSON cortado ou achatado, chave inválida derrubando tudo, parâmetro de API novo recusado, IA inventando dados.

**Arquivos principais:** docs/supabase/functions/bw-ia*, assets/fotos-nuvem.js, assets/minhas-ias.js

## Regras e erros já vividos nesta área (36)

24. Ferramentas de IA/PDF (assistente.html, transcricao.html, pdf.html; categoria MARKETING = marketing.html): a IA e os PDFs rodam NO APARELHO
    (Chrome Gemini Nano / Transformers.js / pdf-lib). Nunca colocar chave de API de IA no site; IA na nuvem só por Edge Function do Supabase
    com a chave guardada lá. Essas ferramentas não gravam nada na conta (só preferências ui_* locais).
49. IA de imagem no aparelho (MediaPipe): segmentador com delegate "CPU" (no iPhone a GPU troca as categorias); efeitos por máscara com
    desfoque que funciona em qualquer navegador (reduzir/ampliar, não ctx.filter); teste local com MÁSCARAS FALSAS conferindo pixel
    (docs/testes/teste_ia_retoque.py) e teste no ar com o modelo real.
51. Secret colado pelo dono: conferir pelo DIGEST (SHA-256) mostrado em Supabase → Edge Functions → Secrets antes de testar
    (`printf '%s' valor | sha256sum`); o botão "copiar" da Cloudflare não funciona no painel do app e colava outro conteúdo.
    O Claude nunca digita chave/token em campo — o dono cola (dica: linha NOME=valor no campo Name separa sozinho).
50. IA CRIATIVA (decisão do dono, 16/11): a ÚNICA saída do editor de fotos para a internet é assets/fotos-nuvem.js → Edge Function
    bw-ia-imagem (Cloudflare FLUX.2), só depois de confirm() da pessoa, cópia pequena (≤ 504 px), nada guardado, resultado vira foto NOVA
    ao lado da original; nudez/sexual recusado na função; 15 imagens/dia por conta, somando editor e CRIADOR IA (auto: vigia 7.8a).
65. Resposta de IA em JSON é ACHATADA antes de usar (aceita {"tipo":…}, {"acao":…} e {"tarefa":{…}}) e o prompt traz um EXEMPLO com o campo
    "tipo": o gpt-oss devolvia {"tarefa":{…}} e TODA ação virava "não entendi", enquanto a "resposta" dizia "lembrete criado". Se a IA não
    trouxer ação válida, cai para o entendimento no aparelho; a "resposta" da IA nunca diz que algo foi lançado. Teste com a IA REAL no ar
    (BWAgente.entender, sem gravar) — o simulado só devolvia o formato certo (auto: teste_agente_leitor.py).
86. "A IA não entende nada" de repente = PRIMEIRO chamar a bw-ia direto, logado, e ler o status e o corpo (17/11: 502 {"erro":"groq",
    "detalhe":"Invalid API Key"} — a chave da Groq guardada no Supabase deixou de valer; derruba Tio Cláudio, roteiro do Reels, assistente,
    transcrição e CRM de uma vez). Quem usa IA mostra o MOTIVO quando ela cai (chave, limite, rede), nunca "não entendi".
103. IMAGEM DA IA RECUSADA ("filtro" / "flagged" da Cloudflare) acontece até com pedido inocente: em lote, se a imagem de FRENTE (a base) falhar, pare os
     ângulos desse personagem (sem a base eles saem como pessoas diferentes) e tente outra descrição. Upload no bucket "trends" com upsert:true dá
     "row-level security" (falta regra de update): use upsert:false.
102. PROMPT IA (promptia.html + assets/promptia.js): biblioteca em public.bw_trends (leitura pública, gravação só is_bw_admin, RLS —
     docs/sql/2026-11-19-prompt-ia.sql) + imagens no bucket público "trends" (só ADM envia); a análise manda a imagem para a bw-ia
     (campo "imagem", modelo com VISÃO da Groq) SÓ depois de confirm(), cópia ≤ 768 px JPEG, nada guardado; o promptia.js nunca grava na
     conta (vigia). Modelo de visão da Groq muda de nome: a função tenta uma LISTA (MODELOS_VISAO) e devolve {erro:"visao", detalhe}.
124. 3D no site é MOTOR PRÓPRIO em canvas 2D (assets/bw3d-motor.js — sem biblioteca de fora, sem WebGL: funciona sem internet, no iPhone e
     dentro do BWReelsCelular.gerar com `desenhar(t,ctx)`): projeta, ordena por profundidade (pintor) e pinta cada face com luz; face virada
     para o outro lado some quando a malha é fechada (`fechado`), senão a normal é invertida para iluminar os dois lados. Limite do método:
     uma face grande pode passar à frente de faces pequenas — modelo fechado e bem exportado resolve. Leitores: GLB (sem Draco/meshopt — o
     JSON do GLB pode vir terminado em \0, tirar antes do JSON.parse; baseColorFactor é LINEAR → converter para sRGB), OBJ e STL (texto e binário).
158. IA DE TEXTO EM NÍVEIS (bw-ia): o pedido leva `nivel` (rapido | inteligente) e o servidor tem uma CADEIA por nível (rápido: gpt-oss-20b → llama-3.1-8b-instant;
     inteligente: gpt-oss-120b → llama-3.3-70b-versatile), passa para a reserva sozinho e devolve {modelo, nivel, reserva}; chave inválida (401) não tenta a reserva.
     Modelo Llama não recebe campos de raciocínio. BW Smart (padrão, ui_agente_nivel) decide no aparelho pelo pedido. A tela diz QUEM respondeu. A VARINHA reescreve
     o pedido sem inventar dado (falta algo = pergunta entre colchetes), tira a marcação e sempre tem ↺ voltar. Teste: `pg.evaluate("a=1;f=function(){}")` EXECUTA a
     função devolvida — envolver em `() => { … }` (a "chamada fantasma" com undefined parecia bug da caixa). Script de teste fora de docs/testes/ chdir para o lugar
     errado (usa __file__) e o servidor responde "Error response" (auto: teste_pede.py).
165. DESFAZER QUE PRECISA DE DOIS TOQUES: a foto do histórico não pode conter carimbo que o SALVAR muda sozinho (P.atualizado = Date.now()
     700 ms depois): o desfazer via "mudou" e gravava um passo igual com outro carimbo. Foto do histórico = JSON sem o carimbo (foto() no
     motion.js e no telas.js). Teste do desfazer = UM toque, esperando o salvar passar (> 0,8 s).
193. Mudou o FLUXO de um botão (EXPORTAR passou a abrir a janela de exportação): procurar em TODOS os testes quem clica nele (grep do id) e atualizar no
     mesmo commit — teste_cor, teste_mascara e teste_som ficaram esperando o vídeo que não vinha (só o teste_video tinha sido atualizado).
201. RASTREIO (assets/bw-rastreio.js; dono: "fogo seguindo a mão; automático com modelos"): MÃO = MediaPipe Hand Landmarker, CORPO = Pose Landmarker lite (CPU,
     modo VIDEO com carimbo sempre crescente), PONTO ESCOLHIDO = correlação normalizada em cinza com busca em volta e modelo que se atualiza devagar (para frente
     e para trás do quadro escolhido). Quadro perdido = reta entre vizinhos; suavização na hora de desenhar. c.rastro guarda o caminho em FRAÇÃO da imagem do
     take seguido; o item = ponto + c.x/c.y (arrastar ajusta o deslocamento); comRastro() embrulha o clipe com Object.create (desenharMidia, desenharTexto,
     elemento). Teste com vídeo sintético (quadradinho andando) + detector FALSO para a mão e o rastreador DE VERDADE no ponto escolhido
     (docs/testes/teste_video_rastreio.py); o modelo real só no aparelho (aqui não baixa). ELEMENTOS ANIMADOS (tipo "elemento": fogo, faíscas, brilho,
     fumaça, corações, raio, bolhas, estrelas) = desenho próprio, cada quadro só de t; grupos de take com c.mid não aparecem para eles.
231. DECUPAGEM COM IA (editor de vídeo; dono 25/11: "Gemini fazendo a decupagem"): a ÚNICA saída do editor para a internet é assets/bw-decupar.js →
     Edge Function bw-ia-video (Gemini, chave GEMINI_API_KEY só no Supabase, store:false, conta no bw_ia_contar 200/dia), e só depois do confirm()
     que diz para onde vai (vigia). Vai uma CÓPIA LEVE feita pelo BWProxy.fazer com op.qps=2 / op.kbps / op.somKbps (360p, ~12 KB/s; take longo
     baixa a imagem para caber em ~16 MB; > 40 min recusa) — o arquivo original nunca sai. Resultado no aparelho (ui_ve_decup por id da mídia);
     trecho vira clipe JÁ APARADO (corte = início). A API do Google muda: a função tenta uma LISTA de modelos e dois endereços (interactions →
     generateContent) e lê o texto da resposta nos dois formatos; ajudantes testados no Node 22 rodando o próprio .ts (--experimental-strip-types,
     sem tirar tipos na mão). Nota 0 da IA é nota 1, não "sem nota" (o teste pegou `+x || 3`). Variável que a biblioteca lê vai no TOPO (regra 210).
232. CHAVE DE IA DA PRÓPRIA PESSOA (decisão do dono, 25/11: "pode usar o modelo com limites sem conectar ou usar com conexão"; chave "só no aparelho"):
     IA com limite (imagens bw-ia-imagem, decupagem bw-ia-video) funciona sem configurar nada; conectar é OPCIONAL (assets/minhas-ias.js, painel
     `<div data-mia="cf|gemini">` em Configurações e nos tutoriais). A chave fica SÓ em localStorage ui_minhas_ias com o `dono` (outra conta no mesmo
     aparelho não usa), nunca na conta/Storage/código; vai no CABEÇALHO do pedido e a função usa, não grava, não registra e pula o limite. Conectada,
     a pessoa escolhe USAR MINHA CONTA / USAR A DA PLATAFORMA (`usar`). A tela nunca mostra a chave de volta (só os 4 últimos). Tio Cláudio/textos ficam
     de fora (decisão do dono). Publicar função pelo painel: clicar no "Deploy updates" do diálogo achado por find (por coordenada errou e nada subiu)
     e conferir o SHA-256 depois de recarregar (auto: vigia 7.8m, docs/testes/teste_tutoriais.py).
238. PDF com pdfMake: fontes próprias só em TTF (WOFF trava) e o addVirtualFileSystem SUBSTITUI o vfs (juntar com window.vfs); a CAPA inteira vai no
     background(página 1) com largura fixa em cada pilha (texto posicionado no conteúdo escapava para a página 2); título de seção + 1º bloco num stack
     unbreakable, e rótulo de grupo (ex.: "TV e publicidade") junto com o 1º item — senão fica órfão no pé da página. Teste que procura o nome no PDF
     olha content + background(1) (o nome da capa não está no content). Ditado: reconhecimento do navegador → texto → bw-ia corrige SEM acrescentar
     nada, com ↺ COMO ESTAVA; sem reconhecimento (iPhone instalado) grava e transcreve na bw-ia (?lang=pt) (auto: teste_presskit.py, vigia 7.8o).
243. NARRAÇÃO GRAVADA (dono, 26/11: "troque todas as narrações pela minha voz"): os tutoriais tocam o MP3 da voz clonada do dono (ElevenLabs) quando o
     manifesto assets/tutoriais/narracao.js tem o passo com a MESMA conta (h8) do texto falado; senão, a voz do aparelho. Mudou passo de tutorial = gerar de novo
     o áudio daquele passo (node docs/tutoriais/narracao.mjs --falta) no mesmo commit. Texto para voz: sem palavras em MAIÚSCULAS (a voz soletra), "BW" = "bê dáblio".
     MODO DIRETOR no tutorial: respostas REAIS da IA gravadas no navegador do dono e repetidas na captura pela ordem (roteiro → textos → imagens → mudança); o aviso de
     CRIAR IMAGENS vai para #qdAviso (não #qdDirAviso) e o painel do diretor FECHA sozinho depois — reabrir com BWDiretor.abrir() (auto: teste_tutoriais.py).
248. Variável LOCAL com o nome de uma função (`var rot = …` dentro do PDF, função `rot()` criada no mesmo dia) quebra a prévia inteira só
     quando aquele caminho roda (trabalho com link VER) — nome de função nova: procurar antes (regra 200). Módulo que mexe no item ABERTO
     (assets/presskit-mais.js) grava em BWPressKit.atual() e chama guardarAgora — gravar numa cópia de acharKit() some no próximo salvar.
     LINK PÚBLICO de algo do usuário (kit.html?k=TOKEN): tabela com RLS por auth.uid() + leitura por função security definer de UMA linha
     (nunca select público), arquivos num balde público SÓ dentro da pasta do token (regra de gravação pela tabela), versão nova numa
     subpasta nova e a antiga apagada depois de gravar; caixinha de autorização antes da 1ª publicação; página pública sem supabase-js,
     textos por textContent e links só http(s)/mailto (auto: docs/testes/teste_presskit_mais.py). Tradução por IA: só os campos de
     texto, chaves JSON iguais, conferência dos DÍGITOS (número mudou = fica o original) e numa CÓPIA (o original não muda).
249. Arquivo que a ferramenta produz (foto da IA) tem botão de BAIXAR SEMPRE À VISTA junto da própria foto — botão que só aparece depois de uma
     ação ou dentro de uma folha o dono "não achou". IA de imagem da plataforma (FLUX.2 klein 4B, cópia ≤ 504 px) muda o rosto: dar SEMPRE a saída
     ↗ EM OUTRA IA (baixar foto → copiar pedido com a trava → abrir Gemini/ChatGPT → ＋ TRAZER A FOTO PRONTA no mesmo lugar, com ↺ ORIGINAL).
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
261. FOTO DE IA COM DEFEITO (dono, 28/11: "cuidado com fotos com anomalias, verifique dedos das mãos e outras partes e contextos"): TODA imagem de
     IA (da plataforma, do MAESTRO ou de outro lugar) é conferida AMPLIADA antes de publicar: dedos (5 por mão, sem fundir), cada mão ligada a um
     braço e a uma pessoa, rostos, olhos, dentes, pés, objetos segurados (nada flutuando, duplicado ou derretido — a casamento-5 tinha taças sem
     mão), roupa e fundo com sentido, nenhuma letra falsa. Defeito = refazer; até a nova chegar, fica a anterior. O MAESTRO tem a mesma regra.
262. ECONOMIA (regra do dono, 28/11: "diminuir seu trabalho e seus gastos de crédito; trabalhe sempre otimizado e direto ao ponto, usando o MAESTRO
     como auxiliar"): criação vai para o MAESTRO; ele entrega em LOTE, com FOLHA DE CONFERÊNCIA (um JPG com o lote e os nomes), tabela curta do que
     conferiu, arquivos no nome final e textos no formato final, terminando com "✅ PRONTO PARA O CLAUDE" ou "❓ DÚVIDA PARA O CLAUDE". O Claude verifica
     a cada 30 min lendo só o fim da conversa (send_later), olha a folha uma vez e amplia só o suspeito; respostas ao dono curtas.
     TEMPO (dono, 29/11): o MAESTRO responde cada tarefa com "⏱ PREVISÃO: N min" (média da tabela TEMPOS dele) e entrega com "⏱ LEVOU: N min";
     o Claude marca a volta (send_later) para a previsão + 2 min, em vez de 30 min fixos. A previsão = MÉDIA das 3 últimas entregas
     do mesmo tipo (ele recalcula a cada ⏱ LEVOU) — em 29/11 ele previa 15 min e entregava em 6–10 (dono: "ele está bem mais rápido").
     ESPERA ATIVA (dono, 29/11: "ele está ocioso" / "vamos acertar este tempo"): depois de mandar a tarefa, CONFERIR que ela chegou (se aparecer
     "O assistente está reiniciando", mandar de novo na hora) e ficar lendo o fim da conversa a cada 30 s no MESMO turno até "✅ PRONTO PARA O CLAUDE"
     (cada leitura da aba tem limite de 45 s: ler, esperar ~40 s com sleep no Bash e ler de novo, até ~previsão + 3 min) — nunca deixar o dono avisar que ele terminou nem que ficou parado.
273. ESPELHO VELHO NO FLUXO (29/11, conferência com os dados do dono): COOP MIX e Bernoulli estavam com 3.600 e 2.500 no EVENTO, mas o espelho
     receita_ do fluxo continuava com 36.000 e 12.000 (valor digitado errado e corrigido depois no EDITAR do evento, que salvava sem refazer o espelho)
     → o Painel PJ mostrava R$ 75.100 em vez de R$ 29.150. Agora: salvarEventos sempre refaz o espelho, LANÇAMENTOS refaz ao abrir e o Painel usa o
     recebido do EVENTO para as linhas receita_. Quem soma receita de evento lê o EVENTO, nunca a cópia no fluxo. INDICADORES: saída manual de
     combustível/alimentação/hospedagem/frete/imposto é custo VARIÁVEL (RE_VAR); cachê de evento excluído continua custo; evento realizado sem
     valor contratado vira aviso e serviço "SEM VALOR" (não "prejuízo").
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
294. BACKUP NO APARELHO (01/12, dono: "backup de vídeos, imagens e dados no dispositivo"): assets/bw-backup-local.js junta TODO banco IndexedDB das
     ferramentas (indexedDB.databases(); lista de reserva CONHECIDOS) + as preferências ui_* num arquivo .bwbackup (BWBK + cabeçalho JSON + manifesto + os
     Blobs por referência — vídeo de GB não é copiado para a memória sem senha). Fica FORA sempre: sessão do login (sb-*), bwsync_*, ui_minhas_ias e o banco
     bw_cert; dados da conta (bw_*_v1) não vão porque já têm o backup diário do servidor. Senha opcional = PBKDF2-SHA256 310 mil voltas → AES-GCM 256 em
     pedaços de 4 MB (IV = prefixo + nº do pedaço, nº também como dado autenticado; tamanho final conferido → arquivo cortado é recusado). Loja que fica de fora
     (proxies) vai VAZIA no manifesto — sem ela o banco nascia sem a loja e o editor quebrava na versão 2 (achado no teste). Restaurar cria o banco na MESMA
     versão; banco mais novo no aparelho = escreve nas lojas que existem (nunca sobe a versão: travaria a ferramenta, regra 94); sem "trocar" só entra o que falta.
     PC: showDirectoryPicker com o atalho no banco bw_backup_local (fica fora do backup); celular: compartilhar o arquivo. Restaurar = <label> com input por cima
     (regra 203). Vigia 7.8z; teste com vídeo de 5 MB, File/Blob/ArrayBuffer/Float32Array/Date/Map, senha errada, cortado, nada de rede (docs/testes/teste_backup_local.py).
342. LEGENDA = CLIPE DE TEXTO COM PALAVRAS (05/12): legenda automática do editor de vídeo é um clipe de texto com c.leg (palavras com tempo desde o começo do clipe),
     não um tipo novo — herda arrastar, aparar, camadas, dividir, desfazer e render. Tudo que corta/move um clipe de texto precisa levar as palavras junto
     (dividirEm reparte pelo MEIO de cada palavra; aparar à esquerda desloca). Saída para a IA só pelo assets/bw-legendas.js → bw-ia, só o SOM, depois do confirm() (vigia).
     Fonte nova no canvas: pedir pelo document.fonts.load e redesenhar quando chegar; peso real da fonte em PESO (auto: teste_video_legendas.py).
344. VOZ HUMANA NÃO SE SINTETIZA (dono, 05/12: "as risadas, todas bugadas… tudo que tem fala humana"): risada, plateia, burburinho e lugares com gente feitos por
     conta (pulso + formantes) soam robóticos e não há ajuste que salve. Esses sons são criados no ElevenLabs (conta paga da BW = uso comercial; nada de pacote de
     terceiros — a pasta E:\ADOBE ARQUIVOS do dono só deu as CATEGORIAS) e ficam em trends/sons/<id>-v1.mp3; assets/ve-sons-arquivos.js lista e baixa na 1ª vez
     (BWSonsArq.baixar, o único fetch do arquivo; vigia), o editor guarda no aparelho. ve-sons.js fica só com o que não tem voz (vigia recusa risada/plateia lá).
     Trazer arquivo do ElevenLabs: aqui a rede recusa elevenlabsusercontent e a CSP do site também → navegar a aba do navegador do dono para a URL do próprio
     arquivo com o token da sessão no #hash (location.href, sem passar pelo chat), baixar lá (mesma origem) e PUT no link assinado do Supabase. O bucket trends
     recusa arquivo grande (413, ~2 MB): música de 3 min é cortada em ~78 s numa fronteira de quadro do MP3 (0xFF Ex). Música do ElevenLabs sai com "Instrumental
     Off" por padrão — conferir se não veio cantada.
355. LOTTIE: exportar só o que o formato desenha igual (forma, imagem) e ASSAR o movimento lendo o próprio motor quadro a quadro; texto vira imagem (camada de texto não toca no
     modo canvas do lottie-web); item que muda por dentro fica DE FORA e é listado antes de baixar. Conferir tocando no lottie-web de verdade, não só lendo o JSON.
390. RESPOSTA DE IA CORTADA (11/12, "dificuldade em lançar pelo assistente"): medido no ar, a resposta do Claude parava no meio do JSON e o pedido caía no
     entendimento simples do aparelho; e o texto do assistente passou de 2000 letras, o limite da função, cortando as REGRAS do fim. jsonDe fecha JSON
     cortado (aspas, chaves, colchetes) e descarta o campo pela metade; a lista de páginas vai por ÚLTIMO no texto; a função ganha folga de saída
     (max + 2000) e sistema até 6000. Ao mudar um texto de sistema, medir o tamanho que CHEGA na função (fetch interceptado), não o do arquivo.
393. ACADEMIA COMO PLATAFORMA DE ENSINO (13/12/2026, pedido do dono + relatório do time de marketing): TODO o material é aberto sem conta (decisão do dono:
     "sem enrolação, fica a cargo do usuário prosseguir no login") — a conta é OPCIONAL e o convite diz claramente o que ela acrescenta (plano, tarefas marcadas,
     certificado, pergunta à IA). Logado: perfil (foto ≤ 36 KB em JPEG, objetivo, tempo, cursos), plano com %, sequência de dias e medalhas, tudo em acad_progresso.
     Tarefa = a experiência da aula; com k a tarefa é conferida na conta (1 item basta) e concluir a aula exige a tarefa. Dúvidas comuns com solução, link e pedido
     pronto (assets/academia-aulas.js, só dados); a pergunta à IA só por assets/academia-ajuda.js → bw-ia (vigia). CERTIFICADO de curso livre emitido pela
     BRIGHTWAY (sem CNPJ, decisão do dono), fundo branco, preto e dourado, logo da marca em evidência; base legal Lei 9.394/96 + Decreto 5.154/04, nunca "MEC"
     nem "diploma"; carga horária = 2× o tempo das aulas; só com todas as aulas e testes do curso.
398. REDES SOCIAIS (redes.html + assets/redes.js núcleo + assets/redes-pagina.js tela; 13/12, dono: "PRO tem o assistente como base de gestão, o FREE acessa a página e alimenta
     manualmente"): dois dados na conta — mkt_redes (números do MÊS por rede, a mesma lista dos Indicadores do CRM; id rd_AAAA-MM_rede) e mkt_posts (um registro por post; em CHAVES
     + vigia). Rede nova = uma linha em REDES do redes.js. COLAR RELATÓRIO: a IA (bw-ia, nível inteligente) recebe SÓ o texto colado e devolve JSON; o aparelho confere cada número
     contra o texto (12500 ↔ "12.500", "12,5 mil", "12.5K" — o que não bate vem SUBLINHADO), mostra a prévia com NOVO/ATUALIZA e caixinha por item, e só grava no ✓ LANÇAR;
     relançar o mesmo relatório atualiza, nunca duplica (post = rede + link, ou rede + título + data). No assistente, relatório colado (texto longo + 3 palavras de redes + números)
     não passa pelo entendimento comum: PRO vai para a página com a prévia; FREE vê o cartão do PRO. A trava é UMA chave em cada arquivo (COLAR_SO_PRO no redes.js, REDES_SO_PRO no
     bw-agente.js). Caixa de pedido da página principal aceita 12 mil letras (era 1.500 e cortava o relatório calada). Conta pura testada no Node (/docs/testes/teste_redes.py + conta à mão).
379. parâmetro de API de modelo novo se confere no 1º pedido real — a resposta da função leva o `motivo` da queda para a reserva, senão o erro fica escondido atrás de uma resposta que "funciona".
414. preferência que pode ser do COMPUTADOR ou do PROJETO tem três peças — a global, a do projeto e a que VALE (projeto || global), recalculada num lugar só (pastasAplicar) a cada troca de projeto e no abrir do editor; quem lê usa só a que vale. Atalho de pasta (handle) nunca entra no JSON do projeto: fica num registro à parte com o id do projeto. Neste Chrome de teste, ler de volta do IndexedDB uma pasta do OPFS derruba o navegador — teste de "guardar pasta" usa pasta de mentira (só o nome).
428. EDITOR DE VÍDEO — ROSTO E MÃO NO RASTREIO (22/12): (a) o Hand Landmarker do MediaPipe devolve `visibility = 0` em TODOS os pontos (só o de corpo
  preenche) — filtrar a mão por visibilidade fazia ela NUNCA ser achada, e o teste não via porque o detector falso respondia 1; (b) detector falso de
  teste imita o FORMATO REAL da biblioteca (mesmos campos e valores) e traz sempre DUAS pessoas, a errada primeiro; (c) a máscara passa `inicio` e segue
  a pessoa/mão mais perto dela, da agulha para a frente e para trás; longe demais do último lugar = perdeu, não pula para outra pessoa; (d) tamanho do
  rosto não se mede pelos ombros (somem atrás de púlpito, livro ou fora do quadro): orelhas e olhos-boca; (e) distância entre pontos em fração da
  imagem sempre corrige largura/altura. Modelo novo de IA só é "provado" rodando o modelo de verdade. Teste: `teste_video_mascara_rosto_mao.py`.
438. **ASSISTENTE QUE PESQUISA E LANÇA COMPRA NO CARTÃO (22/12, dono: "pesquisas científicas", "aumente a capacidade dele de obter informações", "libere tudo").** (a) Pesquisa = Edge Function
     `bw-pesquisa` (ciencia: Europe PMC + OpenAlex + Crossref; web: web_search do Claude, reserva Wikipédia). As FONTES vêm sempre da busca, nunca do texto da IA; marca [n] que não existe e link
     escrito pela IA são tirados; estudo retratado fica fora. Só a PERGUNTA sai do aparelho. (b) FREE e PRO; cada pesquisa conta 3 pedidos no limite do dia e entra no teto do mês da bw-ia.
     (c) Bases externas só pelo servidor: o connect-src das páginas bloqueia, e é para continuar assim. (d) Compra: as contas moram em `assets/bw-cartao.js`, usadas pelos Lançamentos E pelo
     assistente; nunca copiar. (e) `extenso()` troca "uma" por 1: tirar o artigo antes de procurar valor ("comprei UMA TV de 2 mil" virava R$ 1). Testes: teste_agente_pesquisa_cartao.py e teste_bw_pesquisa.mjs.

## Pendências abertas (10)

- [ ] (11/12) BW SMART · PRO no ar (SQL e função publicados 12:35): dono testar a caixa do assistente logado (deve aparecer BW SMART · PRO · Claude Sonnet). Limite mensal da Claude Console baixado para US$ 200 (11/12, pedido do dono).
- [ ] (05/12 17:45) LEGENDA AUTOMÁTICA: função bw-ia com ?palavras=1 PUBLICADA e testada no ar. Falta o dono testar com um vídeo real com fala (PC e celular) e dizer quais estilos/fontes faltam. Tutorial só no fim (regra 279). Pacote do app do PC/.exe: pendente.
- [ ] (01/12) Narração na voz do dono dos passos refeitos e do tutorial novo "Editar no celular" (créditos do ElevenLabs).
- [ ] (30/11) Gravar na voz do dono os 9 tutoriais novos (central, legendas, prompt, personagens, invest, casa, telas, logo3d, motion) e os Reels narrados (créditos do ElevenLabs ~26/12).
- [ ] (30/11) Gravar na voz do dono os 4 passos novos da Foto colagem (colagem-carrossel 0 e 2, colagem-post 1 e 3) quando houver crédito no ElevenLabs.
- [ ] (25/11) MINHAS IAS: dono testar conectar uma chave de verdade (ex.: um token novo da Cloudflare dele) em Configurações → MINHAS IAS e gerar
      1 imagem com USAR MINHA CONTA; dizer se os tutoriais estão claros e quais tutoriais faltam.
- [ ] (19/11) BW SKILL: dono atualizar o BW para a 1.5 (aviso no app), instalar o EDITOR DE VÍDEO pela BW SKILL apontando as pastas dele e dizer se ficou claro; validar a skill no Codex/Gemini quando quiser abrir para eles.
- [ ] (17/11) QUADRO DE HISTÓRIA: dono testar no ar, logado (EXEMPLO → foto → CRIAR IMAGENS → MONTAR O VÍDEO), no PC e no celular; decidir se
      vale ligar uma IA de vídeo paga (por chave do usuário) e mandar a imagem da referência junto (muda a função bw-ia-imagem).
- [ ] (17/11) BW IA: dono criar as chaves grátis (Groq, Gemini, OpenRouter) e colar em ⚙ Minhas IAs; testar INSTALAR IAS RECOMENDADAS no PC.
- [ ] (17/11) BW REELS PRO: dono testar no ar — instalar o motor pelo ⚙ MOTOR NO PC, abrir o BW Reels Render e fazer um RENDERIZAR NO PC;
      conferir a IA real (ganchos/roteiro em JSON) logado.

## Últimas mudanças nesta área (histórico completo em docs/diario/)

- 11/12/2026 12:35 · Claude (dono: "sim"): BW SMART · PRO NO AR. SQL 2026-12-11-bw-smart-pro.sql rodado (SHA conferido no editor; conferência rls true/true, 1 e 0
  regras, 1 conta PRO) e bw-ia publicada (SHA afc2348d… igual ao repo antes e depois de recarregar). 1º teste: o Claude recusou o campo `temperature`
  ("deprecated for this model") e a reserva Groq respondeu sozinha com o motivo → campo tirado e republicado. Teste no ar logado: rápido = claude-haiku-5-5,
  inteligente = claude-sonnet-5-5, plano pro, custo anotado (625 micro-dólares em 2 pedidos). Regra 379: parâmetro de API de modelo novo se confere no 1º
  pedido real — a resposta da função leva o `motivo` da queda para a reserva, senão o erro fica escondido atrás de uma resposta que "funciona".
- 11/12/2026 14:05 · Claude (dono: "temos que providenciar um domínio e o app android" → "faça o necessário"): DOMÍNIO bwhubpro.com.br registrado pelo dono no Registro.br (CNPJ da BW, até 11/12/2028).
  FASE 1 (sem mudar nada para o usuário): zona DNS em modo avançado com 4 A (185.199.108–111.153), 4 AAAA (2606:50c0:8000–8003::153) e CNAME www → audioevideobw-eng.github.io;
  funções bw-ia, bw-ia-imagem, bw-ia-video e bw-avisos republicadas aceitando os dois endereços (ORIGENS_OK; SHA conferido antes/depois: 6d400735, a584f215, 0b0a4902, 626377a8; ping no ar ok);
  Supabase → URL Configuration ganhou https://bwhubpro.com.br/**; app Android aceita os dois endereços (allowNavigation + BwClient; .apk montado pelo GitHub). O arquivo CNAME do
  repositório NÃO foi criado: a virada (fase 2) só depois de o app do PC (motor/app.mjs SITE único → aceitar os dois) e o Android novo estarem nos aparelhos.
  Regra 381: trocar o endereço do site é migração em DUAS FASES — antes da virada, tudo o que confere a origem (CORS das Edge Functions, redirect do Supabase, allowNavigation do
  Capacitor, SITE do app do PC, CSP, links de e-mail) passa a aceitar os dois endereços e os apps instalados se atualizam; só então entra o CNAME.
- 11/12/2026 16:30 · Claude (dono: ícone de PRO + "para os free, opacidade menor e o recado assine o PRO; clicando vai aos planos; explicações de cada um"): SELO PRO (diamante dourado + PRO, vidro sem fundo) ao lado do escudo, no topo e no menu — conta PRO: aceso, leva a Meu plano; conta FREE: apagado e tracejado, "Assine o PRO", leva a pro.html; visitante não vê. Na caixa do assistente, o INTELIGENTE (Sonnet) aparece apagado no FREE com a explicação e "🔒 Assine o PRO para liberar", tocar abre pro.html; se o FREE tinha escolhido Inteligente, volta para BW Smart. Plano lido por bw_plano_meu (window.__bwPlano + evento bw-plano). layout.js v110, brightway.css v56, bw-pede v6, sw v429. Teste local com plano simulado (free/pro × 1280/390). PENTE FINO 383: recurso pago aparece para o FREE (apagado, com explicação do que dá e toque que leva aos planos), nunca escondido; o plano vem do servidor.
- 11/12/2026 23:40 · Claude (dono: "teste completo no assistente e no app, inclusive no iPhone… lançar pelo assistente difícil, app pesado ao abrir, no Motion os botões de ajuste e inserir mídia travados"):
  (1) ASSISTENTE: 12 pedidos reais no ar (sem gravar) — 11 entendidos pela IA em ~3 s; o de evento ("gasolina pro evento da Arte Eventos") voltava
  CORTADO no meio do JSON e caía no entendimento do aparelho. jsonDe fecha JSON cortado; regras do texto vão antes da lista de páginas (eram cortadas aos
  2000 caracteres). bw-ia com folga de saída e sistema até 6000 — ESCRITA, NÃO PUBLICADA (aguarda o "sim"). (2) ABERTURA: a página principal baixava
  4,2 MB, sendo 3,5 MB de bibliotecas que ela não usa (pdfmake, fontes, heic2any, tesseract) — tiradas de 20 páginas (65 tags); sw.js deixa de baixar
  2,9 MB a cada publicação. (3) iPhone/Motion: toque com tremor perdia o clique (faixaFirme cancelava o movimento), setinha ‹ por cima do 1º botão,
  ESCOLHER IMAGEM por click() que o iPhone ignora, dois toques em ＋ abrindo menu — corrigidos no Motion e no editor de vídeo. Teste novo
  teste_toque_tremido (0 falhas); motion_app, video_app, borda, toque_duplo, regua, motion_ferramentas, rolagem, layout, video_arrastar, roleta,
  agente_leitor, pede 0 falhas (teste_motion: as 2 antigas; tutoriais: narração faltando, conhecido). WebKit (Safari) não instala aqui (rede):
  conferido com Chromium simulando iPhone. bw-ferramentas v14, mo-app v6, ve-app v26, motion v16, bw-agente v31, layout v117, sw v442. PENTE FINO 388–390.
- 11/12/2026 23:55 · Claude (dono: "sim" para a bw-ia + "assistente esperto e com muita autonomia… abrir e executar tarefas no máximo possível; crie as regras e ambiente"):
  bw-ia publicada pelo painel (SHA 6d400735 → 6e6ed5b9, conferido recarregando); no ar o pedido com evento volta inteiro (end_turn, 218 tokens). ASSISTENTE ganhou
  o tipo MEXER: "apaga a reunião de quinta", "já paguei a luz", "conclui a convenção", "passa o dentista para sexta às 10" — acha o item no aparelho, mostra o
  cartão ✕ APAGAR / ✓ CONCLUIR / ✎ MUDAR com o item e os parecidos, faz no ✓; também sem IA. "abre o editor de vídeo e exporta" roda o comando ao abrir. Teste novo
  teste_agente_mexer (0 falhas, sem IA 1280 e IA simulada 390); agente_leitor, pede, agente_arrastar, layout 0 falhas; vigia ✅. bw-agente v32, layout v118, sw v443. PENTE FINO 391.
- 15/12/2026 09:20 · Claude (pedido do marketing, aprovado pelo Marcos): palavra VÍDEO no Reels "5 comandos para a IA criar vídeo" — aula bônus bonus-comandos-video (aberta, sem login; aviso do plano Google AI no Gemini) e regra própria do post em docs/sql/2026-12-15-ig-regra-comandos-video.sql (código reels-comandos-video, nasce DESLIGADA; a regra VÍDEO do "O mundo mudou" não muda — a regra do próprio post vence). SQL RODADO 09:20 (texto conferido por SHA-256; regra criada desligada, a do "O mundo mudou" segue ligada no Dg8JPObTUBF). Faltam o PDF da Muse e o link do Reels. academia-aulas v8, sw v478.
- 17/12/2026 18:16 · Claude: Claude · EDITOR: v129 (dono: 'sim'): REENQUADRAR SOZINHO — take mais largo que o formato (ex.: deitado num Reels) ganha pontos de Movimento que mantêm o assunto no centro: 🙂 SEGUIR A PESSOA (cabeça, modelo de corpo do MediaPipe, no aparelho) ou ↔ SEGUIR O MOVIMENTO (o que mais se mexe, sem baixar nada); caminho suavizado, editável em Movimento; TIRAR volta como estava. Painel no PC, faixa › Reenquadrar no celular. teste_video_reenquadrar novo. Relatório docs/relatorios-area/2026-12-17-editor-v129-reenquadrar.md
- 21/12/2026 21:16 · Claude: BW ACADEMIA: aula nova bonus-json-gemini-heygen (Dica do JSON, Gemini x HeyGen) e material json-gemini-heygen (PDF de 6 páginas), do Reels da palavra AULA. Publicada com o sim do dono.
