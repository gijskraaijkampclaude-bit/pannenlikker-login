// Kijkt de winkelprijzen na: npm run prijzen           toont wat er veranderd is
//                            npm run prijzen -- bewaar  schrijft de nieuwe prijzen in kern/bronnen.js
// Leest per product één openbare pagina, rustig achter elkaar. Weigert een winkel automatische bezoekers, dan slaan we die over
// en controleer je die prijzen zelf in de winkel. Een lagere prijs is vaak een aanbieding en wordt daarom alleen getoond.
import { readFileSync, writeFileSync } from 'node:fs';
import { BRONNEN, winkelVan } from './kern/bronnen.js';
const bewaar = process.argv.includes('bewaar'), dag = new Intl.DateTimeFormat('sv-SE').format(new Date()), wacht = (ms) => new Promise((k) => setTimeout(k, ms));
const euro = (ct) => `€ ${(ct / 100).toFixed(2).replace('.', ',')}`;

/** Prijs en voorraad uit de productgegevens die winkels voor zoekmachines op de pagina zetten. */
export function leesPagina(html) {
  for (const [, blok] of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/g)) {
    let d; try { d = JSON.parse(blok); } catch { continue; }
    const alle = [d].flat().flatMap((x) => x?.['@graph'] ?? [x]), p = alle.find((x) => [x?.['@type']].flat().some((t) => t === 'Product' || t === 'ProductGroup')); if (!p) continue;
    const o = [p.offers ?? p.hasVariant?.flatMap((v) => v.offers ?? [])].flat(2).filter(Boolean), prijzen = o.map((x) => Number(x.price ?? x.lowPrice)).filter((n) => n > 0);
    // Staat het artikel in de aanbieding, dan rekenen we met de gewone prijs: de actie kan voorbij zijn als wij gaan inkopen.
    const nu = Math.max(...prijzen), van = Number([...html.matchAll(/fromIncludingVat\W+([\d.]+)\W+toIncludingVat\W+([\d.]+)/g)].find((m) => Number(m[2]) === nu)?.[1] ?? 0);
    if (prijzen.length) return { naam: p.name, prijs: Math.round(Math.max(nu, van) * 100), actie: van > nu ? Math.round(nu * 100) : 0, voorraad: o.some((x) => /InStock|LimitedAvailability|BackOrder|PreOrder/.test(x.availability ?? 'InStock')) };
  }
  return null;
}
async function kijk(ref) {
  try { const r = await fetch(winkelVan(ref).url, { headers: { 'User-Agent': 'Mozilla/5.0 (prijscontrole)', 'Accept-Language': 'nl' }, signal: AbortSignal.timeout(30000) }); return { status: r.status, ...(r.ok && leesPagina(await r.text())) }; }
  catch { return { status: 0 }; }
}
if (process.argv[1]?.endsWith('prijzen.js')) {
  const per = Map.groupBy(Object.keys(BRONNEN), (r, i) => r[0] + i % 2), nieuw = structuredClone(BRONNEN), uit = { gelijk: [], duurder: [], goedkoper: [], op: [], mis: [] };
  await Promise.all([...per].map(async ([, refs]) => {
    let geweigerd = 0;
    for (const ref of refs) {
      const [naam, oud] = BRONNEN[ref], wie = `${winkelVan(ref).naam}: ${naam}`;
      if (geweigerd > 1) { uit.mis.push(`${wie} (winkel weigert, kijk zelf)`); continue; }
      const n = await kijk(ref); if ([401, 403, 429].includes(n.status)) geweigerd++;
      if (!n.prijs) uit.mis.push(`${wie} (${n.status || 'geen antwoord'}) ${winkelVan(ref).url}`);
      else {
        if (!n.voorraad) uit.op.push(`${wie} ${winkelVan(ref).url}`);
        if (n.prijs > oud) { uit.duurder.push(`${wie}: ${euro(oud)} wordt ${euro(n.prijs)}`); nieuw[ref] = [naam, n.prijs, dag]; }
        else { (n.prijs < oud ? uit.goedkoper : uit.gelijk).push(`${wie}: ${euro(n.prijs)}, wij rekenen met ${euro(oud)}`); nieuw[ref] = [naam, oud, dag]; }
      }
      await wacht(400);
    }
  }));
  const toon = (t, l) => l.length && console.log(`\n${t} (${l.length})\n  ${l.join('\n  ')}`);
  console.log(`${uit.gelijk.length} prijzen kloppen nog.`); toon('Duurder geworden', uit.duurder); toon('Nu goedkoper, vaak een aanbieding', uit.goedkoper); toon('Niet op voorraad', uit.op); toon('Niet na te kijken', uit.mis);
  if (bewaar) {
    const kop = readFileSync('kern/bronnen.js', 'utf8').split('export const BRONNEN')[0];
    writeFileSync('kern/bronnen.js', `${kop}export const BRONNEN = {\n${Object.entries(nieuw).map(([k, v]) => `  ${JSON.stringify(k)}: [${v.map((x) => JSON.stringify(x)).join(', ')}],\n`).join('')}};\n`);
    console.log('\nkern/bronnen.js is bijgewerkt. Het aantal vakjes per product past zich vanzelf aan.');
  }
}
