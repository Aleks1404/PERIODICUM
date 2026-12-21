import {h} from '../../utils/helpers.js';
import {getRewards} from '../../features/quiz-engine/stats.js';
const ICON={home:'<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',table:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',quiz:'<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 .9-1 1.7M12 17h.01"/>',atom:'<circle cx="12" cy="12" r="1.6"/><ellipse cx="12" cy="12" rx="9" ry="3.6"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(120 12 12)"/>',book:'<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21z"/><path d="M4 5.5v13A2.5 2.5 0 0 1 6.5 16H20M8 7h8M8 10h8"/>',explore:'<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5M11 7v8M7 11h8"/>',gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>'};
export const NAV_ITEMS=[{path:'',label:'Startseite',icon:'home'},{path:'wissenswelt',label:'Lernen',icon:'book'},{path:'periodensystem',label:'Elemente',icon:'table'},{path:'quiz',label:'Quiz',icon:'quiz'},{path:'belohnungen',label:'Shop',icon:'book'},{path:'minigames',label:'Arcade',icon:'explore'},{path:'labor',label:'3D-Labor',icon:'atom'},{path:'entdecken',label:'Entdecken',icon:'explore'},{path:'einstellungen',label:'Mehr',icon:'gear'}];
export function mountNav(root){
 const pill=h('span',{class:'nav-pill'});
 const links=NAV_ITEMS.map(i=>h('a',{class:'nav-link',href:'#/'+i.path,'data-path':i.path},h('span',{class:'nav-icon',html:`<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[i.icon]}</svg>`}),h('span',{class:'nav-label'},i.label)));
 const list=h('div',{class:'nav-links'},pill,links);
 const wallet=h('a',{class:'nav-wallet-float glass','data-glass':'elevated',href:'#/belohnungen','aria-label':'Münz-Guthaben und Shop'},h('span',{class:'nav-wallet-coin','aria-hidden':'true'},'◉'),h('span',{class:'nav-wallet-count'},getRewards().coins.toLocaleString('de-DE')),h('span',{class:'nav-wallet-unit'},'Münzen'));
 root.replaceChildren(h('nav',{class:'nav glass','data-glass':'elevated','aria-label':'Hauptnavigation'},h('span',{class:'nav-brand'},'PERIODICUM'),list),wallet);
 const refreshWallet=()=>{wallet.querySelector('.nav-wallet-count').textContent=getRewards().coins.toLocaleString('de-DE')};
 const place=()=>{const a=links.find(l=>l.getAttribute('aria-current')==='page');if(!a)return;pill.style.width=a.offsetWidth+'px';pill.style.transform=`translateX(${a.offsetLeft}px)`};
 addEventListener('resize',place);
 addEventListener('periodicum:rewards-updated',refreshWallet);
 return{setActive(path){links.forEach(l=>l.dataset.path===path?l.setAttribute('aria-current','page'):l.removeAttribute('aria-current'));refreshWallet();const active=links.find(l=>l.dataset.path===path);requestAnimationFrame(()=>{place();if(active&&list.scrollWidth>list.clientWidth)list.scrollTo({left:Math.max(0,active.offsetLeft-list.clientWidth/2+active.offsetWidth/2),behavior:'smooth'})})}};
}
