# Estudo: como o Filmora 16 fica fluido (01/12/2026)

Fonte: registros (log) e configurações do Filmora 16.0.16 no PC do dono + teste ao vivo (importar, tocar, arrastar)
com os takes Sony 4K 60p (H.264 10 bits). Só leitura. Nada do programa foi copiado — só o JEITO de trabalhar.

## O que ele faz (medido nos registros)
1. **Importar não copia nem converte.** Guarda só o caminho + um id do arquivo e lê as informações (≈240 ms por take),
   que ficam num banco (Wondershare.sqldb) — reabrir não lê de novo.
2. **Miniaturas num PROCESSO separado** (WES_thumbnail_worker.exe), no máximo 3 de cada vez, um quadro só
   (5 s do take), 320×180. Cada uma leva ~1,5 s (4K na CPU) — e a tela não trava porque não é o processo da interface.
3. **Motor de mídia separado da interface** (media server / play server / performance): se o decodificador engasga, a tela continua.
4. **"StrategyEngine" decide por take**: codec, tamanho, bits, fps, uso de CPU/memória/placa → "GPU decode, 90 quadros de
   cache" para tocar; "GPU, 8 quadros" para miniatura. Mede memória o tempo todo (Normal → Warning → Alert → Critical)
   e encolhe os caches quando aperta ("PrerollPixelBudget … scale=39%").
5. **Decodifica na placa de vídeo e mantém o quadro na placa** (D3D11, NV12 → efeitos → tela), sem trazer para a memória comum.
6. **Fila de 90 quadros decodificados à frente** (1,5 s a 60 fps): o play mostra o que já está pronto; o relógio é o do som.
7. **Índice de quadros-chave por arquivo** (MediaKeyIndex, ~320 ms, guardado): cada pulo cai direto no quadro-chave certo.
   Mesmo assim um pulo exato no 4K leva 330–430 ms — a fluidez do arraste vem de mostrar o quadro em cache e descartar pulos velhos.
8. **Prévia menor que o original**: 4K é desenhado em 1920×1080 (e há Qualidade total / 1/2 / 1/4).
9. **Forma de onda e miniaturas da linha do tempo em fila própria** (4 de vídeo + 2 de som, com reaproveitamento de decodificador).
10. **Proxy é opcional e fica em pasta própria** (Roaming\…\MediaProxy); cache de render em \Render; pergunta ao importar mídia pesada.
11. **Mede a si mesmo**: a cada trecho tocado anota quadros desenhados, quadros perdidos, fps e o nó mais lento.
12. **Exportar**: H.264 High nível 5.1 sem quadros B no PC, Main 4.1 para celular/redes; NVENC/Intel testados antes de usar.

## O que o nosso editor faz diferente (e por isso trava)
- Tudo na MESMA thread da página: decodificar, desenhar, miniaturas, proxy, forma de onda.
- Um <video> por take, com pulo (seek) a cada mudança; sem fila de quadros prontos.
- Sem índice de quadros-chave; sem controle de memória; sem orçamento por aparelho.

## Plano (em ordem de efeito)
1. **Motor em Worker**: ler o arquivo (mp4/mov) pelo índice, decodificar com WebCodecs (VideoDecoder, pela placa) num Worker
   e entregar quadros prontos; a página só desenha. O <video> fica de reserva onde não há WebCodecs.
2. **Fila de quadros à frente** (0,5–1,5 s conforme a memória) + relógio do som.
3. **Índice de quadros-chave** guardado por arquivo (já lemos o moov no bw-proxy.js).
4. **Arraste**: mostrar quadro-chave mais perto na hora, quadro exato quando o dedo para; descartar pulos velhos.
5. **Miniaturas, forma de onda e proxy em Workers com fila** (máx. 2–3) e pausa enquanto toca.
6. **Vigia de memória**: reduzir fila/prévia quando o aparelho aperta (iPhone principalmente).
7. **Medidor interno** (quadros perdidos, fps, etapa mais lenta) no 🩺.


## Comparação medida (02/12/2026, mesmo PC: i5-13420H, 16 GB, RTX 3050 6 GB; takes Sony H.264 4K 59,94)

| Indicador | Filmora 16 (logs dele) | BW (app BW, 🩺) |
|---|---|---|
| Importar | não copia; ~0,24 s de leitura + ~1,5 s de miniatura por take | não copia (referência); ~1 s por take, miniatura em fila |
| Proxy | opcional, pergunta ao importar | automático em segundo plano (~10 s por take) |
| Pulo exato | 330–430 ms no 4K | ~230 ms (proxy), quadro mais perto na hora ao arrastar |
| Play | fila de 90 quadros, relógio do som | take é o relógio; emendas preparadas 2–3 s antes; 1 parada de 0,2 s em 246 s |
| Exportar 40,7 s Full HD 30p | não medido (pede login para exportar) | 2 min 15 s → **48 s** depois da regra 300 |
| Medidor próprio | quadros perdidos por trecho | 🩺 (esperas, procuras, paradas, motor) — falta quadros perdidos |

O que ainda falta para passar: tocar pelo motor com o som no WebAudio (etapa B), medidor de quadros perdidos, render com dois decodificadores na emenda.
