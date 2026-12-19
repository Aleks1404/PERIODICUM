import { h } from '../../utils/helpers.js';
import { MODES, modeById, QuizSession } from '../../features/quiz-engine/engine.js';
import { getStats, recordResult } from '../../features/quiz-engine/stats.js';
import { params, navigate } from '../../app/router.js';
import { openElementDetail } from '../../components/periodic-table/element-detail.js';

export const title = 'Quiz';
export function render(root) {
  const mode = modeById(params().get('m'));
  return mode ? play(root, mode) : select(root);
}

function select(root) {
  const stats = getStats();
  const card = (m) => {
    const st = stats[m.id];
    return h('a', { class: 'mode-card glass', 'data-glass': 'interactive', href: `#/quiz?m=${m.id}` },
      h('span', { class: 'mode-n' }, String(m.id).padStart(2, '0')),
      h('strong', {}, m.title),
      h('span', { class: 'note' }, m.timed ? '60 Sekunden · so viele wie möglich' : '3 Leben · bis zum letzten Fehler'),
      h('span', { class: 'mode-best' }, st ? `Rekord ${st.best} · ${st.plays}× gespielt` : 'Noch nicht gespielt'));
  };
  root.append(h('div', { class: 'pt-head' }, h('span', { class: 'eyebrow' }, 'Lernen'), h('h1', {}, 'Quiz'),
      h('p', { class: 'lede' }, 'Acht Modi, 118 Elemente. Jedes Element kommt genau einmal vor, bevor neu gemischt wird.')),
    h('h2', { class: 'sec-title' }, 'Klassisch · 3 Leben'), h('div', { class: 'mode-grid' }, MODES.filter((m) => !m.timed).map(card)),
    h('h2', { class: 'sec-title' }, 'Zeitmodus · 60 Sekunden'), h('div', { class: 'mode-grid' }, MODES.filter((m) => m.timed).map(card)));
}

function play(root, mode) {
  const s = new QuizSession(mode);
  let timer = 0, next = 0, q = s.start();
  const wrap = h('section', { class: 'quiz' });
  root.append(wrap);
  const hud = h('div', { class: 'quiz-hud glass', 'data-glass': 'frosted' });
  const bar = h('i'), prog = h('div', { class: 'bar', role: 'progressbar', 'aria-label': mode.timed ? 'Verbleibende Zeit' : 'Fortschritt im Durchgang' }, bar);
  const body = h('div', { class: 'quiz-body' });
  wrap.append(hud, prog, body);

  const paintHud = () => {
    const rem = s.remaining();
    hud.replaceChildren(
      h('button', { class: 'btn-quit', onClick: () => navigate('quiz') }, '← Modi'),
      h('span', {}, h('b', {}, s.score), ' Punkte'),
      h('span', {}, 'Frage ', h('b', {}, s.answered + (s.finished ? 0 : 1))),
      mode.timed ? h('span', { class: 'time' }, h('b', {}, Math.ceil(rem)), ' s')
        : h('span', { class: 'lives', 'aria-label': `${s.lives} Leben` }, Array.from({ length: s.maxLives }, (_, i) => h('i', { class: i < s.lives ? 'on' : '' }))));
    bar.style.width = (mode.timed ? (rem / s.duration) * 100 : (s.deck.position / s.elements.length) * 100) + '%';
    prog.setAttribute('aria-valuenow', Math.round(parseFloat(bar.style.width)));
  };
  const ask = () => {
    const fb = h('p', { class: 'feedback', 'aria-live': 'assertive' });
    const btns = q.choices.map((c, i) => h('button', { class: 'ans glass', 'data-glass': 'interactive', 'data-v': c, onClick: () => pick(c) }, h('kbd', {}, i + 1), h('span', {}, c)));
    body.replaceChildren(h('div', { class: 'q-card glass', 'data-glass': 'elevated' }, h('span', { class: 'eyebrow' }, q.promptLabel + ' → ' + q.answerLabel), h('div', { class: `q-prompt ${q.mode.from}` }, q.prompt)),
      h('div', { class: 'answers' }, btns), fb);
    paintHud();
  };
  const pick = (c) => {
    const r = s.answer(c); if (!r) return;
    body.querySelectorAll('.ans').forEach((b) => { b.disabled = true; if (b.dataset.v === r.correctAnswer) b.classList.add('correct'); else if (b.dataset.v === c) b.classList.add('wrong'); });
    body.querySelector('.feedback').textContent = r.correct ? 'Richtig' : `Falsch – richtig ist ${r.correctAnswer}`;
    paintHud();
    next = setTimeout(() => { if (s.finished) return results(); q = s.advance(); ask(); }, r.correct ? 650 : 1400);
  };
  const results = () => {
    clearInterval(timer); clearTimeout(next);
    const best = recordResult(mode.id, s);
    paintHud(); bar.style.width = '100%';
    const miss = s.mistakes;
    body.replaceChildren(h('div', { class: 'q-card glass result', 'data-glass': 'elevated' },
      h('span', { class: 'eyebrow' }, mode.title), h('div', { class: 'q-prompt' }, s.score),
      h('p', { class: 'lede' }, `${s.score} von ${s.answered} richtig · ${s.accuracy} % Treffer${s.score === best.best && s.score > 0 ? ' · neuer Rekord' : ` · Rekord ${best.best}`}`),
      h('div', { class: 'hero-actions' },
        h('button', { class: 'btn btn-solid', onClick: () => { clearInterval(timer); root.replaceChildren(); render(root); } }, 'Nochmal spielen'),
        h('a', { class: 'btn glass', 'data-glass': 'interactive', href: '#/quiz' }, 'Anderer Modus'),
        h('a', { class: 'btn glass', 'data-glass': 'interactive', href: '#/' }, 'Startseite'))),
      h('h2', { class: 'sec-title' }, miss.length ? `Fehler wiederholen (${miss.length})` : 'Keine Fehler – stark!'),
      h('ul', { class: 'review' }, miss.map((m) => h('li', { class: 'glass', 'data-glass': 'clear' },
        h('span', {}, h('small', {}, m.promptLabel), ' ', h('b', {}, m.prompt)), h('span', {}, h('s', {}, m.given), ' → ', h('b', {}, m.correct)),
        h('button', { class: 'chip', onClick: () => openElementDetail(m.el) }, 'Element ansehen')))));
  };
  const onKey = (e) => { const i = '1234'.indexOf(e.key); if (i >= 0 && q && !s.finished && !s.locked) body.querySelectorAll('.ans')[i]?.click(); };
  document.addEventListener('keydown', onKey);
  if (mode.timed) timer = setInterval(() => { if (s.tick()) { if (!s.locked) results(); } else paintHud(); }, 100);
  ask();
  return () => { clearInterval(timer); clearTimeout(next); document.removeEventListener('keydown', onKey); };
}
