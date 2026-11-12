import type { Session } from '@supabase/supabase-js';
import Constants from 'expo-constants';
import * as Linking from 'expo-linking';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

import { hasStoredSession, isSupabaseConfigured, supabase } from '@/data/supabase/client';
import { classifyError } from '@/data/supabase/errors';

/**
 * Sesión con Supabase Auth (correo y contraseña).
 * - `unconfigured`: compilación sin Supabase; la app sigue en modo demostración y lo dice.
 * - `checking`: recuperando la sesión guardada.
 * - `expired`: había sesión y el servidor ya no la acepta (no la ha cerrado la persona).
 */
export type AuthStatus = 'unconfigured' | 'checking' | 'signedOut' | 'signedIn' | 'expired';

/** Qué ha traído el último enlace del correo, para mostrarlo en pantalla. */
export type LinkResult = { kind: 'confirmed' | 'recovery' } | { kind: 'error'; message: string } | null;

interface AuthValue {
  status: AuthStatus;
  email: string | null;
  userId: string | null;
  /** true tras abrir un enlace de recuperación: falta elegir la contraseña nueva. */
  recovering: boolean;
  linkResult: LinkResult;
  signIn(email: string, password: string): Promise<void>;
  /** Devuelve true si hay que confirmar el correo antes de entrar. */
  signUp(email: string, password: string): Promise<{ needsConfirmation: boolean }>;
  signOut(): Promise<void>;
  requestPasswordReset(email: string): Promise<void>;
  updatePassword(password: string): Promise<void>;
  /** Un repositorio avisa de que el servidor rechazó la sesión. */
  reportExpired(): void;
  clearLinkResult(): void;
}

const AuthContext = createContext<AuthValue | null>(null);

/**
 * Dirección a la que vuelven los enlaces del correo.
 * - Compilación propia: comicapp://auth/callback (esquema de app.json).
 * - Expo Go: exp://<servidor de desarrollo>/--/auth/callback. Expo Go del SDK 58 se identifica como
 *   «bare» y createURL devuelve comicapp://, que Expo Go no atiende. Se detecta por expoGoConfig,
 *   que solo trae el manifiesto del servidor de desarrollo. En una compilación de desarrollo
 *   (dev build) hay que comprobar el retorno: no se ha probado.
 */
export function authRedirectUrl(): string {
  const host = Constants.expoConfig?.hostUri;
  if (Constants.expoGoConfig && host) return `exp://${host}/--/auth/callback`;
  return Linking.createURL('auth/callback');
}

/** Los tokens llegan en el fragmento (#access_token=…) o, si hay error, en la consulta. */
export function parseAuthLink(url: string): Record<string, string> {
  const params: Record<string, string> = {};
  const [beforeHash, hash = ''] = url.split('#');
  const query = beforeHash?.split('?')[1] ?? '';
  for (const part of [query, hash]) {
    for (const pair of part.split('&')) {
      if (!pair) continue;
      const [key, value = ''] = pair.split('=');
      if (key) params[decodeURIComponent(key)] = decodeURIComponent(value.replace(/\+/g, ' '));
    }
  }
  return params;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>(isSupabaseConfigured ? 'checking' : 'unconfigured');
  const [session, setSession] = useState<Session | null>(null);
  const [recovering, setRecovering] = useState(false);
  const [linkResult, setLinkResult] = useState<LinkResult>(null);
  // Distingue «he cerrado sesión» de «el servidor me ha echado».
  const leaving = useRef(false);
  const hadSession = useRef(false);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const client = supabase();
    let alive = true;
    // Si había una sesión guardada y la renovación falla al arrancar, es una sesión caducada.
    const stored = hasStoredSession();
    hadSession.current = stored;

    client.auth
      .getSession()
      .then(({ data, error }) => {
        if (!alive) return;
        if (error) {
          setStatus('expired');
          return;
        }
        setSession(data.session);
        setStatus(data.session ? 'signedIn' : stored ? 'expired' : 'signedOut');
        hadSession.current = Boolean(data.session);
      })
      .catch(() => alive && setStatus('signedOut'));

    const { data: listener } = client.auth.onAuthStateChange((event, next) => {
      if (event === 'PASSWORD_RECOVERY') setRecovering(true);
      if (event === 'SIGNED_OUT') {
        setSession(null);
        setStatus(leaving.current || !hadSession.current ? 'signedOut' : 'expired');
        leaving.current = false;
        hadSession.current = false;
        setRecovering(false);
        return;
      }
      if (next) {
        hadSession.current = true;
        setSession(next);
        setStatus('signedIn');
      }
    });

    // Enlaces del correo: confirmación de cuenta y recuperación de contraseña.
    const handle = async (url: string | null) => {
      if (!url || !url.includes('auth/callback')) return;
      const params = parseAuthLink(url);
      if (params.error_description || params.error) {
        setLinkResult({ kind: 'error', message: params.error_description ?? params.error ?? '' });
        return;
      }
      const { access_token: accessToken, refresh_token: refreshToken, type } = params;
      if (!accessToken || !refreshToken) return;
      const { error } = await client.auth.setSession({ access_token: accessToken, refresh_token: refreshToken });
      if (error) {
        setLinkResult({ kind: 'error', message: classifyError(error).message });
        return;
      }
      if (type === 'recovery') setRecovering(true);
      setLinkResult({ kind: type === 'recovery' ? 'recovery' : 'confirmed' });
    };
    Linking.getInitialURL().then(handle).catch(() => undefined);
    const subscription = Linking.addEventListener('url', ({ url }) => {
      handle(url).catch(() => undefined);
    });

    return () => {
      alive = false;
      listener.subscription.unsubscribe();
      subscription.remove();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase().auth.signInWithPassword({ email: email.trim(), password });
    if (error) throw classifyError(error);
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    const { data, error } = await supabase().auth.signUp({
      email: email.trim(),
      password,
      options: { emailRedirectTo: authRedirectUrl() },
    });
    if (error) throw classifyError(error);
    // Con la confirmación de correo activa, Auth no devuelve sesión hasta abrir el enlace.
    // Si el correo ya existía, devuelve un usuario sin identidades y tampoco envía nada nuevo.
    return { needsConfirmation: !data.session };
  }, []);

  const signOut = useCallback(async () => {
    leaving.current = true;
    const { error } = await supabase().auth.signOut({ scope: 'local' });
    if (error) {
      leaving.current = false;
      throw classifyError(error);
    }
  }, []);

  const requestPasswordReset = useCallback(async (email: string) => {
    const { error } = await supabase().auth.resetPasswordForEmail(email.trim(), { redirectTo: authRedirectUrl() });
    if (error) throw classifyError(error);
  }, []);

  const updatePassword = useCallback(async (password: string) => {
    const { error } = await supabase().auth.updateUser({ password });
    if (error) throw classifyError(error);
    setRecovering(false);
  }, []);

  const reportExpired = useCallback(() => {
    if (!isSupabaseConfigured) return;
    // Se cierra la sesión local para no seguir enviando un token que el servidor rechaza.
    supabase()
      .auth.signOut({ scope: 'local' })
      .catch(() => undefined);
    setSession(null);
    setStatus('expired');
  }, []);

  const value = useMemo<AuthValue>(
    () => ({
      status,
      email: session?.user.email ?? null,
      userId: session?.user.id ?? null,
      recovering,
      linkResult,
      signIn,
      signUp,
      signOut,
      requestPasswordReset,
      updatePassword,
      reportExpired,
      clearLinkResult: () => setLinkResult(null),
    }),
    [status, session, recovering, linkResult, signIn, signUp, signOut, requestPasswordReset, updatePassword, reportExpired],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error('useAuth fuera de AuthProvider');
  return value;
}

