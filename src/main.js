import './styles/variables.css';
import './styles/glass.css';
import './styles/global.css';
import './styles/pages.css';
import './styles/academy.css';
import './styles/explorer.css';
import './styles/apple-polish.css';
import './styles/liquid-glass.css';
import liquidGL from 'liquid-gl';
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

// Human-authored liquidGL renderer: WebGPU -> WebGL2 -> WebGL1.
// Keep the material optically clear: no frost, no blur, restrained tint.
const mountLiquidGlass=()=>{
  const navSurface=navRoot.querySelector('.nav');
  const walletSurface=navRoot.querySelector('.nav-wallet-float');
  if(!navSurface||!walletSurface)return;
  navSurface.classList.add('periodicum-liquid-nav');
  walletSurface.classList.add('periodicum-liquid-wallet');
  const material={
    engine:'auto',
    snapshot:'body',
    resolution:1.65,
    refraction:.034,
    aberration:.035,
    bevelDepth:.19,
    bevelWidth:.17,
    frost:0,
    shadow:true,
    specular:true,
    reveal:'none',
    tilt:false,
    interaction:'fluid',
    interactionStrength:.12,
    interactionRadius:.3,
    interactionViscosity:.82,
    tint:'rgba(255,255,255,0.025)'
  };
  const navLens=liquidGL({...material,target:'.periodicum-liquid-nav',zIndex:50});
  const walletLens=liquidGL({...material,target:'.periodicum-liquid-wallet',zIndex:65});
  window.__periodicumLiquidGlass=[navLens,walletLens].flat().filter(Boolean);
  document.documentElement.dataset.liquidGlass='engine';
};
requestAnimationFrame(()=>requestAnimationFrame(mountLiquidGlass));
let raf=0;document.addEventListener('pointermove',e=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;const g=e.target.closest?.('.glass');if(!g)return;const r=g.getBoundingClientRect();g.style.setProperty('--mx',`${e.clientX-r.left}px`);g.style.setProperty('--my',`${e.clientY-r.top}px`)})},{passive:true});
document.addEventListener('pointerdown',e=>e.target.closest?.('.glass[data-glass~="interactive"]')?.classList.add('pressed'));addEventListener('pointerup',()=>document.querySelectorAll('.glass.pressed').forEach(n=>n.classList.remove('pressed')));
if('serviceWorker'in navigator&&location.protocol!=='file:')addEventListener('load',()=>navigator.serviceWorker.register(import.meta.env.BASE_URL+'sw.js').catch(()=>{}));
