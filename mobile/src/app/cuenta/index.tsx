import { useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { NTabs } from '@/components/nocturne/n-controls';
import { NButton, NField, NNotice } from '@/components/nocturne/n-forms';
import { NPress, NScreen } from '@/components/nocturne/n-screen';
import { NText } from '@/components/nocturne/n-text';
import { classifyError } from '@/data/supabase/errors';
import { strings } from '@/i18n/es';
import { useAuth } from '@/state/auth';
import { nocturne } from '@/theme/nocturne';
import { space } from '@/theme/tokens';

type Mode = 'signIn' | 'signUp';

const MODES: readonly { value: Mode; label: string }[] = [
  { value: 'signIn', label: strings.account.signInTab },
  { value: 'signUp', label: strings.account.signUpTab },
];

/** Acceso con correo y contraseña. Sin proveedores sociales en esta fase. */
export default function AccountScreen() {
  const router = useRouter();
  const auth = useAuth();
  const [mode, setMode] = useState<Mode>('signIn');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);

  const submit = async () => {
    if (!email.trim() || !password) {
      setMessage({ tone: 'error', text: strings.account.fillBoth });
      return;
    }
    setBusy(true);
    setMessage(null);
    try {
      if (mode === 'signIn') {
        await auth.signIn(email, password);
        setPassword('');
      } else {
        const { needsConfirmation } = await auth.signUp(email, password);
        setPassword('');
        if (needsConfirmation) setMessage({ tone: 'success', text: strings.account.checkEmail(email.trim()) });
      }
    } catch (error) {
      setMessage({ tone: 'error', text: strings.errors[classifyError(error).kind] });
    } finally {
      setBusy(false);
    }
  };

  const signOut = async () => {
    setBusy(true);
    setMessage(null);
    try {
      await auth.signOut();
    } catch (error) {
      setMessage({ tone: 'error', text: strings.errors[classifyError(error).kind] });
    } finally {
      setBusy(false);
    }
  };

  if (auth.status === 'unconfigured') {
    return (
      <NScreen title={strings.account.title} back>
        <NNotice tone="info">{strings.account.unconfigured}</NNotice>
      </NScreen>
    );
  }

  if (auth.status === 'checking') {
    return (
      <NScreen title={strings.account.title} demo={false} back>
        <NNotice tone="loading">{strings.account.working}</NNotice>
      </NScreen>
    );
  }

  if (auth.status === 'signedIn') {
    return (
      <NScreen title={strings.account.title} demo={false} back>
        {auth.linkResult?.kind === 'confirmed' ? <NNotice tone="success">{strings.account.confirmed}</NNotice> : null}
        <NText variant="body">{strings.account.signedInAs(auth.email ?? '')}</NText>
        <View style={styles.actions}>
          <NButton label={strings.account.goToReadings} icon="book-outline" onPress={() => router.replace('/biblioteca')} />
          <NButton label={strings.account.signOut} variant="secondary" busy={busy} onPress={signOut} />
        </View>
        {message ? <NNotice tone={message.tone}>{message.text}</NNotice> : null}
      </NScreen>
    );
  }

  return (
    <NScreen title={strings.account.title} demo={false} back>
      {auth.status === 'expired' ? <NNotice tone="error">{strings.errors.expired}</NNotice> : null}
      {auth.linkResult?.kind === 'error' ? <NNotice tone="error">{strings.account.linkError(auth.linkResult.message)}</NNotice> : null}
      <NText variant="meta">{strings.account.signedOutNote}</NText>
      <NTabs options={MODES} value={mode} onChange={(next) => { setMode(next); setMessage(null); }} />
      <View style={styles.form}>
        <NField
          label={strings.account.email}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          textContentType="emailAddress"
          inputMode="email"
        />
        <NField
          label={strings.account.password}
          hint={mode === 'signUp' ? strings.account.passwordHint : undefined}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoCapitalize="none"
          autoComplete={mode === 'signUp' ? 'new-password' : 'current-password'}
          textContentType={mode === 'signUp' ? 'newPassword' : 'password'}
          onSubmitEditing={submit}
        />
        <NButton label={mode === 'signIn' ? strings.account.signIn : strings.account.signUp} busy={busy} onPress={submit} />
        {message ? <NNotice tone={message.tone}>{message.text}</NNotice> : null}
        {mode === 'signIn' ? (
          <NPress accessibilityRole="link" onPress={() => router.push('/cuenta/recuperar')} style={styles.link}>
            <NText variant="bodyStrong" style={{ color: nocturne.accent.primary }}>
              {strings.account.forgot}
            </NText>
          </NPress>
        ) : null}
      </View>
    </NScreen>
  );
}

const styles = StyleSheet.create({
  form: { gap: space[4] },
  actions: { gap: space[3] },
  link: { minHeight: 48, justifyContent: 'center', alignSelf: 'flex-start' },
});
