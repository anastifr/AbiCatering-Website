-- ============================================================
-- (OPSIONAL) Jalankan HANYA jika sebelumnya kamu sudah menjalankan schema.sql
-- versi Express (tabel: users, payments, subscriptions, deliveries, day_offs).
-- Nama 3 tabelnya sama dengan skema baru tapi kolomnya beda, jadi harus dibuang dulu.
-- PERINGATAN: menghapus semua data di tabel-tabel tersebut (isinya hanya data uji coba).
-- Project baru / kosong: LEWATI file ini.
-- ============================================================
drop table if exists public.day_offs, public.deliveries, public.subscriptions,
                     public.payments, public.users cascade;
