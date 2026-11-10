-- TINTOMO · DATA-02A · 1000 privilegios de las tablas de 0900
-- 0900 creó reading_events y review_revisions antes de cerrar los privilegios por defecto de public,
-- así que nacieron con todo concedido a anon y authenticated (también TRUNCATE, que RLS no frena).
-- Se retira lo heredado y se concede solo lo previsto. Detectado al inspeccionar Supabase local.
-- Detalle en docs/DATA_02A_SUPABASE.md.

revoke all on public.reading_events, public.review_revisions from anon, authenticated;

-- Un evento se lee si se ve su lectura (RLS); solo su dueño lo escribe.
grant select on public.reading_events to anon;
grant select, insert, update, delete on public.reading_events to authenticated;
-- El historial de una reseña solo lo lee su autoría; lo escribe el disparador, no la app.
grant select on public.review_revisions to authenticated;
