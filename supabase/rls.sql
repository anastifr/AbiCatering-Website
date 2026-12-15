-- ============================================================
-- ABI Catering - Row Level Security (Orang 1)
-- Jalankan SETELAH schema.sql. Aman dijalankan ulang.
-- Prinsip: pelanggan hanya melihat/menulis data miliknya; admin melihat semua.
-- Operasi sensitif (membuat langganan + 28 pengantaran, ubah status, dst.)
-- hanya lewat fungsi RPC SECURITY DEFINER (Orang 2 & 3), bukan INSERT langsung dari browser.
-- ============================================================

-- Helper: apakah pemanggil adalah admin? SECURITY DEFINER agar tidak memicu rekursi RLS di tabel profiles.
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where id = (select auth.uid()) and role = 'admin'
  );
$$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Aktifkan RLS di SEMUA tabel
alter table public.profiles         enable row level security;
alter table public.orders_payments  enable row level security;
alter table public.subscriptions    enable row level security;
alter table public.deliveries       enable row level security;
alter table public.day_offs         enable row level security;
alter table public.schedule_changes enable row level security;
alter table public.notifications    enable row level security;

-- Hak akses tingkat tabel: pengunjung belum login (anon) tidak boleh apa pun;
-- pengguna login hanya hak minimum, sisanya diatur policy di bawah.
revoke all on all tables    in schema public from anon;
revoke all on all sequences in schema public from anon;
revoke insert, update, delete on all tables in schema public from authenticated;
grant  select                 on all tables in schema public to authenticated;

-- Hak tulis per tabel/kolom untuk pengguna login (RLS tetap menyaring barisnya)
grant insert on public.orders_payments, public.day_offs, public.schedule_changes, public.notifications to authenticated;
grant update (name, phone)  on public.profiles      to authenticated;  -- 'role' TIDAK bisa diubah dari browser
grant update (status)       on public.orders_payments  to authenticated; -- hanya lolos policy admin
grant update (status)       on public.day_offs         to authenticated;
grant update (status)       on public.schedule_changes to authenticated;
grant update (status)       on public.deliveries       to authenticated;
grant update (status, schedule) on public.subscriptions to authenticated;
grant update (is_read)      on public.notifications    to authenticated;
grant usage on all sequences in schema public to authenticated;

-- Bersihkan policy lama agar file ini bisa dijalankan ulang
do $$
declare p record;
begin
  for p in select schemaname, tablename, policyname from pg_policies where schemaname = 'public' loop
    execute format('drop policy if exists %I on %I.%I', p.policyname, p.schemaname, p.tablename);
  end loop;
end $$;

-- ---------- profiles ----------
create policy "profiles: lihat sendiri atau admin" on public.profiles
  for select to authenticated
  using (id = (select auth.uid()) or public.is_admin());

create policy "profiles: ubah data sendiri" on public.profiles
  for update to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

create policy "profiles: admin ubah semua" on public.profiles
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------- orders_payments ----------
create policy "orders: lihat milik sendiri atau admin" on public.orders_payments
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());

create policy "orders: pelanggan buat pesanan sendiri" on public.orders_payments
  for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'menunggu');

create policy "orders: admin ubah status" on public.orders_payments
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------- subscriptions (INSERT hanya lewat RPC verify_payment) ----------
create policy "subscriptions: lihat milik sendiri atau admin" on public.subscriptions
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());

create policy "subscriptions: admin ubah" on public.subscriptions
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------- deliveries (INSERT/DELETE hanya lewat RPC) ----------
create policy "deliveries: lihat milik sendiri atau admin" on public.deliveries
  for select to authenticated
  using (
    public.is_admin()
    or exists (
      select 1 from public.subscriptions s
      where s.id = deliveries.subscription_id and s.user_id = (select auth.uid())
    )
  );

create policy "deliveries: admin ubah" on public.deliveries
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------- day_offs ----------
create policy "day_offs: lihat milik sendiri atau admin" on public.day_offs
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());

create policy "day_offs: pelanggan ajukan libur untuk langganannya" on public.day_offs
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and status = 'menunggu'
    and exists (
      select 1 from public.subscriptions s
      where s.id = day_offs.subscription_id and s.user_id = (select auth.uid())
    )
  );

create policy "day_offs: admin ubah status" on public.day_offs
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------- schedule_changes ----------
create policy "schedule_changes: lihat milik sendiri atau admin" on public.schedule_changes
  for select to authenticated
  using (user_id = (select auth.uid()) or public.is_admin());

create policy "schedule_changes: pelanggan ajukan untuk langganannya" on public.schedule_changes
  for insert to authenticated
  with check (
    user_id = (select auth.uid())
    and status = 'menunggu'
    and exists (
      select 1 from public.subscriptions s
      where s.id = schedule_changes.subscription_id and s.user_id = (select auth.uid())
    )
  );

create policy "schedule_changes: admin ubah status" on public.schedule_changes
  for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ---------- notifications ----------
create policy "notifications: lihat notifikasi sendiri / admin" on public.notifications
  for select to authenticated
  using (
    (target_role = 'customer' and user_id = (select auth.uid()))
    or (target_role = 'admin' and public.is_admin())
  );

-- Pelanggan boleh membuat notifikasi UNTUK ADMIN (mis. "pesanan baru"), tidak untuk orang lain.
create policy "notifications: pelanggan kirim ke admin" on public.notifications
  for insert to authenticated
  with check (target_role = 'admin' and user_id is null);

create policy "notifications: admin kirim ke siapa saja" on public.notifications
  for insert to authenticated
  with check (public.is_admin());

create policy "notifications: tandai dibaca (milik sendiri / admin)" on public.notifications
  for update to authenticated
  using (
    (target_role = 'customer' and user_id = (select auth.uid()))
    or (target_role = 'admin' and public.is_admin())
  )
  with check (
    (target_role = 'customer' and user_id = (select auth.uid()))
    or (target_role = 'admin' and public.is_admin())
  );
