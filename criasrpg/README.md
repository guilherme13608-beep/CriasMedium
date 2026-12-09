# Grimório da Floresta — Ficha de Personagem RPG (Vercel + Supabase)

Aplicação web imersiva de ficha de personagem de RPG com estética **Floresta Medieval Encantada**, autenticação (Jogador e Mestre de Jogo), Medalhão de Retrato serverless, recurso secundário flexível (**Mana** ou **Pontos de Habilidade**), **Tela do Mestre (`/gm`)** e sincronização em tempo real via SWR.

## Stack
- **Next.js 15 (App Router)** + **TypeScript (`strict: true`)**
- **Tailwind CSS** + Google Fonts (`Cinzel`, `Crimson Text`, `Inter`)
- **Prisma ORM** + **PostgreSQL (Supabase)**
- **Autenticação** via JWT em cookie `HttpOnly` (`jose`) + `bcryptjs`
- **Sincronização em Tempo Real** serverless via `SWR`

---

## Deploy na Vercel + Supabase

### 1. Criar as tabelas no Supabase
1. Crie um novo projeto no **Supabase** (ex.: `grimorio-floresta`).
2. No menu lateral esquerdo, vá em **SQL Editor** → **New query**.
3. Copie o conteúdo do arquivo **`supabase/setup.sql`** desta pasta, cole no editor e clique em **Run**.

### 2. Pegar a URL do banco no Supabase
1. No topo do painel do Supabase, clique em **Connect** (ou vá em *Project Settings → Database*).
2. Copie a **Connection String (URI)** do *Transaction pooler* (porta `6543`) e adicione `?pgbouncer=true&sslmode=require` no final (substituindo `[YOUR-PASSWORD]` pela senha do banco).

### 3. Publicar na Vercel
1. Suba esta pasta para um repositório no **GitHub** e importe na **Vercel**.
2. Em **Environment Variables** na Vercel, adicione:
   - `DATABASE_URL` = sua string de conexão PostgreSQL do Supabase
   - `AUTH_SECRET` = qualquer texto secreto longo e aleatório (ex.: `grimorio-floresta-super-secreto-2026`)
3. Clique em **Deploy**.
4. Assim que o site abrir, clique em **Criar conta** (`/register`) e escolha **Jogador** ou **Mestre (GM)**.
