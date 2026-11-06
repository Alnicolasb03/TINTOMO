# catalog-audit

Mide la cobertura de fuentes de catálogo sobre una muestra verificada (gate CAT-01). No es un importador: hace pocas consultas y no descarga datos en masa.

## Uso

```bash
npm install
npm run typecheck
npm test
npm run validate
npm run audit -- --providers=openlibrary,wikidata,gcd
npm run report
npm run review
```

`--limit=n` reduce la ejecución a las n primeras referencias. Solo se auditan las referencias `verificada`. Ejecutar una fuente sustituye sus resultados y conserva los de las demás. Los resultados van a `results/` (`results.json`, `results.csv`, `metrics.json`).

## Muestra

`sample/sample.json` contiene las referencias. Sus datos proceden de editoriales, Tebeosfera y librerías, nunca de las fuentes auditadas. `npm run validate` comprueba forma, dígitos de control, duplicados y evidencia circular sin usar la red.

## Fuentes

| Fuente | Estado | Límites aplicados |
|---|---|---|
| Open Library | Consulta anónima | 1 petición cada 1,1 s, lotes de 20 ISBN, máximo 150 |
| Wikidata | Consulta anónima | Concurrencia 1, 6 s (Wikimedia limitó un ritmo mayor), máximo 330 |
| GCD | Anónimo, solo pruebas | Subconjunto de 5 referencias por segmento, máximo 28 peticiones, sin reintentos |
| Metron | Requiere cuenta | Se omite sin `METRON_USERNAME` y `METRON_PASSWORD` |
| Google Books | Requiere clave | Se omite sin `GOOGLE_BOOKS_API_KEY` |
| DILVE | Requiere contrato | Marcador sin implementación |

Comic Vine no tiene conector: su API no admite uso comercial sin permiso expreso.

## Variables de entorno

Todas son opcionales y se describen en `.env.example` en la raíz. `CATALOG_AUDIT_CONTACT` añade un contacto al User-Agent. Sin él no se envía ningún dato personal.

## Pruebas

Las pruebas no usan la red y sus datos son sintéticos. Los conectores de Metron y Google Books solo se han probado con datos simulados.
