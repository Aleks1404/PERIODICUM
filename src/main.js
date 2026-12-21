import './styles/variables.css';
import './styles/glass.css';
import './styles/global.css';
import './styles/pages.css';
import './styles/academy.css';
import './styles/explorer.css';
import './styles/apple-polish.css';
import './styles/liquid-glass.css';
import { createLiquidGlass } from './glass/engine.js';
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

// PERIODICUM's own optical engine: live compositor refraction, no frosted-glass preset.
const glassInstances=new Map();
const mountGlass=()=>{
  const surfaces=[navRoot.querySelector('.nav'),navRoot.querySelector('.nav-wallet-float')].filter(Boolean);
  for(const element of surfaces){
    if(glassInstances.has(element))continue;
    glassInstances.set(element,createLiquidGlass(element,{ior:1.48,depth:18,bezel:24,dispersion:.16,cornerRadius:'auto'}));
  }
  const active=navRoot.querySelector('.nav-link[aria-current="page"]');
  for(const [element,instance] of glassInstances){
    if(element.matches('.nav-link')&&element!==active){instance.destroy();glassInstances.delete(element)}
  }
  if(active&&!glassInstances.has(active))glassInstances.set(active,createLiquidGlass(active,{ior:1.46,depth:11,bezel:15,dispersion:.08,cornerRadius:'auto',subtle:true}));
  document.documentElement.dataset.liquidGlass=[...glassInstances.values()].some(x=>x.backend==='svg-live')?'refractive':'clear-fallback';
};
requestAnimationFrame(mountGlass);
const navObserver=new MutationObserver(()=>requestAnimationFrame(mountGlass));
navObserver.observe(navRoot,{subtree:true,attributes:true,attributeFilter:['aria-current','class','style']});
let raf=0;document.addEventListener('pointermove',e=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;const g=e.target.closest?.('.glass');if(!g)return;const r=g.getBoundingClientRect();g.style.setProperty('--mx',`${e.clientX-r.left}px`);g.style.setProperty('--my',`${e.clientY-r.top}px`)})},{passive:true});
document.addEventListener('pointerdown',e=>e.target.closest?.('.glass[data-glass~="interactive"]')?.classList.add('pressed'));addEventListener('pointerup',()=>document.querySelectorAll('.glass.pressed').forEach(n=>n.classList.remove('pressed')));
if('serviceWorker'in navigator&&location.protocol!=='file:')addEventListener('load',()=>navigator.serviceWorker.register(import.meta.env.BASE_URL+'sw.js').catch(()=>{}));
