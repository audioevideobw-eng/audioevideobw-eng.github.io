/* MATERIAIS EM PDF DA BW ACADEMIA (13/12/2026, decisão do dono): os PDFs são produzidos pela EQUIPE DE PRODUÇÃO DO MARKETING;
   a plataforma só dá o ACESSO — página de visitantes vindos das redes (materiais.html?m=ID), bloco na aula e lista no índice.
   Como entra um material novo (só a sessão da plataforma publica):
     1. o arquivo vai para a pasta materiais/ com o nome <id>.pdf (id = o id da aula, ex.: co-1, zero-2, ferr-01; material avulso = nome curto);
     2. uma linha aqui em MATERIAIS: { id, aula (se for de uma aula), t (título; vazio = o da aula), d (o que tem dentro), pdf, pags, em (data) };
     3. o link que vai na DM/no "Comenta AULA" é materiais.html?m=<id>.
   Enquanto um id não está aqui, o link dele abre a aula (conteúdo aberto) e avisa que o PDF chega em breve.
   Este arquivo só tem a lista — não lê nem grava nada. */
window.BWMateriais = [
  /* exemplo (apagar o // quando o PDF existir em materiais/co-1.pdf):
  // { id: "co-1", aula: "co-1", t: "", d: "O mapa da Brightway e o checklist do primeiro dia.", pdf: "materiais/co-1.pdf", pags: 4, em: "2026-12-15" }, */
];
