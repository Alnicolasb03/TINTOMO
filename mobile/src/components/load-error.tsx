import { StyleSheet, View } from 'react-native';

import { NButton, NNotice } from '@/components/nocturne/n-forms';
import type { DataErrorKind } from '@/data/supabase/errors';
import { strings } from '@/i18n/es';
import { space } from '@/theme/tokens';

/**
 * Una carga que falla, contada igual en toda la app: qué ha pasado y cómo volver a intentarlo.
 *
 * Hasta la etapa G solo Biblioteca, Explorar y Añadir ofrecían reintentar; el resto dejaba al
 * lector con un aviso y sin salida salvo cambiar de pestaña. Con la sesión caducada no se
 * ofrece: reintentar volvería a fallar, y lo que toca es volver a entrar.
 */
export function LoadError({ kind, onRetry }: { kind: DataErrorKind; onRetry?: () => void }) {
  return (
    <View style={styles.block}>
      <NNotice tone="error">{strings.errors[kind] ?? strings.errors.unknown}</NNotice>
      {onRetry && kind !== 'expired' ? (
        <NButton label={strings.errors.retry} variant="secondary" onPress={onRetry} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  block: { gap: space[3] },
});
