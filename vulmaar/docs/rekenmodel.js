// Rekenmodel achter het bedrijfsplan. Draai met: node docs/rekenmodel.js
// Alles exclusief btw. De inkoop is de gewone winkelprijs van december 2026; de rest zijn aannames om te toetsen.
import { PRODUCTEN } from '../kern/producten.js';
import { TARIEF } from '../kern/dienst.js';
const WINKEL = PRODUCTEN.filter((p) => !['wens', 'kaart'].includes(p.id));
export const A = {
  besteed: 50,        // budget in euro; wat overblijft gaat standaard op een cadeaukaart
  kaart: 6,           // deel daarvan op een cadeaukaart, daar verdien je niets op
  thuis: 0.3,         // deel dat thuis laat bezorgen
  inkoop: WINKEL.reduce((n, p) => n + p.inkoop, 0) / WINKEL.reduce((n, p) => n + p.munten * 100, 0), // gewone winkelprijs zonder btw
  doos: 2.75,         // doos, vulling, kaartje, lint
  minuten: 9, uurloon: 24, // verzamelen, inpakken, controleren
  bezorging: 7.4,     // PostNL-tarief lage aantallen, volgens zoekresultaat
  palletPerDoos: 1.5, // bezorging naar het bedrijf
  breuk: 0.03,        // over de inkoop: breuk, restvoorraad, nazending
};
export function perDoos(a = A) {
  const omzet = a.besteed + TARIEF.inpak / 100 + a.thuis * TARIEF.thuis / 100;
  const inkoop = (a.besteed - a.kaart) * a.inkoop + a.kaart, kosten = inkoop * (1 + a.breuk) + a.doos + a.minuten / 60 * a.uurloon + a.thuis * a.bezorging + (1 - a.thuis) * a.palletPerDoos;
  return { omzet, inkoop, over: omzet - kosten };
}
export const VAST = [['Hosting, domein, mail', 500], ['Verzekering', 900], ['Boekhouder', 1500], ['Jurist: voorwaarden en privacy', 1200], ['Opslag en inpakruimte, 3 maanden', 2400], ['Proefdozen en foto\'s', 1200], ['Marketing', 3500], ['Onvoorzien', 1300]];
const e = (n) => n.toFixed(2).replace('.', ',');
const p = perDoos(), vast = VAST.reduce((n, [, b]) => n + b, 0);
console.log(`inkoop ${(A.inkoop * 100).toFixed(1)}% | omzet per pakket ${e(p.omzet)} | over ${e(p.over)} (${(100 * p.over / p.omzet).toFixed(0)}%) | vast ${vast} | break-even ${Math.ceil(vast / p.over)} pakketten`);
const i0 = p.inkoop; console.log(`inkoop ${e(i0)} | breuk ${e(i0 * A.breuk)} | doos ${e(A.doos)} | inpakken ${e(A.minuten / 60 * A.uurloon)} | bezorgen ${e(A.thuis * A.bezorging + (1 - A.thuis) * A.palletPerDoos)}`);
for (const n of [150, 500, 1000, 2500]) console.log(n, 'pakketten: omzet', Math.round(n * p.omzet), 'resultaat', Math.round(n * p.over - vast), 'inkoop vooraf', Math.round(n * p.inkoop));
for (const k of [10, 20]) { const r = perDoos({ ...A, inkoop: A.inkoop * (1 - k / 100) }); console.log(k + '% korting bij inkoop: over', e(r.over), '| break-even', Math.ceil(vast / r.over)); }
{ const p60 = (thuis) => .6 * (50 + (TARIEF.inpak + (thuis ? TARIEF.thuis : 0)) / 100); console.log('voorschot van 60% per pakket:', e(p60(1)), 'als thuisbezorgen mag,', e(p60(0)), 'als alles naar het werk gaat'); }
console.log('inkoop 5 procentpunt duurder:', e(perDoos({ ...A, inkoop: A.inkoop + .05 }).over), '| 15 minuten inpakken:', e(perDoos({ ...A, minuten: 15 }).over));
