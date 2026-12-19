import { THREE, clearGroup } from './engine.js';

const ORDER = [[1, 's'], [2, 's'], [2, 'p'], [3, 's'], [3, 'p'], [4, 's'], [3, 'd'], [4, 'p'], [5, 's'], [4, 'd'], [5, 'p'], [6, 's'], [4, 'f'], [5, 'd'], [6, 'p'], [7, 's'], [5, 'f'], [6, 'd'], [7, 'p']];
const CAP = { s: 2, p: 6, d: 10, f: 14 };
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
/** Aufbau-Prinzip (Madelung). Bekannte Ausnahmen (z. B. Cr, Cu) sind NICHT berücksichtigt. */
export function electronConfig(z) {
  let left = z; const orbitals = [];
  for (const [n, l] of ORDER) { if (left <= 0) break; const c = Math.min(CAP[l], left); orbitals.push({ n, l, c }); left -= c; }
  const shells = []; orbitals.forEach(({ n, c }) => { shells[n - 1] = (shells[n - 1] || 0) + c; });
  return { orbitals, shells: shells.map((x) => x || 0), text: orbitals.map(({ n, l, c }) => `${n}${l}${String(c).split('').map((d) => SUP[d]).join('')}`).join(' ') };
}
export function nucleonCounts(el) {
  const massNumber = Math.round(el.mass), neutrons = Math.max(0, massNumber - el.z);
  return { protons: el.z, neutrons, massNumber };
}
const MAX_NUCLEONS = 90;

export function createAtom(viewer, el) {
  const { seg } = viewer.p;
  const root = new THREE.Group(); viewer.scene.add(root);
  const { protons, neutrons } = nucleonCounts(el), total = protons + neutrons;
  const scale = total > MAX_NUCLEONS ? MAX_NUCLEONS / total : 1;
  const nP = Math.max(1, Math.round(protons * scale)), nN = Math.round(neutrons * scale), n = nP + nN;
  const nr = 0.16, R = nr * Math.cbrt(n) * 1.55;
  const geo = new THREE.SphereGeometry(nr, seg, Math.max(8, seg / 2));
  const matP = new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.35, metalness: 0.1 });
  const matN = new THREE.MeshStandardMaterial({ color: 0x4a4a4e, roughness: 0.45, metalness: 0.15 });
  const nucleus = new THREE.Group(); root.add(nucleus);
  const golden = Math.PI * (3 - Math.sqrt(5)); 
  for (let i = 0; i < n; i++) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / n), th = golden * i, rr = n === 1 ? 0 : R * Math.cbrt((i + 0.5) / n);
    const isP = Math.floor(((i + 1) * nP) / n) > Math.floor((i * nP) / n);
    const m = new THREE.Mesh(geo, isP ? matP : matN);
    m.position.set(rr * Math.sin(phi) * Math.cos(th), rr * Math.cos(phi), rr * Math.sin(phi) * Math.sin(th)); nucleus.add(m);
  }
  const { shells } = electronConfig(el.z);
  const eGeo = new THREE.SphereGeometry(0.075, Math.max(8, seg / 2), 8), eMat = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.6, roughness: 0.2 });
  const lineMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.16 });
  const electrons = []; let maxR = R;
  shells.forEach((count, k) => {
    if (!count) return;
    const r = R + 0.75 + k * 0.62; maxR = r;
    const rings = Math.ceil(count / 8), omega = 1.5 / Math.sqrt(k + 1);
    for (let g = 0; g < rings; g++) {
      const cnt = Math.floor(count / rings) + (g < count % rings ? 1 : 0); if (!cnt) continue;
      const ring = new THREE.Group(); ring.rotation.set(0.5 + g * 0.9 + k * 0.35, g * 1.1 + k * 0.5, 0); root.add(ring);
      const pts = Array.from({ length: 65 }, (_, i) => new THREE.Vector3(Math.cos((i / 64) * Math.PI * 2) * r, 0, Math.sin((i / 64) * Math.PI * 2) * r));
      ring.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), lineMat));
      for (let i = 0; i < cnt; i++) { const m = new THREE.Mesh(eGeo, eMat); ring.add(m); electrons.push({ m, r, a: (i / cnt) * Math.PI * 2 + g, w: omega * (g % 2 ? -1 : 1) }); }
    }
  });
  const place = (e) => e.m.position.set(Math.cos(e.a) * e.r, 0, Math.sin(e.a) * e.r);
  electrons.forEach(place);
  return {
    radius: maxR, shown: { protons: nP, neutrons: nN, scaled: scale < 1 },
    update(dt) { nucleus.rotation.y += dt * 0.25; for (const e of electrons) { e.a += e.w * dt; place(e); } },
    dispose() { viewer.scene.remove(root); clearGroup(root); geo.dispose(); eGeo.dispose(); },
  };
}
