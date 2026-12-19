import { THREE, createViewer, webglAvailable } from './engine.js';
import { ELEMENTS } from '../data/elements.js';

const SHADE = { alkali: 70, erdalkali: 62, uebergang: 52, postuebergang: 44, halbmetall: 78, nichtmetall: 36, halogen: 56, edelgas: 30, lanthanoid: 84, actinoid: 94 };
function tileTexture(e, size) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'), k = size / 128;
  const l = SHADE[e.category]; g.fillStyle = `rgb(${l},${l},${l + 4})`; g.fillRect(0, 0, size, size);
  g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3 * k; if (e.categoryStatus === 'vorhergesagt') g.setLineDash([8 * k, 6 * k]); g.strokeRect(3 * k, 3 * k, size - 6 * k, size - 6 * k);
  g.fillStyle = '#f5f5f7'; g.textAlign = 'center'; g.font = `600 ${22 * k}px ui-monospace,monospace`; g.textAlign = 'left'; g.fillText(e.z, 10 * k, 28 * k);
  g.textAlign = 'center'; g.font = `700 ${58 * k}px -apple-system,Helvetica,Arial,sans-serif`; g.fillText(e.symbol, 64 * k, 84 * k);
  g.font = `500 ${15 * k}px -apple-system,Helvetica,Arial,sans-serif`; g.fillText(e.de.length > 12 ? e.de.slice(0, 11) + '…' : e.de, 64 * k, 112 * k);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
export function mountTable3D(container, { onSelect, label }) {
  if (!webglAvailable()) return null;
  const tiles = []; let hover = null;
  const viewer = createViewer(container, { fov: 40, active: () => tiles.some((t) => Math.abs(t.mesh.position.z - t.tz) > 0.005) , onTick: (dt) => {
    for (const t of tiles) { t.mesh.position.z += (t.tz - t.mesh.position.z) * Math.min(1, dt * 12 + 0.02); t.mesh.scale.setScalar(1 + (t.tz > 0 ? 0.08 : 0)); }
  } });
  viewer.playing = false;
  const side = new THREE.MeshStandardMaterial({ color: 0x1b1b1e, roughness: 0.6 });
  const geo = new THREE.BoxGeometry(0.92, 0.92, 0.18);
  const group = new THREE.Group(); viewer.scene.add(group);
  for (const e of ELEMENTS) {
    const front = new THREE.MeshStandardMaterial({ map: tileTexture(e, viewer.p.tex), roughness: 0.45, metalness: 0.1 });
    const m = new THREE.Mesh(geo, [side, side, side, side, front, side]);
    m.position.set(e.col - 9.5, -(e.row + (e.row > 7 ? 0.6 : 0)) + 5, 0); m.userData.el = e; group.add(m); tiles.push({ mesh: m, tz: 0, el: e });
  }
  viewer.camera.position.set(0, -0.6, 24); viewer.controls.target.set(0, -0.6, 0);
  viewer.controls.minDistance = 6; viewer.controls.maxDistance = 45; viewer.controls.screenSpacePanning = true; viewer.controls.update();
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(), tip = label; let down = null;
  const pick = (ev) => {
    const r = viewer.renderer.domElement.getBoundingClientRect(); ptr.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, viewer.camera); return ray.intersectObjects(group.children, false)[0]?.object.userData.el || null;
  };
  const el = viewer.renderer.domElement;
  const move = (ev) => {
    if (ev.pointerType === 'touch') return; const e = pick(ev); if (e === hover) return; hover = e;
    tiles.forEach((t) => (t.tz = t.el === e ? 0.6 : 0)); el.style.cursor = e ? 'pointer' : 'grab';
    tip.textContent = e ? `${e.z} · ${e.symbol} · ${e.de}` : ''; viewer.kick();
  };
  const dn = (ev) => { down = [ev.clientX, ev.clientY]; };
  const up = (ev) => { if (down && Math.hypot(ev.clientX - down[0], ev.clientY - down[1]) < 6) { const e = pick(ev); if (e) onSelect(e); } down = null; };
  el.addEventListener('pointermove', move); el.addEventListener('pointerdown', dn); el.addEventListener('pointerup', up);
  return { reset() { viewer.camera.position.set(0, -0.6, 24); viewer.controls.target.set(0, -0.6, 0); viewer.controls.update(); viewer.kick(); }, dispose: () => viewer.dispose() };
}
