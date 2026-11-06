import { fireEvent, render, screen } from '@testing-library/react-native';

import LibraryScreen from '@/app/biblioteca';
import HomeScreen from '@/app/index';
import { dotSize } from '@/components/generated-cover';
import { demoOwnedCopies, demoReadings, demoWorks, IS_DEMO_DATA } from '@/data/demo';
import { strings } from '@/i18n/es';

describe('datos de demostración', () => {
  it('están marcados como demo y se muestran como tales', async () => {
    expect(IS_DEMO_DATA).toBe(true);
    await render(<HomeScreen />);
    expect(screen.getByText(strings.demo)).toBeTruthy();
  });

  it('todas las referencias apuntan a obras existentes', () => {
    const ids = new Set(demoWorks.map((work) => work.id));
    for (const { workId } of [...demoReadings, ...demoOwnedCopies]) {
      expect(ids.has(workId)).toBe(true);
    }
  });

  it('incluyen obras leídas sin ejemplar y ejemplares sin leer', () => {
    const read = new Set(demoReadings.map((entry) => entry.workId));
    const owned = new Set(demoOwnedCopies.map((copy) => copy.workId));
    expect([...read].some((id) => !owned.has(id))).toBe(true);
    expect([...owned].some((id) => !read.has(id))).toBe(true);
  });
});

describe('Biblioteca', () => {
  it('separa lecturas de ejemplares', async () => {
    await render(<LibraryScreen />);
    expect(screen.getByText('Mareas de óxido')).toBeTruthy();
    expect(screen.queryByText('Capitana Vértigo')).toBeNull();

    await fireEvent.press(screen.getByRole('tab', { name: strings.library.owned }));

    expect(screen.getByText('Capitana Vértigo')).toBeTruthy();
    expect(screen.queryByText('Mareas de óxido')).toBeNull();
  });
});

describe('cubierta generada', () => {
  it('aumenta el punto de trama hacia la esquina', () => {
    expect(dotSize(6, 5)).toBeGreaterThan(dotSize(0, 0));
  });
});
