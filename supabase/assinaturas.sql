-- Etapa 9 — Assinatura / LGPD.
-- Rodar no Supabase: Dashboard → SQL Editor → colar tudo → Run.
-- Cria as tabelas profiles (consentimento LGPD), assinaturas (espelho
-- do status da Play) e exclusao_conta (pedidos de exclusão), com RLS
-- ativado em todas: cada usuário só vê e altera os próprios dados.
-- A Edge Function do RTDN usa a chave de serviço e passa por cima do
-- RLS — a chave de serviço NUNCA vai para o app.

-- ---------------------------------------------------------------------------
-- profiles: uma linha por usuário, com a data do aceite da LGPD.
-- ---------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  consentimento_lgpd_em timestamptz,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles: ver o proprio" on public.profiles;
create policy "profiles: ver o proprio"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles: criar o proprio" on public.profiles;
create policy "profiles: criar o proprio"
  on public.profiles for insert
  with check (auth.uid() = id);

drop policy if exists "profiles: atualizar o proprio" on public.profiles;
create policy "profiles: atualizar o proprio"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ---------------------------------------------------------------------------
-- assinaturas: ESPELHO do status da Play Billing.
-- Fonte da verdade é o Play Billing no aparelho; esta tabela só serve
-- de fallback quando o aparelho está offline (o app só confia nela
-- se foi atualizada há menos de 24h — ver src/lib/subscription.ts).
-- expira_em fica nulo no Android (o plugin não informa a data);
-- a data exata da próxima cobrança está na Play Store.
-- ---------------------------------------------------------------------------
create table if not exists public.assinaturas (
  user_id uuid primary key references auth.users (id) on delete cascade,
  status text not null check (status in ('ativa', 'inativa', 'cancelada', 'expirada', 'pendente')),
  expira_em timestamptz,
  purchase_token text,
  updated_at timestamptz not null default now()
);

alter table public.assinaturas enable row level security;

drop policy if exists "assinaturas: ver a propria" on public.assinaturas;
create policy "assinaturas: ver a propria"
  on public.assinaturas for select
  using (auth.uid() = user_id);

drop policy if exists "assinaturas: criar a propria" on public.assinaturas;
create policy "assinaturas: criar a propria"
  on public.assinaturas for insert
  with check (auth.uid() = user_id);

drop policy if exists "assinaturas: atualizar a propria" on public.assinaturas;
create policy "assinaturas: atualizar a propria"
  on public.assinaturas for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- exclusao_conta: pedidos de exclusão de conta e dados (LGPD, art. 18, VI).
-- O app grava o pedido; o processamento (apagar o usuário no Supabase
-- Auth + apagar as linhas de profiles/assinaturas) é manual e está
-- documentado em etapa-9-assinatura.md, passo 5.
-- ---------------------------------------------------------------------------
create table if not exists public.exclusao_conta (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  solicitado_em timestamptz not null default now(),
  processado_em timestamptz
);

alter table public.exclusao_conta enable row level security;

drop policy if exists "exclusao_conta: ver o proprio pedido" on public.exclusao_conta;
create policy "exclusao_conta: ver o proprio pedido"
  on public.exclusao_conta for select
  using (auth.uid() = user_id);

drop policy if exists "exclusao_conta: criar o proprio pedido" on public.exclusao_conta;
create policy "exclusao_conta: criar o proprio pedido"
  on public.exclusao_conta for insert
  with check (auth.uid() = user_id);
