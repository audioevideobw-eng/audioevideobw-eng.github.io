# Equipe de agentes do BW Estúdio
Pedido do dono em 24/12/2026: o CONSTRUTOR está autorizado a acionar estes agentes. O construtor é o chefe da equipe; o líder (plataforma) confere de fora.

| Agente | Modelo | Por que esse modelo | Etapas |
|---|---|---|---|
| compilador | Sonnet | trabalho técnico com passos claros | 1 e toda versão |
| motor | Opus | C++ em tempo real: erro aqui derruba evento | 3, 4, 5 |
| interface | Sonnet | segue desenho já aprovado | 2 e telas |
| testador | Sonnet | muita execução e medição | 1, 6 e cada recurso |
| revisor | Opus | acha o defeito que quem escreveu não vê | fim de cada recurso |
| pesquisa-licencas | Sonnet | leitura de fontes e termos | antes de trazer código |
| escrivao | Haiku | texto curto em modelo pronto, mais barato | fim do dia |

## Como acionar
1. Abra docs/estudio-bw/agentes/<nome>.md.
2. Acione um agente novo com o modelo do cabeçalho e esta mensagem: "Leia docs/estudio-bw/agentes/<nome>.md e siga. Tarefa: <número e texto do TAREFAS.md>. Pasta de trabalho: <caminho>."
3. Confira a prova antes de aceitar. Resultado sem prova volta.

## Regras de economia
- O modelo da TAREFA (MAPA-DE-CONSTRUCAO.md) vale mais que o modelo padrão da ficha.
- Tarefa pequena o construtor faz sozinho, sem agente.
- Limite de agentes e frentes: FRENTES.md. Nunca dois no mesmo arquivo.
- Caminho normal de um recurso: pesquisa-licencas → motor (ou interface) → testador → revisor → escrivao.
- Falhou 2 vezes: não repita igual. Suba o modelo uma vez (Sonnet para Opus) ou escreva em "Preciso do líder".
- Fable só com o "sim" do dono: é o mais caro. **"Sim" dado em 25/12/2026** para o CONSTRUTOR (a conversa principal) na etapa 2, começando pela 2.2. Os agentes seguem o modelo do mapa. Acabou o uso do Fable: continuar em Opus.
- Quem escreve não testa nem revisa o próprio trabalho.

## Quem entra em cada tarefa da etapa 1
| Tarefa | Agente |
|---|---|
| 1.1 e 1.3 perguntas ao dono | construtor, sem agente |
| 1.4 e 1.5 repositório e compilação | compilador |
| 1.7 roteiro de medição | testador |
| 1.8 medição no PC | testador |
| diário | escrivao |
| motor, interface e revisor | ainda não entram |
