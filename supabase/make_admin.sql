update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'admin@abicatering.com');

-- Cek hasilnya (harus muncul 1 baris dengan role = admin):
select p.id, u.email, p.name, p.role
from public.profiles p join auth.users u on u.id = p.id
where p.role = 'admin';
