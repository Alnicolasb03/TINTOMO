import { fireEvent, renderRouter, screen } from 'expo-router/testing-library';

import { activeModeWidths, estimateLabelWidth, tabBarMode } from '@/components/navigation/tab-bar-layout';
import { TAB_ITEMS } from '@/components/navigation/tab-items';
import { strings } from '@/i18n/es';
import { TOUCH_TARGET } from '@/theme/tokens';

const TAB_LABELS = TAB_ITEMS.map((item) => item.label);
const tab = (label: string) => screen.getByRole('tab', { name: label });
const barTabs = () => screen.getAllByRole('tab').filter((node) => TAB_LABELS.includes(node.props.accessibilityLabel));

describe('navegación principal', () => {
  it('abre las cinco pestañas y marca la activa', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });
    expect(screen).toHavePathname('/');
    expect(tab(strings.tabs.home).props.accessibilityState.selected).toBe(true);

    const targets = [
      [strings.tabs.explore, '/explorar'],
      [strings.tabs.library, '/biblioteca'],
      [strings.tabs.social, '/comunidad'],
      [strings.tabs.profile, '/perfil'],
      [strings.tabs.home, '/'],
    ] as const;

    for (const [label, pathname] of targets) {
      await fireEvent.press(tab(label));
      expect(screen).toHavePathname(pathname);
      expect(tab(label).props.accessibilityState.selected).toBe(true);
      const others = barTabs().filter((node) => node.props.accessibilityLabel !== label);
      expect(others.every((node) => node.props.accessibilityState.selected === false)).toBe(true);
    }
  });

  it('la barra tiene exactamente cinco destinos con nombre limpio', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });
    const names = barTabs().map((node) => node.props.accessibilityLabel);
    expect(names).toEqual(['Inicio', 'Explorar', 'Biblioteca', 'Social', 'Perfil']);
    expect(names.some((name) => /^[,\s]/.test(name))).toBe(false);
  });

  it('Social es la etiqueta inferior y Comunidad sigue siendo el encabezado', async () => {
    await renderRouter('./src/app', { initialUrl: '/comunidad' });
    expect(tab('Social').props.accessibilityState.selected).toBe(true);
    expect(screen.getByRole('header', { name: strings.community.title })).toBeTruthy();
  });

  it('las etiquetas no limitan ni reducen el texto ampliado', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });
    for (const label of TAB_LABELS) {
      for (const node of screen.getAllByText(label, { includeHiddenElements: true })) {
        expect(node.props.adjustsFontSizeToFit).not.toBe(true);
        expect(node.props.maxFontSizeMultiplier).toBeUndefined();
        expect(node.props.allowFontScaling).not.toBe(false);
        expect(node.props.numberOfLines).toBeUndefined();
      }
    }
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

  it('abre una lista desde Inicio y vuelve', async () => {
    const router = await renderRouter('./src/app', { initialUrl: '/' });
    await fireEvent.press(screen.getByRole('button', { name: /^Selección editorial de demostración/ }));
    expect(router.getPathname()).toMatch(/^\/lista\//);
    expect(screen.getByRole('button', { name: strings.common.back })).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: strings.common.back }));
    expect(screen).toHavePathname('/');
  });

  it('un enlace directo no abre una lista privada ajena ni una colección cerrada', async () => {
    await renderRouter('./src/app', { initialUrl: '/lista/l4' });
    expect(screen.getByText(strings.list.unavailable)).toBeTruthy();
    expect(screen.queryByText('Devoluciones pendientes')).toBeNull();
  });

  it('Volver desde un enlace directo lleva a Inicio', async () => {
    await renderRouter('./src/app', { initialUrl: '/obra/d9' });
    await fireEvent.press(screen.getByRole('button', { name: strings.common.back }));
    expect(screen).toHavePathname('/');
  });

  it('no abre la colección de quien no la comparte', async () => {
    await renderRouter('./src/app', { initialUrl: '/coleccion/leo_demo' });
    expect(screen.getByText(strings.collection.unavailable)).toBeTruthy();
  });

  it('abre una obra desde Biblioteca y vuelve a la misma vista', async () => {
    await renderRouter('./src/app', { initialUrl: '/biblioteca' });
    await fireEvent.press(screen.getByRole('button', { name: /^El herbario mudo\./ }));
    expect(screen).toHavePathname('/obra/d9');
    expect(screen.getByText(strings.work.noCopies)).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: strings.common.back }));
    expect(screen).toHavePathname('/biblioteca');
  });

  it('Biblioteca conserva su vista al cambiar de pestaña', async () => {
    await renderRouter('./src/app', { initialUrl: '/biblioteca' });
    await fireEvent.press(screen.getByRole('tab', { name: strings.library.collection }));
    await fireEvent.press(tab(strings.tabs.explore));
    expect(screen).toHavePathname('/explorar');

    await fireEvent.press(tab(strings.tabs.library));
    expect(screen).toHavePathname('/biblioteca');
    expect(screen.getByRole('tab', { name: strings.library.collection }).props.accessibilityState.selected).toBe(true);
  });
});

describe('modos de la barra', () => {
  const widthsAt = (fontScale: number) => TAB_LABELS.map((label) => estimateLabelWidth(label, fontScale));

  it('muestra las cinco etiquetas cuando caben', () => {
    expect(tabBarMode(360, widthsAt(1))).toBe('labels');
    expect(tabBarMode(411, widthsAt(1))).toBe('labels');
  });

  it('pasa a la etiqueta activa cuando la más ancha no cabe en su parte', () => {
    expect(tabBarMode(360, widthsAt(2))).toBe('active');
    expect(tabBarMode(411, widthsAt(2))).toBe('active');
  });

  it('decide por lo medido, no por una constante de aumento', () => {
    expect(tabBarMode(360, [20, 30, 63, 20, 20])).toBe('labels');
    expect(tabBarMode(360, [20, 30, 65, 20, 20])).toBe('active');
  });

  it('en modo activo nadie baja del mínimo táctil y se reparte todo el ancho', () => {
    for (const [width, label] of [[360, 130], [411, 130], [320, 200]] as const) {
      const { active, inactive } = activeModeWidths(width, 5, label);
      expect(inactive).toBeGreaterThanOrEqual(TOUCH_TARGET);
      expect(active + inactive * 4).toBeCloseTo(width);
    }
  });
});
