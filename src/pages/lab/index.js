import { h, clamp } from '../../utils/helpers.js';
import { THREE, createViewer, webglAvailable } from '../../three/engine.js';
import { createAtom, electronConfig, nucleonCounts } from '../../three/atom.js';
import { MOLECULES, createMolecule } from '../../three/molecules.js';
import { ELEMENTS, byZ, bySymbol } from '../../data/elements.js';
import { params } from '../../app/router.js';

export const title = 'Labor';
const reduced = () => document.documentElement.dataset.motion !== 'full';

export function render(root) {
  const q = params(), tab = q.get('t') === 'molekuel' ? 'molekuel' : 'atom';
  const tabs = h('div', { class: 'seg', role: 'tablist' },
    [['atom', '3D-Atom'], ['molekuel', 'Moleküle']].map(([k, l]) => h('a', { class: 'chip', role: 'tab', 'aria-selected': String(tab === k), 'aria-pressed': String(tab === k), href: `#/labor?t=${k}` }, l)));
  const stage = h('div', { class: 'gl-stage glass', 'data-glass': 'clear' });
  const panel = h('aside', { class: 'gl-panel glass', 'data-glass': 'frosted', 'aria-live': 'polite' });
  const bar = h('div', { class: 'gl-bar glass', 'data-glass': 'frosted', role: 'toolbar' });
  root.append(h('div', { class: 'pt-head' }, h('span', { class: 'eyebrow' }, 'Labor'), h('h1', {}, tab === 'atom' ? '3D-Atommodell' : 'Molekülviewer'), tabs), bar, h('div', { class: 'gl-wrap' }, stage, panel));
  if (!webglAvailable()) { stage.append(h('p', { class: 'note gl-fallback' }, 'Dein Gerät oder Browser unterstützt WebGL nicht – die 3D-Ansicht ist nicht verfügbar. Das 2D-Periodensystem und das Quiz funktionieren weiterhin.')); return; }
  return tab === 'atom' ? atomTab(stage, panel, bar, clamp(parseInt(q.get('e')) || 6, 1, 118)) : moleculeTab(stage, panel, bar);
}

const btn = (label, fn, extra = {}) => h('button', { class: 'chip', onClick: fn, ...extra }, label);

function atomTab(stage, panel, bar, z0) {
  let el = byZ(z0), atom = null, trans = 0, dist = 10;
  const viewer = createViewer(stage, { onTick: (dt) => { atom?.update(dt); if (trans > 0) { trans = Math.max(0, trans - dt); const d = viewer.camera.position.length(); viewer.camera.position.setLength(d + (dist - d) * Math.min(1, dt * 6)); } }, active: () => trans > 0 });
  viewer.controls.minDistance = 3; viewer.controls.maxDistance = 60;
  viewer.playing = !reduced();
  const select = h('select', { class: 'pt-search sel', 'aria-label': 'Element wählen', onChange: (e) => set(byZ(+e.target.value)) }, ELEMENTS.map((e) => h('option', { value: e.z }, `${e.z} · ${e.symbol} · ${e.de}`)));
  const play = btn(viewer.playing ? 'Pause' : 'Abspielen', () => { viewer.setPlaying(!viewer.playing); play.textContent = viewer.playing ? 'Pause' : 'Abspielen'; });
  const speed = h('input', { class: 'range sp', type: 'range', min: 0.2, max: 3, step: 0.1, value: 1, 'aria-label': 'Animationsgeschwindigkeit', onInput: (e) => { viewer.speed = +e.target.value; viewer.kick(); } });
  bar.append(btn('‹', () => el.z > 1 && set(byZ(el.z - 1)), { 'aria-label': 'Vorheriges Element' }), select, btn('›', () => el.z < 118 && set(byZ(el.z + 1)), { 'aria-label': 'Nächstes Element' }), play, h('label', { class: 'sp-l' }, 'Tempo', speed), btn('Ansicht zurücksetzen', () => { viewer.controls.reset(); viewer.camera.position.set(0, 0, dist); viewer.controls.update(); viewer.kick(); }));
  function set(e) {
    atom?.dispose(); el = e; atom = createAtom(viewer, e); dist = Math.max(7, atom.radius * 3.1); trans = 1; select.value = e.z;
    if (!viewer.camera.userData.init) { viewer.camera.position.set(0, 0, dist); viewer.camera.userData.init = true; }
    const { shells, text } = electronConfig(e.z), n = nucleonCounts(e);
    panel.replaceChildren(h('div', { class: 'detail-z' }, `Ordnungszahl ${e.z}`), h('div', { class: 'detail-sym', style: 'font-size:4rem' }, e.symbol), h('h2', {}, e.de),
      h('dl', { class: 'props one' },
        [['Protonen', n.protons], ['Neutronen (gerundet)', n.neutrons], ['Elektronen', e.z], ['Schalen (K, L, M …)', shells.filter(Boolean).join(' · ')], ['Konfiguration', text]].map(([k, v]) => h('div', { class: 'prop' }, h('dt', {}, k), h('dd', {}, v)))),
      h('p', { class: 'note' }, 'Vereinfachtes Schalenmodell: Elektronen verteilt nach dem Aufbau-Prinzip (Ausnahmen wie Cr oder Cu nicht berücksichtigt), Neutronenzahl aus der gerundeten Atommasse. In Wirklichkeit gibt es keine festen Bahnen, sondern Orbitale.'),
      atom.shown.scaled && h('p', { class: 'note' }, `Der Kern zeigt aus Leistungsgründen nur ${atom.shown.protons + atom.shown.neutrons} Kugeln im gleichen Verhältnis.`),
      h('p', { class: 'note' }, 'Ziehen: drehen · Scrollen/Pinch: zoomen · Zwei Finger/Rechtsklick: verschieben. Hell = Protonen, dunkel = Neutronen.'));
    viewer.kick();
  }
  set(el);
  return () => { atom?.dispose(); viewer.dispose(); };
}

function moleculeTab(stage, panel, bar) {
  let mol = MOLECULES[3], mode = 'stick', m = null, sel = -1, auto = !reduced();
  const viewer = createViewer(stage, { fov: 40, onTick: () => {} });
  viewer.controls.autoRotate = auto; viewer.controls.autoRotateSpeed = 1.6; viewer.playing = auto; viewer.controls.minDistance = 2; viewer.controls.maxDistance = 30;
  const chips = MOLECULES.map((x) => btn(`${x.formula}`, () => set(x), { 'aria-label': x.name, 'aria-pressed': 'false' }));
  const modeBtn = btn('Kalottenmodell', () => { mode = mode === 'stick' ? 'space' : 'stick'; modeBtn.textContent = mode === 'stick' ? 'Kalottenmodell' : 'Kugel-Stab-Modell'; set(mol); });
  const autoBtn = btn(auto ? 'Rotation stoppen' : 'Rotation starten', () => { auto = !auto; viewer.controls.autoRotate = auto; viewer.setPlaying(auto); autoBtn.textContent = auto ? 'Rotation stoppen' : 'Rotation starten'; });
  bar.append(h('div', { class: 'seg' }, chips), modeBtn, autoBtn);
  function info() {
    const a = sel >= 0 ? mol.atoms[sel][0] : null, e = a ? bySymbol(a) : null;
    panel.replaceChildren(h('span', { class: 'eyebrow' }, 'Molekül'), h('h2', {}, mol.name), h('div', { class: 'detail-sym', style: 'font-size:3.2rem' }, mol.formula),
      h('p', { class: 'note' }, mol.note), h('p', { class: 'note' }, `${mol.atoms.length} Atome · ${mol.bonds.length} Bindungen · Geometrien: experimentelle Gleichgewichtswerte, gerundet.`),
      h('div', { class: 'prop' }, h('dt', {}, 'Ausgewähltes Atom'), h('dd', {}, e ? `${e.de} (${e.symbol}), Z = ${e.z}` : 'Atom antippen')),
      h('p', { class: 'note' }, 'Grau-Abstufungen: H hell, O silber, N mittel, C dunkel. Doppel- und Dreifachbindungen sind als parallele Stäbe dargestellt.'));
  }
  function set(x) {
    m?.dispose(); mol = x; sel = -1; m = createMolecule(viewer, x, mode);
    chips.forEach((c, i) => c.setAttribute('aria-pressed', String(MOLECULES[i] === x)));
    viewer.controls.target.set(0, 0, 0); viewer.camera.position.set(0, 0, m.extent * 1.9 + 3); viewer.controls.update(); info(); viewer.kick();
  }
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let down = null;
  const cv = viewer.renderer.domElement;
  cv.addEventListener('pointerdown', (e) => { down = [e.clientX, e.clientY]; });
  cv.addEventListener('pointerup', (e) => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return; down = null;
    const r = cv.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, viewer.camera); const hit = ray.intersectObjects(m.meshes, false)[0];
    sel = hit ? hit.object.userData.index : -1; m.select(sel); info(); viewer.kick();
  });
  set(mol);
  return () => { m?.dispose(); viewer.dispose(); };
}
