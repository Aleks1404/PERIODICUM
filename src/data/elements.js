/**
 * Elementdatenbank (Stufe 2, Basisdaten).
 * Quelle der Massen: IUPAC-Standardatomgewichte (gerundet). Klammerwerte = Massenzahl des
 * stabilsten bekannten Isotops (kein stabiles Isotop). Z >= 104: Kategorie ist vorhergesagt.
 * Format je Zeile: Symbol|Deutscher Name|Englischer Name (leer = gleich)|Atommasse
 */
const RAW = `H|Wasserstoff|Hydrogen|1.008
He|Helium||4.0026
Li|Lithium||6.94
Be|Beryllium||9.0122
B|Bor|Boron|10.81
C|Kohlenstoff|Carbon|12.011
N|Stickstoff|Nitrogen|14.007
O|Sauerstoff|Oxygen|15.999
F|Fluor|Fluorine|18.998
Ne|Neon||20.180
Na|Natrium|Sodium|22.990
Mg|Magnesium||24.305
Al|Aluminium||26.982
Si|Silicium|Silicon|28.085
P|Phosphor|Phosphorus|30.974
S|Schwefel|Sulfur|32.06
Cl|Chlor|Chlorine|35.45
Ar|Argon||39.948
K|Kalium|Potassium|39.098
Ca|Calcium||40.078
Sc|Scandium||44.956
Ti|Titan|Titanium|47.867
V|Vanadium||50.942
Cr|Chrom|Chromium|51.996
Mn|Mangan|Manganese|54.938
Fe|Eisen|Iron|55.845
Co|Cobalt|Cobalt|58.933
Ni|Nickel||58.693
Cu|Kupfer|Copper|63.546
Zn|Zink|Zinc|65.38
Ga|Gallium||69.723
Ge|Germanium||72.630
As|Arsen|Arsenic|74.922
Se|Selen|Selenium|78.971
Br|Brom|Bromine|79.904
Kr|Krypton||83.798
Rb|Rubidium||85.468
Sr|Strontium||87.62
Y|Yttrium||88.906
Zr|Zirconium||91.224
Nb|Niob|Niobium|92.906
Mo|Molybdän|Molybdenum|95.95
Tc|Technetium||(98)
Ru|Ruthenium||101.07
Rh|Rhodium||102.91
Pd|Palladium||106.42
Ag|Silber|Silver|107.87
Cd|Cadmium||112.41
In|Indium||114.82
Sn|Zinn|Tin|118.71
Sb|Antimon|Antimony|121.76
Te|Tellur|Tellurium|127.60
I|Iod|Iodine|126.90
Xe|Xenon||131.29
Cs|Caesium|Caesium|132.91
Ba|Barium||137.33
La|Lanthan|Lanthanum|138.91
Ce|Cer|Cerium|140.12
Pr|Praseodym|Praseodymium|140.91
Nd|Neodym|Neodymium|144.24
Pm|Promethium||(145)
Sm|Samarium||150.36
Eu|Europium||151.96
Gd|Gadolinium||157.25
Tb|Terbium||158.93
Dy|Dysprosium||162.50
Ho|Holmium||164.93
Er|Erbium||167.26
Tm|Thulium||168.93
Yb|Ytterbium||173.05
Lu|Lutetium||174.97
Hf|Hafnium||178.49
Ta|Tantal|Tantalum|180.95
W|Wolfram|Tungsten|183.84
Re|Rhenium||186.21
Os|Osmium||190.23
Ir|Iridium||192.22
Pt|Platin|Platinum|195.08
Au|Gold||196.97
Hg|Quecksilber|Mercury|200.59
Tl|Thallium||204.38
Pb|Blei|Lead|207.2
Bi|Bismut|Bismuth|208.98
Po|Polonium||(209)
At|Astat|Astatine|(210)
Rn|Radon||(222)
Fr|Francium||(223)
Ra|Radium||(226)
Ac|Actinium||(227)
Th|Thorium||232.04
Pa|Protactinium||231.04
U|Uran|Uranium|238.03
Np|Neptunium||(237)
Pu|Plutonium||(244)
Am|Americium||(243)
Cm|Curium||(247)
Bk|Berkelium||(247)
Cf|Californium||(251)
Es|Einsteinium||(252)
Fm|Fermium||(257)
Md|Mendelevium||(258)
No|Nobelium||(259)
Lr|Lawrencium||(266)
Rf|Rutherfordium||(267)
Db|Dubnium||(268)
Sg|Seaborgium||(269)
Bh|Bohrium||(270)
Hs|Hassium||(277)
Mt|Meitnerium||(278)
Ds|Darmstadtium||(281)
Rg|Roentgenium||(282)
Cn|Copernicium||(285)
Nh|Nihonium||(286)
Fl|Flerovium||(289)
Mc|Moscovium||(290)
Lv|Livermorium||(293)
Ts|Tenness|Tennessine|(294)
Og|Oganesson||(294)`.split('\n');

const S = (...a) => new Set(a);
const CAT = [
  [S(3, 11, 19, 37, 55, 87), 'alkali'], [S(4, 12, 20, 38, 56, 88), 'erdalkali'],
  [S(9, 17, 35, 53, 85, 117), 'halogen'], [S(2, 10, 18, 36, 54, 86, 118), 'edelgas'],
  [S(5, 14, 32, 33, 51, 52), 'halbmetall'], [S(1, 6, 7, 8, 15, 16, 34), 'nichtmetall'],
  [S(13, 31, 49, 50, 81, 82, 83, 84, 113, 114, 115, 116), 'postuebergang'],
];
const GAS = S(1, 2, 7, 8, 9, 10, 17, 18, 36, 54, 86);
const LIQUID = S(35, 80);
const PERIODS = [[1, 2, 1], [3, 10, 2], [11, 18, 3], [19, 36, 4], [37, 54, 5], [55, 86, 6], [87, 118, 7]];

function category(z) {
  for (const [set, c] of CAT) if (set.has(z)) return c;
  if (z >= 57 && z <= 71) return 'lanthanoid';
  if (z >= 89 && z <= 103) return 'actinoid';
  return 'uebergang';
}
function state(z) {
  if (z === 85 || z === 87 || z >= 99) return 'unbekannt';
  return GAS.has(z) ? 'gasförmig' : LIQUID.has(z) ? 'flüssig' : 'fest';
}
/** Position im 18-Spalten-Raster; f-Block (La–Lu, Ac–Lr) in eigenen Zeilen 9/10. */
export function position(z) {
  const [first, , period] = PERIODS.find(([a, b]) => z >= a && z <= b);
  const n = z - first;
  if (period === 1) { const group = z === 1 ? 1 : 18; return { period, group, row: 1, col: group, block: z === 1 ? 's' : 'p' }; }
  if (period <= 3) { const group = n < 2 ? n + 1 : n + 11; return { period, group, row: period, col: group, block: n < 2 ? 's' : 'p' }; }
  if (period <= 5) { const group = n + 1; return { period, group, row: period, col: group, block: group <= 2 ? 's' : group <= 12 ? 'd' : 'p' }; }
  if (n >= 2 && n <= 16) return { period, group: null, row: period === 6 ? 9 : 10, col: 3 + n - 2, block: 'f' };
  const group = n < 2 ? n + 1 : n - 13;
  return { period, group, row: period, col: group, block: group <= 2 ? 's' : group <= 12 ? 'd' : 'p' };
}

export const ELEMENTS = RAW.map((line, i) => {
  const z = i + 1;
  const [symbol, de, en, m] = line.split('|');
  const isotop = m.startsWith('(');
  return {
    z, symbol, de, en: en || de,
    mass: parseFloat(m.replace(/[()]/g, '')), massKind: isotop ? 'isotop' : 'standard',
    category: category(z), categoryStatus: z >= 104 ? 'vorhergesagt' : 'bekannt',
    state: state(z), stateStatus: state(z) === 'unbekannt' ? 'nicht verfügbar' : 'bekannt',
    ...position(z),
  };
});
export const byZ = (z) => ELEMENTS[z - 1];
export const bySymbol = (s) => ELEMENTS.find((e) => e.symbol === s);
export function search(q) {
  const t = q.trim().toLowerCase();
  if (!t) return ELEMENTS;
  return ELEMENTS.filter((e) => e.de.toLowerCase().includes(t) || e.en.toLowerCase().includes(t) || e.symbol.toLowerCase() === t || String(e.z) === t);
}
export function elementOfTheDay(date = new Date()) {
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 864e5);
  return ELEMENTS[day % ELEMENTS.length];
}
