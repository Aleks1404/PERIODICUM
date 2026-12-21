import { h } from '../../utils/helpers.js';
import { ELEMENTS, elementOfTheDay, byZ } from '../../data/elements.js';
import { CATEGORIES } from '../../data/categories.js';
import { openElementDetail } from '../../components/periodic-table/element-detail.js';
const SHADE={alkali:.3,erdalkali:.22,uebergang:.14,postuebergang:.08,halbmetall:.18,nichtmetall:.04,halogen:.1,edelgas:.02,lanthanoid:.26,actinoid:.34};
export const title='Startseite';
export function render(root){
 const eod=elementOfTheDay();
 const mini=h('div',{class:'mini-pt',role:'group','aria-label':'Periodensystem-Übersicht'},ELEMENTS.map(e=>h('button',{'aria-label':`${e.de} (${e.symbol})`,style:`grid-column:${e.col};grid-row:${e.row};--s:${SHADE[e.category]}`,onClick:()=>openElementDetail(e)})));
 mini.style.gridTemplateRows='repeat(7,1fr) .5fr repeat(2,1fr)';
 const random=()=>openElementDetail(byZ(1+Math.floor(Math.random()*118)));
 const hero=h('section',{class:'hero'},h('span',{class:'eyebrow'},'PERIODICUM · SCIENCE EXPLORER'),h('h1',{},'Die Welt verstehen. ',h('em',{},'Element für Element.')),h('p',{class:'lede'},'Entdecke Chemie und Physik in einer interaktiven Lernwelt – mit 3D-Modellen, Experimenten, verständlichen Erklärungen und dem vollständigen Periodensystem.'),h('div',{class:'hero-actions'},h('a',{class:'btn btn-solid',href:'#/wissenswelt'},'Wissenswelt entdecken →'),h('a',{class:'btn glass','data-glass':'interactive',href:'#/entdecken'},'Science Playground'),h('a',{class:'btn glass','data-glass':'interactive',href:'#/periodensystem'},'Periodensystem'),h('button',{class:'btn glass','data-glass':'interactive',onClick:random},'Zufälliges Element')));
 const features=[['#/wissenswelt','Wissenswelt','Lernpfade für Chemie und Physik mit Lektionen, Formeln und Wissenschecks.'],['#/labor?t=atom','3D-Atome','Erkunde Atomkerne, Elektronenschalen und Orbitale.'],['#/labor?t=molekuel','Molekül-Labor','Drehe Moleküle und untersuche räumliche Strukturen.'],['#/entdecken','Science Playground','Sonnensystem, Wellen, elektrische Felder, Optik und Wurfbewegung in 3D.'],['#/entdecken','Formel-Rechner','Berechne Physik- und Chemiegrößen mit nachvollziehbaren Formeln.'],['#/quiz','Wissens-Quiz','Trainiere Elemente mit acht interaktiven Quizmodi.'],['#/belohnungen','Deine Belohnungen','Sammle XP und Münzen, steige Level auf und schalte Extras frei.'],['#/minigames','Mini-Games','Spiele Element-Blitz, Symbol-Memory und Formel-Finder. Verdiene Münzen.']];
 const grid=h('div',{class:'grid feat-grid'},features.map(([href,t,d])=>h('a',{class:'card glass feat','data-glass':'interactive',href},h('strong',{},t),h('span',{class:'note'},d))));
 const bottom=h('div',{class:'grid home-grid',style:'margin-top:1rem'},h('article',{class:'card glass','data-glass':'interactive'},h('span',{class:'eyebrow'},'Element des Tages'),h('div',{class:'eod-sym'},eod.symbol),h('h2',{},eod.de),h('p',{class:'note'},`${CATEGORIES[eod.category]} · Ordnungszahl ${eod.z}`),h('button',{class:'btn btn-solid',style:'margin-top:1rem',onClick:()=>openElementDetail(eod)},'Details ansehen')),h('article',{class:'card glass','data-glass':'interactive'},h('span',{class:'eyebrow'},'118 Elemente im Überblick'),mini,h('div',{class:'stat-row'},[['118','Elemente'],['2','Wissenschaften'],['18','Gruppen'],['7','Perioden']].map(([n,l])=>h('div',{class:'stat'},h('b',{},n),h('span',{},l))))));
 root.append(hero,grid,bottom);
}
