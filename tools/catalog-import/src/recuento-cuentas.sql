select
  (select count(*) from auth.users) as cuentas,
  (select count(*) from auth.users where email_confirmed_at is not null) as confirmadas,
  (select count(*) from public.profiles) as perfiles,
  (select count(*) from public.reading_logs) as lecturas,
  (select count(*) from public.works where catalog_state = 'published') as obras;
