-- TINTOMO · DATA-02B1 · retirada del catálogo de prueba de tintomo-dev.
-- Solo toca las dos obras con identificador d0000000-0000-4000-8000-00000000d00{1,2} y is_fictional_demo.
--  1. Las retira del catálogo: dejan de verse y de poder añadirse.
--  2. Borra las lecturas de esas obras SOLO de cuentas de prueba (@demo.invalid).
--  3. Borra las obras únicamente si ya no queda ninguna lectura que las use. Si una persona con cuenta
--     real las registró, la obra se queda retirada (no publicada) y su lectura no se toca: la app la
--     muestra como «Obra no disponible en el catálogo». Se avisa con un NOTICE.
-- Se ejecuta a mano y solo con autorización, igual que el script de alta.

begin;

update public.works set catalog_state = 'withdrawn'
where id in ('d0000000-0000-4000-8000-00000000d001', 'd0000000-0000-4000-8000-00000000d002') and is_fictional_demo;

delete from public.reading_logs r
using auth.users u
where u.id = r.user_id
  and u.email like '%@demo.invalid'
  and r.work_id in ('d0000000-0000-4000-8000-00000000d001', 'd0000000-0000-4000-8000-00000000d002');

do $$
declare
  remaining int;
begin
  select count(*) into remaining from public.reading_logs
  where work_id in ('d0000000-0000-4000-8000-00000000d001', 'd0000000-0000-4000-8000-00000000d002');
  if remaining > 0 then
    raise notice 'Quedan % lecturas de cuentas reales: las obras de prueba se quedan retiradas, sin borrar.', remaining;
  else
    delete from public.work_terms where work_id in ('d0000000-0000-4000-8000-00000000d001', 'd0000000-0000-4000-8000-00000000d002');
    delete from public.work_titles where work_id in ('d0000000-0000-4000-8000-00000000d001', 'd0000000-0000-4000-8000-00000000d002');
    delete from public.works
    where id in ('d0000000-0000-4000-8000-00000000d001', 'd0000000-0000-4000-8000-00000000d002') and is_fictional_demo;
  end if;
end;
$$;

commit;
