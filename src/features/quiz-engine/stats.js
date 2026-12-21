import { storage } from '../../services/storage.js';

const today = () => new Date().toLocaleDateString('en-CA');
const blank = () => ({ xp:0, coins:0, inventory:[], equipped:'', miniGames:0, miniGameWins:0, totalQuizzes:0, correct:0, lessons:0, streak:0, lastActive:'', daily:{date:today(),quizzes:0,correct:0,lessons:0,claimed:[]} });
export const getStats = () => storage.get('quiz-stats', {});
export function getRewards() {
  const state = storage.get('rewards', blank());
  if (!state.daily || state.daily.date !== today()) state.daily = {date:today(),quizzes:0,correct:0,lessons:0,claimed:[]};
  return {...blank(),...state,daily:{...blank().daily,...state.daily}};
}
function save(state) { storage.set('rewards',state); if(typeof window!=='undefined')window.dispatchEvent(new CustomEvent('periodicum:rewards-updated',{detail:{coins:state.coins}})); return state; }
function touch(state) {
  const d=today();
  if(state.lastActive!==d){
    const y=new Date();y.setDate(y.getDate()-1);
    const yesterday=y.toLocaleDateString('en-CA');
    state.streak=state.lastActive===yesterday?state.streak+1:1;
    state.lastActive=d;
  }
}
export const levelForXP = xp => Math.max(1,Math.floor(Math.sqrt(Math.max(0,xp)/100))+1);
export const levelFloor = level => (level-1)*(level-1)*100;
export const levelCeil = level => level*level*100;
export const ACHIEVEMENTS = [
  {id:'first-quiz',name:'Erster Durchlauf',desc:'Schließe dein erstes Quiz ab.',icon:'✦',test:s=>s.totalQuizzes>=1},
  {id:'quiz-10',name:'Quiz-Routine',desc:'Schließe 10 Quizrunden ab.',icon:'◈',test:s=>s.totalQuizzes>=10},
  {id:'correct-100',name:'Scharfer Verstand',desc:'Beantworte 100 Fragen richtig.',icon:'◎',test:s=>s.correct>=100},
  {id:'lesson-1',name:'Wissensdurst',desc:'Schließe deine erste Lektion ab.',icon:'⌘',test:s=>s.lessons>=1},
  {id:'lesson-10',name:'Lernmaschine',desc:'Schließe 10 Lektionen ab.',icon:'▤',test:s=>s.lessons>=10},
  {id:'streak-7',name:'Eine Woche dran',desc:'Lerne an sieben aufeinanderfolgenden Tagen.',icon:'🔥',test:s=>s.streak>=7},
  {id:'level-5',name:'Aufsteiger',desc:'Erreiche Level 5.',icon:'⬡',test:s=>levelForXP(s.xp)>=5},
  {id:'mini-game-1',name:'Spieltrieb',desc:'Schließe dein erstes Mini-Game ab.',icon:'✧',test:s=>(s.miniGames||0)>=1},
  {id:'mini-game-10',name:'Arcade-Profi',desc:'Schließe zehn Mini-Games ab.',icon:'◉',test:s=>(s.miniGames||0)>=10}
];
export function awardXP(amount,reason='Lernen',meta={}) {
  const s=getRewards();touch(s);s.xp+=Math.max(0,Math.round(amount));
  if(meta.type==='quiz'){s.totalQuizzes++;s.correct+=meta.correct||0;s.daily.quizzes++;s.daily.correct+=meta.correct||0;}
  if(meta.type==='lesson'){s.lessons++;s.daily.lessons++;if(meta.key)s.completedLessons=[...(s.completedLessons||[]),meta.key];}
  if(meta.type==='game'){s.miniGames=(s.miniGames||0)+1;if((meta.score||0)>0)s.miniGameWins=(s.miniGameWins||0)+1;}
  const unlocked=ACHIEVEMENTS.filter(a=>a.test(s)&&!(s.badges||[]).includes(a.id));
  s.badges=[...(s.badges||[]),...unlocked.map(a=>a.id)];
  const bonuses=[];
  const goals=[['quiz',s.daily.quizzes>=1,25],['correct',s.daily.correct>=10,20],['lesson',s.daily.lessons>=1,25]];
  for(const [id,done,reward] of goals)if(done&&!s.daily.claimed.includes(id)){s.daily.claimed.push(id);s.xp+=reward;bonuses.push(reward);}
  save(s);return {state:s,unlocked,bonus:bonuses.reduce((a,b)=>a+b,0),reason};
}
export function recordResult(modeId,s) {
  const all=getStats(),m=all[modeId]||{plays:0,best:0,correct:0,answered:0};
  m.plays++;m.best=Math.max(m.best,s.score);m.correct+=s.score;m.answered+=s.answered;all[modeId]=m;storage.set('quiz-stats',all);
  awardXP(15+s.score*2+(s.answered>0&&s.score===s.answered?10:0),'Quiz',{type:'quiz',correct:s.score});
  awardCoins(3+s.score*2);
  return m;
}
export function recordLessonCompletion(key) { const state=getRewards();if(key&&(state.completedLessons||[]).includes(key))return {state,unlocked:[],bonus:0,reason:'Bereits abgeschlossen'};const result=awardXP(40,'Lektion',{type:'lesson',key});awardCoins(12);return result; }
export function awardCoins(amount) { const s=getRewards();touch(s);s.coins=Math.max(0,(s.coins||0)+Math.max(0,Math.round(amount)));save(s);return s.coins; }
export function spendCoins(amount,itemId) { const s=getRewards(),cost=Math.max(0,Math.round(amount));if((s.coins||0)<cost||(s.inventory||[]).includes(itemId))return false;s.coins-=cost;s.inventory=[...(s.inventory||[]),itemId];save(s);return true; }
export function equipReward(itemId) { const s=getRewards();if(itemId&&!((s.inventory||[]).includes(itemId)))return false;s.equipped=itemId||'';save(s);return true; }
export function recordMiniGame(score) { const n=Math.max(0,Math.round(score));awardXP(10+n*3,'Mini-Game',{type:'game',score:n});awardCoins(8+n*2);return getRewards(); }
