-- DEMO-01 etapa D: la sección «Manhwa y manhua» pasa a verse.
--
-- Se creó oculta en 20261109000800 porque mostrarla era una decisión de producto
-- pendiente (PRODUCT_03_TAXONOMIAS.md §6, punto 1). Con tres manhwa reales en el
-- catálogo —Solo Leveling, Tower of God y Hierba— tenerla oculta significaba que
-- esas obras no aparecían en ningún apartado de Explorar.
--
-- Producto la autorizó el 2026-12-05. Manhwa y manhua **siguen sin ser manga**:
-- tienen sección propia, que es justo lo que esta fila dice.

update public.catalog_sections set is_visible = true where id = 'manhwa_manhua';
