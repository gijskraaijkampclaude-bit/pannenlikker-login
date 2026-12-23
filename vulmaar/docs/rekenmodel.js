// Rekenmodel achter het bedrijfsplan. Draai met: node docs/rekenmodel.js
// Alles exclusief btw. De marge komt uit het voorbeeldassortiment; de rest zijn aannames om te toetsen.
import { PRODUCTEN } from '../kern/producten.js';
import { TARIEF } from '../kern/dienst.js';
export const A = {
  besteed: 46,        // gemiddeld gebruikte punten bij een budget van 50
  thuis: 0.3,         // deel dat thuis laat bezorgen
  inkoop: PRODUCTEN.reduce((n, p) => n + p.inkoop, 0) / PRODUCTEN.reduce((n, p) => n + p.munten * 100, 0),
  doos: 2.75,         // doos, vulling, kaartje, lint
  minuten: 9, uurloon: 24, // verzamelen, inpakken, controleren
  bezorging: 7.4,     // PostNL-tarief lage aantallen, volgens zoekresultaat
  palletPerDoos: 1.5, // bezorging naar het bedrijf
  breuk: 0.03,        // over de inkoop: breuk, restvoorraad, nazending
};
export function perDoos(a = A) {
  const omzet = a.besteed + TARIEF.inpak / 100 + a.thuis * TARIEF.thuis / 100;
  const inkoop = a.besteed * a.inkoop, kosten = inkoop * (1 + a.breuk) + a.doos + a.minuten / 60 * a.uurloon + a.thuis * a.bezorging + (1 - a.thuis) * a.palletPerDoos;
  return { omzet, inkoop, over: omzet - kosten };
}
export const VAST = [['Hosting, domein, mail', 500], ['Verzekering', 900], ['Boekhouder', 1500], ['Jurist: voorwaarden en privacy', 1200], ['Opslag en inpakruimte, 3 maanden', 2400], ['Proefdozen en foto\'s', 1200], ['Marketing', 3500], ['Onvoorzien', 1300]];
const e = (n) => n.toFixed(2).replace('.', ',');
const p = perDoos(), vast = VAST.reduce((n, [, b]) => n + b, 0);
console.log(`inkoop ${(A.inkoop * 100).toFixed(1)}% | omzet per pakket ${e(p.omzet)} | over ${e(p.over)} (${(100 * p.over / p.omzet).toFixed(0)}%) | vast ${vast} | break-even ${Math.ceil(vast / p.over)} pakketten`);
for (const n of [150, 500, 1000, 2500]) console.log(n, 'pakketten: omzet', Math.round(n * p.omzet), 'resultaat', Math.round(n * p.over - vast), 'inkoop vooraf', Math.round(n * p.inkoop));
console.log('inkoop 5 punten duurder:', e(perDoos({ ...A, inkoop: A.inkoop + .05 }).over), '| 15 minuten inpakken:', e(perDoos({ ...A, minuten: 15 }).over));
