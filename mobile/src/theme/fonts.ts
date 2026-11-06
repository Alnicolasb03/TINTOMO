import type { FontSource } from 'expo-font';

import { fontFamily } from '@/theme/tokens';

/** Archivos oficiales sin modificar; procedencia y licencias en `assets/fonts/README.md`. */
export const fontAssets: Record<string, FontSource> = {
  [fontFamily.serifMedium]: require('../../assets/fonts/Newsreader16pt-Medium.ttf'),
  [fontFamily.serifSemiBold]: require('../../assets/fonts/Newsreader16pt-SemiBold.ttf'),
  [fontFamily.serifItalic]: require('../../assets/fonts/Newsreader16pt-Italic.ttf'),
  [fontFamily.sans]: require('../../assets/fonts/IBMPlexSans-Regular.ttf'),
  [fontFamily.sansMedium]: require('../../assets/fonts/IBMPlexSans-Medium.ttf'),
  [fontFamily.sansSemiBold]: require('../../assets/fonts/IBMPlexSans-SemiBold.ttf'),
};
