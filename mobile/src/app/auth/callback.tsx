import { useRouter } from 'expo-router';
import { useEffect } from 'react';

import { NButton, NNotice } from '@/components/nocturne/n-forms';
import { NScreen } from '@/components/nocturne/n-screen';
import { strings } from '@/i18n/es';
import { useAuth } from '@/state/auth';

/**
 * Destino de los enlaces del correo (comicapp://auth/callback o exp://…/--/auth/callback).
 * AuthProvider procesa los tokens; aquí solo se espera el resultado y se lleva a su sitio.
 */
export default function AuthCallbackScreen() {
  const router = useRouter();
  const { linkResult, recovering } = useAuth();

  useEffect(() => {
    if (!linkResult) return;
    if (linkResult.kind === 'recovery' || recovering) router.replace('/cuenta/nueva-contrasena');
    else if (linkResult.kind === 'confirmed') router.replace('/cuenta');
  }, [linkResult, recovering, router]);

  return (
    <NScreen title={strings.account.title} demo={false}>
      {linkResult?.kind === 'error' ? (
        <>
          <NNotice tone="error">{strings.account.linkError(linkResult.message)}</NNotice>
          <NButton label={strings.account.title} variant="secondary" onPress={() => router.replace('/cuenta')} />
        </>
      ) : (
        <NNotice tone="loading">{strings.account.linkChecking}</NNotice>
      )}
    </NScreen>
  );
}
