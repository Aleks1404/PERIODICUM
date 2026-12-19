import { h } from '../../utils/helpers.js';
import { settings } from '../../services/settings.js';
import { confirmDialog } from '../../components/modals/modal.js';
import { toast } from '../../components/notifications/toast.js';
import { storage } from '../../services/storage.js';

export const title = 'Einstellungen';
export function render(root) {
  const group = (key, options) => {
    const wrap = h('div', { class: 'seg', role: 'group' });
    const paint = () => [...wrap.children].forEach((b) => b.setAttribute('aria-pressed', String(settings.get()[key] === b.dataset.v)));
    options.forEach(([v, label]) => wrap.append(h('button', { class: 'chip', 'data-v': v, onClick: () => { settings.set({ [key]: v }); paint(); toast('Gespeichert', `${label} ist aktiv.`, 1800); } }, label)));
    paint(); return wrap;
  };
  const sec = (t, p, ...c) => h('section', { class: 'setting glass', 'data-glass': 'frosted' }, h('h2', {}, t), h('p', {}, p), ...c);
  const size = h('input', { class: 'range', type: 'range', min: 85, max: 125, step: 5, value: settings.get().textSize, 'aria-label': 'Textgröße', onInput: (e) => settings.set({ textSize: +e.target.value }) });
  root.append(h('div', { class: 'pt-head' }, h('span', { class: 'eyebrow' }, 'Anpassen'), h('h1', {}, 'Einstellungen')),
    h('div', { class: 'settings' },
      sec('Erscheinungsbild', 'Hell, Dunkel oder passend zum System.', group('theme', [['system', 'System'], ['light', 'Hell'], ['dark', 'Dunkel']])),
      sec('Glas-Qualität', 'Automatisch passt sich der Leistung deines Geräts an. Niedrig ersetzt Unschärfe durch flache Flächen.', group('quality', [['auto', 'Automatisch'], ['high', 'Hoch'], ['medium', 'Mittel'], ['low', 'Niedrig']])),
      sec('Animationen', 'Reduziert verkürzt Bewegungen, Aus deaktiviert sie.', group('motion', [['full', 'Voll'], ['reduced', 'Reduziert'], ['off', 'Aus']])),
      sec('Textgröße', 'Skaliert die gesamte Oberfläche.', size),
      sec('Zurücksetzen', 'Setzt alle Einstellungen und die Ansicht des Periodensystems zurück.',
        h('div', {}, h('button', { class: 'btn glass', 'data-glass': 'interactive', onClick: async () => {
          if (await confirmDialog('Einstellungen zurücksetzen?', 'Alle Einstellungen kehren zu den Standardwerten zurück.', 'Zurücksetzen')) {
            settings.reset(); storage.remove('pt-zoom'); storage.remove('pt-compact'); root.replaceChildren(); render(root); toast('Zurückgesetzt', 'Standardeinstellungen sind aktiv.');
          } } }, 'Einstellungen zurücksetzen')))));
}
