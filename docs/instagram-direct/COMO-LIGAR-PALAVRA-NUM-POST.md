# Como ligar uma palavra-chave no direct de um post (guia da equipe de marketing)

Escrito em 15/12/2026 pelo Claude (sessão da plataforma), a partir do Reels "5 comandos para a IA criar vídeo".
Decisão do dono (15/12): na próxima postagem a equipe de marketing faz o cadastro sozinha; o Claude confere.
Depois de validado, a equipe faz isso sem o Claude.

## O que acontece quando está ligado

Alguém comenta a palavra (ex.: VÍDEO) no post → a cada 2 minutos a rotina do direct lê os comentários →
manda UM direct com o link do material → só depois de o direct dar certo, responde no comentário ("Te mandei no direct! 📩").
- Aceita com ou sem acento, maiúscula ou minúscula, e a palavra no meio da frase ("quero o vídeo!").
- Cada comentário recebe uma resposta só. A mesma pessoa que comenta duas vezes recebe uma vez por comentário.
- Regra de UM post vence a regra geral: duas regras com a mesma palavra em posts diferentes não se misturam.
- O Instagram só deixa responder no direct comentários de até 7 dias.

## Antes de começar (checklist)

1. O post está publicado e você tem o link (ex.: https://www.instagram.com/reel/Dg-CptTl_lR/).
   O código do post é o pedaço depois de /reel/ ou /p/ → `Dg-CptTl_lR`.
2. A palavra não está em uso NESTE post por outra ferramenta (ManyChat desligado nele; a Muse não responde comentários dele).
3. O material já tem endereço na plataforma (página da aula ou de materiais). Se o material é novo, o Claude publica a página
   e o PDF ANTES (veja "O que continua com o Claude").
4. Escolha o código de origem: minúsculo, com hífen, começando por `reels-`, `post-` ou `carrossel-` (ex.: `reels-comandos-video`).
   É ele que aparece no contador de visitas.
5. Texto do direct pronto, com `{link}` no lugar do link. Sem "grátis", preço, PRO ou promessa de resultado.

## Passo 1 — criar a regra (desligada)

Supabase → projeto bw-audiovisual → SQL Editor → New query. Cole, troque o que está entre < >, e Run:

```sql
insert into public.bw_ig_regras (palavra, codigo, material, ativa, link, mensagem, resposta_publica, antes_ok)
select '<palavra sem acento, minúscula>', '<codigo-de-origem>', '<do que é o material, curto>', false,
  '<endereço do material sem o domínio, ex.: academia.html#a=bonus-comandos-video>',
  E'<texto do direct com {link}>\n<segunda linha, se quiser>',
  'Te mandei no direct! 📩', true
where not exists (select 1 from public.bw_ig_regras where codigo = '<codigo-de-origem>');
```

- `palavra`: escreva SEM acento (video, aula, muse). A rotina compara sem acento.
- `link`: sem https e sem domínio. A rotina põe o domínio e o `?o=<código>` sozinha.
- `antes_ok = true`: responde também quem já comentou antes de ligar (dentro dos 7 dias). Use `false` se não quiser.
- Aspas simples dentro do texto: escreva duas ('').

## Passo 2 — ligar só no post

```sql
update public.bw_ig_regras set shortcode = '<código do post>', ativa = true where codigo = '<codigo-de-origem>';
select codigo, palavra, ativa, shortcode, antes_ok from public.bw_ig_regras where palavra = '<palavra>' order by codigo;
```

Confira no resultado: a sua regra com `ativa = true` e o código do post certo, e as OUTRAS regras com a mesma palavra
continuam com o post delas (nunca sem post, senão viram regra geral e respondem em todo post).

## Passo 3 — testar (antes de avisar que está no ar)

1. De OUTRA conta (nunca a @bwhubpro), comente a palavra no post.
2. Espere até 4 minutos: deve chegar 1 direct com o link e 1 resposta no comentário.
3. Abra o link do direct no celular, sem login: a página abre e o PDF baixa.
4. Configuração (ADM) → INSTAGRAM · COMENTÁRIO → DIRECT: a resposta aparece em "últimas respostas" sem erro.
5. Configuração (ADM) → ORIGEM DAS VISITAS: o código aparece com a visita do teste.
6. Se outro post usa a mesma palavra, comente nele também e confira que ele manda o material DELE.

## Desligar

```sql
update public.bw_ig_regras set ativa = false where codigo = '<codigo-de-origem>';
```
Nunca apague a regra (o histórico de respostas aponta para ela).

## Se der errado

| O que aconteceu | O que fazer |
|---|---|
| Nada chegou em 4 min | Painel do ADM: aviso vermelho = token ou rotina parada → chamar o Claude. Verde = conferir shortcode e palavra (sem acento). |
| Chegou o material de OUTRO post | A regra está sem shortcode ou com o shortcode errado → Passo 2 de novo. |
| Duas respostas no mesmo comentário | ManyChat ou a Muse também respondendo esse post → desligar lá. |
| Direct chegou, mas sem resposta pública | Normal se o Instagram recusou a resposta pública; o direct é o que vale. Avisar o Claude se repetir. |
| Link do direct abre página errada | O `link` da regra está errado → `update ... set link = '...' where codigo = '...'`. |

## O que continua com o Claude (por enquanto)

- Publicar página nova de aula/material e o PDF no site (mexe no repositório).
- Qualquer mudança no código da rotina do direct, no banco (tabela nova) ou no token da Meta.
- Mande para o Claude: o PDF final (caminho no PC) e o texto da página; ele publica e devolve o endereço para o `link`.

## Como o Claude vai conferir na próxima postagem

O Claude lê a regra criada (palavra, código, post, texto, link), confere o teste de outra conta, o painel e o contador,
e diz "apto" ou o que corrigir. Depois de apto, a equipe faz sozinha e só avisa.
