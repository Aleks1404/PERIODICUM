import { THREE, clearGroup } from './engine.js';

const rad = (d) => (d * Math.PI) / 180;
const ATOM = { H: { c: 0xf4f4f4, r: 0.32, v: 1.2 }, C: { c: 0x2b2b2e, r: 0.7, v: 1.7 }, N: { c: 0x8c8c92, r: 0.65, v: 1.55 }, O: { c: 0xd2d2d6, r: 0.6, v: 1.52 } };
function ammoniaH() { // N–H 1,012 Å, H–N–H 107,8°
  const cosA = Math.cos(rad(107.8)), c2 = (cosA + 0.5) / 1.5, ca = Math.sqrt(c2), sa = Math.sqrt(1 - c2), d = 1.012;
  return [0, 1, 2].map((i) => [d * sa * Math.cos(rad(120 * i)), -d * ca, d * sa * Math.sin(rad(120 * i))]);
}
const t = 1.087 / Math.sqrt(3);
const w = 0.9572, wa = rad(104.52 / 2), eC = 0.6695, hx = eC + 1.087 * Math.cos(rad(180 - 121.3)), hy = 1.087 * Math.sin(rad(180 - 121.3));
/** Koordinaten in Å (experimentelle Gleichgewichtsgeometrien); bonds: [i, j, Ordnung] */
export const MOLECULES = [
  { id: 'h2', name: 'Wasserstoff', formula: 'H₂', note: 'Einfachbindung, 74 pm', atoms: [['H', 0, 0, 0.37], ['H', 0, 0, -0.37]], bonds: [[0, 1, 1]] },
  { id: 'o2', name: 'Sauerstoff', formula: 'O₂', note: 'Doppelbindung, 121 pm', atoms: [['O', 0, 0, 0.604], ['O', 0, 0, -0.604]], bonds: [[0, 1, 2]] },
  { id: 'n2', name: 'Stickstoff', formula: 'N₂', note: 'Dreifachbindung, 110 pm', atoms: [['N', 0, 0, 0.549], ['N', 0, 0, -0.549]], bonds: [[0, 1, 3]] },
  { id: 'h2o', name: 'Wasser', formula: 'H₂O', note: 'gewinkelt, H–O–H 104,5°, O–H 95,7 pm', atoms: [['O', 0, 0, 0], ['H', w * Math.sin(wa), w * Math.cos(wa), 0], ['H', -w * Math.sin(wa), w * Math.cos(wa), 0]], bonds: [[0, 1, 1], [0, 2, 1]] },
  { id: 'co2', name: 'Kohlenstoffdioxid', formula: 'CO₂', note: 'linear, C=O 116 pm', atoms: [['C', 0, 0, 0], ['O', 1.16, 0, 0], ['O', -1.16, 0, 0]], bonds: [[0, 1, 2], [0, 2, 2]] },
  { id: 'nh3', name: 'Ammoniak', formula: 'NH₃', note: 'trigonal-pyramidal, H–N–H 107,8°', atoms: [['N', 0, 0, 0], ...ammoniaH().map((p) => ['H', ...p])], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1]] },
  { id: 'ch4', name: 'Methan', formula: 'CH₄', note: 'tetraedrisch, H–C–H 109,5°, C–H 108,7 pm', atoms: [['C', 0, 0, 0], ['H', t, t, t], ['H', t, -t, -t], ['H', -t, t, -t], ['H', -t, -t, t]], bonds: [[0, 1, 1], [0, 2, 1], [0, 3, 1], [0, 4, 1]] },
  { id: 'c2h4', name: 'Ethen', formula: 'C₂H₄', note: 'planar, C=C 133,9 pm, H–C–H ≈ 117°', atoms: [['C', eC, 0, 0], ['C', -eC, 0, 0], ['H', hx, hy, 0], ['H', hx, -hy, 0], ['H', -hx, hy, 0], ['H', -hx, -hy, 0]], bonds: [[0, 1, 2], [0, 2, 1], [0, 3, 1], [1, 4, 1], [1, 5, 1]] },
];

export function createMolecule(viewer, mol, mode = 'stick') {
  const root = new THREE.Group(); viewer.scene.add(root);
  const seg = Math.max(12, viewer.p.seg), meshes = [];
  const space = mode === 'space', up = new THREE.Vector3(0, 1, 0);
  const pos = mol.atoms.map((a) => new THREE.Vector3(a[1], a[2], a[3]));
  mol.atoms.forEach(([s], i) => {
    const a = ATOM[s], m = new THREE.Mesh(new THREE.SphereGeometry(space ? a.v * 0.62 : a.r * 0.62, seg, seg), new THREE.MeshStandardMaterial({ color: a.c, roughness: 0.35, metalness: 0.1, emissive: 0x000000 }));
    m.position.copy(pos[i]); m.userData = { index: i, symbol: s }; root.add(m); meshes.push(m);
  });
  if (!space) {
    const bondMat = new THREE.MeshStandardMaterial({ color: 0x9a9aa0, roughness: 0.4, metalness: 0.2 });
    for (const [i, j, order] of mol.bonds) {
      const a = pos[i], b = pos[j], dir = b.clone().sub(a), len = dir.length(), mid = a.clone().add(b).multiplyScalar(0.5);
      let perp = new THREE.Vector3(0, 0, 1).cross(dir); if (perp.lengthSq() < 1e-6) perp = new THREE.Vector3(1, 0, 0).cross(dir); perp.normalize();
      const off = order === 1 ? [0] : order === 2 ? [-0.11, 0.11] : [-0.18, 0, 0.18];
      for (const o of off) {
        const c = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, len, 12, 1), bondMat);
        c.position.copy(mid).addScaledVector(perp, o); c.quaternion.setFromUnitVectors(up, dir.clone().normalize()); root.add(c);
      }
    }
  }
  const box = new THREE.Box3().setFromObject(root), size = box.getSize(new THREE.Vector3()).length();
  return {
    meshes, extent: Math.max(2, size), box,
    select(i) { meshes.forEach((m, k) => m.material.emissive.setHex(k === i ? 0x555555 : 0x000000)); },
    dispose() { viewer.scene.remove(root); clearGroup(root); },
  };
}
