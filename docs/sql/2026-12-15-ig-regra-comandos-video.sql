-- 15/12/2026 · Comentário → direct: palavra VÍDEO no Reels "5 comandos para a IA criar vídeo" (pedido do marketing, aprovado pelo Marcos).
-- Regra de UM post: vale só no shortcode dele. A regra VÍDEO do Reels "O mundo mudou" (codigo reels-mundo-mudou) NÃO muda:
-- escolheRegra() pega primeiro a regra do próprio post, então cada Reels manda o seu material e cada comentário recebe UMA resposta.
-- Nasce DESLIGADA; liga com o shortcode quando o Reels estiver no ar.
insert into public.bw_ig_regras (palavra, codigo, material, ativa, link, mensagem, resposta_publica, antes_ok)
select 'video', 'reels-comandos-video', 'dos 5 prompts de vídeo', false, 'academia.html#a=bonus-comandos-video',
  E'Oi! Aqui é o Marcos 👋 Valeu por comentar! Aqui estão os 5 prompts prontos pra copiar e usar na IA pra criar vídeo do seu negócio, com o limite de cada um e o passo a passo 👉 {link}\nTesta um hoje e me conta como ficou!',
  'Te mandei no direct! 📩', true
where not exists (select 1 from public.bw_ig_regras where codigo = 'reels-comandos-video');

-- Para ligar:  update public.bw_ig_regras set shortcode = '<SHORTCODE>', ativa = true where codigo = 'reels-comandos-video';

select codigo, palavra, ativa, shortcode from public.bw_ig_regras where palavra = 'video' order by codigo;
