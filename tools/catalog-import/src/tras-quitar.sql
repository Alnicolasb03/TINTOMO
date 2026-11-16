-- Comprobación tras quitar una lectura. Solo lee.
select
  (select count(*) from public.reading_logs) as lecturas,
  (select count(*) from public.reading_events) as eventos_de_lectura,
  (select count(*) from public.works where catalog_state = 'published') as obras_publicadas,
  (select count(*) from public.works where canonical_title = 'Maus') as maus_en_catalogo,
  (select count(*) from auth.users) as cuentas,
  (select count(*) from public.profiles) as perfiles,
  (select count(*) from public.copies) as ejemplares,
  (select count(*) from public.favorite_works) as favoritos,
  (select count(*) from public.wishlist_entries) as deseados,
  (select count(*) from public.lists) as listas,
  (select count(*) from public.list_items) as elementos_de_lista,
  (select count(*) from public.reviews) as resenas;
