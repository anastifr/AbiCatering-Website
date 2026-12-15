-- ============================================================
-- ABI Catering - Skema Database (Orang 1)
-- Jalankan di Supabase > SQL Editor. Urutan file: schema.sql -> rls.sql -> (setelah daftar akun) make_admin.sql
-- Aman dijalankan ulang (IF NOT EXISTS / CREATE OR REPLACE).
-- ============================================================

-- 1. profiles: 1 baris per akun di auth.users --------------------------------
create table if not exists public.profiles (
  id         uuid primary key references auth.users(id) on delete cascade,
  name       text not null default '',
  phone      text,
  role       text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now()
);

-- 2. orders_payments: pesanan + bukti transfer --------------------------------
create table if not exists public.orders_payments (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  pkg_name   text not null,
  amount     integer,                     -- null = Paket Request (harga dibicarakan)
  schedule   text not null,
  address    text not null,
  preference text not null default '',
  proof_url  text,                        -- path/URL file di bucket Storage "payment-proofs" (diisi Orang 2)
  status     text not null default 'menunggu' check (status in ('menunggu', 'disetujui', 'ditolak')),
  created_at timestamptz not null default now()
);

-- 3. subscriptions: langganan aktif (dibuat oleh RPC verify_payment) ---------
create table if not exists public.subscriptions (
  id         bigint generated always as identity primary key,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  payment_id bigint unique references public.orders_payments(id) on delete set null,  -- unique: 1 pembayaran = maks 1 langganan
  pkg_name   text not null,
  schedule   text not null,
  address    text not null,
  preference text not null default '',
  status     text not null default 'aktif' check (status in ('aktif', 'selesai')),
  created_at timestamptz not null default now()
);

-- 4. deliveries: 28 baris pengantaran per langganan ---------------------------
create table if not exists public.deliveries (
  id              bigint generated always as identity primary key,
  subscription_id bigint not null references public.subscriptions(id) on delete cascade,
  delivery_date   date not null,
  status          text not null default 'pending'
                  check (status in ('pending', 'delivered', 'holiday', 'failed', 'replacement'))
);
-- Index sekaligus mencegah tanggal ganda dalam 1 langganan
create unique index if not exists deliveries_sub_date_uidx
  on public.deliveries (subscription_id, delivery_date);

-- 5. day_offs: pengajuan libur pelanggan -------------------------------------
create table if not exists public.day_offs (
  id              bigint generated always as identity primary key,
  subscription_id bigint not null references public.subscriptions(id) on delete cascade,
  user_id         uuid not null references public.profiles(id) on delete cascade,
  date            date not null,
  reason          text not null default '',
  status          text not null default 'menunggu' check (status in ('menunggu', 'disetujui', 'ditolak')),
  created_at      timestamptz not null default now()
);

-- 6. schedule_changes: pengajuan ubah jadwal (Pagi/Siang/Sore) ----------------
create table if not exists public.schedule_changes (
  id              bigint generated always as identity primary key,
  subscription_id bigint not null references public.subscriptions(id) on delete cascade,
  user_id         uuid not null references public.profiles(id) on delete cascade,
  from_schedule   text not null,
  to_schedule     text not null,
  reason          text not null default '',
  status          text not null default 'menunggu' check (status in ('menunggu', 'disetujui', 'ditolak')),
  created_at      timestamptz not null default now()
);

-- 7. notifications -----------------------------------------------------------
create table if not exists public.notifications (
  id          bigint generated always as identity primary key,
  target_role text not null check (target_role in ('customer', 'admin')),
  user_id     uuid references public.profiles(id) on delete cascade,  -- null = untuk semua admin
  type        text not null,
  title       text not null,
  message     text not null default '',
  is_read     boolean not null default false,
  created_at  timestamptz not null default now()
);

-- Index untuk query yang sering dipakai (cepat walau pengguna 200+) -----------
create index if not exists idx_orders_user        on public.orders_payments (user_id, created_at desc);
create index if not exists idx_orders_status      on public.orders_payments (status, created_at desc);
create index if not exists idx_subs_user          on public.subscriptions (user_id);
create index if not exists idx_dayoffs_user       on public.day_offs (user_id, created_at desc);
create index if not exists idx_dayoffs_sub        on public.day_offs (subscription_id);
create index if not exists idx_schedchg_user      on public.schedule_changes (user_id, created_at desc);
create index if not exists idx_schedchg_sub       on public.schedule_changes (subscription_id);
create index if not exists idx_notif_user         on public.notifications (user_id, is_read, created_at desc);
create index if not exists idx_notif_role         on public.notifications (target_role, created_at desc);

-- ============================================================
-- Trigger: setiap akun baru di auth.users otomatis dibuatkan profile
-- Role SELALU 'customer' (isi metadata dari browser tidak dipercaya).
-- ============================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, name, phone, role)
  values (
    new.id,
    coalesce(nullif(trim(new.raw_user_meta_data ->> 'name'), ''), split_part(new.email, '@', 1)),
    nullif(trim(new.raw_user_meta_data ->> 'phone'), ''),
    'customer'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Akun yang SUDAH ada sebelum trigger dibuat (kalau ada) -> buatkan profile-nya
insert into public.profiles (id, name, role)
select u.id, split_part(u.email, '@', 1), 'customer'
from auth.users u
on conflict (id) do nothing;
