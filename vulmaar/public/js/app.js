import { h, rauw, $, $$, api, zet, meld, euro, formulier, DEMO, meer } from './hulp.js';
import { doosBeeld, kaartje, munten, muntrij, productInfo, stapper } from './winkel.js';
import { teken } from './tekening.js';
import { maakMand, toonDoos } from './doos.js';
import { toonDialoog, sluitDialoog } from './dialoog.js';
import { toonBedrijf, toonActie, toonActieForm } from './bedrijf.js';
import { toonMagazijn, toonInkoop, toonPakken, toonProducten, toonAanvragen } from './magazijn.js';

if (DEMO) await DEMO.start();
const app = $('#app'), thuis = $('#thuis');
let zicht = null, ik = { rol: null }, beurt = 0;
const START = { medewerker: '#doos', bedrijf: '#bedrijf', beheer: '#magazijn' };

const kop = () => zet($('#account'), ik.rol
  ? h`<a href="${START[ik.rol]}">${ik.rol === 'medewerker' ? 'Mijn doos' : ik.rol === 'bedrijf' ? 'Mijn acties' : 'Magazijn'}</a><button class="link" data-doe="uit" id="uit">Uitloggen</button>`
  : h`<a href="#inloggen">Inloggen</a><a class="knop" href="#code">Ik heb een code</a>`);
async function binnen(r) { ik = { rol: r.sessie.rol }; ik = await api('ik'); kop(); location.hash = START[ik.rol]; }

const kaart = (titel, tekst, velden, knop, onder) => h`<section class="poort"><form id="poort"><h1>${titel}</h1><p>${tekst}</p>${velden}<button class="knop groot" type="submit">${knop}</button>${onder}</form></section>`;
const veld = (id, label, extra) => h`<div class="veld"><label for="${id}">${label}</label><input id="${id}" name="${id}" required ${extra}></div>`;
function toonCode(el) {
  zet(el, kaart('Vul je code in', 'Je vindt hem in de mail of op het kaartje van je werkgever.', veld('code', 'Je code van acht tekens', h`autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="12" class="codeveld"`), 'Open mijn doos', h`<p class="klein">Code kwijt? Vraag hem bij je werkgever.</p>`));
  if (DEMO) $('#code').value = DEMO.code;
  formulier($('#poort'), async (v) => binnen(await api('code', v)));
}
function toonInloggen(el) {
  zet(el, kaart('Inloggen voor bedrijven', 'Medewerkers hebben geen account nodig, alleen een code.', h`${veld('email', 'E-mailadres', h`type="email" autocomplete="username"`)}${veld('wachtwoord', 'Wachtwoord', h`type="password" autocomplete="current-password"`)}`, 'Inloggen', h`<p class="klein">Nog geen account? <a href="#registreren">Maak er een</a>.</p>`));
  formulier($('#poort'), async (v) => binnen(await api('inloggen', v)));
}
function toonRegistreren(el) {
  zet(el, kaart('Account voor je bedrijf', 'Gratis en zonder verplichting. Je betaalt pas na een goedgekeurde actie.', h`${veld('bedrijf', 'Bedrijfsnaam', h`autocomplete="organization"`)}${veld('kvk', 'KVK-nummer', h`inputmode="numeric" pattern="[0-9]{8}" data-uitleg="Een KVK-nummer heeft acht cijfers."`)}${veld('naam', 'Je naam', h`autocomplete="name"`)}${veld('email', 'Zakelijk e-mailadres', h`type="email" autocomplete="username"`)}${veld('wachtwoord', 'Wachtwoord, minstens 10 tekens', h`type="password" minlength="10" autocomplete="new-password" data-uitleg="Kies minstens 10 tekens."`)}`, 'Account maken', h`<p class="klein">Al een account? <a href="#inloggen">Log in</a>.</p>`));
  formulier($('#poort'), async (v) => binnen(await api('registreren', v)));
}

// [patroon, rol, scherm]
const ROUTES = [[/^code$/, null, toonCode], [/^inloggen$/, null, toonInloggen], [/^registreren$/, null, toonRegistreren], [/^doos$/, 'medewerker', toonDoos],
  [/^bedrijf$/, 'bedrijf', (el) => toonBedrijf(el, ik)], [/^nieuw$/, 'bedrijf', (el) => toonActieForm(el)], [/^actie-(\d+)$/, 'bedrijf', (el, id) => toonActie(el, id)], [/^wijzig-(\d+)$/, 'bedrijf', (el, id) => toonActieForm(el, id)],
  [/^magazijn$/, 'beheer', toonMagazijn], [/^inkoop$/, 'beheer', toonInkoop], [/^pakken-(\d+)$/, 'beheer', (el, id) => toonPakken(el, id)], [/^producten$/, 'beheer', toonProducten], [/^aanvragen$/, 'beheer', toonAanvragen]];

async function ga() {
  const n = ++beurt, hash = location.hash.slice(1);
  zicht?.weg?.(); zicht = null; app.oninput = app.onsubmit = null;
  if ($('#dialoog').open) sluitDialoog();
  const code = /^c-([A-Za-z0-9]+)$/.exec(hash)?.[1];
  if (code) { // haal de code meteen uit de adresbalk
    history.replaceState(null, '', location.pathname + '#code');
    try { return await binnen(await api('code', { code })); } catch (e) { meld(e.message, 'mis'); return ga(); }
  }
  const route = ROUTES.find(([p]) => p.test(hash)), open = !route;
  thuis.hidden = !open; app.hidden = open; document.body.classList.toggle('inapp', !open);
  if (open) { app.innerHTML = ''; const doel = hash && document.getElementById(hash); doel ? doel.scrollIntoView() : scrollTo(0, 0); return; }
  const [p, rol, scherm] = route;
  if (rol && ik.rol !== rol) { location.hash = rol === 'medewerker' ? '#code' : '#inloggen'; return; }
  scrollTo(0, 0);
  try {
    const z = await scherm(app, p.exec(hash)[1] && Number(p.exec(hash)[1]));
    if (n === beurt) { zicht = z ?? null; app.focus({ preventScroll: true }); }
  } catch (e) {
    if (n !== beurt) return;
    if (e.status === 401) { ik = { rol: null }; kop(); location.hash = rol === 'medewerker' ? '#code' : '#inloggen'; return meld(e.message); }
    zet(app, h`<section class="blad"><div class="leeg"><h1>Dit scherm opent niet</h1><p>${e.message}</p><button class="knop" data-doe="opnieuw">Probeer opnieuw</button></div></section>`);
  }
}
addEventListener('hashchange', ga);
addEventListener('zicht', (e) => { zicht = e.detail; });

// --- homepage -------------------------------------------------------------
const { producten, ruimte, tarief } = await api('assortiment');
const proef = maakMand(producten, 50, ruimte, ['koffie', 'olijfolie'].map((id) => ({ id, aantal: 1 })).filter((i) => producten.some((p) => p.id === i.id)));
const SCHAP = ['stroopwafels', 'olijfolie', 'koffie', 'plaid', 'kaars', 'zeezoutreep', 'mok', 'worst', 'plant', 'bubbels', 'sokken', 'kaas', 'boek', 'muts'].filter((id) => proef.map.has(id));
let laatst = '';
function toonProef() {
  const over = proef.budget - proef.uit;
  zet($('#proefdoos'), doosBeeld(proef.items(), proef.map, { naam: 'jou', nieuw: laatst }));
  zet($('#proefstand'), h`${muntrij(proef.uit, proef.budget)}<p class="stand" aria-live="polite">Nog ${munten(over)} over. ${proef.items().length > 0 && h`<button class="link" data-doe="proefleeg" id="proefleeg">Doos leegmaken</button>`}</p>`);
  zet($('#proefschap'), h`${SCHAP.map((id) => { const p = proef.map.get(id), n = proef.aantal(id); return h`<li><button data-doe="proef" data-id="${id}" data-f="h-${id}" aria-pressed="${n > 0}" aria-disabled="${!n && !!proef.waarom(p)}" aria-label="${p.naam}, ${p.munten} munten">${kaartTekening(p)}${munten(p.munten)}</button></li>`; })}`);
  laatst = '';
}
const kaartTekening = (p) => rauw(teken(p.tekening, .62));

const winkelruit = (cat) => {
  $('#etalage').innerHTML = producten.filter((p) => !cat || p.categorie === cat).map((p) => kaartje(p, '')).join('');
  $$('#soorten button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.cat === cat));
};
$('#soorten').innerHTML = h`${['', ...new Set(producten.map((p) => p.categorie))].map((c) => h`<button class="filter" data-doe="soort" data-cat="${c}">${c || `Alle ${producten.length}`}</button>`)}`;

function reken() {
  const n = Math.max(0, Number($('#r-aantal').value) || 0), b = Number($('#r-budget').value), t = Number($('#r-thuis').value), loon = Math.max(0, Number($('#r-loon').value) || 0) * 100;
  $('#r-budget-uit').textContent = `${b} munten`; $('#r-thuis-uit').textContent = `${t}%`;
  const inhoud = n * b * 100, inpak = n * tarief.inpak, bez = Math.round(n * t / 100) * tarief.thuis, ex = inhoud + inpak + bez;
  zet($('#r-uit'), h`<p class="bedrag"><b>${euro(ex, 0)}</b> hoogstens, exclusief btw</p><p>${n ? euro(ex / n) : euro(0)} per persoon: ${euro(b * 100)} inhoud, ${euro(tarief.inpak)} inpakken${bez > 0 && h` en ${euro(bez / n)} bezorging`}.</p>`);
  // Vrije ruimte 2027: 2,16% over de eerste 400.000 euro loonsom, 1,18% daarboven.
  const vrij = Math.min(loon, 4e7) * .0216 + Math.max(0, loon - 4e7) * .0118, incl = ex * 1.21, deel = vrij ? incl / vrij : 0;
  zet($('#r-wkr'), loon ? h`<div class="muntbalk"><i style="width:${Math.min(100, deel * 100)}%"></i></div><p>Je vrije ruimte in 2027 is ongeveer <b>${euro(vrij, 0)}</b>. Deze dozen gebruiken daar hoogstens <b>${Math.round(deel * 100)}%</b> van${deel > 1 ? '. Over het deel erboven betaal je 80% eindheffing.' : '.'}</p>` : h`<p>Vul je loonsom in om te zien of het binnen de vrije ruimte past.</p>`);
}
$('#rekenaar').addEventListener('input', reken);
formulier($('#aanvraagform'), async (v) => { await api('aanvraag', { ...v, aantal: Number(v.aantal), budget: Number(v.budget) }); zet($('#aanvraagform'), h`<h3>Je aanvraag is binnen</h3><p>We sturen je een voorstel voor ${meer(Number(v.aantal), 'doos', 'dozen')}. Wil je zelf alvast beginnen? <a href="#registreren">Maak een account</a>.</p>`); });

const algemeen = {
  proef(id) { if (proef.aantal(id)) proef.min(id); else { const w = proef.plus(id); if (w) return meld(w); laatst = id; } toonProef(); },
  proefleeg() { proef.items().forEach((i) => { while (proef.aantal(i.id)) proef.min(i.id); }); toonProef(); $('#proefschap button')?.focus({ preventScroll: true }); },
  soort: (_, k) => winkelruit(k.dataset.cat),
  bekijk: (id) => toonDialoog(productInfo(proef.map.get(id))),
  async uit() { await api('uitloggen'); ik = { rol: null }; kop(); location.hash = '#top'; },
  opnieuw: ga, sluitdialoog: sluitDialoog,
};
document.addEventListener('click', async (e) => {
  const k = e.target.closest('[data-doe]'); if (!k || k.ariaBusy === 'true') return;
  const fn = zicht?.doe?.[k.dataset.doe] ?? algemeen[k.dataset.doe]; if (!fn) return;
  if ('sluit' in k.dataset) sluitDialoog();
  k.ariaBusy = 'true';
  try { await fn(k.dataset.id, k); } catch (x) { meld(x.message, 'mis'); }
  k.ariaBusy = 'false';
});
$('#dialoog').addEventListener('click', (e) => { if (e.target.id === 'dialoog') sluitDialoog(); });

if (DEMO) DEMO.balk({ api, binnen });
toonProef(); winkelruit(''); reken();
ik = await api('ik'); kop(); ga();
