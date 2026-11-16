-- La lectura guardada, vista desde la base. Sin datos sensibles de la cuenta.
select w.canonical_title as obra,
       r.status as estado,
       r.progress_unit as unidad,
       r.progress_current as llevas,
       r.progress_total as total,
       r.visibility as visibilidad,
       r.read_number as numero_de_lectura,
       p.handle as perfil,
       p.is_public as perfil_publico,
       left(u.email, 3) || '…' as cuenta
from public.reading_logs r
join public.works w on w.id = r.work_id
join public.profiles p on p.id = r.user_id
join auth.users u on u.id = r.user_id
order by r.created_at;
