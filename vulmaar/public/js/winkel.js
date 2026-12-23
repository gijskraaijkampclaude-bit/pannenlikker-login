import { h, rauw, meer } from './hulp.js';
import { teken, maat, kleur } from './tekening.js';

const K = { karton: '#cf9660', licht: '#e0ad79', donker: '#a86f3d', binnen: '#7d4c26', inkt: '#4a0a27', rood: '#d92d3e', geel: '#ffc72c' };
export const munt = rauw('<svg class="munt" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="10" fill="#b97f00"/><circle cx="12" cy="11" r="10" fill="#ffc72c"/><path d="M12 11q-7-6-6 0t6 0q7-6 6 0t-6 0zM12 11l-3 6M12 11l3 6" fill="none" stroke="#7a4b00" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>');
export const munten = (n) => h`<span class="munten">${munt}<b>${n}</b><span class="sr"> ${n === 1 ? 'munt' : 'munten'}</span></span>`;

const strik = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0Q-26 40-46 62l24-2 6 20Q-2 40 0 0Q26 40 46 62l-24-2-6 20Q2 40 0 0z" fill="#a81f30"/><path d="M0 0Q-84-62-84-6T0 0z" fill="${K.rood}"/><path d="M0 0Q84-62 84-6T0 0z" fill="${K.rood}"/><path d="M0 0Q-60-30-62-8T0 0zM0 0Q60-30 62-8T0 0z" fill="#a81f30"/><rect x="-15" y="-15" width="30" height="30" rx="9" fill="${K.rood}"/></g>`;
const wol = Array.from({ length: 34 }, (_, i) => `<path d="M${62 + i * 15.5} ${312 + (i * 7) % 13}q${10 + (i * 5) % 9} ${-26 - (i * 11) % 16} ${24 - (i * 3) % 20} 4" stroke="${i % 3 ? '#ffe3a8' : '#f6cd7c'}" stroke-width="5" fill="none" stroke-linecap="round"/>`).join('');

/** De doos als één tekening. items: [{id, aantal}], producten: Map van id naar product. */
export function doosBeeld(items, producten, { naam = '', dicht = false, nieuw = '' } = {}) {
  const voor = `<path d="M44 306h552l-14 196q-1 10-11 10H69q-10 0-11-10z" fill="${K.karton}"/><path d="M596 306l-14 196q-1 10-11 10h-56l14-206z" fill="${K.donker}" opacity=".45"/><path d="M44 306h552l-1 12H45z" fill="${K.licht}"/>`;
  const kaart = naam ? `<g transform="rotate(-3 320 420)"><rect x="204" y="378" width="232" height="84" rx="6" fill="#fff"/><text x="320" y="408" text-anchor="middle" font-family="Figtree,sans-serif" font-size="17" fill="${K.inkt}">voor</text><text x="320" y="444" text-anchor="middle" font-family="Caprasimo,serif" font-size="${Math.min(34, 330 / Math.max(naam.length, 1))}" fill="${K.inkt}">${h`${naam}`}</text></g>` : '';
  if (dicht) return rauw(`<svg class="doos" viewBox="0 120 640 420" role="img" aria-label="Je dichte doos"><ellipse cx="320" cy="512" rx="290" ry="16" fill="${K.inkt}" opacity=".18"/>${voor}<path d="M44 306L92 236h456l48 70z" fill="${K.licht}"/><path d="M320 236v70" stroke="${K.donker}" stroke-width="3"/><path d="M296 236h48l6 276h-60z" fill="${K.rood}"/><path d="M344 236l6 276h-14l-6-276z" fill="${K.inkt}" opacity=".18"/>${strik(320, 250, 1.2)}${kaart}</svg>`);

  const stuks = items.flatMap((i) => { const p = producten.get(i.id); return p ? Array.from({ length: i.aantal }, (_, n) => ({ p, nieuw: i.id === nieuw && n === i.aantal - 1, ...maat(p.tekening) })) : []; });
  const rijen = stuks.length <= 4 ? 1 : stuks.length <= 9 ? 2 : 3;
  const op = [...stuks].sort((a, b) => b.h - a.h), per = Math.ceil(op.length / rijen);
  let dingen = '';
  for (let r = 0; r < rijen; r++) {
    // Achterste rij eerst en hoger; binnen een rij om en om, zodat hoog en laag afwisselen.
    const rij = op.slice(r * per, (r + 1) * per).reduce((l, d, i) => (i % 2 ? l.push(d) : l.unshift(d), l), []);
    const diep = rijen - 1 - r, S = 1.12, breed = rij.reduce((n, d) => n + d.w * S, 0), vak = 500 - diep * 26;
    const gat = rij.length > 1 ? Math.min(16, (vak - breed) / (rij.length - 1)) : 0;
    let x = 320 - (breed + gat * (rij.length - 1)) / 2;
    for (const d of rij) {
      const y = 306 + Math.min(d.h * .16, 22) - diep * 58 - d.h * S;
      dingen += `<g ${d.nieuw ? 'class="nieuw"' : ''}><svg x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(d.w * S).toFixed(1)}" height="${(d.h * S).toFixed(1)}" overflow="visible">${teken(d.p.tekening)}</svg></g>`;
      x += d.w * S + gat;
    }
  }
  const zegt = stuks.length ? `Doos met ${items.map((i) => producten.get(i.id)?.naam).filter(Boolean).join(', ')}` : 'Een lege doos';
  return rauw(`<svg class="doos" viewBox="0 0 640 540" role="img" aria-label="${h`${zegt}`}"><ellipse cx="320" cy="512" rx="290" ry="16" fill="${K.inkt}" opacity=".18"/><path d="M92 226L20 170q-5-5 2-7l96-15 28 78zM548 226l72-56q5-5-2-7l-96-15-28 78z" fill="${K.donker}"/><path d="M92 226h456l48 82H44z" fill="${K.binnen}"/><path d="M92 226h456l6 11H86z" fill="${K.donker}"/>${dingen}${wol}${voor}<path d="M44 306L4 366q-3 6 5 7l42 6zM596 306l40 60q3 6-5 7l-42 6z" fill="${K.licht}"/>${kaart}</svg>`);
}

// Eén rondje per munt zolang dat leesbaar blijft, daarboven een balk.
export const muntrij = (uit, budget) => budget <= 60
  ? h`<div class="muntrij" aria-hidden="true">${Array.from({ length: budget }, (_, i) => h`<i class="${i < budget - uit ? '' : 'weg'}"></i>`)}</div>`
  : h`<div class="muntbalk" aria-hidden="true"><i style="width:${100 * (budget - uit) / budget}%"></i></div>`;

export const LABEL = { vegan: 'Vegan', glutenvrij: 'Glutenvrij', 'zonder noten': 'Zonder noten' };
export const kaartje = (p, knop) => h`<li class="product" data-id="${p.id}" style="--k:${kleur(p.tekening)}">
  <button class="beeld" data-doe="bekijk" data-id="${p.id}" data-f="b-${p.id}" aria-label="Bekijk ${p.naam}">${rauw(teken(p.tekening))}</button>
  <h3>${p.naam}</h3><div class="onder">${munten(p.munten)}<span class="actie">${knop}</span></div></li>`;
export const stapper = (p, n, kan) => p.over === 0 && !n ? h`<span class="op">Op</span>` : n
  ? h`<span class="stapper"><button data-doe="min" data-id="${p.id}" data-f="m-${p.id}" aria-label="Eén ${p.naam} minder">−</button><b aria-live="polite">${n}</b><button data-doe="plus" data-id="${p.id}" data-f="p-${p.id}" aria-disabled="${!kan}" aria-label="Nog een ${p.naam}">+</button></span>`
  : h`<button class="erin" data-doe="plus" data-id="${p.id}" data-f="p-${p.id}" aria-disabled="${!kan}" aria-label="${p.naam} in de doos">In de doos</button>`;

export const productInfo = (p, knop = '') => h`<div class="info" style="--k:${kleur(p.tekening)}"><div class="beeld">${rauw(teken(p.tekening))}</div><div>
  <h2 id="dialoogtitel">${p.naam}</h2><p>${p.omschrijving}</p><p>${munten(p.munten)}</p>
  <dl>${p.ingredienten && h`<dt>Ingrediënten</dt><dd>${p.ingredienten}</dd>`}${p.allergenen && h`<dt>Allergenen</dt><dd>${p.allergenen}</dd>`}
  ${p.labels && h`<dt>Geschikt voor</dt><dd>${p.labels.split(',').map((l) => LABEL[l]).join(', ')}</dd>`}<dt>Ruimte in de doos</dt><dd>${meer(p.ruimte, 'vakje', 'vakjes')} van 24</dd>
  ${p.over !== null && h`<dt>Nog beschikbaar</dt><dd>${p.over}</dd>`}</dl>${knop}</div></div>`;
