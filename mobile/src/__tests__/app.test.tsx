import { fireEvent, render, screen, within } from '@testing-library/react-native';
import type { ReactElement } from 'react';

import LibraryScreen from '@/app/(tabs)/biblioteca';
import CommunityScreen from '@/app/(tabs)/comunidad';
import HomeScreen from '@/app/(tabs)/index';
import { ProfileView } from '@/components/profile/profile-view';
import { dotSize } from '@/components/generated-cover';
import { demoDataset, IS_DEMO_DATA } from '@/data/demo';
import { strings } from '@/i18n/es';
import { DemoSessionProvider, useDemoSession } from '@/state/demo-session';

const inSession = (element: ReactElement) => render(<DemoSessionProvider>{element}</DemoSessionProvider>);

function ProfileByHandle({ handle }: { handle: string }) {
  const { data } = useDemoSession();
  const profile = data.profiles.find((item) => item.handle === handle);
  return profile ? <ProfileView profile={profile} /> : null;
}

const chip = (label: string, count: number) => screen.getByRole('button', { name: `${label}: ${count}` });

describe('datos de demostración', () => {
  it('están marcados como demo y se muestran como tales', async () => {
    expect(IS_DEMO_DATA).toBe(true);
    await inSession(<HomeScreen />);
    expect(screen.getByText(strings.demo)).toBeTruthy();
  });

  it('no inventan ISBN', () => {
    expect(demoDataset.editions.every((edition) => edition.isbn === null)).toBe(true);
  });
});

describe('Biblioteca', () => {
  it('cambia entre Mis lecturas y Mi colección', async () => {
    await inSession(<LibraryScreen />);
    expect(screen.getByRole('tab', { name: 'Mis lecturas' }).props.accessibilityState.selected).toBe(true);
    expect(screen.getByText('Tomo 4 de 12')).toBeTruthy();

    await fireEvent.press(screen.getByRole('tab', { name: 'Mi colección' }));

    expect(screen.getByText('Capitana Vértigo. Integral')).toBeTruthy();
    expect(screen.queryByText('Tomo 4 de 12')).toBeNull();
  });

  it('filtra lecturas por estado, con sus contadores', async () => {
    await inSession(<LibraryScreen />);
    await fireEvent.press(chip('Abandonado', 1));

    expect(screen.getByRole('button', { name: /^Capitana Vértigo\./ })).toBeTruthy();
    expect(screen.queryByRole('button', { name: /^La cartógrafa de tinta\./ })).toBeNull();
  });

  it('combina estado y formato, y explica un resultado vacío', async () => {
    await inSession(<LibraryScreen />);
    await fireEvent.press(screen.getByRole('button', { name: 'Manga' }));

    expect(chip('Todas', 3)).toBeTruthy();
    await fireEvent.press(chip('Abandonado', 0));
    expect(screen.getByText(strings.library.emptyFilter)).toBeTruthy();
  });

  it('distingue pendiente de leer de deseado adquirir', async () => {
    await inSession(<LibraryScreen />);
    await fireEvent.press(chip('Pendiente de leer', 2));
    expect(screen.queryByRole('button', { name: /^Sótano azul/ })).toBeNull();

    await fireEvent.press(screen.getByRole('tab', { name: 'Deseados' }));

    // Sótano azul se desea sin estar pendiente; Hijas del monzón es ambas cosas.
    expect(screen.getByRole('button', { name: /^Sótano azul/ })).toBeTruthy();
    expect(screen.getByRole('button', { name: /^Hijas del monzón/ })).toBeTruthy();
  });

  it('muestra una obra leída que no está en la colección', async () => {
    await inSession(<LibraryScreen />);
    expect(screen.getByRole('button', { name: 'El herbario mudo. Leído. Sin ejemplar' })).toBeTruthy();
  });

  it('tiene tres vistas independientes', async () => {
    await inSession(<LibraryScreen />);
    const tabs = ['Mis lecturas', 'Mi colección', 'Deseados'];
    for (const name of tabs) {
      await fireEvent.press(screen.getByRole('tab', { name }));
      for (const other of tabs) {
        expect(screen.getByRole('tab', { name: other }).props.accessibilityState.selected).toBe(other === name);
      }
    }
    // En Deseados no aparece ningún ejemplar ni ninguna lectura sin deseo.
    expect(screen.queryByRole('button', { name: /^Capitana Vértigo. Integral/ })).toBeNull();
    expect(screen.queryByRole('button', { name: /^El herbario mudo/ })).toBeNull();
    expect(screen.getByText(strings.library.wantedEdition('Hijas del monzón, tomo 1'))).toBeTruthy();
    expect(screen.getByText(strings.library.wantedEdition(strings.library.wantedAnyEdition))).toBeTruthy();
  });

  it('un deseado pendiente de leer muestra ambas cosas, sin mezclarlas', async () => {
    await inSession(<LibraryScreen />);
    await fireEvent.press(screen.getByRole('tab', { name: 'Deseados' }));
    const monzon = screen.getByRole('button', { name: /^Hijas del monzón/ });
    expect(within(monzon).getByText('Pendiente de leer')).toBeTruthy();
    const sotano = screen.getByRole('button', { name: /^Sótano azul/ });
    expect(within(sotano).queryByText('Pendiente de leer')).toBeNull();
  });

  it('muestra el progreso por tomos, capítulos o páginas', async () => {
    await inSession(<LibraryScreen />);
    expect(screen.getByText('Tomo 4 de 12')).toBeTruthy();
    expect(screen.getByText('Página 62 de 148')).toBeTruthy();
    expect(screen.getByText('Capítulo 7 de 14')).toBeTruthy();
  });

  it('un recopilatorio dice qué obras incluye y lo digital no se repite', async () => {
    await inSession(<LibraryScreen />);
    await fireEvent.press(screen.getByRole('tab', { name: 'Mi colección' }));
    expect(screen.getByText('Incluye Mareas de óxido y Faro de papel')).toBeTruthy();
    const digital = screen.getByRole('button', { name: 'Jardín de ceniza, tomo 1. Digital' });
    expect(within(digital).queryByText(/Digital · Digital/)).toBeNull();
  });

  it('conserva filtros al cambiar de vista', async () => {
    await inSession(<LibraryScreen />);
    await fireEvent.press(chip('Leyendo', 2));
    await fireEvent.press(screen.getByRole('tab', { name: 'Mi colección' }));
    await fireEvent.press(screen.getByRole('tab', { name: 'Mis lecturas' }));
    expect(chip('Leyendo', 2).props.accessibilityState.selected).toBe(true);
    expect(screen.queryByRole('button', { name: /^El herbario mudo/ })).toBeNull();
  });

  it('los deseados no cuentan como ejemplares', async () => {
    await inSession(<LibraryScreen />);
    await fireEvent.press(screen.getByRole('tab', { name: 'Mi colección' }));
    expect(chip('Todo', 6)).toBeTruthy();
    expect(chip('Físico', 5)).toBeTruthy();
    expect(chip('Digital', 1)).toBeTruthy();
  });
});

describe('Comunidad', () => {
  const goToExplore = () => fireEvent.press(screen.getByRole('tab', { name: 'Explorar' }));

  it('Siguiendo muestra solo a quien se sigue', async () => {
    await inSession(<CommunityScreen />);
    expect(screen.getAllByText('Bruno Salas').length).toBeGreaterThan(0);
    expect(screen.queryByText('Noa Iturbe')).toBeNull();
  });

  it('Explorar muestra reseñas y listas públicas de toda la comunidad', async () => {
    await inSession(<CommunityScreen />);
    await goToExplore();
    expect(screen.getAllByText('Noa Iturbe').length).toBeGreaterThan(0);
    expect(screen.getByText(strings.community.lists)).toBeTruthy();
    expect(screen.getByText('Memorias dibujadas')).toBeTruthy();
  });

  it('nunca muestra contenido privado ni de seguidores autorizados', async () => {
    await inSession(<CommunityScreen />);
    const hidden = [/Borrador privado de Bruno/, /seguidores autorizados de Leo/, 'Devoluciones pendientes', 'Solo para mi club', 'Regalos de Reyes'];
    for (const text of hidden) expect(screen.queryByText(text)).toBeNull();
    await goToExplore();
    for (const text of hidden) expect(screen.queryByText(text)).toBeNull();
  });

  it('oculta los spoilers hasta que se piden', async () => {
    await inSession(<CommunityScreen />);
    expect(screen.queryByText(/El faro nunca existió/)).toBeNull();

    const [reveal] = screen.getAllByRole('button', { name: strings.spoiler.reveal });
    await fireEvent.press(reveal as NonNullable<typeof reveal>);

    expect(screen.getByText(/El faro nunca existió/)).toBeTruthy();
  });

  it('muestra indicadores de visibilidad y spoilers', async () => {
    await inSession(<CommunityScreen />);
    await goToExplore();
    expect(screen.getAllByText(strings.visibility.public).length).toBeGreaterThan(0);
    expect(screen.getAllByText(strings.spoiler.badge).length).toBeGreaterThan(0);
  });
});

describe('Perfil', () => {
  it('presenta los cinco favoritos en orden', async () => {
    await inSession(<ProfileByHandle handle="ines_demo" />);
    const names = ['La cartógrafa de tinta', 'El último tranvía de Kōfu', 'El herbario mudo', 'Mareas de óxido', 'Ciudad sin eco'];
    names.forEach((name, index) => {
      expect(screen.getByRole('button', { name: `${index + 1}. ${name}` })).toBeTruthy();
    });
    expect(screen.queryByRole('button', { name: /^6\. / })).toBeNull();
  });

  it('el propietario edita su perfil y ve lo privado', async () => {
    await inSession(<ProfileByHandle handle="ines_demo" />);
    expect(screen.getByRole('button', { name: strings.profile.edit })).toBeTruthy();
    expect(screen.queryByRole('button', { name: strings.profile.follow })).toBeNull();
    expect(screen.getByText(/Nota para mí/)).toBeTruthy();

    await fireEvent.press(screen.getByRole('tab', { name: strings.profile.tabLists }));
    expect(screen.getByText('Regalos de Reyes')).toBeTruthy();
  });

  it('un perfil ajeno permite seguir y no muestra lo privado', async () => {
    await inSession(<ProfileByHandle handle="bruno_demo" />);
    expect(screen.queryByRole('button', { name: strings.profile.edit })).toBeNull();
    expect(screen.getByRole('button', { name: strings.profile.followingAction })).toBeTruthy();
    expect(screen.queryByText(/Borrador privado/)).toBeNull();
    expect(screen.queryByRole('radio')).toBeNull();

    await fireEvent.press(screen.getByRole('tab', { name: strings.profile.tabLists }));
    expect(screen.getByText('Para recomendar en la librería')).toBeTruthy();
    expect(screen.queryByText('Devoluciones pendientes')).toBeNull();
  });

  it('solo ofrece la colección si la persona la comparte', async () => {
    await inSession(<ProfileByHandle handle="bruno_demo" />);
    expect(screen.getByRole('button', { name: strings.profile.collection })).toBeTruthy();
    await screen.unmount();

    await inSession(<ProfileByHandle handle="leo_demo" />);
    expect(screen.queryByRole('button', { name: strings.profile.collection })).toBeNull();
  });

  it('seguir cambia el botón y el contador', async () => {
    await inSession(<ProfileByHandle handle="noa_demo" />);
    expect(screen.getByText('1 Seguidor')).toBeTruthy();

    await fireEvent.press(screen.getByRole('button', { name: strings.profile.follow }));

    expect(screen.getByRole('button', { name: strings.profile.followingAction })).toBeTruthy();
    expect(screen.getByText('2 Seguidores')).toBeTruthy();
  });

  it('cambiar a Solo yo retira la reseña de Explorar', async () => {
    function Both() {
      return (
        <>
          <ProfileByHandle handle="ines_demo" />
          <CommunityScreen />
        </>
      );
    }
    await inSession(<Both />);
    await fireEvent.press(screen.getByRole('tab', { name: 'Explorar' }));
    const text = /Cada mapa cuenta algo/;
    expect(screen.getAllByText(text)).toHaveLength(2);

    await fireEvent.press(screen.getByRole('radio', { name: 'Solo yo: reseña de La cartógrafa de tinta' }));

    expect(screen.getAllByText(text)).toHaveLength(1);
    expect(within(screen.getByRole('radio', { name: 'Solo yo: reseña de La cartógrafa de tinta' })).getByText('Solo yo')).toBeTruthy();
  });

});

describe('cubierta generada', () => {
  it('aumenta el punto de trama hacia la esquina', () => {
    expect(dotSize(6, 5)).toBeGreaterThan(dotSize(0, 0));
  });
});
