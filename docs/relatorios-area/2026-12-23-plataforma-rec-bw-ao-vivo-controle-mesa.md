# REC BW — câmera nova, ao vivo, controle remoto e mesa (23/12/2026, noite) · relatório da PLATAFORMA

## O que o dono pediu
"ISO travado no automático… a tela deve tomar conta de todo o aparelho… letras finas" · trocar de câmera gravando e PIP · "sistema de broadcast como o OBS com
câmeras Wi-Fi" · "controle também em dispositivos móveis, pelo QR code" · "nosso próprio sistema igual o OBS" · "faça seu próprio relatório e testes profissionais atrás de erros".

## O que entrou (arquivos)
- `gravador.html`, `assets/rec-camera.js`: câmera em tela cheia, régua ao vivo, modos Uma / Trocar gravando / Duas juntas (PIP), saída limpa, AO VIVO com código e QR.
- `assets/rec-ao-vivo.js` (novo): WebRTC ponto a ponto, sem servidor de fora (mesma rede); apertos de mão pelo canal de avisos `bwr-<código>`; canal de dados para o controle.
- `rec-ver.html` (nova): receber a câmera (PC, OBS como fonte de navegador, outro celular pelo QR) + painel 🎛 CONTROLE.
- `assets/rec-mesa.js` (novo): MESA — até 6 fontes, corte seco/fusão, prévia + CORTAR, PIP, logo, GC, cenas, volume por fonte, som segue o corte, gravar o programa, saída limpa.

## Caça a erros — o que achei e consertei
1. **Segurança (grave):** o painel de controle montava HTML com o que o celular mandava. Quem soubesse o código de 6 letras podia injetar HTML/script na página de quem
   controla. Agora só entram ajustes de uma lista fixa, com rótulo daqui e valores por texto. Teste com carga maliciosa: nada entra.
2. **Ligação que não fechava em rede lenta:** quem recebe repete o pedido a cada 2,5 s; o celular derrubava e refazia a ligação a cada pedido. Agora respeita 9 s por
   receptor. (Consertado por leitura do código; aqui a rede é instantânea e o defeito não aparece — NÃO reproduzido.)
3. **Transmissão caía ao trocar de lente fora da gravação:** a troca reabria a câmera inteira e encerrava o ao vivo. Agora troca só a trilha.
4. **Engrenagem saía da tela no celular** quando o selo AO VIVO aparecia (390 px). Selo curto e espaço livre escondido.
5. **Botão ABRIR A CÂMERA não ligava o som** depois da mudança do "trocar gravando" (o clique passava como se fosse troca). Pego pelo teste do arquivo (ffprobe).
6. **Painel de controle no celular** cortava a coluna da direita: virou uma coluna só.
7. Identificador de quem recebe e comandos passam por conferência de formato (tipo, tamanho, faixa); comando desconhecido é ignorado.

## Testes rodados
`docs/testes/teste_gravador.py`: **115 conferências, 0 falhas** (PC 1280 e celular 390/deitado). Inclui: arquivo final conferido com ffprobe (câmera, troca gravando, PIP,
programa da mesa: vídeo + som), ligação de vídeo DE VERDADE entre duas páginas, dois recebendo juntos, troca de câmera sem derrubar, controle (ISO, obturador 0,1, A, gravar/parar,
chave desligada), 10 comandos tortos, estado malicioso, código repetido/curto/com símbolos, 7ª fonte, tirar fonte no ar, tirar e religar celular, gravando não fecha.
Vigia: ok.

## O que NÃO foi provado (precisa do dono)
- Celular, PC e OBS de verdade; canal de avisos de verdade (aqui é imitado; o mecanismo é o mesmo do controle do editor, que já roda no ar).
- ISO/obturador pela página no Xiaomi do dono (se não responder = limite do navegador → câmera nativa).
- Abrir duas câmeras ao mesmo tempo no aparelho; iPhone; redes que isolam aparelhos (Wi-Fi de evento/hotel) — nelas esta etapa NÃO funciona.
- QR code desenhado (a biblioteca vem da internet; testei só o link).
- Horas de gravação/transmissão seguidas, aquecimento e bateria.

## Riscos conhecidos
- Mesa em aba escondida para de desenhar (limite do navegador) → levar para o app do PC.
- Quem tem o código de 6 letras assiste e, com a chave ligada, controla. O código muda a cada transmissão; a chave "Deixar o PC controlar" desliga o controle.
- Modos Trocar gravando / PIP e a mesa gravam até Full HD 30 q (quadro de desenho); 4K só no modo de uma câmera.
- Saída RTMP (YouTube) não existe ainda: por enquanto o OBS captura a saída limpa.
