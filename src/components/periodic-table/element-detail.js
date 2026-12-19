import { h } from '../../utils/helpers.js';
import { openModal } from '../modals/modal.js';
import { CATEGORIES } from '../../data/categories.js';
import { ELEMENTS, byZ } from '../../data/elements.js';

const fmt = (n) => String(n).replace('.', ',');
export function openElementDetail(el) {
  const prop = (k, v, sub) => h('div', { class: 'prop' }, h('dt', {}, k), h('dd', {}, v, sub && h('small', {}, sub)));
  const body = h('div', {},
    h('div', { class: 'detail-z' }, `Ordnungszahl ${el.z}`),
    h('div', { class: 'detail-sym' }, el.symbol),
    h('h2', {}, el.de), h('p', { class: 'lede' }, el.en),
    h('dl', { class: 'props' },
      prop('Atommasse', `${fmt(el.mass)} u`, el.massKind === 'isotop' ? 'Massenzahl des stabilsten Isotops' : 'Standard-Atomgewicht (IUPAC, gerundet)'),
      prop('Kategorie', CATEGORIES[el.category], el.categoryStatus === 'vorhergesagt' ? 'vorhergesagt, nicht gesichert' : 'bekannt'),
      prop('Periode', el.period), prop('Gruppe', el.group ?? 'f-Block (keine Hauptgruppe)'),
      prop('Aggregatzustand (Raumtemp.)', el.state === 'unbekannt' ? 'nicht verfügbar' : el.state, el.state === 'unbekannt' ? 'experimentell nicht bestimmt' : 'bekannt'),
      prop('Block', el.block + '-Block')),
    h('p', { class: 'note' }, 'Dichte, Schmelz-/Siedepunkt, Elektronenkonfiguration, Entdeckung und weitere Profildaten folgen in späteren Stufen – sie werden erst angezeigt, wenn sie geprüft vorliegen.'),
    h('a', { class: 'btn btn-solid', style: 'margin-top:1rem', href: `#/labor?t=atom&e=${el.z}`, onClick: () => api?.close() }, 'Im 3D-Atom ansehen'),
    h('div', { class: 'detail-nav' },
      h('button', { class: 'btn glass', 'data-glass': 'interactive', disabled: el.z === 1, onClick: () => openElementDetail(byZ(el.z - 1)) }, '← Vorheriges'),
      h('button', { class: 'btn glass', 'data-glass': 'interactive', disabled: el.z === ELEMENTS.length, onClick: () => openElementDetail(byZ(el.z + 1)) }, 'Nächstes →')));
  const api = openModal(body, `${el.de} (${el.symbol})`);
  return api;
}
