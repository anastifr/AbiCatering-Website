select tablename from pg_tables where schemaname = 'public';
select id, name, role from public.profiles;

drop policy if exists "proofs: upload ke folder sendiri" on storage.objects;
drop policy if exists "proofs: lihat milik sendiri atau admin" on storage.objects;
drop policy if exists "proofs: hapus milik sendiri" on storage.objects;

-- 1. Pelanggan hanya boleh upload ke folder bernama user_id miliknya
create policy "proofs: upload ke folder sendiri"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'payment-proofs'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

-- 2. Pemilik file atau admin boleh melihat bukti transfer
create policy "proofs: lihat milik sendiri atau admin"
on storage.objects for select to authenticated
using (
  bucket_id = 'payment-proofs'
  and (
    (storage.foldername(name))[1] = (select auth.uid())::text
    or public.is_admin()
  )
);

-- 3. Pemilik boleh menghapus filenya sendiri (untuk rollback jika insert pesanan gagal)
create policy "proofs: hapus milik sendiri"
on storage.objects for delete to authenticated
using (
  bucket_id = 'payment-proofs'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);


create or replace function public.verify_payment(p_payment_id bigint, p_decision text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_order  public.orders_payments%rowtype;
  v_sub_id bigint;
  v_today  date := (now() at time zone 'Asia/Jakarta')::date;
begin
  if not public.is_admin() then
    raise exception 'Hanya admin yang boleh memverifikasi pembayaran';
  end if;

  if p_decision not in ('disetujui', 'ditolak') then
    raise exception 'Keputusan tidak valid: %', p_decision;
  end if;

  -- Kunci baris supaya klik ganda tidak membuat langganan ganda
  select * into v_order
  from public.orders_payments
  where id = p_payment_id
  for update;

  if not found then
    raise exception 'Pesanan tidak ditemukan';
  end if;

  if v_order.status <> 'menunggu' then
    raise exception 'Pesanan ini sudah diproses (%).', v_order.status;
  end if;

  -- 1) Update status pembayaran
  update public.orders_payments
  set status = p_decision
  where id = p_payment_id;

  -- 2) Jika disetujui: buat langganan + 28 pengantaran mulai besok
  if p_decision = 'disetujui' then
    insert into public.subscriptions
      (user_id, payment_id, pkg_name, schedule, address, preference, status)
    values
      (v_order.user_id, v_order.id, v_order.pkg_name, v_order.schedule,
       v_order.address, v_order.preference, 'aktif')
    returning id into v_sub_id;

    insert into public.deliveries (subscription_id, delivery_date, status)
    select v_sub_id, (v_today + g)::date, 'pending'
    from generate_series(1, 28) as g;
  end if;

  -- 3) Notifikasi ke pelanggan
  insert into public.notifications (target_role, user_id, type, title, message)
  values (
    'customer',
    v_order.user_id,
    'payment',
    case when p_decision = 'disetujui' then 'Pembayaran Disetujui' else 'Pembayaran Ditolak' end,
    case when p_decision = 'disetujui'
      then 'Langganan ' || v_order.pkg_name || ' kamu sudah aktif untuk 28 kali pengantaran.'
      else 'Pembayaran untuk ' || v_order.pkg_name || ' ditolak. Silakan hubungi pemilik via WhatsApp.'
    end
  );
end;
$$;

revoke all on function public.verify_payment(bigint, text) from public, anon;
grant execute on function public.verify_payment(bigint, text) to authenticated;

select proname, prosecdef from pg_proc where proname = 'verify_payment';