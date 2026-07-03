create table if not exists public.users (
  id uuid primary key,
  email text not null unique,
  plan text not null default 'free',
  monthly_generation_limit integer not null default 20,
  is_admin boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.shops (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  name text not null,
  business_type text not null default 'nail',
  address_note text not null default '',
  hours_note text not null default '',
  closed_days_note text not null default '',
  parking_note text not null default '',
  default_tone text not null default 'friendly',
  shop_image_url text not null default '',
  brand_logo_url text not null default '',
  kakao_pay_url text not null default '',
  naver_pay_url text not null default '',
  toss_pay_url text not null default '',
  bank_account text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  name text not null,
  price_text text not null,
  duration_text text not null default '',
  description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.booking_rules (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null unique references public.shops(id) on delete cascade,
  deposit_policy text not null default '',
  cancellation_policy text not null default '',
  change_policy text not null default '',
  no_show_policy text not null default '',
  same_day_policy text not null default '',
  late_policy text not null default '',
  custom_rules text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.schedule_slots (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  date text not null,
  time text not null,
  status text not null default 'available',
  note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.booking_requests (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references public.shops(id) on delete cascade,
  schedule_slot_id uuid not null references public.schedule_slots(id) on delete cascade,
  customer_name text not null,
  customer_contact text not null,
  requested_plan text not null default '',
  deposit_method text not null default '',
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reply_generations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  shop_id uuid not null references public.shops(id) on delete cascade,
  customer_message text not null,
  extra_note text not null default '',
  tone text not null default 'friendly',
  detected_intent text not null default 'general',
  generated_reply text not null,
  model_name text not null,
  token_usage integer not null default 0,
  status text not null default 'success',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.usage_counters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  period_yyyymm text not null,
  generation_count integer not null default 0,
  limit_count integer not null default 20,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, period_yyyymm)
);

create table if not exists public.waitlist (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  business_type text not null default 'nail',
  message text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.users enable row level security;
alter table public.shops enable row level security;
alter table public.services enable row level security;
alter table public.booking_rules enable row level security;
alter table public.schedule_slots enable row level security;
alter table public.booking_requests enable row level security;
alter table public.reply_generations enable row level security;
alter table public.usage_counters enable row level security;
alter table public.waitlist enable row level security;

create policy "users own row" on public.users for all using (auth.uid() = id);
create policy "shops own row" on public.shops for all using (auth.uid() = user_id);
create policy "services through own shop" on public.services for all using (
  exists (select 1 from public.shops where shops.id = services.shop_id and shops.user_id = auth.uid())
);
create policy "rules through own shop" on public.booking_rules for all using (
  exists (select 1 from public.shops where shops.id = booking_rules.shop_id and shops.user_id = auth.uid())
);
create policy "schedule through own shop" on public.schedule_slots for all using (
  exists (select 1 from public.shops where shops.id = schedule_slots.shop_id and shops.user_id = auth.uid())
);
create policy "bookings through own shop" on public.booking_requests for all using (
  exists (select 1 from public.shops where shops.id = booking_requests.shop_id and shops.user_id = auth.uid())
);
create policy "replies own row" on public.reply_generations for all using (auth.uid() = user_id);
create policy "usage own row" on public.usage_counters for all using (auth.uid() = user_id);
