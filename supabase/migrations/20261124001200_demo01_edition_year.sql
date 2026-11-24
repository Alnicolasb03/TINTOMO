-- DEMO-01: poder guardar el año de una edición.
--
-- El año de la edición española está verificado en los datos de CAT-02B, pero no se
-- podía almacenar: `editions.released_on` es una fecha completa y las fuentes
-- editoriales acreditan solo el año. Guardar 1 de enero sería afirmar un día que
-- nadie ha publicado.
--
-- En lugar de una columna de año aparte, que duplicaría el mismo hecho, se reutiliza
-- el patrón que el esquema ya emplea para `expected_on`: la fecha va acompañada de su
-- precisión. «2007» se guarda como 2007-01-01 con precisión `year`, y quien lea la
-- fila sabe que solo el año está comprobado.

alter table public.editions add column released_precision public.date_precision;

comment on column public.editions.released_precision is
  'Precisión de released_on. «year» significa que solo se ha verificado el año: el día y el mes son el inicio de la unidad, no un dato.';

-- Las fechas que ya había son completas; su precisión es de día.
update public.editions set released_precision = 'day' where released_on is not null;

-- Igual que expected_on: fecha y precisión van juntas o no van.
alter table public.editions
  add constraint released_needs_precision
    check ((released_on is null) = (released_precision is null));

-- Una fecha imprecisa se guarda al inicio de su unidad. Así una precisión de año no
-- puede esconder un 15 de marzo inventado.
alter table public.editions
  add constraint released_precision_start_of_unit
    check (
      released_on is null
      or released_precision = 'day'
      or (
        extract(day from released_on) = 1
        and (
          released_precision = 'month'
          or (released_precision = 'quarter' and extract(month from released_on) in (1, 4, 7, 10))
          or (released_precision = 'year' and extract(month from released_on) = 1)
        )
      )
    );
