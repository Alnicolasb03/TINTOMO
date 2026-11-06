import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import { strings } from '@/i18n/es';

describe('navegación principal', () => {
  it('abre las cinco pestañas', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });
    expect(screen).toHavePathname('/');

    const targets = [
      [strings.tabs.explore, '/explorar'],
      [strings.tabs.library, '/biblioteca'],
      [strings.tabs.community, '/comunidad'],
      [strings.tabs.profile, '/perfil'],
      [strings.tabs.home, '/'],
    ] as const;

    for (const [label, pathname] of targets) {
      await fireEvent.press(screen.getByRole('button', { name: new RegExp(label) }));
      expect(screen).toHavePathname(pathname);
    }
  });
});
