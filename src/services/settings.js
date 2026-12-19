import { storage } from './storage.js';
import { detectQuality } from './device-detection.js';
import { bus } from '../app/event-bus.js';

export const DEFAULTS = { theme: 'system', quality: 'auto', motion: 'full', textSize: 100 };
let state = { ...DEFAULTS, ...storage.get('settings', {}) };
const mq = matchMedia('(prefers-color-scheme: light)');

export function apply() {
  const root = document.documentElement;
  root.dataset.theme = state.theme === 'system' ? (mq.matches ? 'light' : 'dark') : state.theme;
  root.dataset.quality = state.quality === 'auto' ? detectQuality() : state.quality;
  root.dataset.motion = state.motion === 'full' && matchMedia('(prefers-reduced-motion: reduce)').matches ? 'reduced' : state.motion;
  root.style.fontSize = `${state.textSize}%`;
}
export const settings = {
  get: () => ({ ...state }),
  set(patch) { state = { ...state, ...patch }; storage.set('settings', state); apply(); bus.emit('settings', state); },
  reset() { state = { ...DEFAULTS }; storage.set('settings', state); apply(); bus.emit('settings', state); },
};
mq.addEventListener('change', () => state.theme === 'system' && apply());
