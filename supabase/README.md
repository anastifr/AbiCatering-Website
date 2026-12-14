# Supabase - Orang 1 (Database, Auth & RLS)

Urutan menjalankan di **Supabase > SQL Editor**:

| # | File | Kapan |
|---|------|-------|
| 0 | `reset_tabel_lama.sql` | HANYA jika dulu sudah menjalankan skema versi Express (tabel `users`, `payments`, dst.) |
| 1 | `schema.sql` | Selalu. Membuat 7 tabel, index, dan trigger profil otomatis |
| 2 | `rls.sql` | Selalu, setelah schema.sql. Mengaktifkan keamanan per baris |
| 3 | `make_admin.sql` | Setelah akun pemilik terdaftar lewat halaman `/masuk` |

## Pengaturan Auth (Authentication > Providers > Email)
- Pastikan **Email** aktif.
- Untuk uji coba / tugas kuliah, matikan **Confirm email** supaya pendaftaran langsung bisa masuk.
  Jika dibiarkan aktif, pendaftar harus klik link konfirmasi di emailnya dulu.

## Aturan keamanan yang berlaku
- Pelanggan hanya bisa membaca & membuat data miliknya sendiri; admin bisa membaca semua.
- `profiles.role` tidak bisa diubah dari browser (hanya lewat SQL Editor / `make_admin.sql`).
- Pelanggan tidak bisa membuat `subscriptions` / `deliveries` sendiri. Itu hanya lewat RPC
  `verify_payment` (Orang 2) yang memeriksa bahwa pemanggilnya admin.
- Pesanan baru hanya bisa dibuat dengan status `menunggu`.
