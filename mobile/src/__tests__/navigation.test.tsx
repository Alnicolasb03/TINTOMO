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

  it('las etiquetas de la barra se ajustan sin desactivar el texto ampliado', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });

    for (const label of Object.values(strings.tabs)) {
      const { props } = screen.getAllByText(label).at(-1)!;
      expect(props.adjustsFontSizeToFit).toBe(true);
      expect(props.numberOfLines).toBe(1);
      expect(props.allowFontScaling).not.toBe(false);
      expect(props.maxFontSizeMultiplier).toBeGreaterThan(1);
    }
  });

  it('las pantallas de detalle no aparecen como pestañas', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });
    expect(screen.queryByRole('button', { name: /obra|usuario|lista|coleccion|editar/ })).toBeNull();
  });

  it('abre un perfil ajeno desde Comunidad y vuelve', async () => {
    await renderRouter('./src/app', { initialUrl: '/comunidad' });
    const [person] = screen.getAllByRole('button', { name: /@bruno_demo/ });
    await fireEvent.press(person as NonNullable<typeof person>);
    expect(screen).toHavePathname('/usuario/bruno_demo');
    expect(screen.getByRole('button', { name: strings.profile.followingAction })).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: strings.common.back }));
    expect(screen).toHavePathname('/comunidad');
  });

  it('abre la edición del perfil propio y refleja la biografía', async () => {
    await renderRouter('./src/app', { initialUrl: '/perfil' });
    await fireEvent.press(screen.getByRole('button', { name: strings.profile.edit }));
    expect(screen).toHavePathname('/editar-perfil');

    await fireEvent.changeText(screen.getByLabelText(strings.editProfile.bio), 'Biografía de prueba');
    await fireEvent.press(screen.getByRole('button', { name: strings.common.back }));

    expect(screen).toHavePathname('/perfil');
    expect(screen.getByText('Biografía de prueba')).toBeTruthy();
  });

  it('un enlace directo no abre una lista privada ajena ni una colección cerrada', async () => {
    await renderRouter('./src/app', { initialUrl: '/lista/l4' });
    expect(screen.getByText(strings.list.unavailable)).toBeTruthy();
    expect(screen.queryByText('Devoluciones pendientes')).toBeNull();
  });

  it('no abre la colección de quien no la comparte', async () => {
    await renderRouter('./src/app', { initialUrl: '/coleccion/leo_demo' });
    expect(screen.getByText(strings.collection.unavailable)).toBeTruthy();
  });

  it('abre una obra desde Biblioteca', async () => {
    await renderRouter('./src/app', { initialUrl: '/biblioteca' });
    await fireEvent.press(screen.getByRole('button', { name: /^El herbario mudo\./ }));
    expect(screen).toHavePathname('/obra/d9');
    expect(screen.getByText(strings.work.noCopies)).toBeTruthy();
  });
});
