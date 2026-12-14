-- 14/12/2026 · Comentário → direct: regra de UM post, texto próprio e resposta pública (pedido do marketing: palavra VÍDEO no Reels "O mundo mudou").
-- Colunas novas em bw_ig_regras (nada muda nas regras que já existem: tudo vazio = comportamento de antes):
--   shortcode        — o código do link do post (instagram.com/reel/<shortcode>/); a regra só vale nele (o media_id também serve)
--   link             — caminho dentro do site para onde o direct leva (vazio = Todos os materiais); o código de origem entra sozinho antes do #
--   mensagem         — texto próprio do direct; {link} vira o link com o código
--   resposta_publica — resposta no próprio comentário, mandada só DEPOIS de o direct dar certo
--   antes_ok         — também responde quem comentou NESTE post antes de a automação ser ligada (dentro dos 7 dias do comentário)
alter table public.bw_ig_regras add column if not exists shortcode text;
alter table public.bw_ig_regras add column if not exists link text;
alter table public.bw_ig_regras add column if not exists mensagem text;
alter table public.bw_ig_regras add column if not exists resposta_publica text;
alter table public.bw_ig_regras add column if not exists antes_ok boolean not null default false;

-- A regra do VÍDEO nasce DESLIGADA: liga com o shortcode do Reels quando a aula bônus estiver no ar.
insert into public.bw_ig_regras (palavra, codigo, material, ativa, link, mensagem, resposta_publica, antes_ok)
select 'video', 'reels-mundo-mudou', 'da aula bônus', false, 'academia.html#a=bonus-mundo-mudou',
  E'Oi! Aqui é o Marcos 👋 Valeu por comentar! Aqui está a aula completa de como fiz o comercial com várias IAs: os prompts, o custo de cada take e os erros pra você não repetir 👉 {link}\nMe conta depois qual take você achou mais real!',
  'Te mandei no direct! 📩', true
where not exists (select 1 from public.bw_ig_regras where codigo = 'reels-mundo-mudou');

-- Para ligar (depois do post no ar):  update public.bw_ig_regras set shortcode = '<SHORTCODE>', ativa = true where codigo = 'reels-mundo-mudou';

select (select count(*) from information_schema.columns where table_name = 'bw_ig_regras'
          and column_name in ('shortcode','link','mensagem','resposta_publica','antes_ok')) as colunas_novas,
       (select ativa from public.bw_ig_regras where codigo = 'reels-mundo-mudou') as regra_video_ligada,
       (select relrowsecurity from pg_class where relname = 'bw_ig_regras') as rls;
