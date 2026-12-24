# Estudo: como sair do vMix (24/12/2026, líder)

## Conclusão (revista em 24/12, decisão do dono: tudo nativo)
Edição própria a partir do código do OBS, com os recursos que faltam compilados junto: um programa, um instalador. Cada recurso é provado antes na bancada com o OBS oficial.
Motivo do dono: no vMix a maioria dos recursos é nativa, sem depender de plugin e extensão.
Custo dessa escolha: compilar, corrigir e atualizar passa a ser nosso. "Sem bugs" ninguém garante; o que garante é versão congelada, prova medida e reserva pronta.

## Caminhos comparados
| Caminho | A favor | Contra | Decisão |
|---|---|---|---|
| OBS oficial + camada BW | motor muito usado, correções vêm da equipe do OBS | recursos espalhados em plugins; nome OBS aparece | só na bancada, para provar |
| Cópia modificada do OBS | tudo nativo, só a marca BW | compilar, atualizar e corrigir segurança para sempre | ESCOLHIDO |
| CasparCG | em produção 24/7 em TV desde 2006 (segundo o projeto) | é exibição de gráficos e vídeo, não mesa de corte pronta | opção futura para GC |
| Motor do zero | controle total | anos de trabalho e nenhuma prova em evento | não |

## vMix × OBS no que importa em evento
Plugin citado aqui = código de partida para trazer para dentro, não extensão para o Marcos instalar.

| Função | OBS | Como cobrir | Risco |
|---|---|---|---|
| Prévia/programa, cenas, transições, multiview | tem | painel BW | baixo |
| Telão, retorno e auxiliar | projetor em tela cheia; DeckLink para programa e prévia | placa DeckLink para o programa quando for crítico: se o OBS cai, o projetor mostra o Windows | médio |
| Gravar cada câmera separada (ISO) | não vem | plugin Branch Output 1.1.2 (candidato). Source Record NÃO: nota 3,6 e relatos de travar ao fechar no OBS 32 | médio |
| Várias transmissões ao mesmo tempo | não vem | Branch Output ou Aitum Multistream | médio |
| NDI | não vem | DistroAV | médio |
| SRT | tem | NÃO usar com atraso de transmissão: queda reproduzida no OBS 32.1.2 | médio |
| GC, logo, placar | por fonte de navegador | painel BW (já temos base na MESA) | baixo |
| Convidado remoto (vMix Call) | não vem | ferramenta de chamada por fora | a definir |
| Replay com câmera lenta | só básico | NÃO prometer. Se o Marcos vende replay, o vMix fica para esses eventos | alto |

## Versão
- Candidata a congelar: OBS 32.2.2 (14/08/2026), última da linha 32.
- A linha 33 (out/2026) trocou o motor de navegador e a pasta dos plugins: comparar, mas só adotar depois da prova.
- Congelar também driver de vídeo, Windows e plugins do PC de evento.

## Custo do vMix (site oficial, dez/2026)
- Vitalícia: Basic HD US$ 60, HD US$ 350, 4K US$ 700, Pro US$ 1.200, com 12 meses de atualização. Depois, US$ 60 por mais 12 meses, opcional.
- Assinatura MAX: US$ 50 por mês.
- A vitalícia não vence. Se o Marcos já tem uma, guardar como reserva não custa nada.

## Escada de validação (não pula degrau)
1. Bancada: 4 horas seguidas, todas as fontes ligadas, gravando e transmitindo não listado.
2. Sabotagem: tirar cabo de câmera, derrubar a internet, encher o disco, fechar o painel BW, matar o OBS. Anotar quanto tempo leva para voltar.
3. Sombra: 3 eventos reais com o vMix no ar e o BW ao lado recebendo o mesmo sinal, só gravando.
4. Troca: 3 eventos pequenos com o BW no ar e o vMix ligado de reserva.
5. Titular: BW sozinho, com OBS puro ou vMix instalado como reserva.

### Aprovado quando (cada degrau)
- 0 queda do programa · menos de 0,1% de quadros perdidos · som em sincronia do começo ao fim (até 1 quadro)
- gravação abre inteira mesmo depois de matar o programa · painel BW caindo não afeta o que está no ar
Metas definidas pelo líder; ajustar com o Marcos. Falhou = corrige e recomeça o degrau.

## Ainda falta saber (Marcos)
Edição do vMix e se é vitalícia ou mensal · quantas câmeras e por qual entrada (SDI, HDMI, NDI) · se usa replay, ISO, vMix Call, várias transmissões · saídas (telão, retorno) · PC e placa de captura.

## Não provado
Nada aqui foi testado em máquina ainda: é pesquisa em sites oficiais, repositórios e fóruns.
Fontes: vmix.com/purchase · github.com/obsproject/obs-studio/releases · github.com/OPENSPHERE-Inc/branch-output · obsproject.com/kb/power-of-projectors · fórum do OBS (Source Record; SRT com atraso; saída sem projetor) · casparcg.com
