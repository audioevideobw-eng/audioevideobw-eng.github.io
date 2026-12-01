# Auditoria de segurança — 01/12/2026

Pedido do dono (dois vídeos de referência: "14 testes de invasão" e "20 requisitos mínimos") + CSS injection + backup automático.
Feita no código, no site no ar (como visitante, só leitura) e no painel do Supabase (consulta só de leitura).

## Os 14 ataques do 1º vídeo
| # | Ataque | Situação | Como foi conferido |
|---|--------|----------|--------------------|
| 1 | Digitar /admin | ✅ protegido | Não existe área admin por endereço; itens do ADM somem por `is_bw_admin()` e o BANCO recusa (RLS) |
| 2 | Mudar o ID na URL | ✅ | Toda tabela (22) com RLS por `auth.uid()`; visitante leu 0 linhas em todas |
| 3 | Chave de API no navegador | ✅ | Só a `sb_publishable_`; histórico do Git sem segredo; chaves de IA só nos Secrets do Supabase |
| 4–7 | Alterar preço, pedido falso, pagamento fake, cupom 100× | ➖ não se aplica hoje | A plataforma ainda não vende nem cobra dentro dela. Quando houver assinatura: preço e pagamento conferidos NO SERVIDOR (webhook do provedor), nunca no navegador |
| 8 | Virar admin pelo login | ✅ | Admin é a tabela `bw_admins` (sem regra: só o servidor); nada no cadastro/perfil define admin |
| 9–10 | IA revelar/ignorar instruções | ✅ com ressalva | A IA só devolve texto; nada é gravado sem ✓ LANÇAR; a IA não tem chave nem acesso ao banco. Um pedido malicioso só "engana" a resposta da própria pessoa |
| 11 | Script no nome de usuário (XSS) | ✅ | Teste novo `teste_seguranca_xss.py`: texto malicioso em todos os campos × 73 páginas × 2 larguras = 0 execuções |
| 12 | Arquivo que não é foto | ⚠️ parcial | portfólio, trends, presskit e presskit-fotos já limitam tipo e tamanho; **eventos-docs e eventos-midia aceitam qualquer arquivo** → SQL pronto (aguarda o "sim") |
| 13 | .env no Git | ✅ | Nenhum .env, .pfx, keystore ou chave no repositório nem no histórico |
| 14 | Consulta no banco (SQL injection) | ✅ | O site não monta SQL; a API do Supabase usa parâmetros; funções `security definer` todas com `search_path` |

## CSS injection
✅ Mesmo teste do item 11 (inclui `<style>` injetado): 0 achados. Cores vindas de dados (press kit público) passam por validação de cor.
Ressalva: a CSP permite estilo inline (`'unsafe-inline'`), necessário para as ferramentas; a proteção é o escape dos dados.

## Os 20 requisitos mínimos do 2º vídeo
| Requisito | Situação |
|-----------|----------|
| HTTPS | ✅ GitHub Pages + Supabase, sempre HTTPS |
| Senhas com hash | ✅ Supabase Auth (bcrypt); o site nunca vê a senha guardada |
| MFA (2 fatores) | ❌ não oferecido — dá para ligar (TOTP grátis no Supabase) + tela no site |
| Rate limit | ⚠️ login/IA/links têm; **e-mails de confirmação: 2 por HORA para a plataforma inteira** (SMTP padrão do Supabase) — trava cadastros em lançamento público → SMTP próprio |
| Validação / sanitização | ✅ escape em toda lista; gatilhos no banco (LINK_INVALIDO, limites por hora) |
| SQL injection | ✅ |
| Migrations | ✅ `docs/sql/` datado, cada um com conferência |
| Rollback | ⚠️ site: `git revert`; banco: sem ponto de restauração no plano grátis |
| Controle de acesso / menor privilégio | ✅ RLS em tudo; 5 tabelas só do servidor; visitante só insere por link registrado |
| Expiração de sessão | ⚠️ padrão do Supabase (token de 1 h renovado sem prazo) — tempo máximo de sessão é do plano Pro |
| Secrets | ✅ |
| CORS | ✅ funções só respondem a quem tem login (exceto as públicas por token) |
| Logs / monitoramento | ⚠️ logs do Supabase (1 dia no grátis) + vigia do site; sem alerta de ataque |
| Backups | ✅ (01/12 à noite) backup DIÁRIO dos dados de cada conta dentro do banco (30 dias + 1 por mês por 12 meses) com restauração pelo próprio usuário; ⚠️ ainda falta a cópia FORA do Supabase |
| Criptografia | ✅ em trânsito (TLS) e em repouso (Supabase) |
| Dependências | ✅ versões fixas + selo de integridade (vigia 7.10) |
| Plano de recuperação | ✅ ver "Plano de recuperação" no fim |
| Senha fraca | ✅ servidor e site exigem 8 caracteres com letras e números |

## O que foi corrigido hoje no site
- Senha nova: mínimo 8 caracteres com letras e números (login.html).
- cadastro.html: nome digitado não entra mais como HTML na mensagem de "enviado".
- Teste permanente contra script/estilo guardado nos dados.

## O que depende do dono (SQL e ajustes de conta)
1. ~~Rodar o SQL do backup~~ — feito 01/12.
2. ~~Senha mínima 8 no Supabase~~ — feito 01/12.
3. SMTP próprio para os e-mails de cadastro (hoje 2/hora).
4. Para vender ao público: plano Pro do Supabase (backup diário do projeto inteiro, logs de 7 dias, proteção de senha vazada, tempo máximo de sessão).
5. Cópia de fora do Supabase (repositório privado + 2 segredos) — a combinar.
6. ~~Testes de gravação como invasor~~ — feitos 01/12 (tabela abaixo).


## Feito em 01/12 à noite (com o "FAÇA" do dono)
1. **SQL do backup rodado** — conferência: 11 backups guardados (uma cópia por conta com dados), rotina `bw-backup-diario` ligada (todo dia 06:30 UTC = 03:30 de Brasília), 0 regras públicas na tabela, 2 pastas de eventos com limite (50 MB; só imagem, PDF e vídeo).
2. **Senha mínima no Supabase**: 8 caracteres, letras e números (conferido depois de recarregar).
3. **Restauração provada no banco de verdade** (bloco que termina em erro proposital, nada fica gravado): conta com 46 itens → 5 apagados e 41 estragados de propósito → `bw_backup_restaurar` devolveu 46, **idêntico ao backup**, dados das outras contas intactos, cópia "antes" guardada.
4. **Testes de gravação como invasor** (só com identificadores falsos):

| Tentativa | Resultado |
|---|---|
| Visitante grava em `user_data` | recusado (RLS) |
| Visitante vira admin (`bw_admins`) | recusado (RLS) |
| Visitante grava trend / feedback / cotação de milhas / press kit publicado | recusado |
| Visitante lê, grava, lista, restaura ou dispara backup | recusado (sem permissão) |
| Visitante manda cadastro / pedido com link falso | recusado (`LINK_INVALIDO`) |
| Visitante envia arquivo nas 5 pastas | recusado (tipo não aceito; com imagem: RLS) |
| Conta logada grava com o id de OUTRA conta | recusado (RLS) |
| Conta logada altera/apaga linhas de outra conta | 0 linhas |
| Conta logada lê linhas de outras contas | 0 linhas |
| Conta logada lê a tabela de backups direto ou dispara a rotina | recusado |
| Conta logada restaura dia sem backup | recusado (`SEM_BACKUP`) |
| Conta logada lista os PRÓPRIOS backups | funciona (1 cópia, 46 itens) |

5. **Tela MEUS BACKUPS** (Minha conta → Minha conta e meus dados): lista as cópias e RESTAURAR com confirmação; antes de trocar, guarda "como estava". Os outros aparelhos largam a cópia local e seguem a conta (carimbo `__restauro`) — sem isso a sincronia juntaria de volta o que a restauração tirou. Teste: `docs/testes/teste_backups.py`.

## Plano de recuperação
- **Um usuário perdeu ou estragou dados** → ele mesmo: Minha conta → Meus backups → Restaurar o dia. Dá para voltar atrás pela cópia "como estava antes de restaurar".
- **Ataque ou erro que estragou várias contas** → ADM no SQL Editor: para cada conta, recolocar `dados` de `bw_backup` do último dia bom em `user_data` (a mesma conta da função) e gravar o carimbo `__restauro`.
- **Site com defeito depois de uma publicação** → `git revert` do commit e push (GitHub Pages volta em ~1 min).
- **Projeto do Supabase perdido/apagado** → hoje NÃO há cópia fora dele: o backup mora no mesmo banco. É o risco que sobra; resolve com a cópia de fora (repositório privado ou plano Pro).
- **Fotos e documentos (Storage)** não entram no backup diário (só os dados das listas). Plano Pro ou cópia de fora cobrem.
