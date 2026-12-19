import { h, clamp } from '../../utils/helpers.js';
import { ELEMENTS, search } from '../../data/elements.js';
import { CATEGORIES } from '../../data/categories.js';
import { openElementDetail } from '../../components/periodic-table/element-detail.js';
import { storage } from '../../services/storage.js';

export const title = 'Periodensystem';
export function render(root) {
  let dispose3d = null;
  let zoom = storage.get('pt-zoom', 1), compact = storage.get('pt-compact', false), cat = null, query = '';
  const grid = h('div', { class: 'pt', role: 'grid', 'aria-label': 'Periodensystem der Elemente' });
  const tiles = new Map();
  for (const e of ELEMENTS) {
    const t = h('button', { class: 'tile', 'data-cat': e.category, 'data-pred': e.categoryStatus === 'vorhergesagt' ? '1' : null, style: `grid-column:${e.col};grid-row:${e.row}`,
      'aria-label': `${e.de}, ${e.symbol}, Ordnungszahl ${e.z}`, 'data-z': e.z, onClick: () => openElementDetail(e) },
      h('span', { class: 'z' }, e.z), h('span', { class: 'sy' }, e.symbol), h('span', { class: 'nm' }, e.de));
    t.dataset.row = e.row; t.dataset.col = e.col; tiles.set(e.z, t); grid.append(t);
  }
  grid.append(h('div', { class: 'tile ph', 'aria-hidden': 'true', style: 'grid-column:3;grid-row:6' }, '57–71'), h('div', { class: 'tile ph', 'aria-hidden': 'true', style: 'grid-column:3;grid-row:7' }, '89–103'));

  const status = h('p', { class: 'sr-only', 'aria-live': 'polite' });
  const apply = () => {
    grid.style.setProperty('--zoom', zoom); grid.classList.toggle('compact', compact);
    const hits = new Set(search(query).filter((e) => !cat || e.category === cat).map((e) => e.z));
    tiles.forEach((t, z) => t.classList.toggle('dim', !hits.has(z)));
    status.textContent = `${hits.size} von 118 Elementen sichtbar`;
  };
  const setZoom = (z) => { zoom = clamp(+z.toFixed(2), .5, 2); storage.set('pt-zoom', zoom); apply(); };
  const input = h('input', { class: 'pt-search', type: 'search', placeholder: 'Element, Symbol oder Ordnungszahl suchen …', 'aria-label': 'Elemente suchen', onInput: (e) => { query = e.target.value; apply(); } });
  const compactBtn = h('button', { class: 'icon-btn', 'aria-label': 'Kompakte Ansicht', 'aria-pressed': compact, title: 'Kompakt', onClick: (e) => { compact = !compact; storage.set('pt-compact', compact); e.currentTarget.setAttribute('aria-pressed', compact); apply(); } }, '▫');
  const scroll = h('div', { class: 'pt-scroll', tabindex: '-1' }, grid);
  const fsBtn = document.fullscreenEnabled ? h('button', { class: 'icon-btn', 'aria-label': 'Vollbild', title: 'Vollbild', onClick: () => (document.fullscreenElement ? document.exitFullscreen() : scroll.requestFullscreen()) }, '⤢') : null;
  const tip = h('span', { class: 'gl-tip' });
  const stage = h('div', { class: 'gl-stage glass tall', 'data-glass': 'clear', hidden: true }, tip);
  const legendEl = () => root.querySelector('.legend');
  const view3d = h('button', { class: 'chip', 'aria-pressed': 'false', onClick: async (e) => {
    const on = e.currentTarget.getAttribute('aria-pressed') !== 'true'; e.currentTarget.setAttribute('aria-pressed', on); e.currentTarget.textContent = on ? '2D-Ansicht' : '3D-Ansicht';
    dispose3d?.(); dispose3d = null; stage.hidden = !on; scroll.hidden = on; legendEl().hidden = on;
    if (on) { const { mountTable3D } = await import('../../three/table3d.js'); if (stage.hidden) return; const t = mountTable3D(stage, { onSelect: openElementDetail, label: tip }); if (!t) { stage.append(h('p', { class: 'note gl-fallback' }, 'WebGL wird auf diesem Gerät nicht unterstützt.')); return; } dispose3d = t.dispose; }
  } }, '3D-Ansicht');
  const chips = Object.entries(CATEGORIES).map(([k, label]) => {
    const c = h('button', { class: 'chip', 'aria-pressed': 'false', 'data-cat': k, onClick: () => { cat = cat === k ? null : k; chips.forEach((x) => x.setAttribute('aria-pressed', x.dataset.cat === cat)); apply(); } }, h('span', { class: 'sw', 'data-cat': k }), label);
    return c;
  });

  scroll.addEventListener('wheel', (e) => { if (e.ctrlKey) { e.preventDefault(); setZoom(zoom - e.deltaY * .004); } }, { passive: false });
  grid.addEventListener('keydown', (e) => {
    const d = { ArrowRight: [0, 1], ArrowLeft: [0, -1], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[e.key];
    const cur = e.target.closest('.tile'); if (!d || !cur) return;
    e.preventDefault();
    let r = +cur.dataset.row, c = +cur.dataset.col;
    for (let i = 0; i < 20; i++) {
      r += d[0]; c += d[1];
      const t = [...tiles.values()].find((x) => +x.dataset.row === r && +x.dataset.col === c);
      if (t) { t.focus(); t.scrollIntoView({ block: 'nearest', inline: 'nearest' }); return; }
      if (r < 1 || r > 10 || c < 1 || c > 18) return;
    }
  });
  root.append(
    h('div', { class: 'pt-head' }, h('span', { class: 'eyebrow' }, 'Interaktiv'), h('h1', {}, 'Periodensystem'),
      h('p', { class: 'lede' }, 'Wähle ein Element für Details. Kategorien erkennst du an Graustufen und Mustern; gestrichelte Kacheln sind Elemente mit nur vorhergesagter Einordnung.')),
    h('div', { class: 'pt-toolbar glass', 'data-glass': 'elevated', role: 'toolbar', 'aria-label': 'Werkzeuge' }, input,
      h('button', { class: 'icon-btn', 'aria-label': 'Verkleinern', onClick: () => setZoom(zoom - .15) }, '−'),
      h('button', { class: 'icon-btn', 'aria-label': 'Zoom zurücksetzen', onClick: () => setZoom(1) }, '1×'),
      h('button', { class: 'icon-btn', 'aria-label': 'Vergrößern', onClick: () => setZoom(zoom + .15) }, '+'), compactBtn, fsBtn, view3d),
    h('div', { class: 'legend', role: 'group', 'aria-label': 'Kategorien filtern' }, chips), status, scroll, stage);
  apply();
  return () => dispose3d?.();
}
