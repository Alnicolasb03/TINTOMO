-- Estado de las cuentas y sus lecturas. No muestra contraseñas ni tokens.
select
  (select count(*) from auth.users) as cuentas,
  (select count(*) from auth.users where email_confirmed_at is not null) as confirmadas,
  (select count(*) from public.profiles) as perfiles,
  (select count(*) from public.reading_logs) as lecturas;
select left(u.email, 3) || '…@' || split_part(u.email, '@', 2) as cuenta,
       u.email_confirmed_at is not null as confirmada,
       u.created_at::date as alta,
       u.last_sign_in_at is not null as ha_entrado
from auth.users u order by u.created_at;
