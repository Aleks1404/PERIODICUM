import { describe, it, expect } from 'vitest';
import { ELEMENTS, byZ, search, elementOfTheDay } from '../data/elements.js';
import { CATEGORIES } from '../data/categories.js';

describe('Elementdatenbank', () => {
  it('enthält 118 Elemente mit lückenlosen Ordnungszahlen', () => {
    expect(ELEMENTS).toHaveLength(118);
    ELEMENTS.forEach((e, i) => expect(e.z).toBe(i + 1));
  });
  it('Symbole und deutsche Namen sind eindeutig', () => {
    expect(new Set(ELEMENTS.map((e) => e.symbol)).size).toBe(118);
    expect(new Set(ELEMENTS.map((e) => e.de)).size).toBe(118);
  });
  it('stichprobenartig korrekte Daten', () => {
    expect([byZ(1).symbol, byZ(26).symbol, byZ(79).de, byZ(80).de, byZ(118).symbol]).toEqual(['H', 'Fe', 'Gold', 'Quecksilber', 'Og']);
    expect(byZ(6).mass).toBe(12.011);
    expect(byZ(43).massKind).toBe('isotop');
  });
  it('jede Rasterposition ist eindeutig und im gültigen Bereich', () => {
    const seen = new Set(ELEMENTS.map((e) => `${e.row},${e.col}`));
    expect(seen.size).toBe(118);
    ELEMENTS.forEach((e) => { expect(e.col).toBeGreaterThanOrEqual(1); expect(e.col).toBeLessThanOrEqual(18); expect([1, 2, 3, 4, 5, 6, 7, 9, 10]).toContain(e.row); });
  });
  it('Perioden- und Gruppenzuordnung', () => {
    expect([byZ(2).group, byZ(10).group, byZ(18).group, byZ(36).group, byZ(86).group, byZ(118).group]).toEqual([18, 18, 18, 18, 18, 18]);
    expect([byZ(21).group, byZ(72).group, byZ(104).group, byZ(31).group, byZ(81).group]).toEqual([3, 4, 4, 13, 13]);
    expect(byZ(57).group).toBeNull(); expect(byZ(71).group).toBeNull(); expect(byZ(103).group).toBeNull();
    expect(ELEMENTS.filter((e) => e.row === 9)).toHaveLength(15);
    expect(ELEMENTS.filter((e) => e.row === 10)).toHaveLength(15);
    [[1, 1], [2, 1], [3, 2], [11, 3], [19, 4], [37, 5], [55, 6], [87, 7]].forEach(([z, p]) => expect(byZ(z).period).toBe(p));
  });
  it('Elemente pro Periode: 2, 8, 8, 18, 18, 32, 32', () => {
    expect([1, 2, 3, 4, 5, 6, 7].map((p) => ELEMENTS.filter((e) => e.period === p).length)).toEqual([2, 8, 8, 18, 18, 32, 32]);
  });
  it('alle Kategorien sind gültig und besetzt', () => {
    ELEMENTS.forEach((e) => expect(CATEGORIES).toHaveProperty(e.category));
    Object.keys(CATEGORIES).forEach((c) => expect(ELEMENTS.some((e) => e.category === c)).toBe(true));
    expect(ELEMENTS.filter((e) => e.category === 'lanthanoid')).toHaveLength(15);
    expect(ELEMENTS.filter((e) => e.category === 'actinoid')).toHaveLength(15);
    expect(ELEMENTS.filter((e) => e.category === 'edelgas')).toHaveLength(7);
  });
  it('kennzeichnet Unsicheres', () => {
    expect(byZ(103).categoryStatus).toBe('bekannt'); expect(byZ(104).categoryStatus).toBe('vorhergesagt');
    expect(byZ(80).state).toBe('flüssig'); expect(byZ(35).state).toBe('flüssig'); expect(byZ(118).state).toBe('unbekannt');
  });
  it('Suche und Element des Tages', () => {
    expect(search('gold')[0].symbol).toBe('Au'); expect(search('26')[0].symbol).toBe('Fe'); expect(search('he')).toContainEqual(byZ(2));
    expect(search('')).toHaveLength(118);
    expect(elementOfTheDay(new Date(2026, 11, 18))).toBe(elementOfTheDay(new Date(2026, 11, 18)));
  });
});
