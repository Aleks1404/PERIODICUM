import { storage } from '../../services/storage.js';
export const getStats = () => storage.get('quiz-stats', {});
export function recordResult(modeId, s) {
  const all = getStats(), m = all[modeId] || { plays: 0, best: 0, correct: 0, answered: 0 };
  m.plays++; m.best = Math.max(m.best, s.score); m.correct += s.score; m.answered += s.answered;
  all[modeId] = m; storage.set('quiz-stats', all); return m;
}
