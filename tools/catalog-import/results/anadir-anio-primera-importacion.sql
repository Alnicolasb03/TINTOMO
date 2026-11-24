-- DEMO-01: el año verificado de las nueve ediciones ya importadas.
-- Generado desde results/importar-primera-importacion.sql, que contiene estas mismas sentencias.
-- Necesita la migración 20261124001200_demo01_edition_year.sql aplicada.
-- Idempotente: 'and released_on is null' impide pisar una fecha más precisa.
begin;
update public.editions set released_on = '2017-01-01', released_precision = 'year' where id = 'be0f41cf-7f58-5b64-a670-fa196f4724a6' and released_on is null;
update public.editions set released_on = '2010-01-01', released_precision = 'year' where id = 'd84d7080-e0fb-56d7-bf63-3a2a41b5ddd1' and released_on is null;
update public.editions set released_on = '2000-01-01', released_precision = 'year' where id = 'e4c78ade-3c46-59c1-b917-22c98d2d6aaa' and released_on is null;
update public.editions set released_on = '2025-01-01', released_precision = 'year' where id = 'fbf9a0c7-b98d-527f-9e99-f2adddd65918' and released_on is null;
update public.editions set released_on = '2025-01-01', released_precision = 'year' where id = '1c0741f3-42a8-502f-97a1-ee54162ad301' and released_on is null;
update public.editions set released_on = '2007-01-01', released_precision = 'year' where id = '5d8c4d76-2e60-5576-a488-21d7fe314482' and released_on is null;
update public.editions set released_on = '2022-01-01', released_precision = 'year' where id = '714d36e0-dacc-53ea-b49c-8c7a7ad0d404' and released_on is null;
update public.editions set released_on = '2007-01-01', released_precision = 'year' where id = 'e0ecd871-f3ea-549f-a5bd-af739f8cc06a' and released_on is null;
update public.editions set released_on = '2012-01-01', released_precision = 'year' where id = 'fe65ebe5-ae8a-501d-99aa-63625989c5a4' and released_on is null;
commit;
