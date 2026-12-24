import { h, $, $$, api, prijs, meld, zet, meer, DEMO } from './hulp.js';
import { maakZoeker, rangschik, past as opLeeftijd, LEEFTIJDEN, antwoord, verwant, stelSamen } from './zoek.js';
import { toonDialoog, sluitDialoog } from './dialoog.js';
import { pand } from './straat.js';

const bron = (p) => !p.foto_v ? `foto/${p.id}.webp` : DEMO ? DEMO.foto(p.id) : `eigenfoto/${p.id}?${p.foto_v}`;
export const foto = (p, groot) => h`<span class="foto"><img src="${bron(p)}" alt="" width="480" height="480" ${groot ? '' : h`loading="lazy"`} decoding="async"></span>`;
const LABEL = { vegan: 'Vegan', vegetarisch: 'Vegetarisch', glutenvrij: 'Glutenvrij', 'zonder noten': 'Zonder noten', halal: 'Halal' };
export const INTERESSES = { koken: 'Koken en bakken', borrel: 'Lekker eten', koffie: 'Koffie en thee', spel: 'Spelletjes', tech: 'Gadgets', muziek: 'Muziek, film en gamen', lezen: 'Lezen en schrijven', creatief: 'Creatief', sport: 'Sporten', buiten: 'Buiten en reizen', tuin: 'Tuin en planten', klus: 'Klussen', rust: 'Ontspannen', huis: 'Huis en inrichting', dier: 'Huisdieren' };
const labels = (p) => p.labels ? p.labels.split(',') : [], merknaam = (p) => p.merk === 'Ongemerkt' ? 'Zonder merk' : p.merk;
const jaren = ([van, tot]) => tot >= 99 ? (van ? `Vanaf ${van} jaar` : 'Alle leeftijden') : van === tot ? `${van} jaar` : `${van} tot en met ${tot} jaar`;
const reeks = (s) => s.split('-').map(Number);

// Bewaarde producten en laatste zoekopdrachten blijven in deze browser.
const lade = (k, waar) => ({ lees() { try { return JSON.parse(globalThis[waar].getItem(k)) ?? []; } catch { return this.los ?? []; } }, zet(l) { this.los = l; try { globalThis[waar].setItem(k, JSON.stringify(l)); } catch { /* dan alleen tot de pagina sluit */ } } });
const harten = lade('vulmaar-bewaard', 'localStorage'), laatst = lade('vulmaar-gezocht', 'sessionStorage');
let naHart = null;
export function hart(id) {
  const l = harten.lees(), aan = !l.includes(id); harten.zet(aan ? [...l, id] : l.filter((x) => x !== id));
  $$(`[data-doe=hart][data-id="${CSS.escape(id)}"]`).forEach((b) => { b.ariaPressed = String(aan); }); naHart?.();
}
const hartje = (p) => h`<button class="hart" data-doe="hart" data-id="${p.id}" data-f="h-${p.id}" aria-pressed="${harten.lees().includes(p.id)}" aria-label="Bewaar ${p.merk} ${p.naam}"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.4 4.2 4.2 0 0 1 19.500 10C19.500 15.400 12 20 12 20Z"/></svg></button>`;

export const kaartje = (p, eenheid, knop) => h`<li class="product" data-id="${p.id}">${hartje(p)}<button class="bekijk" data-doe="bekijk" data-id="${p.id}" data-f="b-${p.id}">${foto(p)}<span class="merk">${merknaam(p)}</span><span class="naam">${p.naam}</span></button>
  <div class="onder"><b>${prijs(p.munten, eenheid)}</b><span class="actie">${knop}</span></div></li>`;
export const stapper = (p, n, kan) => p.over === 0 && !n ? h`<span class="op">Uitverkocht</span>` : n
  ? h`<span class="stapper"><button data-doe="min" data-id="${p.id}" data-f="m-${p.id}" aria-label="Eén minder: ${p.merk} ${p.naam}">−</button><b aria-live="polite">${n}</b><button data-doe="plus" data-id="${p.id}" data-f="p-${p.id}" aria-disabled="${!kan}" aria-label="Nog een: ${p.merk} ${p.naam}">+</button></span>`
  : h`<button class="kies" data-doe="plus" data-id="${p.id}" data-f="p-${p.id}" aria-disabled="${!kan}" aria-label="Kies ${p.merk} ${p.naam}">Kies</button>`;

export const ETEN = ['Chocolade en zoet', 'Borrel en hartig', 'Koffie en thee', 'Drinken zonder alcohol', 'Koken'];
const ETIKET = [['inhoud', 'Inhoud'], ['ingredienten', 'Ingrediënten'], ['allergenen', 'Allergenen'], ['voeding', 'Voedingswaarde per 100 g of ml'], ['bewaren', 'Bewaren']];
// Wat we niet zeker weten, zeggen we erbij. Zolang het etiket niet is nagekeken, vullen we niets in.
const etiket = (p) => { const eten = ETEN.includes(p.categorie), bekend = [...(eten ? ETIKET : []), ['waarschuwing', 'Waarschuwing'], ['fabrikant', 'Fabrikant of importeur']].filter(([k]) => p[k]), kind = p.van < 14 && !eten && p.categorie !== 'Cadeaukaarten en uitjes' || p.categorie === 'Speelgoed';
  return h`${bekend.map(([k, t]) => h`<dt>${t}</dt><dd>${p[k]}</dd>`)}${!p.gecontroleerd && p.categorie !== 'Cadeaukaarten en uitjes' && h`<dt>Etiket</dt><dd>${eten ? 'Ingrediënten, allergenen en fabrikant zijn nog niet bevestigd. Heb je een allergie? Wacht op de gecontroleerde gegevens en lees de verpakking.' : `De gegevens van de fabrikant${kind ? ' en de waarschuwingen voor kinderen' : ''} zijn nog niet bevestigd.`}</dd>`}`; };
export const productInfo = (p, eenheid, knop = '', alle = []) => h`<div class="info">${foto(p, true)}<div><p class="merk">${merknaam(p)}</p><h2 id="dialoogtitel">${p.naam}</h2><p>${p.omschrijving}</p><p class="prijs">${prijs(p.munten, eenheid)}</p><div class="rij">${knop}${hartje(p)}</div>
  <dl><dt>Leeftijd</dt><dd>${jaren([p.van, p.tot])}${p.van < 18 && !ETEN.includes(p.categorie) && '. Dit is een richtlijn, kijk op de verpakking.'}</dd>${etiket(p)}${p.labels && h`<dt>Geschikt voor</dt><dd>${labels(p).map((l) => LABEL[l] ?? l).join(', ')}</dd>`}${p.over !== null && h`<dt>Nog beschikbaar</dt><dd>${p.over}</dd>`}${p.vraag && h`<dt>Bij het doorgeven vragen we</dt><dd>${p.vraag}${p.opties && ` ${p.opties.split('|').join(', ')}`}</dd>`}</dl>
  <p class="klein">De foto laat het soort product zien. Merk, kleur en verpakking kunnen anders zijn.</p></div></div>
  ${alle.length > 1 && h`<h3>Past hierbij</h3><ul class="verwant">${verwant(p, alle).map((x) => h`<li><button class="bekijk" data-doe="bekijk" data-id="${x.id}">${foto(x)}<span class="naam">${x.naam}</span><small>${prijs(x.munten, eenheid)}</small></button></li>`)}</ul>`}`;

const zoekers = new WeakMap();
const zoekerVan = (producten) => { if (!zoekers.has(producten)) zoekers.set(producten, maakZoeker(producten)); return zoekers.get(producten); };

/** Zoekveld met suggesties. doe: { zoek(q), groep({categorie,groep}), merk(m), product(id), typ?(q) } */
export function zoekveld(el, producten, { id, plek, eenheid, doe, waarde = '' }) {
  el.innerHTML = h`<form class="zoekvak" role="search"><label class="sr" for="${id}">Zoek in het assortiment</label><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/></svg><input id="${id}" type="search" role="combobox" aria-expanded="false" aria-controls="${id}-lijst" aria-autocomplete="list" placeholder="${plek}" autocomplete="off" spellcheck="false" maxlength="100" value="${waarde}"><div id="${id}-lijst" class="suggesties" role="listbox" aria-label="Suggesties" hidden></div></form>`;
  const v = $('input', el), l = $('.suggesties', el); let keus = [], nu = -1;
  const dicht = () => { l.hidden = true; v.ariaExpanded = 'false'; v.removeAttribute('aria-activedescendant'); nu = -1; };
  const kies = (k) => {
    dicht(); if (k.t === 'zoek') { v.value = k.w; return zoek(k.w); }
    if (k.t === 'product') return doe.product(k.w); v.value = ''; doe[k.t](k.w);
  };
  const zoek = (q) => { q = q.trim(); if (q.length > 1) laatst.zet([q, ...laatst.lees().filter((x) => x !== q)].slice(0, 5)); dicht(); doe.zoek(q); };
  const toon = () => {
    const q = v.value.trim(); keus = [];
    const rij = (t, w, inhoud, klas = '') => { keus.push({ t, w }); return h`<div role="option" id="${id}-${keus.length - 1}" data-n="${keus.length - 1}" class="${klas}">${inhoud}</div>`; };
    let html;
    if (!q) html = h`${laatst.lees().length > 0 && h`<p>Laatst gezocht</p>${laatst.lees().map((w) => rij('zoek', w, w))}`}<p>Probeer eens</p>${['cadeau voor een kind van 8', 'koffie onder 15', 'spelletjes', 'iets warms', 'cadeaubon'].map((w) => rij('zoek', w, w))}`;
    else {
      const s = zoekerVan(producten).suggesties(q);
      html = h`${s.hulp.map(([, t, a]) => h`<div class="hulp"><b>${t}</b>${a}</div>`)}${s.termen.map((w) => rij('zoek', w, w))}${s.groepen.map((g) => rij('groep', g, h`${g.groep} <small>in ${g.categorie}</small>`))}${s.merken.map((m) => rij('merk', m, h`${m} <small>merk</small>`))}
        ${s.producten.map((p) => rij('product', p.id, h`${foto(p)}<span><small>${merknaam(p)}</small>${p.naam}</span><b>${prijs(p.munten, eenheid)}</b>`, 'metfoto'))}${s.aantal > 0 && rij('zoek', q, h`<b>Toon ${meer(s.aantal, 'product', 'producten')}</b>`)}`;
      if (!keus.length && !s.hulp.length) html = h`<p>Niets gevonden. Druk op Enter voor hulp.</p>`;
    }
    l.innerHTML = html; l.hidden = false; v.ariaExpanded = 'true'; nu = -1;
  };
  v.addEventListener('input', () => { toon(); doe.typ?.(v.value.trim()); });
  v.addEventListener('click', () => { if (l.hidden) toon(); });
  v.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !l.hidden) { e.preventDefault(); return dicht(); }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    e.preventDefault(); if (l.hidden) return toon(); if (!keus.length) return;
    nu = (nu + (e.key === 'ArrowDown' ? 1 : nu < 0 ? 0 : -1) + keus.length) % keus.length;
    $$('[role=option]', l).forEach((o, i) => { o.ariaSelected = String(i === nu); if (i === nu) { v.setAttribute('aria-activedescendant', o.id); o.scrollIntoView({ block: 'nearest' }); } });
  });
  l.addEventListener('mousedown', (e) => e.preventDefault()); // het veld houdt de focus
  l.addEventListener('click', (e) => { const o = e.target.closest('[role=option]'); if (o) kies(keus[o.dataset.n]); });
  v.addEventListener('blur', dicht);
  $('form', el).addEventListener('submit', (e) => { e.preventDefault(); if (nu >= 0) kies(keus[nu]); else { zoek(v.value); if (matchMedia('(pointer:coarse)').matches) v.blur(); } });
  return v;
}

const PRIJZEN = [['1-10', 'Tot en met 10'], ['11-20', '11 tot en met 20'], ['21-35', '21 tot en met 35'], ['36-9999', 'Vanaf 36']];
const LEEG = () => ({ q: '', cat: '', groep: '', leeftijd: '', prijs: '', sort: '', past: false, hart: false, interesse: new Set(), merk: new Set(), dieet: new Set(), negeer: new Set() });
const naarUrl = (f) => { const u = new URLSearchParams(); for (const k of ['q', 'cat', 'groep', 'leeftijd', 'prijs', 'sort']) if (f[k]) u.set(k, f[k]); for (const k of ['interesse', 'merk']) if (f[k].size) u.set(k, [...f[k]].join('|')); return u.toString(); };
const vanUrl = (s = '') => { const f = LEEG(), u = new URLSearchParams(s); for (const [k, w] of u) if (f[k] instanceof Set) w.split('|').forEach((x) => f[k].add(x)); else if (typeof f[k] === 'string') f[k] = w; return f; };

/** Productoverzicht met zoeken, filters en sorteren. knop(p) tekent de knop per product, past(p) hoort bij "past in mijn budget",
 *  na() draait nadat het schap opnieuw is getekend, url(s) krijgt de filters als zoekreeks. */
export function schapkast(el, producten, { eenheid, knop = () => '', past, start = '', na, url } = {}) {
  let f = vanUrl(start), toonTot = 48, zoeker = zoekerVan(producten), alleSoorten = false; const alles = new Set(), dichtgeklapt = new Set(['interesse', 'merk', 'dieet']);
  if (f.interesse.size) dichtgeklapt.delete('interesse');
  const cats = [...new Set(producten.map((p) => p.categorie))], perCat = new Map(cats.map((c) => [c, producten.filter((p) => p.categorie === c)]));
  const etalage = [...producten].sort((a, b) => perCat.get(a.categorie).indexOf(a) - perCat.get(b.categorie).indexOf(b) || cats.indexOf(a.categorie) - cats.indexOf(b.categorie));
  const heeftDieet = [...new Set(producten.flatMap(labels))].filter((l) => LABEL[l]), veel = producten.some((p) => p.populair);
  el.innerHTML = h`<div class="kast"><details class="filters" ${matchMedia('(min-width:900px)').matches ? h`open` : ''}><summary>Filters</summary><div id="kfilters"></div></details>
    <div class="vak"><div class="zoekrij"><div id="kveld"></div><label class="sorteer"><span class="sr">Sorteer</span><select id="ksort"><option value="">Best passend</option>${veel && h`<option value="veel">Meest gekozen</option>`}<option value="op">Prijs, laag naar hoog</option><option value="af">Prijs, hoog naar laag</option><option value="jong">Leeftijd, jong naar oud</option><option value="oud">Leeftijd, oud naar jong</option><option value="az">Naam, A tot Z</option><option value="merk">Merk, A tot Z</option></select></label></div>
      <div id="kuitleg"></div><div class="chips" id="kchips"></div><p class="klein" id="kaantal" role="status"></p><ul class="schap" id="schap"></ul><div id="kniets"></div></div></div>`;
  const veld = zoekveld($('#kveld', el), producten, { id: 'kzoek', plek: 'Zoek op product, merk of leeftijd', eenheid, waarde: f.q, doe: {
    zoek: (q) => zetZoek(q), typ: (q) => zetZoek(q), product: (id) => $('#app').dispatchEvent(new CustomEvent('bekijk', { detail: id, bubbles: true })),
    groep: (g) => { f.q = ''; f.cat = g.categorie; f.groep = g.groep; teken(true); }, merk: (m) => { f.q = ''; f.merk = new Set([m]); teken(true); } } });
  const zetZoek = (q) => { f.q = q; f.negeer.clear(); teken(true); };
  $('#ksort', el).value = f.sort;

  const teken = (nieuw) => {
    if (nieuw) toonTot = 48;
    const vraag = f.q && antwoord(f.q)[0], z = f.q ? zoeker.zoek(f.q) : null, bewaard = harten.lees();
    const lft = f.leeftijd ? reeks(f.leeftijd) : !f.negeer.has('leeftijd') && z?.leeftijd || null, geld = f.prijs ? reeks(f.prijs) : !f.negeer.has('prijs') && z?.prijs || null;
    const kan = { zoek: (p) => !z || z.score.has(p) && !(vraag && z.bedoel), cat: (p) => (!f.cat || p.categorie === f.cat), groep: (p) => !f.groep || p.groep === f.groep, leeftijd: (p) => !lft || opLeeftijd(p, lft), prijs: (p) => !geld || p.munten >= geld[0] && p.munten <= geld[1] + (geld[2] ?? 0),
      interesse: (p) => !f.interesse.size || p.interesse.split(' ').some((i) => f.interesse.has(i)), merk: (p) => !f.merk.size || f.merk.has(p.merk), dieet: (p) => [...f.dieet].every((x) => labels(p).includes(x)), past: (p) => !f.past || past(p), hart: (p) => !f.hart || bewaard.includes(p.id) };
    // Het aantal achter een filter telt wat je krijgt als je dat filter kiest, met al je andere filters aan.
    const zonder = (...weg) => { const t = Object.keys(kan).filter((k) => !weg.includes(k)).map((k) => kan[k]); return producten.filter((p) => t.every((g) => g(p))); };
    const gevonden = new Set(zonder());
    const basis = z ? rangschik(z.score, lft, z.woorden) : lft ? rangschik(new Map(etalage.map((p) => [p, 1])), lft) : f.cat || f.merk.size ? producten : etalage;
    const l = basis.filter((p) => gevonden.has(p));
    const s = { op: (a, b) => a.munten - b.munten, af: (a, b) => b.munten - a.munten, az: (a, b) => a.naam.localeCompare(b.naam, 'nl'), merk: (a, b) => (a.merk === 'Ongemerkt') - (b.merk === 'Ongemerkt') || a.merk.localeCompare(b.merk, 'nl'), jong: (a, b) => a.van - b.van || a.tot - b.tot, oud: (a, b) => b.van - a.van || b.tot - a.tot, veel: (a, b) => b.populair - a.populair }[f.sort];
    if (s) l.sort(s);

    const tel = (lijst, test) => lijst.reduce((n, p) => n + (test(p) ? 1 : 0), 0);
    const vakje = (naam, w, t, n, aan, radio) => (n > 0 || aan) && h`<label><input type="${radio ? 'radio' : 'checkbox'}" name="${radio ? 'k' + naam : ''}" data-kies="${naam}" data-w="${w}" data-f="k-${naam}-${w}" ${aan ? h`checked` : ''}><span>${t}</span><small>${n}</small></label>`;
    const facet = (naam, titel, rijen) => [rijen].flat(3).some(Boolean) && h`<details class="facet" data-facet="${naam}" ${dichtgeklapt.has(naam) ? '' : h`open`}><summary>${titel}</summary><fieldset class="catlijst"><legend class="sr">${titel}</legend>${rijen}</fieldset></details>`;
    const kort = (naam, rijen, n) => { const r = rijen.filter(Boolean); return r.length > n + 2 && !alles.has(naam) ? [...r.slice(0, n), h`<button class="link meer" type="button" data-alles="${naam}" data-f="a-${naam}">Toon alle ${r.length}</button>`] : r; };
    const vC = zonder('cat', 'groep'), vG = zonder('groep'), vL = zonder('leeftijd'), vP = zonder('prijs'), vI = zonder('interesse'), vM = zonder('merk'), merken = new Map(); vM.forEach((p) => merken.set(p.merk, (merken.get(p.merk) ?? 0) + 1)); f.merk.forEach((m) => { if (!merken.has(m)) merken.set(m, 0); });
    zet($('#kfilters', el), h`
      ${f.cat ? facet('cat', 'Soort', h`<button class="link terugsoort" type="button" data-wis="cat" data-f="alle">Alle soorten</button><p class="nu">${f.cat}</p>${[...new Set(perCat.get(f.cat)?.map((p) => p.groep))].map((g) => vakje('groep', g, g, tel(vG, (p) => p.groep === g), f.groep === g))}`)
        : facet('cat', 'Soort', kort('cat', cats.map((c) => [c, tel(vC, (p) => p.categorie === c)]).filter(([, n]) => n).map(([c, n]) => h`<button type="button" class="soortknop" data-cat="${c}" data-f="c-${c}"><span>${c}</span><small>${n}</small></button>`), 10))}
      ${facet('leeftijd', 'Leeftijd', LEEFTIJDEN.map(([w, t]) => vakje('leeftijd', w, t, tel(vL, (p) => opLeeftijd(p, reeks(w))), f.leeftijd === w)))}
      ${facet('prijs', eenheid === 'euro' ? 'Bedrag' : `Prijs in ${eenheid ?? 'punten'}`, PRIJZEN.map(([w, t]) => vakje('prijs', w, t, tel(vP, (p) => p.munten >= reeks(w)[0] && p.munten <= reeks(w)[1]), f.prijs === w)))}
      ${facet('interesse', 'Houdt van', kort('interesse', Object.entries(INTERESSES).map(([w, t]) => vakje('interesse', w, t, tel(vI, (p) => p.interesse.split(' ').includes(w)), f.interesse.has(w))), 15))}
      ${facet('merk', 'Merk', kort('merk', [...merken].sort((a, b) => f.merk.has(b[0]) - f.merk.has(a[0]) || b[1] - a[1] || a[0].localeCompare(b[0], 'nl')).map(([m, n]) => vakje('merk', m, m === 'Ongemerkt' ? 'Zonder merk' : m, n, f.merk.has(m))), 10))}
      ${heeftDieet.length > 0 && facet('dieet', 'Dieet', heeftDieet.map((d) => vakje('dieet', d, LABEL[d], tel(zonder('dieet'), (p) => labels(p).includes(d)), f.dieet.has(d))))}
      <fieldset class="catlijst"><legend class="sr">Meer</legend>${past && vakje('past', '1', 'Past in mijn budget', tel(zonder('past'), past), f.past)}${vakje('hart', '1', 'Door mij bewaard', tel(zonder('hart'), (p) => bewaard.includes(p.id)), f.hart)}</fieldset>`);

    const chip = (naam, w, t) => h`<button type="button" class="chip" data-wis="${naam}" data-w="${w}" aria-label="Verwijder filter: ${t}">${t}<i aria-hidden="true">×</i></button>`;
    const chips = [f.cat && chip('cat', '', f.cat), f.groep && chip('groep', '', f.groep), lft && chip('leeftijd', '', f.leeftijd ? LEEFTIJDEN.find(([w]) => w === f.leeftijd)?.[1] ?? jaren(lft) : lft[1] >= 99 ? 'Volwassenen' : jaren(lft)), geld && chip('prijs', '', f.prijs ? PRIJZEN.find(([w]) => w === f.prijs)?.[1] ?? f.prijs : geld[1] >= 9999 ? `Vanaf ${geld[0]}` : geld[0] ? `${geld[0]} tot en met ${geld[1]}` : `Tot en met ${geld[1]}`),
      ...[...f.interesse].map((w) => chip('interesse', w, INTERESSES[w] ?? w)), ...[...f.merk].map((w) => chip('merk', w, w === 'Ongemerkt' ? 'Zonder merk' : w)), ...[...f.dieet].map((w) => chip('dieet', w, LABEL[w])), f.past && chip('past', '', 'Past in mijn budget'), f.hart && chip('hart', '', 'Bewaard')].filter(Boolean);
    $('#kchips', el).innerHTML = h`${chips}${chips.length > 1 && h`<button class="link" type="button" data-wis="alles">Wis alles</button>`}`; $('#kchips', el).hidden = !chips.length;
    $('#kuitleg', el).innerHTML = h`${vraag && h`<p class="uitleg"><b>${vraag[1]}</b> ${vraag[2]}</p>`}${z?.let && h`<p class="uitleg">${z.let}</p>`}${z?.bedoel && l.length > 0 && h`<p>We zochten op <b>${z.bedoel}</b>.</p>`}${z?.ruim && l.length > 0 && h`<p>Niets met al je woorden. Dit lijkt er het meest op.</p>`}`;
    $('#schap', el).innerHTML = l.slice(0, toonTot).map((p) => kaartje(p, eenheid, knop(p))).join('');
    $('#kaantal', el).textContent = l.length ? meer(l.length, 'product', 'producten') : '';
    $('#kniets', el).innerHTML = l.length > toonTot ? h`<button class="knop tweede" type="button" data-meer>Toon ${Math.min(48, l.length - toonTot)} meer</button>` : l.length || vraag ? '' : h`<div class="leeg"><h2>${f.q ? `Niets gevonden voor “${f.q}”` : 'Geen producten met deze filters'}</h2><p>${f.q ? 'Probeer een ander woord. Of laat ons weten dat je dit mist, dan kijken we of we het kunnen inkopen.' : 'Haal een filter weg om meer te zien.'}</p><div class="rij">${f.q && h`<button class="knop" type="button" data-wens="${f.q}">Dit mis ik</button>`}${z?.score.size > 0 && h`<button class="knop tweede" type="button" data-wis="filters">Zoek zonder filters</button>`}<button class="${z?.score.size > 0 ? 'link' : 'knop tweede'}" type="button" data-wis="alles">Toon alles</button></div></div>`;
    url?.(naarUrl(f)); na?.();
  };
  const wis = (naam, w) => {
    if (naam === 'alles') { f = { ...LEEG(), sort: f.sort }; veld.value = ''; }
    else if (naam === 'filters') { f = { ...LEEG(), sort: f.sort, q: f.q }; f.negeer = new Set(['leeftijd', 'prijs']); }
    else if (f[naam] instanceof Set) f[naam].delete(w); else if (typeof f[naam] === 'boolean') f[naam] = false;
    else { if (!f[naam]) f.negeer.add(naam); f[naam] = ''; if (naam === 'cat') f.groep = ''; }
    teken(true);
  };
  el.addEventListener('change', (e) => {
    const t = e.target, { kies, w } = t.dataset;
    if (t.id === 'ksort') { f.sort = t.value; return teken(true); }
    if (!kies) return;
    if (f[kies] instanceof Set) f[kies][t.checked ? 'add' : 'delete'](w); else f[kies] = typeof f[kies] === 'boolean' ? t.checked : t.checked ? w : '';
    teken(true);
  });
  el.addEventListener('toggle', (e) => { const n = e.target.dataset?.facet; if (n) dichtgeklapt[e.target.open ? 'delete' : 'add'](n); }, true);
  el.addEventListener('click', async (e) => {
    const k = e.target.closest('button'); if (!k) return; const d = k.dataset;
    if ('wis' in d) wis(d.wis, d.w); else if (d.cat) { f.cat = d.cat; f.groep = ''; teken(true); }
    else if (d.alles) { alles.add(d.alles); teken(); } else if ('meer' in d) { const n = toonTot; toonTot += 48; teken(); $$('#schap .bekijk', el)[n]?.focus({ preventScroll: true }); }
    else if (d.wens) { k.disabled = true; try { await api('wens', { tekst: d.wens.slice(0, 80) }); meld('Bedankt. We hebben het genoteerd.'); } catch (x) { k.disabled = false; meld(x.message, 'mis'); } }
  });
  naHart = () => { if (!el.isConnected) naHart = null; else if (f.hart || harten.lees().length < 2) teken(); };
  teken();
  return { teken, zet: (nieuw) => { f = { ...LEEG(), ...nieuw }; veld.value = f.q; teken(true); el.scrollIntoView({ block: 'start' }); } };
}

// --- de winkelstraat --------------------------------------------------------
const BORD = { 'Chocolade en zoet': 'tony-melk', 'Borrel en hartig': 'old-amsterdam', 'Koffie en thee': 'de-bonen', 'Keuken en tafel': 'gietijzer', Wonen: 'bolsius', Verzorging: 'zeep', Elektronica: 'koptelefoon', Thuiswerken: 'laptopstandaard', 'Spellen en puzzels': 'puzzel', Speelgoed: 'lego', 'Boeken en schrijven': 'kookboek', Sport: 'yogamat', 'Buiten en onderweg': 'thermosbeker', 'Cadeaukaarten en uitjes': 'vvv25' };
/** Elke productsoort is een winkel. Een klik filtert het schap eronder. */
export function straatje(producten, kop, onder = '') {
  const soorten = [...new Set(producten.map((p) => p.categorie))].map((c) => [c, producten.find((p) => p.id === BORD[c] && p.categorie === c) ?? producten.find((p) => p.categorie === c)]);
  return h`<section class="winkelstraat"><div class="binnen"><div class="kopje">${kop}</div>${onder}<div class="rijtje" role="group" aria-label="Winkels, kies een soort">${soorten.map(([c, p], i) => h`<button type="button" data-doe="soort" data-id="${c}" aria-pressed="false">${pand(i, c, foto(p))}</button>`)}</div></div><i class="grond"></i></section>`;
}
straatje.stand = (s) => { const c = new URLSearchParams(s).get('cat') ?? ''; $$('.rijtje button').forEach((b) => { b.ariaPressed = String(b.dataset.id === c); }); };

// --- ideeën en keuzehulp ---------------------------------------------------
export const vindIdeeen = (themas, producten) => { const m = new Map(producten.map((p) => [p.id, p])); return themas.map((t) => { const l = t.items.map((x) => m.get(x)).filter((p) => p && p.over !== 0); return { ...t, l, som: l.reduce((n, p) => n + p.munten, 0) }; }).filter((t) => t.l.length > 1); };
export const idee = (t, eenheid) => h`<li><button class="idee" data-doe="idee" data-id="${t.id}"><span class="vier4">${t.l.slice(0, 4).map((p) => foto(p))}</span><b>${t.naam}</b><small>${t.tekst}</small><span>${prijs(t.som, eenheid)}</span></button></li>`;
const setje = (l, eenheid) => h`<ul class="regels">${l.map((p) => h`<li>${foto(p)}<span><small>${merknaam(p)}</small>${p.naam}</span><span class="rechts"><b>${prijs(p.munten, eenheid)}</b></span></li>`)}</ul><p class="stand"><span>${meer(l.length, 'product', 'producten')}</span><b>${prijs(l.reduce((n, p) => n + p.munten, 0), eenheid)}</b></p>`;

/** neem(producten) zet een voorstel in het pakket. Zonder neem (openbare winkel) is het alleen kijken. */
export function toonIdee(t, eenheid, neem) {
  toonDialoog(h`<h2 id="dialoogtitel">${t.naam}</h2><p>${t.tekst}</p>${setje(t.l, eenheid)}${neem ? h`<button class="knop breed" id="neem">Zet in mijn pakket</button>` : h`<p class="klein">Je team kan dit in één keer kiezen, als het in het budget past.</p>`}`);
  if (neem) $('#neem').onclick = () => { sluitDialoog(); neem(t.l); };
}
export function toonKeuzehulp(producten, { eenheid, budget, neem, filter }) {
  toonDialoog(h`<form id="keuzehulp"><h2 id="dialoogtitel">Help me kiezen</h2><p>Vertel iets over degene voor wie het is. Wij doen een voorstel.</p>
    <div class="twee"><div class="veld"><label for="hl">Leeftijd</label><select id="hl" name="leeftijd"><option value="">Maakt niet uit</option>${LEEFTIJDEN.map(([w, t]) => h`<option value="${w}">${t}</option>`)}</select></div><div class="veld"><label for="hb">Te besteden</label><input id="hb" type="number" inputmode="numeric" min="3" max="${Math.max(3, budget)}" value="${budget}" required></div></div>
    <fieldset class="keuzes"><legend>Waar houdt diegene van?</legend>${Object.entries(INTERESSES).map(([w, t]) => h`<label><input type="checkbox" name="interesse" value="${w}"><span>${t}</span></label>`)}</fieldset>
    <button class="knop breed" type="submit">Maak een voorstel</button></form><div id="voorstel" hidden></div>`);
  const form = $('#keuzehulp'), v = $('#voorstel'); let l = [];
  const maak = () => {
    const interesses = $$('[name=interesse]:checked', form).map((x) => x.value), leeftijd = form.hl.value ? reeks(form.hl.value) : undefined, b = Math.min(budget, Math.max(3, Math.floor(Number(form.hb.value)) || budget));
    l = stelSamen(producten, b, { interesses, leeftijd }); form.hidden = true; v.hidden = false;
    v.innerHTML = h`<h2 id="dialoogtitel" tabindex="-1">Ons voorstel</h2>${l.length ? setje(l, eenheid) : h`<p>Hiervoor vonden we niets binnen dit bedrag. Kies een ander bedrag of meer interesses.</p>`}<div class="rij">${neem && l.length > 0 && h`<button class="knop" data-h="neem">Zet in mijn pakket</button>`}${l.length > 0 && h`<button class="knop tweede" data-h="anders">Doe een ander voorstel</button>`}<button class="link" data-h="terug">Antwoorden wijzigen</button>${filter && h`<button class="link" data-h="filter">Zelf kiezen uit deze producten</button>`}</div>`;
    v.onclick = (e) => { const d = e.target.closest('button')?.dataset.h; if (d === 'anders') maak(); else if (d === 'terug') { v.hidden = true; form.hidden = false; form.hl.focus(); } else if (d === 'neem') { sluitDialoog(); neem(l); } else if (d === 'filter') { sluitDialoog(); filter({ leeftijd: form.hl.value, interesse: new Set(interesses) }); } };
    $('h2', v).focus();
  };
  form.addEventListener('submit', (e) => { e.preventDefault(); maak(); });
}
