/* MATERIAIS EM PDF DA BW ACADEMIA (13/12/2026, decisão do dono): os PDFs são produzidos pela EQUIPE DE PRODUÇÃO DO MARKETING;
   a plataforma só dá o ACESSO — página de visitantes vindos das redes (materiais.html?m=ID), bloco na aula e lista no índice.
   Como entra um material novo (só a sessão da plataforma publica):
     1. o arquivo vai para a pasta materiais/ com o nome <id>.pdf (id = o id da aula, ex.: co-1, zero-2, ferr-01; material avulso = nome curto);
     2. uma linha aqui em MATERIAIS: { id, aula (se for de uma aula), t (título; vazio = o da aula), d (o que tem dentro), pdf, pags, em (data) };
     3. o link que vai na DM/no "Comenta AULA" é materiais.html?m=<id>.
   GUIAS E PROMPTS (13/12, pedido do marketing): material que NÃO é aula (vem de um post: guia, prompts, checklist) leva
     formato ("Guia" | "Prompts" | "Checklist"), post (nome do post, opcional) e capa (imagem opcional em materiais/<id>.jpg|webp|png), sem aula.
     Aparece numa seção própria, fora das aulas, no alto da BW Academia e em Todos os materiais. pdf vazio = "chega em breve" (o link já vale).
   KIT (27/12): material com mais de um arquivo leva kit ("materiais/<id>-kit-completo.zip") e kitMb; o PDF continua em pdf. Com aula em vídeo: v (link ou id do YouTube)
     e mods ([título do módulo, segundo em que começa no vídeo]). v vazio = a página avisa que a vídeo-aula chega em breve.
   Enquanto um id não está aqui, o link dele abre a aula (conteúdo aberto) e avisa que o PDF chega em breve.
   Este arquivo só tem a lista — não lê nem grava nada. */
window.BWMateriais = [
  /* id do material curto e fixo — é o que vai no link das redes e não muda depois de publicado. */
  { id: "escudo", formato: "Guia", ic: "🛡️", t: "Escudo: a segurança do seu app", d: "Cole o guia na sua IA: ela acha as falhas do seu app, mostra tudo e corrige com você, passo a passo. No fim, ela ataca o app para conferir.", pdf: "materiais/escudo.pdf", pags: 43, kit: "materiais/escudo-kit-completo.zip", kitMb: 1.7, em: "2026-12-27", v: "",
    mods: [["Preparar e fazer backup"], ["Procurar chaves expostas"], ["Fechar o banco de dados"], ["Proteger a entrada"], ["Conferir o que entra"], ["Conferir o que vai para o público"], ["Manter protegido"]] },
  { id: "conheca-a-bw", aula: "bw-comece", t: "Conheça a BW", d: "Quem somos, a Brightway por dentro, como funcionam os cursos de IA, pedidos prontos e um assistente de primeiros passos.", pdf: "materiais/conheca-a-bw.pdf", pags: 4, em: "2026-12-13" },
  { id: "muse-3-coisas", aula: "pp-02-muse", t: "3 coisas que a Muse faz", d: "O resultado do teste, o passo a passo, pedidos prontos e um assistente de Instagram que só posta com a sua aprovação.", pdf: "materiais/muse-3-coisas.pdf", pags: 4, em: "2026-12-13" },
  { id: "muse-aula-2", aula: "pp-02-muse", t: "O que a Muse sabe fazer hoje", d: "Guia com imagens, exemplos, o que mudou, limites, prompts prontos e links oficiais.", pdf: "materiais/muse-aula-2.pdf", pags: 6, em: "2026-12-25" },
  { id: "like-nao-paga-boleto", formato: "Guia", post: "Like não paga boleto", t: "Like não paga boleto: seguidores qualificados", d: "Como atrair seguidores que viram clientes, com prompts prontos, passo a passo e links oficiais.", pdf: "materiais/like-nao-paga-boleto.pdf", capa: "materiais/like-nao-paga-boleto.jpg", pags: 5, em: "2026-12-13" },
  { id: "aula-comercial-o-mundo-mudou", aula: "bonus-mundo-mudou", t: "Como fiz o comercial \"O mundo mudou\"", d: "Os 17 takes com ferramenta e custo, os prompts reais, os erros e como evitar, checklist antes de gastar crédito e uma skill para colar na sua IA.", pdf: "materiais/aula-comercial-o-mundo-mudou.pdf", pags: 12, em: "2026-12-14" },
  { id: "comandos-video", aula: "bonus-comandos-video", t: "5 comandos para a IA criar vídeo", d: "Os 5 prompts prontos para copiar, o limite de cada um, o passo a passo, uma skill para colar na sua IA e os links oficiais.", pdf: "materiais/comandos-video.pdf", pags: 4, em: "2026-12-15" },
  { id: "json-gemini-heygen", aula: "bonus-json-gemini-heygen", t: "Dica do JSON: Gemini x HeyGen", d: "O passo a passo em 6 etapas, os prompts da foto e do vídeo, o JSON de exemplo, a comparação de 11 itens, uma skill para colar na sua IA e os links oficiais.", pdf: "materiais/json-gemini-heygen.pdf", pags: 6, em: "2026-12-21" },
  { id: "manychat-direct", aula: "bonus-manychat-direct", t: "ManyChat e direct automático", d: "O ManyChat passo a passo com telas oficiais, o limite do plano sem custo, Claude e ChatGPT no direct, o nosso direct pela Meta e o prompt pronto para a sua IA.", pdf: "materiais/manychat-direct.pdf", pags: 26, em: "2026-12-21" },
  { id: "cursos-claude", aula: "bonus-8-cursos-claude", t: "8 cursos do Claude para começar", d: "Os 8 cursos do Claude Academy com link, tempo e aulas, o passo a passo para entrar, sem custo ou pago, badge x certificação, prompts prontos, uma skill para colar na sua IA e os links oficiais.", pdf: "materiais/cursos-claude.pdf", pags: 6, em: "2026-12-19" },
  { id: "prompts-muse", aula: "bonus-5-prompts-muse", t: "5 prompts para organizar seu Instagram com a Muse", d: "Os 5 prompts completos, exemplos preenchidos, uma skill para colar na sua IA, o passo a passo e os links oficiais.", pdf: "materiais/prompts-muse.pdf", pags: 6, em: "2026-12-17" },
  { id: "comece-pequeno", aula: "pp-bonus-comece-pequeno", t: "Comece pequeno com IA", d: "As 5 lições, o passo a passo de cada uma, pedidos prontos e a regra clara do seu assistente.", pdf: "materiais/comece-pequeno.pdf", pags: 5, em: "2026-12-13" }
];
