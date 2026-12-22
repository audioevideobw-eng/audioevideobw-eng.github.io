# Plano de resposta a incidente de segurança (22/12/2026)

Para usar no susto: seguir na ordem, sem pular. Responsável: Marcos Bonfá (controlador). Apoio técnico: sessão do Claude da PLATAFORMA.
Não é parecer jurídico: em caso real com dado de cliente, falar também com um advogado.

## O que conta como incidente
Alguém viu, copiou, mudou ou apagou dado que não era dele; conta do dono ou de um serviço invadida; chave vazada; arquivo privado aberto ao público;
celular ou PC do dono roubado; dados perdidos sem cópia.

## 1. Primeira hora — estancar
1. Anotar **data e hora em que soubemos** (é daqui que o prazo conta) e quem avisou. Não apagar nada: tirar prints.
2. Fechar a porta conforme o caso:
   - conta invadida → trocar a senha, sair de todas as sessões, ligar 2 fatores;
   - chave vazada → apagar a chave no serviço, criar outra e colar em Supabase → Secrets;
   - função com problema → desligar a função no Supabase; página com problema → voltar ao commit bom no GitHub;
   - aparelho roubado → `docs/PLANO-RECUPERACAO.md`, item 2.
3. Baixar os registros do Supabase (Auth, API, Edge Functions) — no plano grátis eles somem em 1 dia.

## 2. Primeiro dia — entender
Responder por escrito: que dados · de quantas pessoas · quais contas · desde quando · como aconteceu · já parou? · os dados estavam embaralhados?
**Precisa comunicar** quando pode causar risco ou dano relevante: em especial dado financeiro, senha ou login, documento, dado sensível, de criança ou de idoso,
ou muita gente de uma vez. Na dúvida, tratar como sim e perguntar ao advogado.

## 3. Comunicar — ANPD e pessoas atingidas
- Prazo geral: **3 dias úteis** desde que soubemos que atingiu dado pessoal (Resolução CD/ANPD nº 15/2024, art. 6º e 9º). Agente de pequeno porte tem prazo em dobro;
  **trabalhar sempre com 3** e confirmar com o contador ou advogado se a BW se enquadra.
- Faltou informação? Comunicar no prazo e completar em até 20 dias úteis.
- ANPD: formulário de Comunicação de Incidente de Segurança no site gov.br/anpd (o dono entra e envia).
- Pessoas: e-mail individual, em linguagem simples. O Claude prepara; **só o dono manda enviar**.
- Depois de avisar as pessoas: declarar isso à ANPD em até 3 dias úteis.

### Modelo do e-mail
> Assunto: Aviso de segurança sobre a sua conta na Brightway
>
> Olá, [nome]. Em [data] soubemos que [o que aconteceu, em uma frase]. Isso atingiu estes dados seus: [lista]. Não atingiu: [lista].
> O que já fizemos: [medidas]. O que recomendamos a você: [trocar a senha / ficar atento a mensagens / avisar o banco].
> Sabemos que isso preocupa e estamos à disposição: brightwayhubpro@gmail.com. — BW Audiovisual, responsável pelos dados.

## 4. Depois
1. Consertar a causa, criar um teste ou uma trava no vigia e uma regra no PENTE FINO.
2. Registrar o incidente e guardar por **5 anos, mesmo se não precisou comunicar** — fora deste repositório, que é público (Drive do dono, pasta BRIGHTWAY APP).
   Registro: quando soubemos · o que houve · dados e número de pessoas · risco · medidas · se comunicou e por quê.
3. Treinar uma vez por semestre: simular "a senha do Google vazou" e cronometrar a primeira hora.
