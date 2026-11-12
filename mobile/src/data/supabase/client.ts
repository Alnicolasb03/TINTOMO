import 'react-native-url-polyfill/auto';
import 'expo-sqlite/localStorage/install';

import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

/**
 * Cliente de Supabase para la app. Solo usa la URL del proyecto y la clave publicable
 * (`sb_publishable_…`), pensada para ir en el paquete: lo que se puede leer o escribir
 * lo decide RLS en el servidor. La clave secreta nunca entra en mobile/.
 *
 * La sesión se guarda con el localStorage de expo-sqlite, como indica la guía oficial
 * de Supabase para Expo, y sobrevive al cierre de la app.
 */
const url = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '';
const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? '';

/** Sin las dos variables la app sigue funcionando en modo demostración, y lo dice. */
export const isSupabaseConfigured = url.length > 0 && publishableKey.length > 0;

/** Se niega a arrancar con una clave que no sea publicable: una secreta saltaría RLS. */
function assertPublishable(key: string): void {
  if (/^sb_secret_/.test(key) || /service_role/.test(key)) {
    throw new Error('EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY contiene una clave secreta: no puede ir en la app.');
  }
}

/**
 * Clave fija de la sesión en el almacenamiento. Saber si había una sesión guardada permite distinguir
 * «sesión caducada» de «nunca entró» cuando la renovación falla al arrancar.
 */
export const AUTH_STORAGE_KEY = 'tintomo-auth';

/** true si hay una sesión guardada de un arranque anterior (aunque ya no sea válida). */
export function hasStoredSession(): boolean {
  try {
    return localStorage.getItem(AUTH_STORAGE_KEY) !== null;
  } catch {
    return false;
  }
}

let client: SupabaseClient | null = null;

export function supabase(): SupabaseClient {
  if (!isSupabaseConfigured) throw new Error('Supabase no está configurado en esta compilación.');
  if (!client) {
    assertPublishable(publishableKey);
    client = createClient(url, publishableKey, {
      auth: {
        storage: localStorage,
        storageKey: AUTH_STORAGE_KEY,
        autoRefreshToken: true,
        persistSession: true,
        // Los enlaces de confirmación y recuperación los procesa la app (state/auth).
        detectSessionInUrl: false,
      },
    });
    // La renovación del token solo corre con la app en primer plano: en segundo plano
    // Android puede congelar los temporizadores y la sesión caducaría sin renovarse.
    if (Platform.OS !== 'web') {
      AppState.addEventListener('change', (state) => {
        if (state === 'active') client?.auth.startAutoRefresh();
        else client?.auth.stopAutoRefresh();
      });
    }
  }
  return client;
}

