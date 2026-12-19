import './styles/variables.css';
import './styles/glass.css';
import './styles/global.css';
import './styles/pages.css';
import './styles/academy.css';
import { apply } from './services/settings.js';
import { register, start } from './app/router.js';
import { mountNav } from './components/navigation/nav.js';
import * as home from './pages/home/index.js';
import * as table from './pages/periodic-table/index.js';
import * as settingsPage from './pages/settings/index.js';
import * as quiz from './pages/quiz/index.js';
const lazy = (title, load) => ({ title, render(root) {
  let dead = false, cleanup;
  load().then((m) => { if (!dead) cleanup = m.render(root); }).catch(() => root.append(Object.assign(document.createElement('p'), { className: 'note', textContent: 'Dieses Modul konnte nicht geladen werden. Bitte Seite neu laden.' })));
  return () => { dead = true; cleanup?.(); };
} });
apply();
register('', home); register('periodensystem', table); register('quiz', quiz);
register('labor', lazy('Labor', () => import('./pages/lab/index.js')));
register('wissenswelt', lazy('Wissenswelt', () => import('./pages/academy/index.js')));
register('einstellungen', settingsPage);
const nav = mountNav(document.getElementById('nav-root'));
start(document.getElementById('main'), (path) => nav.setActive(path));
let raf = 0;
document.addEventListener('pointermove', (e) => {
  if (raf) return;
  raf = requestAnimationFrame(() => {
    raf = 0;
    const g = e.target.closest?.('.glass');
    if (!g) return;
    const r = g.getBoundingClientRect();
    g.style.setProperty('--mx', `${e.clientX-r.left}px`); g.style.setProperty('--my', `${e.clientY-r.top}px`);
  });
}, { passive: true });
document.addEventListener('pointerdown', (e) => e.target.closest?.('.glass[data-glass~="interactive"]')?.classList.add('pressed'));
addEventListener('pointerup', () => document.querySelectorAll('.glass.pressed').forEach((n) => n.classList.remove('pressed')));
