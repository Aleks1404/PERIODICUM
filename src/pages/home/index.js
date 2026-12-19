import { h } from '../../utils/helpers.js';
import { ELEMENTS, elementOfTheDay, byZ } from '../../data/elements.js';
import { CATEGORIES } from '../../data/categories.js';
import { openElementDetail } from '../../components/periodic-table/element-detail.js';

const SHADE = { alkali: .3, erdalkali: .22, uebergang: .14, postuebergang: .08, halbmetall: .18, nichtmetall: .04, halogen: .1, edelgas: .02, lanthanoid: .26, actinoid: .34 };
export const title = 'Startseite';
export function render(root) {
  const eod = elementOfTheDay();
  const mini = h('div', { class: 'mini-pt', role: 'group', 'aria-label': 'Periodensystem-Übersicht' },
    ELEMENTS.map((e) => h('button', { 'aria-label': `${e.de} (${e.symbol})`, style: `grid-column:${e.col};grid-row:${e.row};--s:${SHADE[e.category]}`, onClick: () => openElementDetail(e) })));
  mini.style.gridTemplateRows = 'repeat(7,1fr) .5fr repeat(2,1fr)';
  const random = () => openElementDetail(byZ(1 + Math.floor(Math.random() * 118)));
  root.append(
    h('section', { class: 'hero' },
      h('span', { class: 'eyebrow' }, 'PERIODICUM'),
      h('h1', {}, 'Das Periodensystem verstehen. ', h('em', {}, 'Element für Element.')),
      h('p', { class: 'lede' }, 'Alle 118 Elemente in einem interaktiven Periodensystem – mit durchsuchbaren Daten, klaren Kategorien und einem Design, das sich wie ein Messinstrument anfühlt.'),
      h('div', { class: 'hero-actions' },
        h('a', { class: 'btn btn-solid', href: '#/quiz' }, 'Quiz starten'),
        h('a', { class: 'btn glass', 'data-glass': 'interactive', href: '#/periodensystem' }, 'Periodensystem'),
        h('button', { class: 'btn glass', 'data-glass': 'interactive', onClick: random }, 'Zufälliges Element'))),
    h('div', { class: 'grid feat-grid' }, [['#/quiz', 'Quiz', '8 Modi: Symbol, Ordnungszahl und Name – klassisch oder in 60 Sekunden.'], ['#/periodensystem', 'Periodensystem', 'Alle 118 Elemente in 2D und als drehbares 3D-Modell.'], ['#/labor?t=atom', '3D-Atom', 'Kern, Schalen und kreisende Elektronen für jedes Element.'], ['#/labor?t=molekuel', 'Moleküle', 'Wasser, CO₂, Methan & Co. als echte 3D-Strukturen.']].map(([href, t, d]) => h('a', { class: 'card glass feat', 'data-glass': 'interactive', href }, h('strong', {}, t), h('span', { class: 'note' }, d)))),
    h('div', { class: 'grid home-grid', style: 'margin-top:1rem' },
      h('article', { class: 'card glass', 'data-glass': 'interactive' },
        h('span', { class: 'eyebrow' }, 'Element des Tages'),
        h('div', { class: 'eod-sym' }, eod.symbol), h('h2', {}, eod.de),
        h('p', { class: 'note' }, `${CATEGORIES[eod.category]} · Ordnungszahl ${eod.z}`),
        h('button', { class: 'btn btn-solid', style: 'margin-top:1rem', onClick: () => openElementDetail(eod) }, 'Details ansehen')),
      h('article', { class: 'card glass', 'data-glass': 'interactive', style: 'grid-column: span 1' },
        h('span', { class: 'eyebrow' }, 'Überblick'), mini,
        h('div', { class: 'stat-row' },
          [['118', 'Elemente'], ['10', 'Kategorien'], ['18', 'Gruppen'], ['7', 'Perioden']].map(([n, l]) => h('div', { class: 'stat' }, h('b', {}, n), h('span', {}, l)))))));
}
