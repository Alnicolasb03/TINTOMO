import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  centre,
  talkbackStops,
  duplicateNames,
  findByName,
  offScreen,
  parseTree,
  pressables,
  smallTargets,
  spokenName,
  unnamed,
} from './tree.ts';

const dump = (...nodes: string[]) =>
  `<?xml version='1.0' encoding='UTF-8'?><hierarchy rotation="0">${nodes.join('')}</hierarchy>`;

const node = (attrs: Record<string, string>) =>
  `<node ${Object.entries(attrs).map(([k, v]) => `${k}="${v}"`).join(' ')} />`;

const BUTTON = {
  class: 'android.widget.Button',
  text: 'Guardar',
  'content-desc': '',
  clickable: 'true',
  enabled: 'true',
  bounds: '[0,0][300,150]',
};

test('lee los nodos con sus límites', () => {
  const nodes = parseTree(dump(node(BUTTON)));
  assert.equal(nodes.length, 1);
  assert.deepEqual(nodes[0]?.bounds, { left: 0, top: 0, right: 300, bottom: 150 });
  assert.equal(nodes[0]?.clickable, true);
});

test('descarta nodos sin límites, que no están en pantalla', () => {
  assert.equal(parseTree(dump('<node class="x" text="y" />')).length, 0);
});

test('deshace las entidades XML: el nombre anunciado es el de verdad', () => {
  const nodes = parseTree(dump(node({ ...BUTTON, text: 'Reseñas &amp; listas' })));
  assert.equal(spokenName(nodes[0]!), 'Reseñas & listas');
});

test('manda la descripción sobre el texto, como hace TalkBack', () => {
  const nodes = parseTree(dump(node({ ...BUTTON, 'content-desc': 'Guardar los cambios' })));
  assert.equal(spokenName(nodes[0]!), 'Guardar los cambios');
});

test('un pulsable sin texto ni descripción es un botón mudo', () => {
  const nodes = parseTree(dump(node({ ...BUTTON, text: '' }), node(BUTTON)));
  assert.equal(unnamed(nodes).length, 1);
});

test('lo deshabilitado no cuenta como pulsable', () => {
  const nodes = parseTree(dump(node({ ...BUTTON, enabled: 'false' })));
  assert.equal(pressables(nodes).length, 0);
});

test('detecta lo que queda fuera de la pantalla', () => {
  const nodes = parseTree(
    dump(node({ ...BUTTON, bounds: '[1100,10][1400,160]' }), node(BUTTON)),
  );
  const fuera = offScreen(nodes, { width: 1080, height: 2400 });
  assert.equal(fuera.length, 1);
  assert.equal(fuera[0]?.bounds.left, 1100);
});

const SCREEN = { width: 1080, height: 2400 };

test('mide el objetivo táctil en píxeles', () => {
  const nodes = parseTree(dump(node({ ...BUTTON, bounds: '[100,100][400,180]' })));
  assert.equal(smallTargets(nodes, 132, SCREEN).length, 1);
  assert.equal(smallTargets(nodes, 80, SCREEN).length, 0);
});

test('lo cortado por el borde de una lista no cuenta como pequeño', () => {
  // La fila asoma por debajo de la lista: se desplaza y se ve entera.
  const nodes = parseTree(
    dump(
      node({ class: 'android.widget.ScrollView', text: '', 'content-desc': '', clickable: 'false', enabled: 'true', scrollable: 'true', bounds: '[0,136][1080,2150]' }),
      node({ ...BUTTON, bounds: '[48,2100][1032,2150]' }),
    ),
  );
  assert.deepEqual(smallTargets(nodes, 132, SCREEN), []);
});

test('un pulsable pequeño en mitad de la pantalla sí se avisa', () => {
  const nodes = parseTree(
    dump(
      node({ class: 'android.widget.ScrollView', text: '', 'content-desc': '', clickable: 'false', enabled: 'true', scrollable: 'true', bounds: '[0,136][1080,2150]' }),
      node({ ...BUTTON, bounds: '[48,1000][349,1089]' }),
    ),
  );
  assert.equal(smallTargets(nodes, 132, SCREEN).length, 1);
});

test('avisa de dos pulsables que se anuncian igual', () => {
  const nodes = parseTree(dump(node(BUTTON), node(BUTTON), node({ ...BUTTON, text: 'Borrar' })));
  assert.deepEqual(duplicateNames(nodes), ['Guardar']);
});

test('encuentra una pestaña por su nombre y da su centro', () => {
  const nodes = parseTree(dump(node({ ...BUTTON, text: 'Explorar', bounds: '[200,2200][400,2400]' })));
  const found = findByName(nodes, 'Explorar');
  assert.ok(found);
  assert.deepEqual(centre(found), [300, 2300]);
});

test('no inventa un nodo que no está', () => {
  assert.equal(findByName(parseTree(dump(node(BUTTON))), 'Perfil'), null);
});

test('un grupo anunciado entero no deja parar en sus partes', () => {
  // Las cifras del perfil: el grupo dice «Leídas: 0»; el 0 y el rótulo ya no paran.
  const xml =
    '<hierarchy rotation="0">' +
    '<node class="android.view.View" text="" content-desc="Leídas: 0" clickable="false" enabled="true" focusable="true" bounds="[0,0][300,300]">' +
    '<node class="android.widget.TextView" text="0" content-desc="" clickable="false" enabled="true" focusable="false" bounds="[0,0][300,150]" />' +
    '<node class="android.widget.TextView" text="Leídas" content-desc="" clickable="false" enabled="true" focusable="false" bounds="[0,150][300,300]" />' +
    '</node>' +
    '<node class="android.widget.TextView" text="Tus cifras" content-desc="" clickable="false" enabled="true" focusable="false" bounds="[0,300][300,400]" />' +
    '</hierarchy>';
  const nodes = parseTree(xml);
  assert.equal(nodes.length, 4);
  assert.deepEqual(talkbackStops(nodes).map(spokenName), ['Leídas: 0', 'Tus cifras']);
});

test('cuenta bien el anidamiento aunque los nodos se cierren solos', () => {
  const xml =
    '<hierarchy rotation="0">' +
    '<node class="android.view.View" text="" content-desc="" clickable="false" enabled="true" focusable="false" bounds="[0,0][300,300]">' +
    '<node class="android.widget.TextView" text="Dentro" content-desc="" clickable="false" enabled="true" focusable="false" bounds="[0,0][300,150]" />' +
    '</node>' +
    '<node class="android.widget.TextView" text="Fuera" content-desc="" clickable="false" enabled="true" focusable="false" bounds="[0,300][300,400]" />' +
    '</hierarchy>';
  assert.deepEqual(parseTree(xml).map((node) => node.insideFocusable), [false, false, false]);
});
