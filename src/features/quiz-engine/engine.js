import { ELEMENTS } from '../../data/elements.js';

export const LABEL = { symbol: 'Elementsymbol', z: 'Ordnungszahl', name: 'Elementname' };
const M = (id, from, to, timed) => ({ id, from, to, timed, title: `${LABEL[from]} → ${LABEL[to]}` });
export const MODES = [
  M(1, 'symbol', 'z', false), M(2, 'z', 'symbol', false), M(3, 'symbol', 'name', false), M(4, 'name', 'symbol', false),
  M(5, 'symbol', 'z', true), M(6, 'z', 'symbol', true), M(7, 'symbol', 'name', true), M(8, 'name', 'symbol', true),
];
export const modeById = (id) => MODES.find((m) => m.id === Number(id));
export const valueOf = (el, kind) => (kind === 'symbol' ? el.symbol : kind === 'z' ? String(el.z) : el.de);

export function shuffle(arr, rng = Math.random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
/** Zieht jedes Element genau einmal pro Durchgang; erst danach wird neu gemischt (ohne direkte Wiederholung an der Grenze). */
export class Deck {
  constructor(items, rng = Math.random) { this.items = items; this.rng = rng; this.queue = []; this.last = null; this.cycle = 0; }
  next() {
    if (!this.queue.length) {
      const q = shuffle(this.items, this.rng);
      if (this.last && q[0] === this.last && q.length > 1) { const k = 1 + Math.floor(this.rng() * (q.length - 1)); [q[0], q[k]] = [q[k], q[0]]; }
      this.queue = q; this.cycle++;
    }
    return (this.last = this.queue.shift());
  }
  get position() { return this.items.length - this.queue.length; }
}
export function makeQuestion(mode, el, all = ELEMENTS, rng = Math.random) {
  const correct = valueOf(el, mode.to);
  const wrong = shuffle(all.filter((e) => e !== el), rng).map((e) => valueOf(e, mode.to)).filter((v) => v !== correct).slice(0, 3);
  return { el, mode, prompt: valueOf(el, mode.from), promptLabel: LABEL[mode.from], answerLabel: LABEL[mode.to], correct, choices: shuffle([correct, ...wrong], rng) };
}

export class QuizSession {
  constructor(mode, { elements = ELEMENTS, rng = Math.random, now = () => Date.now(), lives = 3, duration = 60 } = {}) {
    Object.assign(this, { mode, elements, rng, now, maxLives: lives, duration });
    this.deck = new Deck(elements, rng);
    this.score = 0; this.answered = 0; this.lives = mode.timed ? null : lives; this.mistakes = [];
    this.history = []; this.finished = false; this.locked = false; this.current = null; this.startedAt = null; this.endedAt = null;
  }
  start() { this.startedAt = this.now(); return this.advance(); }
  advance() {
    if (this.finished) return null;
    this.locked = false;
    return (this.current = makeQuestion(this.mode, this.deck.next(), this.elements, this.rng));
  }
  remaining() { return this.mode.timed && this.startedAt != null ? Math.max(0, this.duration - (this.now() - this.startedAt) / 1000) : null; }
  tick() { if (this.mode.timed && !this.finished && this.remaining() <= 0) this.finish(); return this.finished; }
  answer(choice) {
    if (this.finished || this.locked || !this.current) return null;
    if (this.tick()) return null;
    this.locked = true;
    const q = this.current, correct = choice === q.correct;
    this.answered++;
    this.history.push(q.el.z);
    if (correct) this.score++;
    else { this.mistakes.push({ el: q.el, prompt: q.prompt, promptLabel: q.promptLabel, given: choice, correct: q.correct, answerLabel: q.answerLabel }); if (!this.mode.timed && --this.lives <= 0) this.finish(); }
    return { correct, correctAnswer: q.correct, finished: this.finished };
  }
  finish() { if (!this.finished) { this.finished = true; this.endedAt = this.now(); } }
  get accuracy() { return this.answered ? Math.round((this.score / this.answered) * 100) : 0; }
}
