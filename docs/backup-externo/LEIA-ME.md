# Cópia do banco FORA do Supabase (01/12/2026)

Toda madrugada (04:17) uma automação do GitHub tira uma cópia do banco da Brightway (contas, dados, tabelas), embaralha com uma senha
(AES-256) e guarda num repositório **privado**. Se a conta do Supabase sumir, o banco volta a partir dessa cópia.

- Cópia de cada dia: fica 30 dias (aba Actions → a execução → Artifacts).
- Dia 1 de cada mês: fica no próprio repositório, em `copias/mensal/`, por 12 meses.
- Sem a senha, o arquivo é só lixo embaralhado. A senha fica **só** nos segredos do GitHub e no gerenciador de senhas do dono.

## Ligar (o dono faz 1 vez, ~10 min)

1. **Criar o repositório:** github.com/new → nome `brightway-backup` → marcar **Private** → Create repository.
2. **Endereço do banco:** Supabase → projeto → botão **Connect** (no alto) → **Session pooler** → copiar a URI
   (`postgresql://postgres.zdtnetplvdonogmdvarx:[YOUR-PASSWORD]@aws-…pooler.supabase.com:5432/postgres`) e trocar `[YOUR-PASSWORD]`
   pela senha do banco. Não lembra a senha: Project Settings → Database → **Reset database password** (o site e as funções não usam essa senha).
   Tem de ser o **Session pooler** (o endereço direto só funciona com IPv6, e o GitHub não tem).
3. **Senha da cópia:** inventar uma frase longa (16+ letras) e guardar no gerenciador de senhas como "Senha do backup da Brightway".
4. **Colar os 2 segredos:** no repositório novo → Settings → Secrets and variables → Actions → New repository secret:
   - `SUPABASE_DB_URL` = a URI do passo 2
   - `BACKUP_SENHA` = a frase do passo 3
5. Avisar o Claude: ele põe o arquivo `backup-diario.yml` em `.github/workflows/` do repositório novo e roda a 1ª vez (Run workflow).

## Restaurar (se um dia precisar)

1. Baixar a cópia (Artifacts da execução, ou `copias/mensal/`).
2. Abrir: `gpg -d brightway-AAAA-MM-DD.tar.gz.gpg | tar -xzf -` (pede a senha) → sai `papeis.sql`, `estrutura.sql`, `dados.sql`.
3. Projeto Supabase novo → pegar a URI dele (Session pooler) e rodar, nesta ordem:
   `psql "$URI_NOVA" -f papeis.sql` → `psql "$URI_NOVA" -f estrutura.sql` →
   `psql "$URI_NOVA" -c "SET session_replication_role = replica" -f dados.sql`
4. Trocar no site o endereço e a chave publishable do projeto novo (assets/bw-sync.js), colar de novo os Secrets das Edge Functions
   (Groq, Cloudflare, Gemini, Gmail) e publicar as funções.
5. Arquivos do Storage (fotos, contratos) não estão nesta cópia — ver item 4 do docs/PLANO-RECUPERACAO.md.

Teste de recuperação a cada 3 meses: restaurar a cópia num projeto Supabase de teste e conferir que `user_data` tem as contas.
