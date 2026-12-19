// @vitest-environment jsdom
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

let render;
beforeEach(async () => {
  vi.useFakeTimers(); document.body.innerHTML = '<div id="root"></div>'; localStorage.clear();
  ({ render } = await import('../pages/quiz/index.js'));
});
afterEach(() => vi.useRealTimers());
const root = () => document.getElementById('root');

describe('Quiz-Oberfläche', () => {
  it('Auswahlseite zeigt alle acht Modi als Links', () => {
    location.hash = '#/quiz'; render(root());
    const links = [...root().querySelectorAll('a.mode-card')].map((a) => a.getAttribute('href'));
    expect(links).toEqual([1, 2, 3, 4, 5, 6, 7, 8].map((i) => `#/quiz?m=${i}`));
  });
  it('Normalmodus ist von Frage bis Ergebnis spielbar (4 Antworten, 3 Leben, Review, Neustart)', () => {
    location.hash = '#/quiz?m=1'; render(root());
    expect(root().querySelectorAll('.ans')).toHaveLength(4);
    expect(root().querySelectorAll('.lives i.on')).toHaveLength(3);
    let guard = 0;
    while (!root().querySelector('.result') && guard++ < 200) { root().querySelector('.ans:not(:disabled)')?.click(); vi.advanceTimersByTime(1500); }
    expect(root().querySelector('.result')).toBeTruthy();
    expect(root().querySelectorAll('.review li')).toHaveLength(3);
    expect(root().textContent).toContain('Nochmal spielen'); expect(root().textContent).toContain('Anderer Modus');
    const stats = JSON.parse(localStorage.getItem('periodicum:quiz-stats')); expect(stats[1].plays).toBe(1);
    [...root().querySelectorAll('button')].find((b) => b.textContent === 'Nochmal spielen').click();
    expect(root().querySelectorAll('.ans')).toHaveLength(4); expect(root().querySelectorAll('.lives i.on')).toHaveLength(3);
  });
  it('Zeitmodus zählt herunter und endet nach 60 Sekunden mit Ergebnis', () => {
    location.hash = '#/quiz?m=8'; const cleanup = render(root());
    expect(root().querySelector('.time').textContent).toContain('60');
    vi.advanceTimersByTime(30_000); expect(Number(root().querySelector('.time b').textContent)).toBeLessThanOrEqual(30);
    vi.advanceTimersByTime(31_000); expect(root().querySelector('.result')).toBeTruthy(); cleanup();
  });
  it('Tastatur 1–4 beantwortet Fragen', () => {
    location.hash = '#/quiz?m=2'; const cleanup = render(root());
    document.dispatchEvent(new KeyboardEvent('keydown', { key: '2' }));
    expect(root().querySelectorAll('.ans:disabled')).toHaveLength(4); expect(root().querySelector('.feedback').textContent).toMatch(/Richtig|Falsch/); cleanup();
  });
});
