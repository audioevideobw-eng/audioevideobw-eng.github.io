# Gerador de orçamento (BW ORÇAMENTO)

_Gerado por docs/automacoes/regras-por-area.py — não editar à mão (regra nova vai no PENTE-FINO.md)._

Orçamentos com prévia, PDF e Word do mesmo modelo, botões de serviço, opções prontas, cabeçalho e logo, assinatura digital, aprovado vira evento.

**Arquivos principais:** propostas.html, assets/propostas.js

## Regras e erros já vividos nesta área (2)

57. Prévia, PDF e Word saem do MESMO modelo (assets/propostas.js modelo()) — mudança de conteúdo é feita ali, nunca em só uma das saídas.
61. Lista com situações (orçamentos, eventos): abas que abrem/fecham pela seta (ui_*_abas) e o item MUDA DE ABA SOZINHO quando a situação
    muda — a aba de destino abre e a tela rola até ele; sempre há botão de voltar (↺ REABRIR / Agendar) (auto: teste_abas_orcamentos.py).

## Pendências abertas (2)

- [ ] (30/11) PDF: dono testar FOTOS E DOCUMENTOS → PDF no celular com uma foto de verdade de um recibo (folha achada sozinha?) e dizer se faltou algo.
- [ ] (18/11) SEM INTERNET: dono tocar em PREPARAR PARA USAR SEM INTERNET, desligar o Wi-Fi e abrir EDITOR DE FOTOS, PDF e ORÇAMENTOS.

## Últimas mudanças nesta área (histórico completo em docs/diario/)

- 28/11/2026 17:10 · Claude (dono: "salve e implemente esse modelo de mexer nas imagens e eixos de forma livre, assim como as janelas, em todas as
  ferramentas — fluido e livre"): novo assets/bw-livre.js em 11 ferramentas (vídeo, fotos, motion, telas, 3D, álbum, criador, reels, orçamentos,
  personagens, Prompt IA). JANELAS: todas as folhas/janelas se arrastam pela barra ⠿ ou por qualquer área livre, mudam de tamanho pelo ◢ e lembram o
  lugar no aparelho. ALÇAS: Editor de fotos (camada de imagem) e Editor de vídeo (take na prévia, eixos ↔ X e ↕ Y novos) com 8 alças — livre, Shift
  proporcional, Alt do centro. teste_livre.py (novo, 0 falhas × 1280/390) + 21 testes das ferramentas 0 falhas (motion: só a falha antiga do render
  do PC); vigia ✅. Manual 79 → 80 p. ("Mexer livre", depois de Atalhos). fotos.js v26, video-editor v44, bw-livre v1, sw v264. PENTE FINO 253.
- 28/11/2026 16:50 · Claude (dono: "faça em tudo" + "setas de omissão padronizadas nos orçamentos e a opção de cadastro em O que você vai fazer?, com
  os botões de opções prontas"): ALÇAS LIVRES também no Estúdio de motion (↔/↕ novos no painel, motor do site e do app iguais), Criador IA (objetos
  animados), Telas (mídia de cada tela) e Álbum 3D (modelo inteiro, vídeo parado). ORÇAMENTOS: cada cartão do editor com seta (BWDobras) + ▸ FECHAR TUDO /
  ▾ ABRIR TUDO; card ＋ CADASTRAR SERVIÇO no fim de O que você vai fazer? → janela com nome, descrição, valor e cada lista/campo com ☰ OPÇÕES PRONTAS que
  abre na própria janela; salva como botão (mesmo formato de ★ SALVAR COMO BOTÃO). bw-livre: modal que troca a classe da caixa reaplica o lugar.
  teste_livre (+16) e teste_propostas (+9) 0 falhas; motion, criador, convites, telas, álbum, vídeo 0 falhas; vigia ✅. Manual 80 p. sw v266.
- 28/11/2026 17:05 · Claude (dono: "PODE GERAR"): APP BW 1.9.61 a partir do pacote PUBLICADO 1.9.60 — motor do Motion copiado (alças X/Y; site e app iguais),
  cópia sem internet refeita com o site de hoje (423 arquivos: mexer livre, press kit editado pela prévia, orçamentos), tutorial 19 p. e novidades.
  teste-app 0 falhas; pacote e app-versao.json publicados. BW-Setup.exe 1.9.61 publicado 17:03.
- 29/11/2026 17:50 · Claude (dono: "comece com PDF, ORÇAMENTO e FOTO COLAGEM, separe cada um e torne independente" + referência de ícones de app: "LAYOUT NÃO É
  ASSIM… É COMO ÍCONES DE APP"): (1) APPS INDEPENDENTES — pdf.html?app=pdf, propostas.html?app=orcamento, colagem.html?app=colagem abrem SÓ o app
  (assets/bw-solo.js: sem menu/topo/abas da plataforma, barra própria com ícone, nome e a CONTA BW; sem login vai para login.html?app=…&volta=…, que
  mostra a marca do app e volta para ele; no ícone instalado bwapp.html leva direto). (2) ÍCONES DE APP em todas as galerias (Marketing, Ferramentas,
  Minha empresa/casa, CRM) e na BW CENTRAL: quadrado arredondado na cor do app, desenho branco, nome embaixo; na Central flutuam e mostram ✓/＋;
  apps agrupados em PACOTE CRIAÇÃO / DOCUMENTOS / GESTÃO. Achado: display:flex!important do ícone mostrava app desinstalado → regra
  a[data-bwa-oculto]. teste_central, arrumar, layout 0 falhas; vigia ✅. brightway.css v41, layout.js v89, bw-apps v4, central.js v2, sw v294. PENTE FINO 266.
- 30/11/2026 15:10 · Claude (dono, prints: "corrigir os textos e fundos no orçamentos nos modelos — textos claros e fundos claros"): GERADOR DE ORÇAMENTO
  tinha as cores do modo escuro escritas no próprio arquivo (letra #F5F1EA, campos e barra escuros, âmbar fixo) — nos modos claros rótulos, botões dos
  cartões e títulos sumiam. Agora usa as variáveis do modo (--m-texto/2/3, --m-linha, --m-cartao/2, --m-dest, --m-tinta) e cores de situação legíveis no
  claro; texto de exemplo dos campos em itálico mais apagado (parecia valor preenchido: o recibo saía "R$ 0,00" e "Recebemos de ____"). Conferido em PB,
  branco e dourado, suave, azul, dark e grafite (lista e editor): 0 texto ilegível (só o dourado do próprio modo, 3:1). teste_propostas, abas 0 falhas; vigia ✅.
  propostas.js v13, sw v322.
- 30/11/2026 15:45 · Claude (dono: "no orçamento, uma aba com a alteração de cabeçalho e logo, com upload do usuário e opções prontas"): GERADOR DE ORÇAMENTO
  ganhou o cartão CABEÇALHO E LOGO no editor: enviar/trocar a logo ali, ★ DA MINHA MARCA, ✂ TIRAR FUNDO, ↺ ORIGINAL, ✕ TIRAR; 8 OPÇÕES PRONTAS com
  miniatura feita com a logo da pessoa (automático, clássico escuro, branco elegante, faixa da marca, centralizado, logo em destaque, minimalista, só o
  nome) + posição da logo, fundo e tamanho; ⇉ USAR EM TODOS OS ORÇAMENTOS vira o padrão da empresa. Prévia, PDF e Word seguem o mesmo cabeçalho (regra 57).
  teste_orcamento_cabecalho (novo, 0 falhas × 1280/390), propostas, abas, logo_fundo 0 falhas; vigia ✅. Manual 87 p. propostas.js v15, sw v323. PENTE FINO 280.
- 10/12/2026 12:10 · Claude (dono, com print: "Observações dos eventos preta com letra preta"; "botão entre Gestão de pessoas e Eventos e vice-versa…
  acesso rápido a páginas do mesmo nicho, também depois de cadastrar equipe/evento"; "acesso rápido à agenda de negócios e casa na página principal, laterais
  esquerda e direita no scroll"; "seta nos indicadores de Meu negócio e Casa para a agenda ficar em evidência"; "seta nos eventos, só o nome à mostra"):
  (1) Observações/Relatório do evento pelas cores do modo; (2) ACESSO RÁPIDO no alto de eventos, equipe, orçamentos, CRM, indicadores, lançamentos PJ/PF,
  contas, orçamento familiar, reserva e leitor + PRÓXIMO PASSO depois de cadastrar evento/equipe; (3) abas AGENDA EMPRESA (esq.) e AGENDA CASA (dir.) na
  página principal com a folha dos próximos 7 dias e ABRIR A AGENDA (negocio/casa.html#bwAgenda); (4) seta INDICADORES DO MÊS em Minha empresa/casa
  (fechada mostra só o resultado); (5) cada evento começa fechado, só o nome; (6) achado: setinha das listas colapsáveis aparecia DUPLICADA em ~30 páginas
  (colisão com o BWDobras) — corrigido. teste_atalhos (novo, 0 falhas × 1280/390), concluir, ambientes, layout, evento_dias, agenda, rolagem 0 falhas
  (teste_cadastros: as 4 falhas de anexo de PDF já existiam antes, conferido sem a mudança); vigia ✅. layout.js v103, brightway.css v48, modos.js v18,
  ambiente.js v3, home-agendas.js v1, sw v406. PENTE FINO 371–373. NÃO feito: manual, pacote do app do PC e .exe (próxima entrega).
- 10/12/2026 14:10 · Claude (dono: "tire os ícones de agenda e deixe como disponibilidade na área nova; cada área do app pode virar atalho — orçamentos, cadastro de colaborador, novo lançamento…"): página principal — saíram os ícones fixos AGENDA EMPRESA/CASA; os 4 lugares aceitam APP ou ÁREA (lista AREAS no home-apps.js: 13 da empresa em azul, 8 da casa em verde, 3 gerais, com ícone próprio — agenda, novo lançamento PJ/PF, lançamentos, painel, indicadores, novo evento, eventos, colaborador, gestão de pessoas, orçamentos, novo contato, funil, ler conta, contas, orçamento familiar, reserva, investimentos, hub, tutoriais, configurações). O atalho da agenda mostra a contagem de hoje e abre a folha dos 7 dias acima dele (BWHomeAgenda). Área nova = uma linha em AREAS. teste_atalhos, layout, pede 0 falhas; vigia ✅. brightway.css v51, home-agendas v3, home-apps v2, sw v409.
