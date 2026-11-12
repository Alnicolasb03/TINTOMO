import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { NButton, NField, NNotice } from '@/components/nocturne/n-forms';
import { NScreen } from '@/components/nocturne/n-screen';
import { NText } from '@/components/nocturne/n-text';
import { classifyError } from '@/data/supabase/errors';
import { strings } from '@/i18n/es';
import { useAuth } from '@/state/auth';
import { space } from '@/theme/tokens';

/** Pide el enlace de recuperación. No revela si el correo tiene cuenta. */
export default function ResetPasswordScreen() {
  const auth = useAuth();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);

  const send = async () => {
    if (!email.trim()) return;
    setBusy(true);
    setMessage(null);
    try {
      await auth.requestPasswordReset(email);
      setMessage({ tone: 'success', text: strings.account.resetSent(email.trim()) });
    } catch (error) {
      setMessage({ tone: 'error', text: strings.errors[classifyError(error).kind] });
    } finally {
      setBusy(false);
    }
  };

  return (
    <NScreen title={strings.account.resetTitle} demo={false} back>
      {auth.status === 'unconfigured' ? (
        <NNotice tone="info">{strings.account.unconfigured}</NNotice>
      ) : (
        <View style={styles.form}>
          <NText variant="meta">{strings.account.resetIntro}</NText>
          <NField
            label={strings.account.email}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoComplete="email"
            keyboardType="email-address"
            inputMode="email"
            onSubmitEditing={send}
          />
          <NButton label={strings.account.sendReset} busy={busy} disabled={!email.trim()} onPress={send} />
          {message ? <NNotice tone={message.tone}>{message.text}</NNotice> : null}
        </View>
      )}
    </NScreen>
  );
}

const styles = StyleSheet.create({ form: { gap: space[4] } });
