-- Colección y deseados de la cuenta. Solo lee.
select 'ejemplar' as tipo, c.medium as formato, p.title as publicacion, ed.name as editorial,
       i.value as isbn, n.note as nota, w.canonical_title as obra
from public.copies c
join public.editions e on e.id = c.edition_id
join public.publications p on p.id = e.publication_id
join public.publishers ed on ed.id = e.publisher_id
left join public.edition_identifiers i on i.edition_id = e.id and i.scheme = 'isbn13'
left join public.copy_notes n on n.copy_id = c.id
join public.publication_contents pc on pc.publication_id = p.id
join public.works w on w.id = pc.work_id
union all
select 'deseado', coalesce(e2.id::text, 'cualquier edición'), null, null, null, null, w2.canonical_title
from public.wishlist_entries x
join public.works w2 on w2.id = x.work_id
left join public.editions e2 on e2.id = x.edition_id;
