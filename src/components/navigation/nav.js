import { h } from '../../utils/helpers.js';
const ICON = {
  home: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
  table: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
  quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01"/>',
  atom: '<circle cx="12" cy="12" r="1.6"/><ellipse cx="12" cy="12" rx="9" ry="3.6"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(120 12 12)"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
};
export const NAV_ITEMS = [
  { path: '', label: 'Startseite', icon: 'home' },
  { path: 'periodensystem', label: 'Periodensystem', icon: 'table' },
  { path: 'quiz', label: 'Quiz', icon: 'quiz' },
  { path: 'labor', label: 'Labor', icon: 'atom' },
  { path: 'einstellungen', label: 'Einstellungen', icon: 'gear' },
];
export function mountNav(root) {
  const pill = h('span', { class: 'nav-pill' });
  const links = NAV_ITEMS.map((i) => h('a', { class: 'nav-link', href: '#/' + i.path, 'data-path': i.path },
    h('span', { html: `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[i.icon]}</svg>` }), h('span', {}, i.label)));
  const list = h('div', { class: 'nav-links' }, pill, links);
  root.replaceChildren(h('nav', { class: 'nav glass', 'data-glass': 'elevated', 'aria-label': 'Hauptnavigation' }, h('span', { class: 'nav-brand' }, 'PERIODICUM'), list));
  const place = () => {
    const a = links.find((l) => l.getAttribute('aria-current') === 'page');
    if (!a) return;
    pill.style.width = a.offsetWidth + 'px'; pill.style.transform = `translateX(${a.offsetLeft}px)`;
  };
  addEventListener('resize', place);
  return { setActive(path) { links.forEach((l) => (l.dataset.path === path ? l.setAttribute('aria-current', 'page') : l.removeAttribute('aria-current'))); requestAnimationFrame(place); } };
}
