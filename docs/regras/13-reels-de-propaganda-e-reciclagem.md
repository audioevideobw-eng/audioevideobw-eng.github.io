# Reels de propaganda dos apps e RECICLAGEM de locuções

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

Propagandas em 9:16 com telas reais dos tutoriais, voz Marcio do ElevenLabs e trilha baixa; cada locução paga vira banco de falas para reaproveitar. Skill bw-reels-pro.

**Arquivos principais:** docs/reels/vitrine.py, docs/reels/reciclagem.py, docs/reels/banco/

## Regras e erros já vividos nesta área (5)

272. INÍCIO DE CADA APP (app-inicio.html?app=ID + assets/app-inicio.js; dono, 29/11: "a página principal será reformulada para cada app… moderno e
     comercial, mantendo a pegada de assistente e scroll"): UM desenho para todos os apps, conteúdo por app numa entrada de C (h frase, f o que é,
     d cartões, p 3 passos, a atalhos, q 3 pedidos ao assistente) — app novo = linha no bw-apps.js + entrada em C (o teste percorre TODOS os ids do
     catálogo). Abre como app sozinho (layout SOLO_PAG "app-inicio": "*", assistente sempre à vista), com a caixa do assistente (bw-pede.js) e os pedidos
     prontos, cartões numa faixa que rola para o lado, apps do mesmo pacote e, nos de gestão, os números do mês (ambiente.js). O nome do app na barra
     (bw-solo HOME) e o ícone próprio (bwapp.html) levam a ela; ▶ ABRIR da Central também. Modo PRETO E BRANCO continua o padrão e os modos continuam
     valendo (cores da página = cor do app em --ai-cor) (auto: docs/testes/teste_app_inicio.py).
282. MODELO DE REFERÊNCIA DOS REELS (dono, 30/11: "estes são os modelos que mais me agradaram, salve como referência"): propaganda dos apps =
     docs/reels/vitrine.py — estúdio escuro com luz no chão, telas REAIS dos tutoriais flutuando em perspectiva com sombra e reflexo, o dedo tocando
     onde o tutorial toca, ícone do app ao lado, legenda palavra por palavra (palavra-chave em itálico com caixa), voz Marcio (ElevenLabs, eleven_v4,
     plASsyS7JE6GCAvx9uIc), trilha BAIXA (−14 dB sob a voz: a voz e os apps são o foco) e "LINK NA BIO" no fim. Um vídeo POR NICHO (gestão, criação,
     documentos), a fala mostrando o app dela, e a CONDUÇÃO muda entre os nichos para não repetir: gestão abre na máquina de apps e corta com soco
     de zoom; criação abre com as telas em leque e corta em chicote; documentos abre com a pilha de telas e corta subindo; o ecossistema é a cidade
     (gestão) ou o trio de telas (criação/documentos). Nada de logo de rede social ou de terceiros (desenho próprio).
283. RECICLAGEM (dono, 30/11: "reutilizar as criações e locuções para economizar — deixe como regra, vamos chamar de reciclagem"): toda locução
     gerada é cortada nas pausas e entra no BANCO (docs/reels/banco/<id>.ogg + falas.json com texto, cena e palavras-chave; docs/reels/reciclagem.py
     cortar/lista). Vídeo novo = ROTEIRO de ids (reciclagem.ROTEIROS, ex.: gestao60) montado pela voz do banco com respiros iguais até a duração
     pedida (vitrine.py gestao60 | criacao60 | documentos60); SÓ a fala que falta é gerada, curta, e entra no banco. 30/11: os 3 vídeos de 60 s
     saíram com ~600 créditos (3 falas extras) em vez de ~2.700 (3 locuções novas inteiras). Fala com número de ordem ("O segundo é…") só entra no
     mesmo lugar da ordem. Fronteiras das frases conferidas no arquivo .cortes (a "maior pausa" sozinha errou a 1ª frase). Saídas com o nome do
     roteiro (trilha e mixagem por vídeo): renderizar em paralelo com o mesmo arquivo de mixagem trocava o som de um vídeo pelo do outro.
344. VOZ HUMANA NÃO SE SINTETIZA (dono, 05/12: "as risadas, todas bugadas… tudo que tem fala humana"): risada, plateia, burburinho e lugares com gente feitos por
     conta (pulso + formantes) soam robóticos e não há ajuste que salve. Esses sons são criados no ElevenLabs (conta paga da BW = uso comercial; nada de pacote de
     terceiros — a pasta E:\ADOBE ARQUIVOS do dono só deu as CATEGORIAS) e ficam em trends/sons/<id>-v1.mp3; assets/ve-sons-arquivos.js lista e baixa na 1ª vez
     (BWSonsArq.baixar, o único fetch do arquivo; vigia), o editor guarda no aparelho. ve-sons.js fica só com o que não tem voz (vigia recusa risada/plateia lá).
     Trazer arquivo do ElevenLabs: aqui a rede recusa elevenlabsusercontent e a CSP do site também → navegar a aba do navegador do dono para a URL do próprio
     arquivo com o token da sessão no #hash (location.href, sem passar pelo chat), baixar lá (mesma origem) e PUT no link assinado do Supabase. O bucket trends
     recusa arquivo grande (413, ~2 MB): música de 3 min é cortada em ~78 s numa fronteira de quadro do MP3 (0xFF Ex). Música do ElevenLabs sai com "Instrumental
     Off" por padrão — conferir se não veio cantada.
394. MATERIAL PARA QUEM CHEGA DAS REDES (dono, 13/12: "sem enrolação"): o arquivo vem PRIMEIRO, com BAIXAR na 1ª tela e sem pedir conta/e-mail;
     propaganda e convite vêm DEPOIS. O link mandado nas redes (materiais.html?m=<id da aula>) já funciona antes do PDF existir (abre a aula aberta e avisa)
     e nunca precisa mudar. Página pública sem login segue o modo pelas variáveis --m-* (sem cor escrita: no PRETO E BRANCO as bordas brancas sumiam);
     CSS novo nunca dentro do <style id="bwAntiMoldura"> (regra 239 de novo — o primeiro "</style>" da página é o dele). Teste de download: PDF de
     verdade na pasta durante o teste (route.fulfill deixa o download do Playwright "canceled") (auto: teste_materiais.py, vigia).

## Pendências abertas (1)

- [ ] (19/11) INSTALADOR 1.4: GERADO e publicado em 19/11 22:25 (com a preparação automática); dono instalar; a partir dela as atualizações chegam sozinhas. Antes: dono abrir Vídeos\\bw-reels-studio\\instalador\\BW-Setup.exe, avançar até o fim e abrir o ícone BW; dizer se instalou e abriu. Decidir sobre a licença comercial do Inno Setup.

## Últimas mudanças nesta área (histórico completo em docs/diario/)

- 30/11/2026 21:45 · Claude (dono: "muito curto e a finalização seca" + "organize por nicho, tudo em um só, fácil e rápido, livre de propagandas" + referência de cortes rápidos com "troque skill pelos apps; cada propaganda pega um nicho"): comercial3 com 1 min 31 s em 3 capítulos (Criação e marketing · Escritório e documentos · Gestão e vendas, 18 apps) e final com mosaico, letreiro com brilho e saída escurecendo; novo docs/reels/hype.py = UMA propaganda por app (roteiro por app no dicionário APPS; 1ª: BW COLAGEM, 36 s, letra condensada Anton, raios e faíscas na cor do app, impacto a cada corte, "ENTRE NO MUNDO DA BRIGHTWAY" + LINK NA BIO). Armadilha: ImageDraw com cor translúcida num RGBA SUBSTITUI o pixel (não mistura) — desenhar em RGB com modo "RGBA" ou numa camada.
- 30/11/2026 22:06 · Claude: hype COLAGEM com VOZ PROFISSIONAL aprovado pelo dono ("TOP"): voz Marcio – Viral Hook Narrator (biblioteca ElevenLabs, eleven_v4, pt-BR neutro — o dono achou a voz clonada dele robótica e pediu sem jeito mineiro), cortes nos tempos da fala (silencedetect → "tempos" no roteiro colagem_voz do docs/reels/hype.py), música abaixando sob a voz (sidechaincompress, voz com apad). Áudio trazido pelo navegador do PC (elevenlabsusercontent é bloqueado aqui) em Opus 28 kbps salvo pelo resultado da ferramenta. Próximo: uma propaganda por app/nicho no mesmo formato.
- 30/11/2026 23:40 · Claude (dono: "mostre mais as ferramentas em funcionamento" + "faça a locução com a propaganda do app completo"): propaganda BW APPS completa com voz (Marcio, 48 s, 1 take ~739 créditos) — docs/reels/hype.py bwapps_voz: elemento novo "uso" passa os quadros REAIS dos tutoriais no celular com o dedo tocando onde o tutorial toca (quadros.js) e o ícone do app ao lado; 8 apps (orçamento, vídeo, foto IA, colagem, PDF, CRM, painel, assistente) + "caro", "aparelhos". Tempos pelo silencedetect.
- 30/11/2026 23:50 · Claude (dono mandou um reel de referência — máquina de vender com os apps, telas flutuando em 3D com reflexo, legenda palavra por palavra — e pediu "um por nicho, mostrando o app de acordo com a fala, trilha mais baixa, chame a atenção"): docs/reels/vitrine.py `gestao|criacao|documentos` (texto do dono no de gestão), voz Marcio (1 take por nicho, ~400 créditos cada), telas reais dos tutoriais com o dedo tocando, soco de zoom em cada corte, trilha a −14 dB sob a voz. Frases da fala → cenas pelas pausas conferidas (arquivo voz.wav.cortes; maior-pausa sozinha errava a 1ª frase). Desenho próprio, sem logo de rede social.
- 01/12/2026 00:10 · Claude (dono: "vídeos de 60 s", "reutilizar as criações e locuções — RECICLAGEM", "skill BW REELS PRO"): docs/reels/reciclagem.py + banco com 52 falas (716 KB) das 6 locuções já pagas; vitrine.py gestao60/criacao60/documentos60 (60 s, só 3 falas novas, ~600 créditos); condução diferente por nicho (máquina/leque/pilha, soco/chicote/subida, cidade/trio). Regras 282–283. Skill BW REELS PRO proposta ao dono.
- 01/12/2026 22:50 · Claude (dono: "o editor de vídeo tá muito ruim e longe do esperado para ser comercial… analise um software e aprenda como ele faz para não travar" →
  pasta do Filmora 16 + "faça testes" + "faça tudo"): ESTUDO do Filmora pelos registros e teste ao vivo com os takes Sony 4K 60p (docs/ESTUDO-FILMORA-2026-12-01.md):
  importar sem copiar, miniaturas e motor em processos separados, decodificação pela placa com 90 quadros prontos à frente, índice de quadros-chave,
  prévia menor, vigia de memória, medidor de quadros perdidos. ETAPA A feita: MOTOR FORA DA TELA (ve-motor.js + ve-motor-worker.js) — parado e arrastando
  o quadro vem do motor (8–13 ms por pulo no teste; a página não trava), o 1º quadro do próximo take fica pronto antes da emenda, e o RENDER usa o quadro
  exato do motor (360/360 quadros com os <video> "pesados" de propósito, sem preto, com som). 🩺 ganhou a linha do motor. teste_motor (novo),
  teste_video_motor (novo) e 11 testes do editor 0 falhas; vigia ✅. NÃO testado em iPhone nem com os takes 4K reais. video-editor v59, ve-diag v4, sw v349. PENTE FINO 298.
- 14/12/2026 16:05 · Claude (pedido do marketing, dono: "sim"): AULA BÔNUS "Como fiz o comercial O mundo mudou" (bonus-mundo-mudou, 1ª da trilha Primeiros passos na prática)
  com o comercial hospedado no site (materiais/comercial-o-mundo-mudou.mp4 — academia.js aceita v = materiais/*.mp4) e o PDF de 12 páginas; o 1º play do vídeo do site
  conta como play no bw-origem. DIRECT: regra de UM post (shortcode/media_id), texto próprio com {link}, resposta pública só depois do direct dar certo e antes_ok
  (responde quem comentou antes de ligar, dentro dos 7 dias) — docs/sql/2026-12-14-ig-regra-post.sql. Sem texto provisório: o Instagram aceita UMA resposta privada
  por comentário (o provisório queimaria o link). O dono aprovou publicar o material com o Maestro citado no PDF/vídeo. academia v12, aulas v7, materiais v7, bw-origem v2, sw v475.
- 13/12/2026 09:10 · Claude (dono: "os PDFs ficam a cargo da equipe de produção do marketing; construa o ambiente de acesso junto à plataforma de ensino e a página de
  visitantes das redes; material sem enrolação, depois a propaganda do app e o convite para novos conteúdos"): página pública materiais.html?m=ID (assets/materiais.js) —
  1º o material (BAIXAR O PDF em um toque, sem conta nem e-mail; ABRIR AQUI; VER A AULA), depois mais materiais, o app (8 telas reais, CRIAR MINHA CONTA, BAIXAR O APP) e o
  convite (Instagram @bwhubpro, YouTube, BW Academia, "comente AULA"); PDF ainda não entregue = abre a aula e avisa "chega em breve" (o link da DM já vale). Lista
  assets/academia-materiais.js (começa vazia; PDFs em materiais/<id>.pdf); aula mostra MATERIAL DESTA AULA e o índice ganha 📄 MATERIAIS EM PDF quando houver.
  Guia de entrega para o time: docs/academia/materiais-pdf.md (também no projeto). Teste novo teste_materiais (0 falhas × 1280/390); academia, rolagem 0; vigia ✅.
  academia.js v9, sw v449. PENTE FINO 394.
