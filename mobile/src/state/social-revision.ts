import { useSyncExternalStore } from 'react';

/**
 * Marca de cambios en lo social, compartida entre pantallas.
 *
 * Comunidad se carga una vez al montarse. Al volver de una lista o de una reseña, la pestaña
 * seguía enseñando lo de antes: «0 obras · Solo tú» para una lista que ya tenía dos obras y era
 * pública. Quien escribe avisa con `socialChanged()`, y quien muestra se vuelve a cargar.
 *
 * Es un contador, no una caché: aquí no se guarda ningún dato: el servidor sigue siendo la
 * única fuente de lo que se enseña.
 */
let revision = 0;
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Avisa de que algo social ha cambiado en el servidor. Lo llama quien acaba de escribir. */
export function socialChanged(): void {
  revision += 1;
  for (const listener of [...listeners]) listener();
}

/** Número que cambia con cada escritura social; úsalo como dependencia para recargar. */
export function useSocialRevision(): number {
  return useSyncExternalStore(subscribe, () => revision);
}
