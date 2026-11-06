/**
 * Sin contacto, las fuentes se tratan como cliente anónimo y se usa su ritmo más bajo.
 * El contacto solo se envía si quien ejecuta la herramienta lo define en el entorno.
 */
export function userAgent(env: NodeJS.ProcessEnv = process.env): string {
  const contact = env.CATALOG_AUDIT_CONTACT?.trim();
  const detail = contact ? contact : 'investigacion local de cobertura, sin web publica';
  return `ComicAppCatalogAuditBot/0.1 (${detail}) node/${process.versions.node}`;
}

export const paths = {
  sample: new URL('../sample/sample.json', import.meta.url),
  results: new URL('../results/', import.meta.url),
};
