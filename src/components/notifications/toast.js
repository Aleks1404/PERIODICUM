import { h } from '../../utils/helpers.js';
export function toast(title, text = '', ms = 3200) {
  const root = document.getElementById('toasts');
  const t = h('div', { class: 'toast glass', 'data-glass': 'elevated' }, h('b', {}, title), text && h('span', {}, text));
  root.append(t);
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 360); }, ms);
}
