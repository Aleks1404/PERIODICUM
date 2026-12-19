import { describe, it, expect } from 'vitest';
import { MODES, Deck, QuizSession, makeQuestion, modeById, valueOf } from '../features/quiz-engine/engine.js';
import { ELEMENTS } from '../data/elements.js';

const seeded = (seed = 7) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

describe('Quiz-Engine', () => {
  it('definiert acht Modi in korrekter Reihenfolge', () => {
    expect(MODES.map((m) => `${m.from}>${m.to}${m.timed ? 't' : ''}`)).toEqual(['symbol>z', 'z>symbol', 'symbol>name', 'name>symbol', 'symbol>zt', 'z>symbolt', 'symbol>namet', 'name>symbolt']);
    expect(modeById(5).timed).toBe(true);
  });
  it('jede Frage hat vier eindeutige Antworten mit genau einer richtigen', () => {
    for (const mode of MODES) for (const el of ELEMENTS) {
      const q = makeQuestion(mode, el, ELEMENTS, seeded(el.z));
      expect(q.choices).toHaveLength(4); expect(new Set(q.choices).size).toBe(4);
      expect(q.choices.filter((c) => c === valueOf(el, mode.to))).toHaveLength(1);
      expect(q.correct).toBe(valueOf(el, mode.to));
    }
  });
  it('Deck nutzt alle 118 Elemente je Durchgang genau einmal, vor dem Neumischen', () => {
    const d = new Deck(ELEMENTS, seeded());
    const first = Array.from({ length: 118 }, () => d.next());
    expect(new Set(first).size).toBe(118);
    const second = Array.from({ length: 118 }, () => d.next());
    expect(new Set(second).size).toBe(118); expect(d.cycle).toBe(2);
    expect(first[117]).not.toBe(second[0]);
  });
  it('Normalmodus: 3 Leben, Ende nach dem dritten Fehler', () => {
    const s = new QuizSession(modeById(1), { rng: seeded() }); s.start();
    const wrong = () => s.current.choices.find((c) => c !== s.current.correct);
    expect(s.answer(s.current.correct).correct).toBe(true); s.advance();
    expect(s.answer(wrong()).correct).toBe(false); expect(s.lives).toBe(2); s.advance();
    s.answer(wrong()); s.advance(); const r = s.answer(wrong());
    expect(r.finished).toBe(true); expect(s.finished).toBe(true); expect(s.mistakes).toHaveLength(3); expect(s.score).toBe(1); expect(s.accuracy).toBe(25);
    expect(s.answer('x')).toBeNull();
  });
  it('sperrt Doppelantworten bis zur nächsten Frage', () => {
    const s = new QuizSession(modeById(2), { rng: seeded() }); s.start();
    s.answer(s.current.correct); expect(s.answer(s.current.correct)).toBeNull(); expect(s.answered).toBe(1);
    s.advance(); expect(s.answer(s.current.correct)).not.toBeNull();
  });
  it('Zeitmodus: kein Lebensverlust, endet nach 60 s', () => {
    let t = 0; const s = new QuizSession(modeById(7), { rng: seeded(), now: () => t }); s.start();
    expect(s.lives).toBeNull(); expect(s.remaining()).toBe(60);
    for (let i = 0; i < 5; i++) { s.answer(s.current.choices.find((c) => c !== s.current.correct)); s.advance(); }
    expect(s.finished).toBe(false); expect(s.mistakes).toHaveLength(5);
    t = 59_900; expect(s.tick()).toBe(false); t = 60_000; expect(s.tick()).toBe(true);
    expect(s.answer(s.current.correct)).toBeNull(); expect(s.remaining()).toBe(0);
  });
});
