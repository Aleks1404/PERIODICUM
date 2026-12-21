import { storage } from '../../services/storage.js';

const today = () => new Date().toLocaleDateString('en-CA');
const blank = () => ({ xp:0, totalQuizzes:0, correct:0, lessons:0, streak:0, lastActive:'', daily:{date:today(),quizzes:0,correct:0,lessons:0,claimed:[]} });
export const getStats = () => storage.get('quiz-stats', {});
export function getRewards() {
  const state = storage.get('rewards', blank());
  if (!state.daily || state.daily.date !== today()) state.daily = {date:today(),quizzes:0,correct:0,lessons:0,claimed:[]};
  return {...blank(),...state,daily:{...blank().daily,...state.daily}};
}
function save(state) { storage.set('rewards',state); return state; }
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
  {id:'level-5',name:'Aufsteiger',desc:'Erreiche Level 5.',icon:'⬡',test:s=>levelForXP(s.xp)>=5}
];
export function awardXP(amount,reason='Lernen',meta={}) {
  const s=getRewards();touch(s);s.xp+=Math.max(0,Math.round(amount));
  if(meta.type==='quiz'){s.totalQuizzes++;s.correct+=meta.correct||0;s.daily.quizzes++;s.daily.correct+=meta.correct||0;}
  if(meta.type==='lesson'){s.lessons++;s.daily.lessons++;if(meta.key)s.completedLessons=[...(s.completedLessons||[]),meta.key];}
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
  return m;
}
export function recordLessonCompletion(key) { const state=getRewards();if(key&&(state.completedLessons||[]).includes(key))return {state,unlocked:[],bonus:0,reason:'Bereits abgeschlossen'};return awardXP(40,'Lektion',{type:'lesson',key}); }
