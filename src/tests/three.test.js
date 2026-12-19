import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import { electronConfig, nucleonCounts, createAtom } from '../three/atom.js';
import { MOLECULES } from '../three/molecules.js';
import { byZ } from '../data/elements.js';

describe('Atommodell', () => {
  it('Schalenbesetzung folgt dem Aufbau-Prinzip', () => {
    expect(electronConfig(1).shells).toEqual([1]); expect(electronConfig(10).shells).toEqual([2, 8]);
    expect(electronConfig(26).shells).toEqual([2, 8, 14, 2]); expect(electronConfig(79).shells.reduce((a, b) => a + b)).toBe(79);
    expect(electronConfig(118).shells).toEqual([2, 8, 18, 32, 32, 18, 8]); expect(electronConfig(6).text).toBe('1s² 2s² 2p²');
    for (let z = 1; z <= 118; z++) expect(electronConfig(z).shells.reduce((a, b) => a + b, 0)).toBe(z);
  });
  it('Nukleonen: Protonen = Z, Neutronen aus gerundeter Masse', () => {
    expect(nucleonCounts(byZ(6))).toMatchObject({ protons: 6, neutrons: 6 }); expect(nucleonCounts(byZ(79)).neutrons).toBe(118);
  });
  it('erzeugt je Element genau Z Elektronen und Protonen im Kern', () => {
    for (const z of [1, 6, 26, 118]) {
      const viewer = { scene: new THREE.Scene(), p: { seg: 12 } }, a = createAtom(viewer, byZ(z));
      const meshes = []; viewer.scene.traverse((o) => o.isMesh && meshes.push(o));
      const white = meshes.filter((m) => m.material.emissiveIntensity === 0.6).length, p = meshes.filter((m) => m.material.color.getHex() === 0xf2f2f2).length;
      expect(white).toBe(z); expect(p).toBe(a.shown.protons); expect(meshes.length).toBeLessThan(260); a.dispose();
    }
  });
});
describe('Moleküle', () => {
  const dist = (m, i, j) => Math.hypot(...[1, 2, 3].map((k) => m.atoms[i][k] - m.atoms[j][k]));
  const angle = (m, c, a, b) => { const v = (i) => [1, 2, 3].map((k) => m.atoms[i][k] - m.atoms[c][k]), u = v(a), w = v(b), d = u.reduce((s, x, i) => s + x * w[i], 0); return (Math.acos(d / (Math.hypot(...u) * Math.hypot(...w))) * 180) / Math.PI; };
  const get = (id) => MOLECULES.find((m) => m.id === id);
  it('Winkel und Bindungslängen entsprechen Literaturwerten', () => {
    expect(angle(get('h2o'), 0, 1, 2)).toBeCloseTo(104.52, 1); expect(dist(get('h2o'), 0, 1)).toBeCloseTo(0.957, 3);
    expect(angle(get('co2'), 0, 1, 2)).toBeCloseTo(180, 5); expect(dist(get('co2'), 0, 1)).toBeCloseTo(1.16, 3);
    expect(angle(get('ch4'), 0, 1, 2)).toBeCloseTo(109.47, 1); expect(dist(get('ch4'), 0, 1)).toBeCloseTo(1.087, 3);
    expect(angle(get('nh3'), 0, 1, 2)).toBeCloseTo(107.8, 1); expect(dist(get('nh3'), 0, 1)).toBeCloseTo(1.012, 3);
    expect(angle(get('c2h4'), 2, 3, 0) ).toBeGreaterThan(0); expect(dist(get('c2h4'), 0, 1)).toBeCloseTo(1.339, 3);
    expect(angle(get('c2h4'), 0, 2, 3)).toBeCloseTo(117.4, 0);
  });
  it('Atomzahl passt zur Summenformel, Valenzen stimmen', () => {
    const val = { H: 1, C: 4, N: 3, O: 2 };
    for (const m of MOLECULES) {
      const sum = Object.fromEntries(m.atoms.map((_, i) => [i, 0])); m.bonds.forEach(([i, j, o]) => { sum[i] += o; sum[j] += o; });
      m.atoms.forEach(([s], i) => expect(sum[i], `${m.id} Atom ${i}`).toBe(val[s]));
    }
    expect(get('h2o').atoms.map((a) => a[0]).sort().join('')).toBe('HHO');
  });
});
