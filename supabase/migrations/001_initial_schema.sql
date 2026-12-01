-- =============================================================================
-- WomenSafe ("Daily Notes") — Initial Supabase Schema, RLS & Retention Jobs
-- Zero perpetrator identifiers, zero raw phone numbers, zero plaintext narratives.
-- =============================================================================

create extension if not exists pgcrypto;
-- Enable pg_cron when available on Supabase Postgres
-- create extension if not exists pg_cron;

-- 1. PARTNERS (Verified NGOs, One Stop Centres, Shelters, Legal Aid — DEMO DATA)
create table if not exists public.partners (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique,
  name text not null,
  service_types text[] not null default '{}',
  languages text[] not null default '{}',
  regions text[] not null default '{}',
  is_free boolean not null default true,
  is_child_safe boolean not null default false,
  accessible_features text[] not null default '{}',
  public_key_jwk jsonb not null,
  verified boolean not null default false,
  is_demo boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. PROFESSIONALS (Private Support Marketplace — Lawyers & Counsellors)
create table if not exists public.professionals (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique,
  display_name text not null,
  role text not null check (role in ('lawyer', 'counsellor')),
  license_number_masked text not null,
  license_verified boolean not null default false,
  conduct_signed boolean not null default false,
  confidentiality_signed boolean not null default false,
  pro_bono_slots_monthly integer not null default 2 check (pro_bono_slots_monthly >= 0),
  trusted_badge boolean generated always as (
    license_verified and conduct_signed and confidentiality_signed and pro_bono_slots_monthly >= 2
  ) stored,
  languages text[] not null default '{}',
  regions text[] not null default '{}',
  modes text[] not null default '{audio}',
  pricing_tier text not null check (pricing_tier in ('free', 'sliding', 'fixed')),
  price_etb integer not null default 0 check (price_etb >= 0),
  wait_estimate text not null default 'Within 24 hours',
  public_key_jwk jsonb not null,
  is_demo boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. REPORTS (Client-encrypted payload only; no perpetrator PII)
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  verifier_hash text not null unique,
  ciphertext text not null,
  iv text not null,
  salt text not null,
  incident_code text not null check (incident_code in ('physical', 'sexual', 'emotional', 'economic', 'online', 'other')),
  setting text not null default 'unspecified' check (setting in ('home', 'workplace', 'school', 'online', 'public', 'unspecified')),
  relationship_category text not null default 'unknown' check (relationship_category in ('partner', 'family', 'colleague', 'stranger', 'unknown')),
  time_band text not null default 'unknown' check (time_band in ('morning', 'afternoon', 'evening', 'night', 'unknown')),
  region text not null,
  is_minor boolean not null default false,
  status text not null default 'submitted' check (status in ('submitted', 'in_review', 'connected', 'closed')),
  retention_days integer not null default 90 check (retention_days between 7 and 365),
  expires_at timestamptz not null default (now() + interval '90 days'),
  created_at timestamptz not null default now()
);

create index if not exists idx_reports_verifier_hash on public.reports (verifier_hash);
create index if not exists idx_reports_region_trends on public.reports (region, incident_code, setting, relationship_category, time_band);

-- 4. REFERRALS (Two-layer hybrid-encrypted minimal consented packets)
create table if not exists public.referrals (
  id uuid primary key default gen_random_uuid(),
  report_id uuid references public.reports(id) on delete set null,
  verifier_hash text not null,
  partner_id uuid not null references public.partners(id) on delete cascade,
  service_type text not null check (service_type in ('medical', 'psychosocial', 'legal', 'shelter', 'child_protection')),
  encrypted_packet text not null,
  wrapped_key text not null,
  iv text not null,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'completed', 'closed')),
  closed_at timestamptz,
  created_at timestamptz not null default now()
);

-- 5. VOUCHERS (NGO/Donor/Employer sponsored sessions — DEMO DATA)
create table if not exists public.vouchers (
  id uuid primary key default gen_random_uuid(),
  code_hash text not null unique,
  sponsor_name text not null,
  covers_platform_fee boolean not null default true,
  max_etb integer not null default 1500,
  status text not null default 'available' check (status in ('available', 'redeemed', 'expired')),
  is_demo boolean not null default true,
  expires_at timestamptz not null default (now() + interval '180 days'),
  created_at timestamptz not null default now()
);

-- 6. BOOKINGS (Private Support Marketplace)
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_code text not null unique,
  verifier_hash text not null,
  professional_id uuid not null references public.professionals(id) on delete cascade,
  encrypted_packet text not null,
  wrapped_key text not null,
  iv text not null,
  is_pro_bono boolean not null default false,
  voucher_id uuid references public.vouchers(id) on delete set null,
  session_mode text not null default 'audio' check (session_mode in ('audio', 'video', 'in_person')),
  status text not null default 'requested' check (status in ('requested', 'accepted', 'completed', 'cancelled')),
  ephemeral_room_token text,
  feedback_rating integer check (feedback_rating between 1 and 5),
  reported_professional boolean not null default false,
  report_reason_code text,
  created_at timestamptz not null default now()
);

-- 7. LEDGER ENTRIES (Transparent fees paid by professional, zero on pro bono)
create table if not exists public.ledger_entries (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  gross_etb integer not null check (gross_etb >= 0),
  platform_fee_etb integer not null check (platform_fee_etb >= 0),
  fee_model text not null check (fee_model in ('percent_12', 'flat', 'pro_bono_zero', 'voucher_sponsored')),
  voucher_covered boolean not null default false,
  payment_status text not null default 'simulated' check (payment_status in ('simulated', 'settled', 'waived')),
  is_demo boolean not null default true,
  created_at timestamptz not null default now()
);

-- 8. CHECKINS (Safe-return timer + silent duress flagging; minimal server fields)
create table if not exists public.checkins (
  id uuid primary key default gen_random_uuid(),
  verifier_hash text not null,
  deadline_at timestamptz not null,
  encrypted_contact text,
  iv text,
  template_id text not null default 'safe_return_1',
  status text not null default 'active' check (status in ('active', 'confirmed_safe', 'escalated_reminder', 'escalated_contact', 'escalated_helpline', 'duress_silent')),
  duress_flagged boolean not null default false,
  expires_at timestamptz not null default (now() + interval '7 days'),
  created_at timestamptz not null default now()
);

-- 9. USSD SESSIONS (HMAC phone hash only; short TTL)
create table if not exists public.ussd_sessions (
  session_id text primary key,
  phone_hmac text not null,
  lang text not null default 'en' check (lang in ('am', 'om', 'ti', 'en')),
  current_menu text not null default 'lang',
  state_json jsonb not null default '{}'::jsonb,
  expires_at timestamptz not null default (now() + interval '10 minutes'),
  updated_at timestamptz not null default now()
);

-- 10. CONSENT LEDGER (Section 13.11 — revocable consent audit)
create table if not exists public.consent_ledger (
  id uuid primary key default gen_random_uuid(),
  verifier_hash text not null,
  scope text not null,
  recipient_name text not null,
  granted_at timestamptz not null default now(),
  revoked_at timestamptz,
  retention_days integer not null default 90
);

-- 11. AUDIT LOG (Partner/Professional/Admin access without survivor PII)
create table if not exists public.audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_role text not null,
  actor_id text not null,
  action text not null,
  target_table text not null,
  target_id text not null,
  created_at timestamptz not null default now()
);

-- 12. ANONYMISED PATTERN INSIGHT / GAP MAP (Section 13.8 — min group size 5, no free text)
create or replace view public.aggregated_trends as
select
  region,
  incident_code as incident_type,
  setting,
  relationship_category,
  time_band,
  count(*)::integer as report_count
from public.reports
group by region, incident_code, setting, relationship_category, time_band
having count(*) >= 5;

-- =============================================================================
-- ROW LEVEL SECURITY (RLS)
-- =============================================================================
alter table public.partners enable row level security;
alter table public.professionals enable row level security;
alter table public.reports enable row level security;
alter table public.referrals enable row level security;
alter table public.vouchers enable row level security;
alter table public.bookings enable row level security;
alter table public.ledger_entries enable row level security;
alter table public.checkins enable row level security;
alter table public.ussd_sessions enable row level security;
alter table public.consent_ledger enable row level security;
alter table public.audit_log enable row level security;

-- Public read for directory & verified professionals (never exposes survivor data)
create policy "Public read verified partners" on public.partners
  for select using (verified = true);

create policy "Public read verified professionals" on public.professionals
  for select using (license_verified = true and conduct_signed = true and confidentiality_signed = true);

-- Anonymous survivor inserts (ciphertext/verifier only; no direct SELECT on reports)
create policy "Survivor insert encrypted report" on public.reports
  for insert with check (true);

create policy "Survivor insert referral packet" on public.referrals
  for insert with check (true);

-- Partner access to own referrals only
create policy "Partner reads own referrals" on public.referrals
  for select using (
    exists (
      select 1 from public.partners p
      where p.id = referrals.partner_id and p.auth_user_id = auth.uid()
    )
  );

create policy "Partner updates own referrals" on public.referrals
  for update using (
    exists (
      select 1 from public.partners p
      where p.id = referrals.partner_id and p.auth_user_id = auth.uid()
    )
  );

-- Professional access to own bookings only
create policy "Professional reads own bookings" on public.bookings
  for select using (
    exists (
      select 1 from public.professionals pr
      where pr.id = bookings.professional_id and pr.auth_user_id = auth.uid()
    )
  );

create policy "Professional updates own bookings" on public.bookings
  for update using (
    exists (
      select 1 from public.professionals pr
      where pr.id = bookings.professional_id and pr.auth_user_id = auth.uid()
    )
  );

-- Security-definer RPC: survivor anonymous status lookup by verifier_hash
create or replace function public.get_case_by_verifier(p_verifier_hash text)
returns table (
  report_id uuid,
  status text,
  incident_code text,
  region text,
  created_at timestamptz,
  expires_at timestamptz
)
language sql
security definer
set search_path = public
as $$
  select id, status, incident_code, region, created_at, expires_at
  from public.reports
  where verifier_hash = p_verifier_hash
  limit 1;
$$;

-- Security-definer RPC: one-tap withdraw consent & delete survivor artifacts
create or replace function public.withdraw_consent_and_delete(p_verifier_hash text)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.consent_ledger
    set revoked_at = now()
    where verifier_hash = p_verifier_hash and revoked_at is null;
  delete from public.referrals where verifier_hash = p_verifier_hash;
  delete from public.checkins where verifier_hash = p_verifier_hash;
  delete from public.reports where verifier_hash = p_verifier_hash;
end;
$$;

-- Retention cleanup function (invoke via pg_cron every 15 minutes in production)
create or replace function public.run_retention_and_escalation()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from public.reports where expires_at < now();
  delete from public.checkins where expires_at < now();
  delete from public.ussd_sessions where expires_at < now();
  -- Purge closed referral packets immediately upon closure retention
  update public.referrals
    set encrypted_packet = '[PURGED_ON_CLOSE]', wrapped_key = '[PURGED]'
    where status = 'closed' and closed_at is not null and encrypted_packet <> '[PURGED_ON_CLOSE]';
  -- Escalate expired active check-ins
  update public.checkins
    set status = 'escalated_reminder'
    where status = 'active' and deadline_at < now();
end;
$$;
