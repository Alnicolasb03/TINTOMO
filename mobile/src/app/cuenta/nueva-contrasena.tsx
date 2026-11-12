import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { NButton, NField, NNotice } from '@/components/nocturne/n-forms';
import { NScreen } from '@/components/nocturne/n-screen';
import { classifyError } from '@/data/supabase/errors';
import { strings } from '@/i18n/es';
import { useAuth } from '@/state/auth';
import { space } from '@/theme/tokens';

/** Tras abrir el enlace de recuperación: la sesión ya es válida y falta la contraseña nueva. */
export default function NewPasswordScreen() {
  const router = useRouter();
  const auth = useAuth();
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      await auth.updatePassword(password);
      setPassword('');
      setDone(true);
    } catch (caught) {
      setError(strings.errors[classifyError(caught).kind]);
    } finally {
      setBusy(false);
    }
  };

  if (auth.status !== 'signedIn' && !done) {
    return (
      <NScreen title={strings.account.newPasswordTitle} demo={false} back>
        <NNotice tone="error">{strings.account.linkError('')}</NNotice>
        <NButton label={strings.account.resetTitle} variant="secondary" onPress={() => router.replace('/cuenta/recuperar')} />
      </NScreen>
    );
  }

  return (
    <NScreen title={strings.account.newPasswordTitle} demo={false} back>
      {done ? (
        <View style={styles.form}>
          <NNotice tone="success">{strings.account.passwordSaved}</NNotice>
          <NButton label={strings.account.goToReadings} onPress={() => router.replace('/biblioteca')} />
        </View>
      ) : (
        <View style={styles.form}>
          <NField
            label={strings.account.newPassword}
            hint={strings.account.passwordHint}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            autoComplete="new-password"
            textContentType="newPassword"
            onSubmitEditing={save}
          />
          <NButton label={strings.account.savePassword} busy={busy} disabled={password.length === 0} onPress={save} />
          {error ? <NNotice tone="error">{error}</NNotice> : null}
        </View>
      )}
    </NScreen>
  );
}

const styles = StyleSheet.create({ form: { gap: space[4] } });
