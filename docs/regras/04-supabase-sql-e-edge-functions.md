# Supabase: SQL, tabelas, baldes e Edge Functions

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

Tabelas novas sempre com RLS por auth.uid(); funções security definer com search_path; Edge Functions publicadas pelo painel do Supabase conferindo o SHA-256 do código antes e depois; chamadas com CORS aceitando x-client-info. O SQL só roda com o 'sim' do dono.

**Arquivos principais:** docs/sql/*.sql, docs/supabase/functions/*/index.ts

## Regras e erros já vividos nesta área (35)

17. Contratos, NF-e e comprovantes vão para o bucket PRIVADO `eventos-docs` e abrem por link temporário (`BWSync.urlSegura`) (auto).
22. Planilha só entra pelo PAINEL FINANCEIRO (ENVIAR PLANILHA). Nenhuma outra página tem envio de CSV/XLSX nem caixa de
    "planilha conectada" ou botão manual "Sincronizar com a conta" (a sincronia é automática) (auto). Exceção: PAINEL DE INVESTIMENTOS (mesmo sistema).
24. Ferramentas de IA/PDF (assistente.html, transcricao.html, pdf.html; categoria MARKETING = marketing.html): a IA e os PDFs rodam NO APARELHO
    (Chrome Gemini Nano / Transformers.js / pdf-lib). Nunca colocar chave de API de IA no site; IA na nuvem só por Edge Function do Supabase
    com a chave guardada lá. Essas ferramentas não gravam nada na conta (só preferências ui_* locais).
28. E-MAIL AUTOMÁTICO (bw-avisos): só para quem ligou em bw_avisos_pref; nunca reenviar (bw_avisos_envio); teste nunca manda para a equipe.
27. AVISOS (layout.js): o sino lê só dados do aparelho (já sincronizados) e nunca envia nada sozinho; link de presença do LEMBRAR EQUIPE
    passa por BWSync.registrarAgora (regra 26).
42. Toda função que redesenha uma lista colapsável chama ligarColapsaveis(box) no fim — senão, depois de salvar, a lista fecha e parece
    que não salvou. A sincronia ao abrir redesenha a página (~1 s): no teste, espere a página assentar antes de digitar.
43. Relatório que "tem anexos" junta os ARQUIVOS de verdade no fim (assets/bw-anexos.js: pdfMake → getBuffer → pdf-lib, link temporário
    do bucket privado); arquivo que não abre não trava o PDF — entra na lista "não entrou" mostrada ao usuário (auto: vigia).
51. Secret colado pelo dono: conferir pelo DIGEST (SHA-256) mostrado em Supabase → Edge Functions → Secrets antes de testar
    (`printf '%s' valor | sha256sum`); o botão "copiar" da Cloudflare não funciona no painel do app e colava outro conteúdo.
    O Claude nunca digita chave/token em campo — o dono cola (dica: linha NOME=valor no campo Name separa sozinho).
50. IA CRIATIVA (decisão do dono, 16/11): a ÚNICA saída do editor de fotos para a internet é assets/fotos-nuvem.js → Edge Function
    bw-ia-imagem (Cloudflare FLUX.2), só depois de confirm() da pessoa, cópia pequena (≤ 504 px), nada guardado, resultado vira foto NOVA
    ao lado da original; nudez/sexual recusado na função; 15 imagens/dia por conta, somando editor e CRIADOR IA (auto: vigia 7.8a).
53. Teste com Playwright e recurso externo (CDN, Edge Function): `service_workers="block"` — o sw.js busca direto na rede e a rota
    simulada do Playwright não vale (o QR "não aparecia" só no teste).
103. IMAGEM DA IA RECUSADA ("filtro" / "flagged" da Cloudflare) acontece até com pedido inocente: em lote, se a imagem de FRENTE (a base) falhar, pare os
     ângulos desse personagem (sem a base eles saem como pessoas diferentes) e tente outra descrição. Upload no bucket "trends" com upsert:true dá
     "row-level security" (falta regra de update): use upsert:false.
102. PROMPT IA (promptia.html + assets/promptia.js): biblioteca em public.bw_trends (leitura pública, gravação só is_bw_admin, RLS —
     docs/sql/2026-11-19-prompt-ia.sql) + imagens no bucket público "trends" (só ADM envia); a análise manda a imagem para a bw-ia
     (campo "imagem", modelo com VISÃO da Groq) SÓ depois de confirm(), cópia ≤ 768 px JPEG, nada guardado; o promptia.js nunca grava na
     conta (vigia). Modelo de visão da Groq muda de nome: a função tenta uma LISTA (MODELOS_VISAO) e devolve {erro:"visao", detalhe}.
173. FOTO DE EVENTO É PRIVADA (22/11): bucket eventos-midia NÃO é público (docs/sql/2026-11-22-fotos-privadas.sql). O dono abre por link
     temporário (BWSync.urlSegura entende o endereço público antigo dos dois buckets — dado antigo continua valendo como "nome"); o cliente só
     pela Edge Function bw-galeria (token de bw_galerias → links de 1 h, só a pasta do evento, Verify JWT desligado). Pasta sem registro em
     bw_eventos não assina nem para o dono (bw_evento_meu): teste registra o evento com BWSync.registrarAgora e apaga a linha no SQL depois.
     Script comum (bw-sync.js) sempre com ?v= em TODAS as páginas: sem ele o navegador ficou com a versão velha 10 min depois de publicar (auto: vigia 7.7b).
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
248. Variável LOCAL com o nome de uma função (`var rot = …` dentro do PDF, função `rot()` criada no mesmo dia) quebra a prévia inteira só
     quando aquele caminho roda (trabalho com link VER) — nome de função nova: procurar antes (regra 200). Módulo que mexe no item ABERTO
     (assets/presskit-mais.js) grava em BWPressKit.atual() e chama guardarAgora — gravar numa cópia de acharKit() some no próximo salvar.
     LINK PÚBLICO de algo do usuário (kit.html?k=TOKEN): tabela com RLS por auth.uid() + leitura por função security definer de UMA linha
     (nunca select público), arquivos num balde público SÓ dentro da pasta do token (regra de gravação pela tabela), versão nova numa
     subpasta nova e a antiga apagada depois de gravar; caixinha de autorização antes da 1ª publicação; página pública sem supabase-js,
     textos por textContent e links só http(s)/mailto (auto: docs/testes/teste_presskit_mais.py). Tradução por IA: só os campos de
     texto, chaves JSON iguais, conferência dos DÍGITOS (número mudou = fica o original) e numa CÓPIA (o original não muda).
251. EDITAR PELA PRÉVIA (press kit, 28/11): a prévia é o PDF desenhado pelo pdf.js — para saber o que está debaixo do dedo, cada foto vai com um
     LINK invisível só na prévia (m.previa → link "https://bw.foto/?k=<alvo>", lido por page.getAnnotations()); o mapa url→alvo nasce em modelo()
     (tg()) e o nó que repete a mesma imagem com outro papel leva _bw (tirado antes de ir ao pdfMake). Elementos livres (KIT.livres) entram no
     background da página (pdfMake não tem "na frente" com absolutePosition; o footer desloca) e a caixa de toque deles é calculada pelas medidas
     (elAlt). Ajuste aberto ao lado (.pk-modal.lado) com o PDF se refazendo ao vivo; fechar GUARDA (↺ COMO ESTAVA desfaz). Texto do pdf.js vem com
     espaços entre letras: teste compara sem espaços. FOTOS NA CONTA: assets/presskit-nuvem.js → balde privado presskit-fotos (<uid>/<kit>/<sha>),
     o press kit guarda o mapa das vagas + ajustes (kit.nuvem); quem mexeu por último ganha (_t); cópia de press kit não leva o mapa (vigia 7.8o).
258. EXEMPLO COM FOTO DE VERDADE (dono, 28/11: "vamos adotar esse padrão de mostrar com imagens nossas de como fica de verdade, e não só essa ilustração"):
     modelo de ferramenta visual (colagem, convite, álbum, press kit…) aparece com FOTOS REAIS do nicho criadas pela IA da plataforma (conta ADM, pessoas
     inventadas, sem marca/texto), guardadas em trends/amostras/<ferramenta>/<nicho>-<n>-v1.webp (upsert:false, ≤ 900 px webp) e lidas só por leitura com
     crossOrigin; o desenho ilustrado fica como reserva sem internet e nos testes (que abortam a pasta). A contagem por nicho no código (POOLS) = o que
     existe no bucket (limite ADM 100/dia: o que faltou vira pendência). Pedido recusado pelo filtro ("flagged") = outra descrição. Banco pago de terceiros
     (Adobe Stock, Shutterstock) NÃO entra nos exemplos de todos: a licença proíbe redistribuir em modelos — só nos projetos do próprio dono.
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
292. VARREDURA DE SEGURANÇA (01/12, dono com 2 vídeos: "14 testes de invasão" e "20 requisitos mínimos" + CSS injection + backup): relatório em
     docs/SEGURANCA-AUDITORIA-2026-12-01.md. Teste permanente docs/testes/teste_seguranca_xss.py — texto malicioso (script, svg onload, <style>, atributo)
     em todo campo de texto dos dados × todas as páginas × 1280/390: nada pode executar nem virar estilo; rodar quando uma lista nova desenhar dado do
     usuário ou de visitante (cadastro, pedido, planilha). Texto de quem digita NUNCA entra por innerHTML sem escape, nem na própria tela dele.
     Consulta de auditoria do banco (só leitura; tabelas sem RLS, regras "true", baldes sem limite, funções definer sem search_path) em docs/METODOS.md.
     Achados do banco: eventos-docs/eventos-midia sem limite de tipo/tamanho; senha mínima 6; e-mail de confirmação 2/hora (SMTP padrão); sem backup no
     plano grátis. Teste de GRAVAÇÃO como invasor (PATCH/DELETE na conta de outro) é barrado pela trava da sessão do Claude: só com autorização expressa do dono.
293. BACKUP E RESTAURAÇÃO (01/12, dono: "backup automático"): tabela public.bw_backup (RLS sem regra; só funções definer) + cron bw-backup-diario
     (06:30 UTC; 30 dias + dia 1 de cada mês por 12 meses) + bw_backup_lista/bw_backup_restaurar (só os dados de auth.uid(); guarda a cópia "antes").
     ARMADILHA: a sincronia MESCLA listas por id e reaplica lápides — restaurar só a nuvem não adianta, os aparelhos juntam de volta. Por isso
     BWSync.restaurarBackup grava o carimbo `__restauro` (linha em user_data, fora de CHAVES) e todo aparelho que ainda não viu o carimbo
     (bwsync_restauro_v1 por conta) LARGA a cópia local das CHAVES + a meta antes de sincronizar. Backup só vale depois de RESTAURAR de verdade:
     teste no banco real num bloco `do $$ … raise exception 'TESTE_DESFEITO …' $$` (estraga, restaura, compara com jsonb e desfaz tudo sozinho).
     O editor SQL do Supabase pede confirmação ("destructive operations") → botão Run query. Limite de tipo nas pastas: teste de envio como
     visitante precisa mandar um tipo ACEITO (PNG), senão o "recusado" é só o filtro de tipo e não prova a RLS (auto: docs/testes/teste_backups.py).
315. TAKE DIVIDIDO = MESMO PLAYER (relatório do iPhone v75): pedaços colados do MESMO arquivo (mesmo ponto, mesma velocidade, sem transição) não trocam de
     player no play — o que já toca passa para o pedaço seguinte (passar/contDe/sucDe em sincronizar); o take que acabou é visto ANTES do seguinte no laço,
     então a passagem acontece no lado de quem acabou (senão ele era pausado primeiro). 0 play, 0 pausa, 0 pulo na emenda (teste_video_continua.py).
344. VOZ HUMANA NÃO SE SINTETIZA (dono, 05/12: "as risadas, todas bugadas… tudo que tem fala humana"): risada, plateia, burburinho e lugares com gente feitos por
     conta (pulso + formantes) soam robóticos e não há ajuste que salve. Esses sons são criados no ElevenLabs (conta paga da BW = uso comercial; nada de pacote de
     terceiros — a pasta E:\ADOBE ARQUIVOS do dono só deu as CATEGORIAS) e ficam em trends/sons/<id>-v1.mp3; assets/ve-sons-arquivos.js lista e baixa na 1ª vez
     (BWSonsArq.baixar, o único fetch do arquivo; vigia), o editor guarda no aparelho. ve-sons.js fica só com o que não tem voz (vigia recusa risada/plateia lá).
     Trazer arquivo do ElevenLabs: aqui a rede recusa elevenlabsusercontent e a CSP do site também → navegar a aba do navegador do dono para a URL do próprio
     arquivo com o token da sessão no #hash (location.href, sem passar pelo chat), baixar lá (mesma origem) e PUT no link assinado do Supabase. O bucket trends
     recusa arquivo grande (413, ~2 MB): música de 3 min é cortada em ~78 s numa fronteira de quadro do MP3 (0xFF Ex). Música do ElevenLabs sai com "Instrumental
     Off" por padrão — conferir se não veio cantada.
369. BIBLIOTECA PESADA E OPCIONAL (LibRaw, 1,5 MB): cópia LOCAL sem alteração numa pasta própria com LICENCA.txt, carregada por import() só quando a
     pessoa toca no botão, selo SHA-256 de cada arquivo no vigia e crédito em docs/CREDITOS.md. A foto pronta continua abrindo na hora; revelar é escolha
     (no celular já vem em METADE). Teste com arquivo FEITO NA HORA (docs/testes/_dng.py: DNG Bayer sem compressão) — com e sem a foto pronta dentro e um
     arquivo que a biblioteca recusa. Variável `var` criada dentro de laço com await vale para a próxima volta: zerar no começo de cada volta.
376. CONEXÕES ENTRE CONTAS (10/12, ideia do dono): uma conta NUNCA lê user_data de outra. O que atravessa é uma CÓPIA ENXUTA em tabela própria
     (bw_conexoes = convite/ligação, bw_compartilhados = cartões), montada num lugar só (cartaoDe() em assets/bw-conexoes.js, campo a campo — vigia 7.8cx
     recusa valor, cliente e custos). Convite por link de uso único + ACEITE na conta de quem recebe (mostra nome e e-mail de quem convidou); qualquer lado
     desfaz e os cartões saem por cascata. No banco: RLS + permissão POR COLUNA (dono, convidado, situação e resposta só mudam por função definer que confere
     auth.uid()) — por isso nada de upsert (o ON CONFLICT exigiria UPDATE nas colunas travadas): ler, comparar e mandar só a diferença. Quem recebe guarda
     no APARELHO (ui_conexoes_cache, com o dono da sessão) e a agenda mostra como CAMADA À PARTE (externo, desligável; só na agenda da empresa);
     nada vira evento/lançamento dele. Tudo o que vem de outra conta entra na tela por esc(). Script que o layout.js carrega e depende do bw-sync.js
     espera o DOMContentLoaded (o bw-sync vem DEPOIS do layout na página). Texto colado por replace() em arquivo: conferir quantas vezes o alvo aparece
     (regra 109 de novo: o trecho da agenda entrou em duas funções e a segunda quebrou com "PJ is not defined").
392. ASSISTENTE PRO × FREE (11/12/2026, dono: "o modo PRO faz tudo, o FREE é limitado — agrega valor aos assinantes"): a IA conhece TODOS os tipos e o corte é feito
     no aparelho, em normalizar(), por window.__bwPlano (layout.js, bw_plano_meu): FREE = gasto/receita/entrada/conta/tarefa/custo de evento, agenda, contas, abrir página,
     desfazer; PRO = também mexer, evento, cachê, contato no CRM, abrir JÁ fazendo, perguntas de lucro/cachês/clientes/indicadores. Pedido PRO na conta FREE vira o cartão
     "🔒 RECURSO PRO" com ASSINAR (nunca some calado). Tipo novo do PRO = entra em PRO_TIPOS + NOME_PRO. DESFAZER: foto das listas antes de cada ação (CH_DESF, 15 passos);
     o que volta ganha _ed novo para vencer a sincronia. Teste PRO e FREE com window.__bwPlano fixo por defineProperty (teste_agente_mexer.py).
332. registro gravado depois (IndexedDB assíncrono) é montado NA HORA da chamada — montar dentro da transação pegava o projeto seguinte (projeto vazio salvo com o id do outro).
381. trocar o endereço do site é migração em DUAS FASES — antes da virada, tudo o que confere a origem (CORS das Edge Functions, redirect do Supabase, allowNavigation do Capacitor, SITE do app do PC, CSP, links de e-mail) passa a aceitar os dois endereços e os apps instalados se atualizam; só então entra o CNAME.
385. dado que existe nos DOIS lados (empresa paga, pessoa lança) nunca é sincronizado por cima: cada lado é dono do seu registro e a ligação é só um aviso + uma ação de um toque (atualizar, manter, tirar, ligar); o lado de quem paga só recebe a CONFIRMAÇÃO (recebi / não recebi), nunca o controle pessoal de quem recebe.
396. medição de visitante é SÓ contador agregado (upsert n+1 por dia/código/evento), por função definer com lista fechada de eventos, regex no código e teto diário — nunca linha por visita nem identificador; o arquivo que mede é separado do que desenha a página (materiais.js continua sem rede).
432. (22/12/2026, auditoria de segurança) **LOGIN, ROTINAS E PRIVACIDADE.** (a) Edge Function chamada pelo pg_cron só roda com chave que NASCE e FICA no Vault do banco
  (conferida por função só do service_role): ninguém digita segredo; sem chave = 401 antes de ler qualquer dado, e a resposta nunca traz e-mail nem conta.
  (b) Ligar "Confirm email" no Supabase só DEPOIS de a tela de login saber mostrar "abra o e-mail" e reenviar. (c) App Android: sessão e chaves (Local Storage do
  WebView) fora do backup do Google; projetos (IndexedDB) continuam. (d) Empresa nova que recebe dado de usuário = entra na privacidade.html na MESMA entrega
  (a Anthropic ficou 11 dias sem aparecer). Susto: `docs/PLANO-INCIDENTE.md`.
438. **ASSISTENTE QUE PESQUISA E LANÇA COMPRA NO CARTÃO (22/12, dono: "pesquisas científicas", "aumente a capacidade dele de obter informações", "libere tudo").** (a) Pesquisa = Edge Function
     `bw-pesquisa` (ciencia: Europe PMC + OpenAlex + Crossref; web: web_search do Claude, reserva Wikipédia). As FONTES vêm sempre da busca, nunca do texto da IA; marca [n] que não existe e link
     escrito pela IA são tirados; estudo retratado fica fora. Só a PERGUNTA sai do aparelho. (b) FREE e PRO; cada pesquisa conta 3 pedidos no limite do dia e entra no teto do mês da bw-ia.
     (c) Bases externas só pelo servidor: o connect-src das páginas bloqueia, e é para continuar assim. (d) Compra: as contas moram em `assets/bw-cartao.js`, usadas pelos Lançamentos E pelo
     assistente; nunca copiar. (e) `extenso()` troca "uma" por 1: tirar o artigo antes de procurar valor ("comprei UMA TV de 2 mil" virava R$ 1). Testes: teste_agente_pesquisa_cartao.py e teste_bw_pesquisa.mjs.
444. ANDROID, gravador de tela com SOM INTERNO (23/12/2026 22h, dono no Xiaomi: "falhando na pausa para gerar o arquivo… Não dá para gravar neste aparelho"; BwTelaServico.java):
  `MediaProjection.stop()` faz o Android chamar o `onStop` do retorno registrado — que chamava `terminar()` de novo. Enquanto o fim era imediato, a segunda chamada não achava nada;
  quando o fim virou DEMORADO (juntar imagem + som numa thread), ela apagava o vídeo no meio. Regra: todo encerramento que passa a ser assíncrono ganha uma trava (`fechando`) no
  começo de quem encerra, e o que já foi gravado nunca é jogado fora por falha de um passo extra (não juntou → salva só a imagem). O erro mostrado ao dono leva o MOTIVO entre parênteses.
  Só a montagem não prova serviço Android: o que roda em aparelho só fica "feito" depois do teste no aparelho.
447. **Service worker: `e.waitUntil` se pede NA HORA, e todo caminho com cache cai para a rede se falhar (24/12/2026, iPhone do dono: Foto colagem abriu só com o HTML — tela preta,
  sem botões — depois da mudança "código do aparelho na hora").** O `sw.js` chamava `e.waitUntil(...)` de DENTRO da promessa do `respondWith`, quando já havia cópia guardada;
  se o navegador recusa essa chamada tardia, a resposta inteira falha e NENHUM `.js/.css` com `?v=` chega à página (só na 2ª abertura, quando existe cópia). Solução: pedir a espera
  de forma síncrona no começo do tratador (promessa que se solta depois), `try/catch` em volta, e `.catch(() => fetch(e.request))` no fim de todo `respondWith` que usa cache.
  A causa NÃO foi vista no Safari (aqui não há WebKit): é a leitura do código que bate com o sintoma; só o aparelho confirma. Área: fechamento/versões (sw.js).
455. **Duas etapas valem no SERVIDOR, não só na tela (Supabase, 27/12).** Conta com aparelho cadastrado só passa com a sessão completa (aal2). (a) Tabela nova com dado da conta: além das regras de dono, `create policy "duas etapas" on public.X as restrictive for all to authenticated using ((select public.bw_sessao_forte())) with check ((select public.bw_sessao_forte()))`. (b) Função `security definer` que age pela conta: usar `public.bw_uid()`, nunca `auth.uid()`; sem o código ela devolve vazio e a função tem de recusar quando vier vazio. (c) Balde novo com arquivo privado: incluir na regra "duas etapas" de `storage.objects`. (d) SQL que mexe em permissão leva a prova dentro da mesma transação (contar antes, contar depois, `raise exception` se mudou): falhou, desfaz sozinho. Excluir conta e restaurar backup nunca são chamadas na prova. Vigia 7.12. SQL: `2026-12-27-duas-etapas.sql` e `-parte2.sql`.

## Pendências abertas (11)

- [ ] (16/12 10:50) E-MAILS AUTOMÁTICOS SUSPENSOS (bw-avisos-diario pausada): dono dizer quando religar, ou se quer mudar o que é enviado antes. O botão de ligar/desligar no sino continua na tela, mas não manda nada enquanto estiver pausado.
- [ ] (13/12) MURAL DAS CONEXÕES no ar (SQL rodado 18:25): dono testar com uma conexão de verdade (avisar um post, apoiar, convite REDES). Falta: decidir se o aviso pode ir só para algumas conexões (hoje vai para todas as ativas; pede SQL novo) e o app do PC do fim do dia.
- [ ] (13/12) PRESENTE DE 7 DIAS: SQL rodado 17:15. Falta alguém com conta FREE abrir o presente (teste real da animação e da voz no celular). App do PC do fim do dia: incluir BW REDES (app/apps/lista.json, redes.ico, DESTINOS, PAGINAS).
- [ ] (11/12) VOUCHERS no ar (SQL rodado 12:45): dono gerar um voucher em Configuração (ADM) → VOUCHERS DO PRO e pedir a alguém com conta FREE para ativar em Configurações → MEU PLANO (é o teste que falta).
- [ ] (11/12) LOGIN: 12 contas ainda entram só pelo Google — avisar esses usuários para entrar pelo link "Minha conta foi criada com o Google" e CRIAR SENHA; quando zerar, desligar o provedor Google no Supabase e tirar o link. (A conta de e-mail sem confirmar foi liberada por SQL em 11/12 12:22, com o "pode liberar" do dono.)
- [ ] (11/12) PAGAMENTO → PRO AUTOMÁTICO (decisão do dono: Mercado Pago = mensalidade do app/assistente PRO; Hotmart = cursos PRO em pacotes mensal/anual que já levam o acesso à plataforma): falta o dono criar as contas de vendedor, definir preços/pacotes; Claude faz os 2 webhooks (Edge Functions) que gravam em bw_planos com a data de validade.
- [ ] (11/12) BW SMART · PRO no ar (SQL e função publicados 12:35): dono testar a caixa do assistente logado (deve aparecer BW SMART · PRO · Claude Sonnet). Limite mensal da Claude Console baixado para US$ 200 (11/12, pedido do dono).
- [ ] (10/12) CONEXÕES NO AR (SQL rodado 19:58): dono abrir Minha empresa → Conexões → ＋ CONVIDAR, mandar o link ao Anderson (ele precisa estar numa EQUIPE e o evento usar essa equipe) e dizer o que ajustar. Etapa 2 = cachês (a receber / recebido, com a chave "mostrar valor"). Depois: tipos Parceiro e Cliente. Entra no app do PC de hoje.
- [ ] (17/11) Login obrigatório no Assistente/Studio: decidir quando ligar (precisa de Edge Function de ativação + botão ATIVAR NESTE PC no site).
- [~] Ideias do dono (15/11): FEITO no app (sino AVISOS + notificação do aparelho + LEMBRAR EQUIPE por WhatsApp/e-mail/grupo, grátis).
      E-mail automático diário FEITO (15/11, grátis — bw-avisos). WhatsApp automático: só pela API da Meta (paga) — não feito, decisão do dono.
- [ ] (26/12 16h24) .aab 1.0.349 ENVIADO ao teste fechado Alpha (lançamento 10, 100%, SHA-256 71a7a041…), "Alterações em revisão". APROVADA 26/12 16h49, no ar para os testadores. Falta, num Android de verdade: EXPORTAR no editor de fotos deve gravar em Pictures/Brightway. PC: pacote + BW-Setup.exe no fechamento do dia (editor de fotos com EXPORTAR).

## Últimas mudanças nesta área (histórico completo em docs/diario/)

- 13/12/2026 15:30 · Claude (dono: "vamos fazer isso… posts turbinados com tráfego pago e os em destaque passam a usar o ManyChat; carrossel e dicas ficam com o direct;
  a equipe de marketing coordena"): HÍBRIDO MANYCHAT × DIRECT. SQL docs/sql/2026-12-13-ig-hibrido.sql (bw_ig_posts: quem atende cada post, motivo e código opcional;
  colunas desde e token_origem) ESCRITO, NÃO RODADO; função bw-ig-direct atualizada no repositório (pula post do ManyChat, código por post, MARCO ZERO na 1ª rodada,
  token novo colado vale na hora, renovação que falha não para a rodada) NÃO PUBLICADA — aguardam o "sim". Painel do ADM: cartão INSTAGRAM · COMENTÁRIO → DIRECT
  (aviso verde/âmbar/vermelho, 12 posts com DIRECT | MANYCHAT, marcar pelo link, marcados com ✕ TIRAR, palavras e respostas). Instruções: PASSO-A-PASSO.md (seção
  Híbrido) e no projeto claude/instagram-direct-hibrido.md (para o time). Testes: teste_ig_hibrido.py 0 falhas × 1280/390; funções novas testadas no Node; vigia ✅. sw v460. PENTE FINO 397.
- 13/12/2026 15:40 · Claude (dono: "rode o SQL e PC primeiro"): HÍBRIDO NO AR. SQL docs/sql/2026-12-13-ig-hibrido.sql rodado (SHA 183dc257 conferido no editor; rls true, 1 regra,
  2 colunas novas) e bw-ig-direct publicada (SHA c5b57d99 igual ao repo depois de recarregar). 1ª publicação: o painel não falava com a função — o supabase-js manda o
  cabeçalho x-client-info e o CORS só aceitava authorization/apikey/content-type → acrescentado e republicado (regra: função chamada por functions.invoke precisa de
  x-client-info no Allow-Headers). No ar, logado ADM: status ok (2 palavras), post de TESTE gravado na lista, visto na situação e apagado (0 sobrando); cartão mostra
  "Ainda não ligado". Visitante: ler bw_ig_posts = 401. Teste de gravação como visitante barrado pela trava da sessão (só com autorização expressa do dono).
- 13/12/2026 17:15 · Claude (dono: "Sim"): PRESENTE DE 7 DIAS NO AR. SQL docs/sql/2026-12-13-presente.sql rodado no Supabase (SHA-256 bd38bd98… conferido no editor; 1 linha de conferência). Teste no ar — visitante: abrir o presente, ler a tabela e ler o plano = 401; logado (dono): tabela bw_presentes = permission denied e bw_plano_meu devolve presente "nao" (PRO sem prazo, como previsto). NÃO testado: abrir o presente de verdade (precisa de uma conta FREE; o Claude não cria contas). Proteções contra várias contas (código por e-mail, um por aparelho) NÃO feitas por decisão do dono ("o uso da API só ocorre quando o sistema é utilizado"); fica o teto de US$ 180/mês.
- 13/12/2026 18:25 · Claude (dono: "sim"): MURAL NO AR. SQL docs/sql/2026-12-13-mural.sql rodado no Supabase (SHA-256 f8875451… conferido no editor; aviso "destructive operations" = troca da regra de tipos e das políticas do próprio mural). Teste no ar — visitante: ler bw_mural = 401; logado (dono): ler ok, link de fora das 4 redes recusado (23514), aviso de TESTE criado, alterar = permission denied, apagado (0 linhas sobrando). NÃO testado com duas contas reais nem o convite do tipo REDES.
- 13/12/2026 18:50 · Claude (dono: "faça o seu que eu vou fazer testes"): MURAL — fechamento do meu lado. Redes sociais: botão 📣 em cada post com link avisa as conexões pelo mural (confirm antes; mesmo BWMural.criar). Privacidade (item 5) e Segurança e seus dados (tabela de compartilhamentos) ganharam a linha do mural. Tour: novidades MURAL DAS CONEXÕES e PRESENTE DE 7 DIAS DE PRO. Texto das mudanças do dia entregue ao dono para a equipe de marketing. teste_redes (+3), tour, mural 0 falhas; vigia ✅. redes-pagina v2, bw-tour v9, sw v466. NÃO feito: escolher para quem vai o aviso (aguarda decisão do dono; pede SQL).
- 17/12/2026 15:14 · Claude: Divisão de tarefas (dono: "autonomia para mexer só na parte referente ao editor de vídeo"): a sessão do projeto BW Editor de vídeo passa a alterar e publicar sozinha os arquivos do editor (lista no AGENTS.md); arquivos comuns, SQL, apps e outras páginas continuam com a plataforma; regras para conflito no sw.js e no diário.
- 24/12/2026 18:51 · Claude: Claude (dono: 'atualize para eles a melhor versão do app'): GOOGLE PLAY — .aab 1.0.339 enviado ao teste fechado Alpha (lançamento 8, 100%; arquivo conferido pelo SHA-256; só o aviso de sempre), 'Alterações em revisão'. Os testadores seguem na 1.0.333 até o Google aprovar. NÃO provado: aprovação do Google.
- 27/12/2026 11:15 · Claude: Claude (dono: 'sim', 11h12): SUPABASE — duas etapas também no servidor (docs/sql/2026-12-27-duas-etapas.sql). Conta com aparelho cadastrado só lê e grava os dados sincronizados, e só é administradora, com o código. Provado na mesma transação: só a senha = 0 linhas; com o código = tudo; conta sem duas etapas = igual. Dono ligou na conta dele, com aparelho de reserva, e entrou com os dois.
