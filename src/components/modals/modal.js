import { h } from '../../utils/helpers.js';
const CLOSE = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
let active = null;
export function closeModal() { active?.close(); }
export function openModal(content, label = 'Dialog') {
  closeModal();
  const app = document.getElementById('app');
  const previous = document.activeElement;
  const panel = h('div', { class: 'modal glass', 'data-glass': 'frosted elevated', role: 'dialog', 'aria-modal': 'true', 'aria-label': label, tabindex: '-1' },
    h('button', { class: 'modal-close', 'aria-label': 'Schließen', html: CLOSE, onClick: () => api.close() }), content);
  const backdrop = h('div', { class: 'modal-backdrop', onClick: (e) => e.target === backdrop && api.close() }, panel);
  const onKey = (e) => {
    if (e.key === 'Escape') return api.close();
    if (e.key !== 'Tab') return;
    const f = [...panel.querySelectorAll('button,[href],input,[tabindex]:not([tabindex="-1"])')].filter((n) => !n.disabled);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };
  const api = { close() {
    if (active !== api) return; active = null;
    document.removeEventListener('keydown', onKey); app.classList.remove('modal-open');
    backdrop.classList.add('closing'); setTimeout(() => backdrop.remove(), 260); previous?.focus?.();
  } };
  document.addEventListener('keydown', onKey);
  document.body.append(backdrop); app.classList.add('modal-open'); active = api;
  panel.focus();
  return api;
}
export function confirmDialog(title, text, confirmLabel = 'Bestätigen') {
  return new Promise((resolve) => {
    let done = false;
    const end = (v) => { if (!done) { done = true; resolve(v); } api.close(); };
    const api = openModal(h('div', {}, h('h2', {}, title), h('p', { class: 'note' }, text),
      h('div', { class: 'detail-nav' }, h('button', { class: 'btn glass btn-ghost', 'data-glass': 'interactive', onClick: () => end(false) }, 'Abbrechen'),
        h('button', { class: 'btn btn-solid', onClick: () => end(true) }, confirmLabel))), title);
    const mo = new MutationObserver(() => { if (!document.querySelector('.modal-backdrop')) { mo.disconnect(); end(false); } });
    mo.observe(document.body, { childList: true });
  });
}
