# Plano de recuperação da Brightway (01/12/2026)

O que acontece se o PC do dono for perdido ou roubado, se uma conta for invadida ou se um serviço sair do ar. E onde está a cópia de cada peça.

## 1. Onde está cada peça do sistema

| Peça | Onde mora | Cópia hoje | Se perder |
|---|---|---|---|
| Código do site, app do PC, app Android, funções, SQL, manual, testes | GitHub (`audioevideobw-eng/audioevideobw-eng.github.io`) | Cópia de trabalho do Claude + `Vídeos\bw-reels-studio` no PC | Baixa de novo do GitHub. Sem perda. |
| Dados das contas (`user_data` e tabelas) | Supabase | Backup diário no próprio Supabase (`bw_backup`, 30 dias + 12 meses) | Erro ou ataque: restaura. **Perda da conta Supabase: perde tudo** (falta cópia fora). |
| Arquivos (contratos, NF-e, fotos de eventos, press kit) | Supabase Storage | **Nenhuma** | Perde. |
| Chaves dos serviços (Groq, Cloudflare, Gemini, Gmail) | Supabase → Edge Functions → Secrets | Só lá | Cria chave nova em cada serviço e cola de novo (30 min). |
| Chave de assinatura do app Android | PC do dono `Vídeos\bw-reels-studio\CHAVE-ANDROID` + segredo no GitHub + Google Drive (pasta BRIGHTWAY APP → CHAVE ANDROID, desde 01/12) | PC + Drive (senha só no gerenciador de senhas) | **Sem ela, o app na Play Store nunca mais atualiza.** Guardar em 2 lugares. |
| Voz clonada (ElevenLabs), narrações | ElevenLabs + bucket `trends/narracao` | Os MP3 no bucket | Clona de novo com áudios do dono. |
| Projetos que ficam só no aparelho | Navegador/app de cada pessoa | **BACKUP NO APARELHO** (novo, 01/12) | A própria pessoa restaura do arquivo. |

## 2. Se o PC do dono for perdido ou roubado

1. De outro aparelho, trocar as senhas e **sair de todas as sessões**: Google (conta audioevideobw), GitHub, Supabase, Cloudflare, ElevenLabs, Play Console, Adapta.
2. GitHub → Settings → Sessions e Personal access tokens: apagar o que estava no PC. Supabase → Account → Access tokens: idem.
3. O site, o banco e os apps continuam funcionando — nada roda só no PC.
4. Novo PC: instalar o BW pelo `downloads/BW-Setup.exe`, entrar com a conta. O código vem do GitHub.
5. A chave do Android tem de vir da cópia guardada fora do PC (item 4).

## 3. Se uma conta for invadida ou dados forem apagados

- **Dados de um usuário:** Minha conta → Meus backups → Restaurar (o próprio usuário), ou o Claude restaura pelo SQL a pedido.
- **Site alterado:** o GitHub guarda todo o histórico; voltar ao commit bom e publicar. O vigia e os testes conferem antes.
- **Chave de serviço vazada:** apagar a chave no serviço, criar outra e colar em Supabase → Secrets.

## 4. O que falta fazer (decisão do dono)

1. **Chave do Android em 2 lugares:** Drive FEITO 01/12 (bw-android.jks, sha256 31102b5e…, pasta privada BRIGHTWAY APP → CHAVE ANDROID). Falta: a SENHA da chave no gerenciador de senhas do dono e um pen drive fora de casa.
2. **2 fatores (de graça):** ligar verificação em duas etapas em Google, GitHub, Supabase, Cloudflare e Play Console; guardar os códigos de recuperação impressos ou num gerenciador de senhas.
3. **Cópia do banco fora do Supabase** (PRONTA em docs/backup-externo — falta o dono criar o repositório privado e colar 2 segredos): uma automação do GitHub tira uma cópia do banco toda madrugada, embaralha com senha e guarda num repositório **privado**. Precisa de 2 segredos colados pelo dono no GitHub (endereço do banco e a senha da cópia). Alternativa paga: plano Pro do Supabase (US$ 25/mês) com backup automático deles.
4. **Cópia dos arquivos (Storage):** entra junto do item 3 (precisa de uma chave de serviço guardada só nos segredos do GitHub) ou com o plano Pro.
5. **Lista das chaves** (sem os valores) num gerenciador de senhas do dono: quais serviços, qual e-mail, onde cola.
6. **Teste de recuperação a cada 3 meses:** restaurar a cópia num projeto de teste e abrir o site apontando para ele.
