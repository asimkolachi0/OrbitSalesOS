-- OrbitSalesOS initial tenant-isolated schema. Apply with Supabase CLI / SQL editor.
create extension if not exists pgcrypto;

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 1 and 120),
  created_by uuid not null references auth.users(id) on delete restrict,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.organization_members (
  organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'member' check (role in ('owner','admin','member','viewer')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (organization_id, user_id)
);
create index organization_members_user_idx on public.organization_members(user_id, organization_id);

create or replace function public.is_org_member(target_org uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.organization_members m
    where m.organization_id = target_org and m.user_id = (select auth.uid())
  );
$$;

create or replace function public.can_write_org(target_org uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.organization_members m
    where m.organization_id = target_org and m.user_id = (select auth.uid())
      and m.role in ('owner','admin','member')
  );
$$;

revoke all on function public.is_org_member(uuid) from public;
revoke all on function public.can_write_org(uuid) from public;
grant execute on function public.is_org_member(uuid) to authenticated;
grant execute on function public.can_write_org(uuid) to authenticated;

create or replace function public.create_organization(org_name text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare new_org_id uuid;
begin
  if auth.uid() is null then raise exception 'Authentication required'; end if;
  if org_name is null or length(trim(org_name)) not between 1 and 120 then
    raise exception 'Organization name must be between 1 and 120 characters';
  end if;
  insert into public.organizations(name, created_by) values (trim(org_name), auth.uid()) returning id into new_org_id;
  insert into public.organization_members(organization_id, user_id, role) values (new_org_id, auth.uid(), 'owner');
  return new_org_id;
end;
$$;
revoke all on function public.create_organization(text) from public;
grant execute on function public.create_organization(text) to authenticated;

create table public.subscriptions (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id) on delete cascade,
  provider text, provider_customer_id text, provider_subscription_id text,
  status text not null default 'inactive' check (status in ('inactive','trialing','active','past_due','canceled')),
  current_period_start timestamptz, current_period_end timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique (organization_id, provider, provider_subscription_id)
);
create table public.user_settings (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade, settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique (organization_id,user_id)
);
create table public.icp_profiles (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null, criteria jsonb not null default '{}'::jsonb, is_active boolean not null default true,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.companies (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null, website text, industry text, employee_count integer check (employee_count is null or employee_count >= 0),
  employee_count_verified boolean not null default false, metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique (organization_id, website)
);
create table public.company_signals (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id) on delete cascade,
  company_id uuid not null references public.companies(id) on delete cascade, signal_type text not null,
  summary text not null, evidence text, source_url text, occurred_at timestamptz, discovered_at timestamptz not null default now(),
  confidence numeric(5,4) check (confidence is null or confidence between 0 and 1), created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.opportunities (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id) on delete cascade,
  company_id uuid references public.companies(id) on delete set null, icp_profile_id uuid references public.icp_profiles(id) on delete set null,
  name text not null, score numeric(5,2) check (score is null or score between 0 and 100), confidence numeric(5,4) check (confidence is null or confidence between 0 and 1),
  status text not null default 'new', evidence jsonb not null default '[]'::jsonb, discovered_at timestamptz not null default now(),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.leads (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id) on delete cascade,
  company_id uuid references public.companies(id) on delete set null, opportunity_id uuid references public.opportunities(id) on delete set null,
  email text, full_name text, status text not null default 'new', source text, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.contacts (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id) on delete cascade,
  company_id uuid references public.companies(id) on delete set null, email text, full_name text, title text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.customer_profiles (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id) on delete cascade,
  company_id uuid references public.companies(id) on delete set null, contact_id uuid references public.contacts(id) on delete set null,
  profile jsonb not null default '{}'::jsonb, retention_expires_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.customer_interactions (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id) on delete cascade,
  customer_profile_id uuid not null references public.customer_profiles(id) on delete cascade, interaction_type text not null,
  occurred_at timestamptz not null default now(), content text, metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.conversation_summaries (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id) on delete cascade,
  customer_profile_id uuid not null references public.customer_profiles(id) on delete cascade, summary text not null, generated_at timestamptz not null default now(),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.sales_campaigns (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null, status text not null default 'draft', channel text, started_at timestamptz, ended_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.campaign_contacts (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id) on delete cascade,
  campaign_id uuid not null references public.sales_campaigns(id) on delete cascade, contact_id uuid not null references public.contacts(id) on delete cascade,
  status text not null default 'pending', created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique(campaign_id,contact_id)
);
create table public.email_templates (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null, subject text, body text not null, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.sales_sequences (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id) on delete cascade,
  name text not null, status text not null default 'draft', created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.sequence_steps (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id) on delete cascade,
  sequence_id uuid not null references public.sales_sequences(id) on delete cascade, step_order integer not null check(step_order > 0),
  delay_days integer not null default 0 check(delay_days >= 0), action jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), unique(sequence_id,step_order)
);
create table public.deals (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id) on delete cascade,
  company_id uuid references public.companies(id) on delete set null, lead_id uuid references public.leads(id) on delete set null,
  name text not null, stage text not null default 'new' check(stage in ('new','contacted','interested','meeting_scheduled','proposal_sent','negotiation','won','lost')),
  amount numeric(14,2), currency char(3) not null default 'USD', closed_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.deal_activities (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id) on delete cascade,
  deal_id uuid not null references public.deals(id) on delete cascade, activity_type text not null, details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.meetings (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id) on delete cascade,
  deal_id uuid references public.deals(id) on delete set null, contact_id uuid references public.contacts(id) on delete set null,
  scheduled_at timestamptz, status text not null default 'planned', notes text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.proposals (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id) on delete cascade,
  deal_id uuid not null references public.deals(id) on delete cascade, status text not null default 'draft', amount numeric(14,2), content jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.revenue_attribution (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id) on delete cascade,
  deal_id uuid references public.deals(id) on delete set null, campaign_id uuid references public.sales_campaigns(id) on delete set null,
  amount numeric(14,2) not null check(amount >= 0), is_verified boolean not null default false, attributed_at timestamptz not null default now(),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.verified_results (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id) on delete cascade,
  customer_id uuid references public.customer_profiles(id) on delete set null, result_type text not null, verification_criteria jsonb not null default '{}'::jsonb,
  verification_status text not null default 'pending' check(verification_status in ('pending','verified','rejected','disputed')),
  price numeric(12,2) not null default 0 check(price >= 0), billing_status text not null default 'unbilled', dedupe_key text,
  occurred_at timestamptz not null default now(), created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique(organization_id,dedupe_key)
);
create table public.result_evidence (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id) on delete cascade,
  result_id uuid not null references public.verified_results(id) on delete cascade, evidence jsonb not null, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.result_disputes (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id) on delete cascade,
  result_id uuid not null references public.verified_results(id) on delete cascade, reason text not null, status text not null default 'open', resolution text,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.billing_transactions (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id) on delete cascade,
  result_id uuid references public.verified_results(id) on delete set null, amount numeric(12,2) not null check(amount >= 0), currency char(3) not null default 'USD',
  status text not null default 'recorded', provider_reference text, created_at timestamptz not null default now()
);
create table public.ai_usage_logs (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null, provider text not null, model text, input_tokens integer, output_tokens integer,
  estimated_cost numeric(12,6), metadata jsonb not null default '{}'::jsonb, created_at timestamptz not null default now()
);
create table public.notifications (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade, title text not null, body text, read_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table public.audit_logs (
  id uuid primary key default gen_random_uuid(), organization_id uuid not null references public.organizations(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null, action text not null, entity_type text not null, entity_id uuid,
  details jsonb not null default '{}'::jsonb, created_at timestamptz not null default now()
);

-- All tenant-owned tables are indexed and receive tenant-scoped policies below.
do $$
declare t text;
begin
  foreach t in array array[
    'subscriptions','user_settings','icp_profiles','companies','company_signals','opportunities','leads','contacts','customer_profiles',
    'customer_interactions','conversation_summaries','sales_campaigns','campaign_contacts','email_templates','sales_sequences','sequence_steps',
    'deals','deal_activities','meetings','proposals','revenue_attribution','verified_results','result_evidence','result_disputes',
    'billing_transactions','ai_usage_logs','notifications','audit_logs'
  ] loop
    execute format('create index %I on public.%I (organization_id, created_at desc)', t || '_org_created_idx', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy %I on public.%I for select to authenticated using (public.is_org_member(organization_id))', t || '_select_member', t);
    if t not in ('billing_transactions','audit_logs','ai_usage_logs') then
      execute format('create policy %I on public.%I for insert to authenticated with check (public.can_write_org(organization_id))', t || '_insert_writer', t);
      execute format('create policy %I on public.%I for update to authenticated using (public.can_write_org(organization_id)) with check (public.can_write_org(organization_id))', t || '_update_writer', t);
      execute format('create policy %I on public.%I for delete to authenticated using (public.can_write_org(organization_id))', t || '_delete_writer', t);
    end if;
  end loop;
end;
$$;

alter table public.profiles enable row level security;
create policy profiles_select_self on public.profiles for select to authenticated using (id = (select auth.uid()));
create policy profiles_insert_self on public.profiles for insert to authenticated with check (id = (select auth.uid()));
create policy profiles_update_self on public.profiles for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

a lter table public.organizations enable row level security;
