# Desempenho do app — medição e otimização (23/12/2026, noite) · relatório da PLATAFORMA

## O que o dono pediu
"Confira se algo causa lentidão ao abrir o app e se existem telas e ferramentas que rodam em segundo plano acumulando funções" e, com vídeo do Xiaomi,
"ele carrega bugado versões antigas e depois abre a versão nova em seguida".

## Como medi
`docs/testes/medir_desempenho.py`: as 84 páginas num celular imitado com processador 4× mais lento, sem login. Mede peso, tempo de tarefas longas (travadas) e o que
continua rodando com a página parada e escondida. É régua de laboratório: rede e aparelho reais são piores. Vídeo do dono (9 min 33 s, 1080×2400): ao abrir a FOTO
COLAGEM aparecem ~3 s de tela "antiga" espremida, ~2 s de tela preta e só então a ferramenta.

## Achados
1. **"Versão antiga" na abertura (o que o dono viu).** Não é versão velha em cache: é o HTML de base da página aparecendo antes de o código reescrevê-lo. CONSERTADO (cortina).
2. **Toda página baixa ~780 KB antes de servir** (≈450 KB de código comum: menu, assistente, sincronia, Supabase), e o `sw.js` busca TUDO na rede a cada abertura
   ("rede primeiro"), mesmo arquivo com `?v=` que nunca muda. É a maior causa de demora em rede móvel. NÃO mexi: é regra protegida (13/11, aparelhos presos em versão velha).
   Proposta abaixo.
3. **Travadas ao abrir (tarefas longas, CPU 4×):** colagem.html 5418 ms (pior 1469); album3d.html 2780 ms (pior 1240); motion.html 1085 ms (pior 862); criador.html 719 ms (pior 258); 3d.html 499 ms (pior 324); motions.html 455 ms (pior 214); telas.html 365 ms (pior 101); video.html 269 ms (pior 100).
4. **Rodando com a página parada:** roda da página principal a 60 quadros/s o tempo todo (CONSERTADO: 20/s parada, zero escondida); estado do ao vivo do REC BW 4×/s sem
   transmitir (CONSERTADO); alças do `bw-livre.js` conferem posição 30×/s em fotos, colagem, criador, álbum (deixei: mexe no arraste de todas as ferramentas — pendência);
   `3d.html`, `telas.html`, `motion.html`, `motions.html` com laço de desenho permanente (pendência); **editor de vídeo e o controle dele** com laço e 3 relógios parados
   (arquivos do projeto do EDITOR — pedido para lá).
5. `equipe.html` deu erro só no medidor (o Supabase de mentira não tem `.neq`): falso alarme.

## O que mudou
- `assets/modos.js`: cortina de abertura. `assets/portal.js`: roda parada mais leve. `assets/rec-camera.js`: relógio do ao vivo só transmitindo.
- Testes: `teste_abertura.py` novo (10 páginas com rede lenta: 0 quadro de HTML cru; arquivo travado não prende a tela) ✅; `teste_modos`, `teste_layout`, `teste_app_inicio`,
  `teste_fotos_inicio`, `teste_gravador` ✅. Regra 445.

## NÃO provado
- No aparelho do dono (a cortina troca "tela bugada" por "sinal de carregando": o tempo total só cai com o item 2).
- iPhone.

## Propostas que precisam do "sim" do dono
- **A. `sw.js`: arquivo com `?v=` sai do aparelho na hora (cache primeiro) e as PÁGINAS continuam rede primeiro.** Como o `fechar.py` sobe o `?v=` a cada mudança, não há como
  ficar em código velho — e a segunda abertura de cada ferramenta deixa de esperar a rede para ~30 arquivos. Maior ganho de todos. Risco: arquivo mudado sem subir o `?v=`
  (o vigia já confere).
- **B. Colagem (5,4 s de travada) e Álbum 3D (2,8 s):** carregar os modelos de Natal/Ano Novo/Escola só quando a categoria é aberta.
- **C. Assistente (160 KB) só depois que a página abriu**, em toda página.

## Pendências
- Laços permanentes em 3D, Telas, Motion; alças do bw-livre por evento em vez de relógio; pedido ao projeto do Editor (laço e relógios parados no vídeo e no controle).
