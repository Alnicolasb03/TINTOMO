import { Text, type TextProps } from 'react-native';

import { nType, type NTypeVariant } from '@/theme/nocturne';

/** Texto del sistema B. Sin topes de escala: crece con el sistema. */
export function NText({ variant = 'body', style, ...props }: TextProps & { variant?: NTypeVariant }) {
  return <Text style={[nType[variant], style]} {...props} />;
}
