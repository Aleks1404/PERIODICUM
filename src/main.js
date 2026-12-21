import './styles/variables.css';
import './styles/glass.css';
import './styles/global.css';
import './styles/pages.css';
import './styles/academy.css';
import './styles/explorer.css';
import './styles/apple-polish.css';
import liquidGL from './vendor/liquidGL.js';
import { apply } from './services/settings.js';
import { register, start } from './app/router.js';
import { mountNav } from './components/navigation/nav.js';
import * as home from './pages/home/index.js';
import * as table from './pages/periodic-table/index.js';
import * as settingsPage from './pages/settings/index.js';
import * as quiz from './pages/quiz/index.js';
import * as rewards from './pages/rewards/index.js';
const lazy=(title,load)=>({title,render(root){let dead=false,cleanup;load().then(m=>{if(!dead)cleanup=m.render(root)}).catch(()=>root.append(Object.assign(document.createElement('p'),{className:'note',textContent:'Dieses Modul konnte nicht geladen werden. Bitte Seite neu laden.'})));return()=>{dead=true;cleanup?.()}}});
apply();register('',home);register('periodensystem',table);register('quiz',quiz);register('belohnungen',rewards);
register('minigames',lazy('Mini-Games',()=>import('./pages/minigames/index.js')));
register('labor',lazy('Labor',()=>import('./pages/lab/index.js')));
register('wissenswelt',lazy('Wissenswelt',()=>import('./pages/academy/index.js')));
register('entdecken',lazy('Entdecken',()=>import('./pages/explorer/index.js')));
register('einstellungen',settingsPage);
register('studio',lazy('Study Studio',()=>import('./pages/studio/index.js')));
const navRoot=document.getElementById('nav-root');const nav=mountNav(navRoot);start(document.getElementById('main'),path=>nav.setActive(path));
// WebGPU/WebGL liquid glass for the two floating control surfaces.
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const physicalGlass=liquidGL({
  engine:'auto',
  snapshot:'body',
  target:'#nav-root .nav, #nav-root .nav-wallet-float',
  resolution:1.35,
  refraction:0.014,
  aberration:0.006,
  bevelDepth:0.095,
  bevelWidth:0.17,
  frost:0.7,
  shadow:true,
  specular:!reducedMotion,
  reveal:'fade',
  tilt:false,
  interaction:reducedMotion?'none':'fluid',
  interactionStrength:0.24,
  interactionRadius:0.3,
  interactionViscosity:0.78,
  on:{init(){document.documentElement.dataset.liquidGlass='ready'}}
});
if(physicalGlass)document.documentElement.dataset.liquidGlass='loading';
let raf=0;document.addEventListener('pointermove',e=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;const g=e.target.closest?.('.glass');if(!g)return;const r=g.getBoundingClientRect();g.style.setProperty('--mx',`${e.clientX-r.left}px`);g.style.setProperty('--my',`${e.clientY-r.top}px`)})},{passive:true});
document.addEventListener('pointerdown',e=>e.target.closest?.('.glass[data-glass~="interactive"]')?.classList.add('pressed'));addEventListener('pointerup',()=>document.querySelectorAll('.glass.pressed').forEach(n=>n.classList.remove('pressed')));
if('serviceWorker'in navigator&&location.protocol!=='file:')addEventListener('load',()=>navigator.serviceWorker.register(import.meta.env.BASE_URL+'sw.js').catch(()=>{}));
