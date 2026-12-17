---
name: bw-plataforma
description: Trabalhar na plataforma Brightway (site audioevideobw-eng.github.io, app do PC, app Android, Supabase) do jeito combinado com o dono — ler só as regras da área, mudar, testar, fechar e publicar sem repetir erros. Use sempre que a tarefa mexer em qualquer página, ferramenta, banco, app ou relatório 🩺 da Brightway/BW Hub Pro.
---

# Trabalhar na plataforma Brightway

O repositório é `audioevideobw-eng/audioevideobw-eng.github.io` (GitHub Pages, branch main, HTML/JS puro) e o banco é o
Supabase `zdtnetplvdonogmdvarx`. Só esta sessão (a da plataforma) altera e publica. Responder ao dono em português, curto,
direto e descontraído; pergunta de aprovação no fim, num parágrafo só, sem links.

## Por que existe este roteiro
O projeto já tem mais de 420 regras nascidas de bugs reais. Ler todas a cada tarefa deixa tudo lento e faz a regra que
importa sumir no meio. Então: ler o mínimo certo, no momento certo, e deixar os scripts fazerem o que é mecânico.

## Passo a passo de toda tarefa

1. **Começar:** `git pull`. Ler `AGENTS.md` (curto: regras gerais + 10 últimas mudanças).
2. **Achar a área:** abrir `docs/regras/INDICE.md` e ler SÓ o arquivo da área da tarefa (ex.: `docs/regras/editor-de-video.md`).
   Tarefa que cruza áreas → ler os 2 ou 3 arquivos envolvidos. Dúvida de como fazer algo já feito → procurar em `docs/METODOS.md`.
3. **Antes de criar** id, classe, atributo, chave de dado ou função comum: `grep` no repositório para ver se o nome já existe.
4. **Mudar o código.** Seguir as regras da área. Dado novo do usuário → `CHAVES` do `assets/bw-sync.js` + vigia.
5. **Testar** com o teste da área em `docs/testes/` (um por vez, 1280 e 390 px). Funcionalidade nova → teste novo que FALHA sem o
   conserto. Bug que só acontece no aparelho do dono → pedir o 🩺 e ler em `bw_feedback` (coluna `criado_em`) antes de consertar.
6. **Fechar:**
   ```
   python3 docs/automacoes/fechar.py --diario "o que mudou, com as versões" --testes teste_<area>.py
   ```
   (sobe `?v=` e o `CACHE` do sw.js, roda o vigia e os testes, escreve o diário e as 10 últimas do AGENTS.md).
7. **Aprender:** bug achado → regra nova no FIM de `docs/regras/PENTE-FINO.md` (próximo número, com causa e solução) e, quando der,
   uma checagem no `docs/vigia/vigia.py` (erro que vira trava não volta). Depois `python3 docs/automacoes/regras-por-area.py`.
   Receita nova → `docs/METODOS.md`. Pendência → `docs/PENDENCIAS.md`.
8. **Publicar:** commit terminando com `Co-Authored-By: Claude …` e `Claude-Session: …`; `git pull --rebase`; push; conferir no ar
   (o GitHub Pages leva ~4 min; confirmar a versão nova carregando de verdade); mandar ao dono um resumo de 1–3 linhas.

## O que nunca fazer (sem exceção)
- Pôr segredo no código (só `sb_publishable_`); digitar senha/token/documento (o dono cola; conferir por SHA-256); pagar algo.
- Rodar SQL, publicar Edge Function, mexer em console, enviar ou publicar sem o "sim" do dono.
- Usar dado real do dono em teste/exemplo (usar a Produtora Exemplo); misturar empresa (`neg_*`) e casa (`casa_*`).
- Fazer tutorial/manual antes de o dono aprovar; fazer o pacote do app do PC no meio do dia.
- Consertar às cegas o que só falha no aparelho dele; dizer "pronto" sem ter testado.

## Fim do dia (quando o dono encerrar ou pedir)
Pacote do app do PC: subir `VERSAO` em `motor/app.mjs` e `AppVersion` no `instalador.iss`, refazer `site-offline.zip`,
`node motor/teste-app.mjs`, `python3 docs/automacoes/publicar-app.py --pacote … --novidades …`, copiar para
`Vídeos\bw-reels-studio` no PC do dono, rodar `5 - GERAR INSTALADOR EXE.bat` e publicar `downloads/BW-Setup.exe`
(conferir a versão dentro do .exe). Detalhes em `docs/regras/09-app-pc-electron-e-instalador.md`.
