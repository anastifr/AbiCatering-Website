-- =====================================================================
-- ABI Catering — RPC Orang 3 (pengantaran, libur, ubah jadwal)
-- Jalankan di Supabase > SQL Editor SETELAH schema.sql dan rls.sql dari Orang 1.
-- Asumsi nama kolom mengikuti dokumen pembagian tugas.
-- =====================================================================

-- Catatan: public.is_admin() sudah dibuat Orang 1 di rls.sql, jadi tidak didefinisikan ulang di sini.

-- ---------- helper internal ----------
create or replace function public._add_replacement(p_sub bigint)
returns void
language plpgsql security definer set search_path = public as $$
declare v_last date;
begin
  select max(delivery_date) into v_last from public.deliveries where subscription_id = p_sub;
  insert into public.deliveries (subscription_id, delivery_date, status)
  values (p_sub, v_last + 1, 'replacement');
end $$;

create or replace function public._remove_last_replacement(p_sub bigint)
returns void
language plpgsql security definer set search_path = public as $$
declare v_id bigint;
begin
  select id into v_id from public.deliveries
  where subscription_id = p_sub and status = 'replacement'
  order by delivery_date desc limit 1;
  if v_id is not null then delete from public.deliveries where id = v_id; end if;
end $$;

-- ---------- 1) update_delivery_status ----------
create or replace function public.update_delivery_status(p_delivery_id bigint, p_status text)
returns void
language plpgsql security definer set search_path = public as $$
declare
  v_sub_id bigint;
  v_del    public.deliveries%rowtype;
  v_sub    public.subscriptions%rowtype;
  v_old_nc boolean;
  v_new_nc boolean;
  v_done   int;
  v_label  text;
begin
  if not public.is_admin() then raise exception 'Hanya admin yang boleh'; end if;
  if p_status not in ('pending','delivered','holiday','failed') then
    raise exception 'Status tidak valid: %', p_status;
  end if;

  select subscription_id into v_sub_id from public.deliveries where id = p_delivery_id;
  if v_sub_id is null then raise exception 'Pengantaran tidak ditemukan'; end if;

  -- kunci langganan dulu agar tidak balapan saat admin klik cepat
  select * into v_sub from public.subscriptions where id = v_sub_id for update;
  select * into v_del from public.deliveries where id = p_delivery_id for update;

  if v_del.status = p_status then return; end if;   -- idempotent

  -- Hari pengganti yang di-"Reset" tetap berstatus 'replacement'.
  -- Kalau berubah jadi 'pending' biasa, hari pengganti itu tidak bisa dihapus lagi
  -- saat hari yang libur/gagal di-reset (Reset harus dilakukan di hari yang Libur/Gagal).
  if v_del.status = 'replacement' and p_status = 'pending' then return; end if;

  v_old_nc := v_del.status in ('holiday','failed');
  v_new_nc := p_status     in ('holiday','failed');

  update public.deliveries set status = p_status where id = p_delivery_id;

  if not v_old_nc and v_new_nc then
    perform public._add_replacement(v_sub_id);
  elsif v_old_nc and not v_new_nc then
    perform public._remove_last_replacement(v_sub_id);
  end if;

  v_label := case p_status
    when 'delivered' then 'Terkirim' when 'holiday' then 'Libur'
    when 'failed' then 'Gagal' else 'Terjadwal' end;

  insert into public.notifications (target_role, user_id, type, title, message)
  values ('customer', v_sub.user_id, 'delivery',
          'Update Pengantaran (' || v_del.delivery_date || ')',
          'Status pengantaran tanggal ' || v_del.delivery_date || ': ' || v_label || '.' ||
          case when v_new_nc then ' Hari pengganti otomatis ditambahkan.' else '' end);

  select count(*) into v_done from public.deliveries
  where subscription_id = v_sub_id and status = 'delivered';

  if v_done >= 28 and v_sub.status <> 'selesai' then
    update public.subscriptions set status = 'selesai' where id = v_sub_id;
    insert into public.notifications (target_role, user_id, type, title, message) values
      ('customer', v_sub.user_id, 'completed', 'Paket Selesai (28/28)',
       'Selamat! Seluruh 28 pengantaran ' || v_sub.pkg_name || ' telah selesai.'),
      ('admin', null, 'completed', 'Paket Pelanggan Selesai',
       'Salah satu langganan (' || v_sub.pkg_name || ') telah mencapai 28/28 pengantaran.');
  elsif v_done < 28 and v_sub.status = 'selesai' then
    update public.subscriptions set status = 'aktif' where id = v_sub_id;  -- admin koreksi status
  end if;
end $$;

-- ---------- 2) apply_owner_holiday ----------
create or replace function public.apply_owner_holiday(p_date date, p_reason text default 'Libur dari pemilik')
returns int
language plpgsql security definer set search_path = public as $$
declare
  r record;
  v_count int := 0;
begin
  if not public.is_admin() then raise exception 'Hanya admin yang boleh'; end if;

  for r in
    select d.id, d.subscription_id, s.user_id
    from public.deliveries d
    join public.subscriptions s on s.id = d.subscription_id
    where d.delivery_date = p_date
      and d.status in ('pending','replacement')
      and s.status = 'aktif'
    order by d.subscription_id
    for update of d
  loop
    update public.deliveries set status = 'holiday' where id = r.id;
    perform public._add_replacement(r.subscription_id);

    insert into public.notifications (target_role, user_id, type, title, message)
    values ('customer', r.user_id, 'dayoff', 'Libur Pemilik (' || p_date || ')',
            coalesce(nullif(trim(p_reason), ''), 'Libur dari pemilik') ||
            '. Jatahmu tidak berkurang dan hari pengganti sudah ditambahkan.');
    v_count := v_count + 1;
  end loop;

  return v_count;   -- dipakai frontend untuk pesan "dicatat untuk N langganan"
end $$;

-- ---------- 3) resolve_day_off ----------
create or replace function public.resolve_day_off(p_dayoff_id bigint, p_decision text)
returns void
language plpgsql security definer set search_path = public as $$
declare
  v_off public.day_offs%rowtype;
  v_del public.deliveries%rowtype;
begin
  if not public.is_admin() then raise exception 'Hanya admin yang boleh'; end if;
  if p_decision not in ('disetujui','ditolak') then raise exception 'Keputusan tidak valid'; end if;

  select * into v_off from public.day_offs where id = p_dayoff_id for update;
  if not found then raise exception 'Pengajuan libur tidak ditemukan'; end if;
  if v_off.status <> 'menunggu' then return; end if;   -- sudah diproses, jangan dobel

  update public.day_offs set status = p_decision where id = p_dayoff_id;

  if p_decision = 'disetujui' then
    select * into v_del from public.deliveries
    where subscription_id = v_off.subscription_id
      and delivery_date = v_off.date
      and status in ('pending','replacement')
    for update;
    if found then
      update public.deliveries set status = 'holiday' where id = v_del.id;
      perform public._add_replacement(v_off.subscription_id);
    end if;
  end if;

  insert into public.notifications (target_role, user_id, type, title, message)
  values ('customer', v_off.user_id, 'dayoff',
    case when p_decision = 'disetujui' then 'Pengajuan Libur Disetujui' else 'Pengajuan Libur Ditolak' end,
    case when p_decision = 'disetujui'
      then 'Libur tanggal ' || v_off.date || ' disetujui. Hari pengganti otomatis dijadwalkan di akhir periode.'
      else 'Pengajuan libur tanggal ' || v_off.date || ' tidak dapat disetujui.' end);
end $$;

-- ---------- 4) resolve_schedule_change ----------
create or replace function public.resolve_schedule_change(p_change_id bigint, p_decision text)
returns void
language plpgsql security definer set search_path = public as $$
declare v_ch public.schedule_changes%rowtype;
begin
  if not public.is_admin() then raise exception 'Hanya admin yang boleh'; end if;
  if p_decision not in ('disetujui','ditolak') then raise exception 'Keputusan tidak valid'; end if;

  select * into v_ch from public.schedule_changes where id = p_change_id for update;
  if not found then raise exception 'Pengajuan tidak ditemukan'; end if;
  if v_ch.status <> 'menunggu' then return; end if;

  update public.schedule_changes set status = p_decision where id = p_change_id;

  if p_decision = 'disetujui' then
    update public.subscriptions set schedule = v_ch.to_schedule where id = v_ch.subscription_id;
  end if;

  insert into public.notifications (target_role, user_id, type, title, message)
  values ('customer', v_ch.user_id, 'schedule',
    case when p_decision = 'disetujui' then 'Perubahan Jadwal Disetujui' else 'Perubahan Jadwal Ditolak' end,
    case when p_decision = 'disetujui'
      then 'Jadwal pengantaranmu resmi diubah menjadi ' || v_ch.to_schedule || '.'
      else 'Permintaan ubah jadwal ke ' || v_ch.to_schedule || ' ditolak oleh pemilik.' end);
end $$;

-- ---------- hak akses: hanya user login yang boleh memanggil ----------
revoke all on function public.update_delivery_status(bigint, text)   from public, anon;
revoke all on function public.apply_owner_holiday(date, text)        from public, anon;
revoke all on function public.resolve_day_off(bigint, text)          from public, anon;
revoke all on function public.resolve_schedule_change(bigint, text)  from public, anon;
revoke all on function public._add_replacement(bigint)               from public, anon, authenticated;
revoke all on function public._remove_last_replacement(bigint)       from public, anon, authenticated;
grant execute on function public.update_delivery_status(bigint, text)  to authenticated;
grant execute on function public.apply_owner_holiday(date, text)       to authenticated;
grant execute on function public.resolve_day_off(bigint, text)         to authenticated;
grant execute on function public.resolve_schedule_change(bigint, text) to authenticated;