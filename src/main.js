import './styles/variables.css';
import './styles/glass.css';
import './styles/global.css';
import './styles/pages.css';
import './styles/academy.css';
import './styles/explorer.css';
import './styles/apple-polish.css';
import './styles/liquid-glass.css';
import './styles/depth.css';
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

// Live-DOM Liquid Glass renderer from mrmixer67/liquid-glass-web (MIT).
// Attach after the navigation has been laid out so the engine measures its real geometry.
const mountLiquidGlass=async()=>{
  const engine=window.LiquidGlass;
  const navSurface=navRoot.querySelector('.nav');
  const walletSurface=navRoot.querySelector('.nav-wallet-float');
  if(!engine?.attach||!navSurface||!walletSurface)return;
  const radiusFor=element=>{
    const rect=element.getBoundingClientRect();
    const cssRadius=parseFloat(getComputedStyle(element).borderTopLeftRadius)||26;
    return Math.min(cssRadius,rect.width/2,rect.height/2);
  };
  const optionsFor=element=>({
    mode:'dom',
    draggable:false,
    constrain:false,
    applyStyles:false,
    applySize:false,
    replaceBackground:true,
    shadow:'var(--lg-shadow),var(--lg-inner)',
    border:false,
    parameters:{
      radius:radiusFor(element),
      // Clear optical glass: preserve backdrop detail and let refraction do the work.
      thickness:8,
      refractiveIndex:1.5,
      refractionIntensity:1.08,
      blurRadius:0,
      tint:[1,1,1],
      tintAlpha:.025
    }
  });
  const instances=await Promise.all([
    engine.attach(navSurface,optionsFor(navSurface)),
    engine.attach(walletSurface,optionsFor(walletSurface))
  ]);
  window.__periodicumLiquidGlass=instances;
  const updateGeometry=()=>{
    instances.forEach((instance,index)=>{
      const element=index===0?navSurface:walletSurface;
      instance.update({parameters:{radius:radiusFor(element)}});
    });
  };
  window.addEventListener('resize',updateGeometry,{passive:true});
  if('ResizeObserver'in window){
    const observer=new ResizeObserver(updateGeometry);
    observer.observe(navSurface);
    observer.observe(walletSurface);
    window.__periodicumLiquidGlassObserver=observer;
  }
  document.documentElement.dataset.liquidGlass='ready';
};
requestAnimationFrame(()=>requestAnimationFrame(()=>mountLiquidGlass().catch(error=>{
  document.documentElement.dataset.liquidGlass='fallback';
  console.error('PERIODICUM Liquid Glass could not initialize:',error);
})));
let raf=0;document.addEventListener('pointermove',e=>{if(raf)return;raf=requestAnimationFrame(()=>{raf=0;const g=e.target.closest?.('.glass');if(!g)return;const r=g.getBoundingClientRect();g.style.setProperty('--mx',`${e.clientX-r.left}px`);g.style.setProperty('--my',`${e.clientY-r.top}px`)})},{passive:true});
document.addEventListener('pointerdown',e=>e.target.closest?.('.glass[data-glass~="interactive"]')?.classList.add('pressed'));addEventListener('pointerup',()=>document.querySelectorAll('.glass.pressed').forEach(n=>n.classList.remove('pressed')));
if('serviceWorker'in navigator&&location.protocol!=='file:')addEventListener('load',()=>navigator.serviceWorker.register(import.meta.env.BASE_URL+'sw.js').catch(()=>{}));
