import {h} from '../../utils/helpers.js';
import {getRewards,recordMiniGame} from '../../features/quiz-engine/stats.js';
export const title='Arcade';
const shuffle=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
const EMOJIS=['🍓','🚀','🐸','🎧','🌙','🍄','🦋','🎲','🍉','🪩','🧸','⚡'];
const unlocked=()=>getRewards().inventory.includes('arcade-pass');
export function render(root){
 let cleanup=()=>{},currentId='';
 const intro=()=>{
  cleanup();
  if(!unlocked()){
   const wallet=getRewards().coins;
   root.replaceChildren(h('section',{class:'arcade-lock glass','data-glass':'elevated'},h('span',{class:'arcade-lock-mark'},'◈'),h('span',{class:'eyebrow'},'PERIODICUM · ARCADE'),h('h1',{},'Einmal freischalten. ',h('em',{},'Immer spielen.')),h('p',{class:'lede'},'Die Arcade ist ein Extra, das du dir mit deinen gesammelten Münzen verdienen kannst. Der Arcade-Pass schaltet jedes Spiel dauerhaft frei.'),h('div',{class:'arcade-price'},h('strong',{},'100 Münzen'),h('span',{},wallet.toLocaleString('de-DE')+' Münzen verfügbar')),h('p',{class:'note'},wallet<100?'Dir fehlen noch '+(100-wallet)+' Münzen. Verdiene sie mit Quizrunden und Lernlektionen.':'Du hast genug Münzen. Kaufe den Pass im Shop, um loszulegen.'),h('div',{class:'hero-actions'},h('a',{class:'btn btn-solid',href:'#/belohnungen'},'Zum Münz-Shop →'),h('a',{class:'btn glass','data-glass':'interactive',href:'#/quiz'},'Quiz spielen'))));
   return;
  }
  const games=[['reaction','Reaction Rush','Warte auf das Signal und reagiere so schnell du kannst.','⚡','REAKTION'],['memory','Emoji-Memory','Finde alle sechs passenden Paare.','◈','GEDÄCHTNIS'],['numbers','Zahlen-Blitz','Löse zehn kurze Kopfrechenaufgaben.','＋','KOPFRECHNEN']];
  root.replaceChildren(h('section',{class:'games-hero'},h('span',{class:'eyebrow'},'PERIODICUM · ARCADE'),h('h1',{},'Spielzeit. ',h('em',{},'Freigeschaltet.')),h('p',{class:'lede'},'Drei kurze Spiele für Reaktion, Gedächtnis und Kopfrechnen. Keine Chemie-Vorkenntnisse nötig.'),h('div',{class:'games-wallet'},'◉ ',h('strong',{},getRewards().coins.toLocaleString('de-DE')+' Münzen verfügbar'))),h('div',{class:'games-grid'},...games.map(([id,name,desc,mark,tag])=>h('article',{class:'game-card glass','data-glass':'frosted'},h('span',{class:'game-mark'},mark),h('span',{class:'eyebrow'},tag),h('h2',{},name),h('p',{class:'note'},desc),h('button',{class:'btn btn-solid',onClick:()=>start(id)},'Spielen →')))));
 };
 const finish=(score,total,name,detail='')=>{cleanup();const s=recordMiniGame(score);root.replaceChildren(h('section',{class:'game-finish glass','data-glass':'elevated'},h('span',{class:'eyebrow'},'RUNDE BEENDET'),h('h1',{},name),h('div',{class:'game-score'},total===null?String(score):score+' / '+total),h('p',{class:'lede'},'+'+(10+score*3)+' XP · +'+(8+score*2)+' Münzen'),detail?h('p',{class:'note'},detail):null,h('p',{class:'note'},'Neuer Kontostand: '+s.coins.toLocaleString('de-DE')+' Münzen'),h('div',{class:'hero-actions'},h('button',{class:'btn btn-solid',onClick:()=>start(currentId)},'Nochmal spielen'),h('button',{class:'btn glass','data-glass':'interactive',onClick:intro},'Andere Spiele'),h('a',{class:'btn glass','data-glass':'interactive',href:'#/belohnungen'},'Zum Shop'))))};
 function start(id){if(!unlocked()){intro();return}currentId=id;cleanup();if(id==='reaction')reaction();if(id==='memory')memory();if(id==='numbers')numbers()}
 function reaction(){
  let round=0,score=0,waiting=false,ready=false,started=0,timer=0,closed=false;
  const area=h('section',{class:'game-play'},h('div',{class:'game-play-head'},h('span',{class:'eyebrow'},'REACTION RUSH'),h('strong',{class:'game-clock'},'0 / 5'),h('b',{class:'game-points'},'0 Punkte')),h('div',{class:'game-question glass','data-glass':'elevated'},h('span',{class:'eyebrow'},'REAKTIONSTEST'),h('h2',{},'Wie schnell bist du?'),h('p',{class:'note'},'Drücke Start und tippe erst, wenn das Signal erscheint.'),h('button',{class:'btn btn-solid',onClick:startRound},'Start')));root.replaceChildren(area);
  const clock=area.querySelector('.game-clock'),points=area.querySelector('.game-points'),q=area.querySelector('.game-question'),button=q.querySelector('button');
  function startRound(){if(closed||waiting||ready)return;waiting=true;button.disabled=true;button.textContent='Warte …';q.querySelector('h2').textContent='Warte auf das Signal …';q.querySelector('.note').textContent='Nicht zu früh drücken.';timer=setTimeout(()=>{timer=0;ready=true;started=performance.now();q.classList.add('reaction-ready');q.querySelector('h2').textContent='JETZT!';q.querySelector('.note').textContent='Tippe so schnell du kannst.';button.disabled=false;button.textContent='JETZT!'},900+Math.random()*2400)}
  function tap(){if(closed)return;if(ready){const ms=Math.round(performance.now()-started);if(ms<650)score++;ready=false;waiting=false;q.classList.remove('reaction-ready');q.querySelector('h2').textContent=ms+' ms';q.querySelector('.note').textContent=ms<650?'Schnell reagiert!':'Weiter üben – unter 650 ms gibt es einen Punkt.';completeRound();return}if(waiting&&timer){clearTimeout(timer);timer=0;ready=false;waiting=false;q.querySelector('h2').textContent='Zu früh!';q.querySelector('.note').textContent='Warte auf das Signal. Kein Punkt in dieser Runde.';completeRound()}}
  function completeRound(){round++;clock.textContent=round+' / 5';points.textContent=score+' Punkte';if(round>=5){button.disabled=true;setTimeout(()=>{if(!closed)finish(score,5,'Reaction Rush','Punkte gibt es für Reaktionen unter 650 ms.')},500);return}button.disabled=false;button.textContent='Nächste Runde';button.onclick=startRound}
  button.onclick=()=>{if(!waiting&&!ready)startRound();else tap()};
  cleanup=()=>{closed=true;clearTimeout(timer)};
 }
 function memory(){
  const picks=shuffle(EMOJIS).slice(0,6),cards=shuffle(picks.flatMap((value,id)=>[{id,value},{id,value}]));let open=[],matched=new Set(),score=0,lock=false,pending=0,closed=false;
  const area=h('section',{class:'game-play'},h('div',{class:'game-play-head'},h('span',{class:'eyebrow'},'EMOJI-MEMORY'),h('strong',{class:'game-clock'},'0 / 6 Paare'),h('b',{class:'game-points'},'0 Punkte')),h('p',{class:'note'},'Finde die sechs Paare. Zwei gleiche Symbole gehören zusammen.'),h('div',{class:'memory-grid'}));root.replaceChildren(area);
  const clock=area.querySelector('.game-clock'),points=area.querySelector('.game-points'),grid=area.querySelector('.memory-grid');
  const draw=()=>{grid.replaceChildren(...cards.map((c,i)=>{const shown=matched.has(c.id)||open.includes(i);return h('button',{class:'memory-card glass '+(shown?'revealed':'hidden'),'data-glass':'interactive',disabled:matched.has(c.id)||open.includes(i)||lock,onClick:()=>{if(lock||shown||closed)return;open.push(i);draw();if(open.length===2){const [a,b]=open;if(cards[a].id===cards[b].id){matched.add(cards[a].id);score++;open=[];clock.textContent=score+' / 6 Paare';points.textContent=score+' Punkte';draw();if(score===6)finish(score,6,'Emoji-Memory')}else{lock=true;pending=setTimeout(()=>{open=[];lock=false;draw()},700)}}}},shown?c.value:'?')}))};draw();cleanup=()=>{closed=true;clearTimeout(pending)};
 }
 function numbers(){
  let index=0,score=0,closed=false;const area=h('section',{class:'game-play'},h('div',{class:'game-play-head'},h('span',{class:'eyebrow'},'ZAHLEN-BLITZ'),h('strong',{class:'game-clock'},'1 / 10'),h('b',{class:'game-points'},'0 Punkte')),h('div',{class:'game-question glass','data-glass':'elevated'}),h('div',{class:'game-answers'}));root.replaceChildren(area);
  const q=area.querySelector('.game-question'),clock=area.querySelector('.game-clock'),points=area.querySelector('.game-points');
  const ask=()=>{if(index>=10){finish(score,10,'Zahlen-Blitz');return}const a=2+Math.floor(Math.random()*18),b=2+Math.floor(Math.random()*12),op=['+','−','×'][Math.floor(Math.random()*3)],answer=op==='+'?a+b:op==='−'?a-b:a*b;const options=new Set([answer]);while(options.size<4)options.add(answer+Math.floor(Math.random()*15)-7||answer+3);clock.textContent=(index+1)+' / 10';q.replaceChildren(h('span',{class:'eyebrow'},'KOPFRECHNEN'),h('h2',{},a+' '+op+' '+b+' = ?'));area.querySelector('.game-answers').replaceChildren(...shuffle([...options]).map(v=>h('button',{class:'game-answer glass','data-glass':'interactive',onClick:()=>{if(v===answer)score++;index++;points.textContent=score+' Punkte';ask()}},String(v))))};ask();cleanup=()=>{closed=true};
 }
 intro();return()=>{cleanup()};
}
