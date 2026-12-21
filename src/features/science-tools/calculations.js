export const SCIENCE_FORMULAS=[
{id:'speed',name:'Geschwindigkeit',subject:'Mechanik',formula:'v = s / t',variables:['Weg s (m)','Zeit t (s)'],units:['m','s'],calculate:([s,t])=>s/t,unit:'m/s'},
{id:'force',name:'Kraft',subject:'Mechanik',formula:'F = m · a',variables:['Masse m (kg)','Beschleunigung a (m/s²)'],units:['kg','m/s²'],calculate:([m,a])=>m*a,unit:'N'},
{id:'kinetic',name:'Bewegungsenergie',subject:'Energie',formula:'Eₖ = ½ · m · v²',variables:['Masse m (kg)','Geschwindigkeit v (m/s)'],units:['kg','m/s'],calculate:([m,v])=>.5*m*v*v,unit:'J'},
{id:'ohm',name:'Ohmsches Gesetz',subject:'Elektrizität',formula:'I = U / R',variables:['Spannung U (V)','Widerstand R (Ω)'],units:['V','Ω'],calculate:([u,r])=>u/r,unit:'A'},
{id:'power',name:'Elektrische Leistung',subject:'Elektrizität',formula:'P = U · I',variables:['Spannung U (V)','Stromstärke I (A)'],units:['V','A'],calculate:([u,i])=>u*i,unit:'W'},
{id:'moles',name:'Stoffmenge',subject:'Chemie',formula:'n = m / M',variables:['Masse m (g)','Molare Masse M (g/mol)'],units:['g','g/mol'],calculate:([m,M])=>m/M,unit:'mol'},
{id:'concentration',name:'Stoffmengenkonzentration',subject:'Chemie',formula:'c = n / V',variables:['Stoffmenge n (mol)','Volumen V (L)'],units:['mol','L'],calculate:([n,V])=>n/V,unit:'mol/L'},
{id:'heat',name:'Wärmeenergie',subject:'Thermodynamik',formula:'Q = m · c · ΔT',variables:['Masse m (kg)','Wärmekapazität c (J/(kg·K))','Temperaturänderung ΔT (K)'],units:['kg','J/(kg·K)','K'],calculate:([m,c,d])=>m*c*d,unit:'J'},
{id:'wave',name:'Wellengeschwindigkeit',subject:'Wellen',formula:'v = λ · f',variables:['Wellenlänge λ (m)','Frequenz f (Hz)'],units:['m','Hz'],calculate:([l,f])=>l*f,unit:'m/s'},
{id:'density',name:'Dichte',subject:'Stoffeigenschaften',formula:'ρ = m / V',variables:['Masse m (kg)','Volumen V (m³)'],units:['kg','m³'],calculate:([m,V])=>m/V,unit:'kg/m³'}
];
export function calculateFormula(id,values){const f=SCIENCE_FORMULAS.find(x=>x.id===id);if(!f)throw new RangeError('Unbekannte Formel');if(!Array.isArray(values)||values.length!==f.variables.length||values.some(v=>!Number.isFinite(Number(v))))throw new TypeError('Bitte für jede Größe eine gültige Zahl eingeben.');const n=f.calculate(values.map(Number));if(!Number.isFinite(n))throw new RangeError('Mit diesen Werten ist kein endliches Ergebnis möglich.');return n}
export function projectileRange(v,a,g=9.81){if(![v,a,g].every(Number.isFinite)||v<0||g<=0||a<0||a>90)throw new RangeError('Ungültige Eingabe.');return v*v*Math.sin(2*a*Math.PI/180)/g}
export function pHFromConcentration(c){if(!Number.isFinite(c)||c<=0)throw new RangeError('Die Konzentration muss größer als 0 sein.');return -Math.log10(c)}
