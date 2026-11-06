import { Text, type TextProps } from 'react-native';

import { typeScale, type TypeVariant } from '@/theme/tokens';

interface AppTextProps extends TextProps {
  variant?: TypeVariant;
}

export function AppText({ variant = 'body', style, ...props }: AppTextProps) {
  return <Text style={[typeScale[variant], style]} {...props} />;
}
