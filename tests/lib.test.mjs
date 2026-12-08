import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

import { cn } from '../src/lib/utils.js';
import {
  CONTACT_PATH,
  getActiveMenuId,
  isAtlusPath,
  isForcedDark,
  menuItems,
  setActiveMenuId,
} from '../src/lib/atlus.js';
import { QUICK_PATH, sections } from '../src/lib/sections.js';
import { translations } from '../src/lib/translations.js';
import { disposeObject, hash, smooth } from '../src/three/utils.js';

function collectLeafKeys(obj, prefix = '') {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return [prefix];
  }
  return Object.keys(obj).flatMap((key) =>
    collectLeafKeys(obj[key], prefix ? `${prefix}.${key}` : key),
  );
}

test('cn merges conditional and conflicting Tailwind classes', () => {
  assert.equal(cn('px-2 py-1', false && 'hidden', 'px-4'), 'py-1 px-4');
});

test('atlus route helpers classify screen and dark-mode paths', () => {
  assert.equal(isAtlusPath('/'), true);
  assert.equal(isAtlusPath('/about'), true);
  assert.equal(isAtlusPath('/work'), true);
  assert.equal(isAtlusPath('/stack'), true);
  assert.equal(isAtlusPath('/career'), true);
  assert.equal(isAtlusPath('/quick'), false);
  assert.equal(isAtlusPath('/lab'), false);
  assert.equal(isAtlusPath(CONTACT_PATH), false);

  assert.equal(isForcedDark('/', 'light'), true);
  assert.equal(isForcedDark('/about', 'light'), true);
  assert.equal(isForcedDark('/quick', 'dark'), false);
});

test('active menu state survives unavailable sessionStorage', () => {
  const original = globalThis.sessionStorage;
  try {
    Object.defineProperty(globalThis, 'sessionStorage', {
      configurable: true,
      get() {
        throw new Error('SecurityError');
      },
    });
    assert.equal(getActiveMenuId(), menuItems[0].id);
    setActiveMenuId('stack');
    assert.equal(getActiveMenuId(), 'stack');
  } finally {
    Object.defineProperty(globalThis, 'sessionStorage', {
      configurable: true,
      value: original,
    });
    setActiveMenuId(menuItems[0].id);
  }
});

test('sections metadata has unique ids and sequential numbering', () => {
  assert.equal(QUICK_PATH, '/quick');
  const ids = sections.map((section) => section.id);
  assert.equal(new Set(ids).size, ids.length);
  sections.forEach((section, index) => {
    assert.equal(section.number, String(index + 1).padStart(2, '0'));
  });
});

test('DE and EN translations maintain complete key parity', () => {
  const deKeys = new Set(collectLeafKeys(translations.de));
  const enKeys = new Set(collectLeafKeys(translations.en));

  const onlyInDe = [...deKeys].filter((k) => !enKeys.has(k));
  const onlyInEn = [...enKeys].filter((k) => !deKeys.has(k));

  assert.deepEqual(onlyInDe, []);
  assert.deepEqual(onlyInEn, []);
  assert.ok(deKeys.size > 100);
});

test('three utils math helpers are deterministic and bounded', () => {
  assert.equal(smooth(0), 0);
  assert.equal(smooth(0.5), 0.5);
  assert.equal(smooth(1), 1);

  const sample = hash(42);
  assert.equal(sample, hash(42));
  assert.ok(sample >= 0 && sample < 1);
});

test('disposeObject disposes geometries, materials, and all PBR texture maps', () => {
  const disposed = [];
  const track = (name) => ({ dispose: () => disposed.push(name) });

  const mesh = new THREE.Mesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshStandardMaterial(),
  );
  mesh.geometry.dispose = () => disposed.push('geometry');
  mesh.material.dispose = () => disposed.push('material');
  mesh.material.map = track('map');
  mesh.material.normalMap = track('normalMap');
  mesh.material.roughnessMap = track('roughnessMap');
  mesh.material.emissiveMap = track('emissiveMap');

  const group = new THREE.Group();
  group.add(mesh);
  disposeObject(group);

  assert.deepEqual(
    disposed.sort(),
    ['emissiveMap', 'geometry', 'map', 'material', 'normalMap', 'roughnessMap'].sort(),
  );
});
