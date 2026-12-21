import { h } from '../../utils/helpers.js';
import { ELEMENTS } from '../../data/elements.js';
import { storage } from '../../services/storage.js';

export const title = 'Study Studio';
const formulas = [
  ['Dichte','ρ = m / V','200 g Masse und 50 cm³ Volumen. Dichte?','4 g/cm³','Masse durch Volumen.'],
  ['Geschwindigkeit','v = s / t','150 m in 10 s. Geschwindigkeit?','15 m/s','Weg durch Zeit.'],
  ['Kraft','F = m · a','3 kg werden mit 4 m/s² beschleunigt. Kraft?','12 N','Masse mal Beschleunigung.'],
  ['Bewegungsenergie','Eₖ = ½ · m · v²','2 kg bei 3 m/s. Bewegungsenergie?','9 J','Halbe Masse mal Geschwindigkeit zum Quadrat.'],
  ['Stoffmenge','n = m / M','18 g Wasser, M = 18 g/mol. Stoffmenge?','1 mol','Masse durch molare Masse.'],
  ['Ohmsches Gesetz','U = R · I','6 Ω und 2 A. Spannung?','12 V','Widerstand mal Stromstärke.'],
  ['Leistung','P = W / t','600 J in 20 s. Leistung?','30 W','Arbeit durch Zeit.'],
  ['Gewichtskraft','F = m · g','2 kg bei g = 9,81 m/s². Gewichtskraft?','19,62 N','Masse mal Fallbeschleunigung.']
];
const mix = a => [...a].sort(() => Math.random() - .5);
const clean = s => s.toLowerCase().replace(/\s/g,'').replace(',','.');
export function render(root) {
  const saved=storage.get('study-studio',{known:[],hard:[],notes:'',sessions:0,minutes:0});
  let tab='cards', deck=mix(ELEMENTS), index=0, flipped=false, formula=formulas[Math.floor(Math.random()*formulas.length)];
  let seconds=1500, timer=null, running=false;
  const panel=h('section',{class:'studio-panel glass','data-glass':'frosted'});
  const tabs=h('div',{class:'studio-tabs',role:'tablist','aria-label':'Lernwerkzeuge'});
  const persist=()=>storage.set('study-studio',saved);
  const next=()=>{index++;flipped=false;if(index>=deck.length){deck=mix(ELEMENTS.filter(e=>!saved.known.includes(e.z)).concat(ELEMENTS.filter(e=>saved.hard.includes(e.z))));if(!deck.length)deck=mix(ELEMENTS);index=0;}draw();};
  function draw(){
    if(tab==='cards'){
      const e=deck[index];
      panel.replaceChildren(h('div',{class:'studio-heading'},h('div',{},h('span',{class:'eyebrow'},'ACTIVE RECALL'),h('h2',{},'Element-Karteikarten'),h('p',{class:'note'},'Erinnere dich aktiv. Schwierige Karten werden beim nächsten Durchlauf bevorzugt.')),h('span',{class:'studio-count'},(index+1)+' / '+deck.length)),
        h('button',{class:'studio-flashcard glass','data-glass':'clear',onClick:()=>{flipped=!flipped;draw()}},h('span',{class:'eyebrow'},flipped?'ELEMENT':'ORDNUNGSZAHL'),h('strong',{},flipped?e.de:e.symbol),h('span',{class:'studio-card-sub'},flipped?e.symbol+' · '+e.z:'Tippe zum Umdrehen')),
        h('div',{class:'studio-actions'},h('button',{class:'btn glass','data-glass':'interactive',onClick:()=>{saved.hard=[...new Set([...saved.hard,e.z])];saved.known=saved.known.filter(z=>z!==e.z);persist();next()}},'Noch unsicher'),h('button',{class:'btn btn-solid',onClick:()=>{saved.known=[...new Set([...saved.known,e.z])];saved.hard=saved.hard.filter(z=>z!==e.z);persist();next()}},'Gewusst ✓')),
        h('p',{class:'note'},saved.known.length+' sicher · '+saved.hard.length+' zum Wiederholen'));
    } else if(tab==='formula'){
      const input=h('input',{class:'studio-answer',placeholder:'Antwort inklusive Einheit …',autocomplete:'off'});
      const feedback=h('p',{class:'studio-feedback','aria-live':'polite'});
      const check=()=>{const ok=clean(input.value)===clean(formula[3]);feedback.textContent=ok?'Richtig! '+formula[3]:'Noch nicht. Tipp: '+formula[4];feedback.className='studio-feedback '+(ok?'correct':'');};
      panel.replaceChildren(h('span',{class:'eyebrow'},'FORMEL-TRAINER'),h('h2',{},formula[0]),h('div',{class:'studio-formula'},formula[1]),h('p',{},formula[2]),input,h('div',{class:'studio-actions'},h('button',{class:'btn btn-solid',onClick:check},'Prüfen'),h('button',{class:'btn glass','data-glass':'interactive',onClick:()=>{formula=formulas[Math.floor(Math.random()*formulas.length)];draw()}},'Neue Aufgabe →')),feedback,h('p',{class:'note'},'Rechne selbst und gib das Ergebnis mit Einheit ein.'));
    } else if(tab==='notes'){
      const area=h('textarea',{class:'studio-notes',rows:12,placeholder:'Formeln, Fragen, Merksätze und Gedanken …',value:saved.notes||'',onInput:e=>{saved.notes=e.target.value;persist()}});
      panel.replaceChildren(h('span',{class:'eyebrow'},'DEIN LERNJOURNAL'),h('h2',{},'Notizbuch'),h('p',{class:'note'},'Automatisch lokal gespeichert – ohne Konto.'),area,h('div',{class:'studio-actions'},h('button',{class:'btn glass','data-glass':'interactive',onClick:()=>{area.value='';saved.notes='';persist()}},'Leeren'),h('button',{class:'btn glass','data-glass':'interactive',onClick:()=>{const u=URL.createObjectURL(new Blob([saved.notes||''],{type:'text/plain'}));const a=document.createElement('a');a.href=u;a.download='periodicum-notizen.txt';a.click();URL.revokeObjectURL(u)}},'TXT exportieren')));
    } else {
      const time=h('strong',{class:'studio-timer'},'25:00'),status=h('p',{class:'note'},'25 Minuten Fokus, danach eine kurze Pause.');
      const update=()=>time.textContent=String(Math.floor(seconds/60)).padStart(2,'0')+':'+String(seconds%60).padStart(2,'0');
      const start=h('button',{class:'btn btn-solid',onClick:()=>{if(running){clearInterval(timer);timer=null;running=false;start.textContent='Fortsetzen';status.textContent='Pausiert.';return;}running=true;start.textContent='Pausieren';timer=setInterval(()=>{seconds--;update();if(seconds<=0){clearInterval(timer);timer=null;running=false;saved.sessions++;saved.minutes+=25;persist();start.textContent='Neuer Fokusblock';status.textContent='Fokusblock abgeschlossen.';}},1000)}},'Starten');
      panel.replaceChildren(h('span',{class:'eyebrow'},'POMODORO'),h('h2',{},'Fokusmodus'),h('p',{class:'note'},'Ein klarer Zeitblock für konzentriertes Lernen.'),time,h('div',{class:'studio-actions'},start,h('button',{class:'btn glass','data-glass':'interactive',onClick:()=>{clearInterval(timer);timer=null;running=false;seconds=1500;update();start.textContent='Starten';status.textContent='25 Minuten Fokus, danach eine kurze Pause.'}},'Zurücksetzen')),status,h('div',{class:'studio-stats'},h('b',{},String(saved.sessions)),h('span',{},'Fokusblöcke'),h('b',{},saved.minutes+' min'),h('span',{},'Fokuszeit gesamt')));
    }
  }
  tabs.replaceChildren(...[['cards','Karteikarten'],['formula','Formel-Trainer'],['notes','Notizbuch'],['focus','Fokusmodus']].map(([id,label])=>h('button',{class:'chip',role:'tab','aria-selected':String(tab===id),onClick:()=>{tab=id;tabs.querySelectorAll('button').forEach(b=>b.setAttribute('aria-selected',String(b.textContent===label)));draw()}},label)));
  draw();
  root.append(h('header',{class:'pt-head'},h('span',{class:'eyebrow'},'PERIODICUM · STUDY STUDIO'),h('h1',{},'Lernen, das hängen bleibt.'),h('p',{class:'lede'},'Karteikarten, Formeltraining, Notizen und Fokus-Sessions – deine persönliche Lernwerkstatt, ganz ohne Konto.')),tabs,panel,h('section',{class:'studio-info'},h('span',{class:'eyebrow'},'LOCAL FIRST'),h('h2',{},'Deine Daten bleiben bei dir.'),h('p',{class:'note'},'Lernstatus und Notizen werden nur in diesem Browser gespeichert. Notizen lassen sich als Textdatei exportieren.')));
  return ()=>{if(timer)clearInterval(timer)};
}
