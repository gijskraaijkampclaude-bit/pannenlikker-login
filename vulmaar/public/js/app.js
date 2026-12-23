import { h, $, $$, api, zet, meld, euro, formulier, DEMO, meer, tijdlijn } from './hulp.js';
import { foto, kaartje, productInfo, schapkast, zoekveld, vindIdeeen, idee, toonIdee, toonKeuzehulp, hart } from './winkel.js';
import { LEEFTIJDEN } from './zoek.js';
import { toonDoos, toonPakketten } from './doos.js';
import { toonDialoog, sluitDialoog, vraag } from './dialoog.js';
import { toonBedrijf, toonActie, toonActieForm } from './bedrijf.js';
import { toonMagazijn, toonInkoop, toonPakken, toonProducten, toonAanvragen } from './magazijn.js';

if (DEMO) await DEMO.start();
const app = $('#app'), thuis = $('#thuis');
let zicht = null, ik = { rol: null }, beurt = 0;
const START = { medewerker: '#pakket', persoon: '#mijn', bedrijf: '#bedrijf', beheer: '#magazijn' };

const kop = () => zet($('#account'), ik.rol
  ? h`<a href="${START[ik.rol]}">${ik.rol === 'medewerker' ? 'Mijn pakket' : ik.rol === 'persoon' ? 'Mijn pakketten' : ik.rol === 'bedrijf' ? 'Mijn acties' : 'Magazijn'}</a><button class="link" data-doe="uit" id="uit">Uitloggen</button>`
  : h`<a href="#inloggen">Inloggen</a><a class="knop" href="#registreren">Account maken</a>`);
async function binnen(r) {
  if (r.pakket) { location.hash = `#pakket-${r.pakket}`; return; } // al ingelogd met een persoonlijk account
  ik = await api('ik'); kop();
  if (location.hash === START[ik.rol]) ga(); else location.hash = START[ik.rol];
}

const kaart = (titel, tekst, velden, knop, onder) => h`<section class="poort"><form id="poort"><h1>${titel}</h1><p>${tekst}</p>${velden}<button class="knop breed" type="submit">${knop}</button>${onder}</form></section>`;
const veld = (id, label, extra) => h`<div class="veld"><label for="${id}">${label}</label><input id="${id}" name="${id}" required ${extra}></div>`;
function toonCode(el) {
  zet(el, kaart('Vul je code in', 'Je vindt hem in de mail of het bericht van je werkgever. Heb je een link? Dan heb je geen code nodig.', veld('code', 'Je code van acht tekens', h`autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="12" class="codeveld"`), 'Open mijn pakket', h`<p class="klein">Code kwijt? Vraag hem bij je werkgever.</p>`));
  if (DEMO) $('#code').value = DEMO.code;
  formulier($('#poort'), async (v) => binnen(await api('code', v)));
}
function toonInloggen(el) {
  zet(el, kaart('Inloggen', 'Voor bedrijven en voor persoonlijke accounts.', h`${veld('email', 'E-mailadres', h`type="email" autocomplete="username"`)}${veld('wachtwoord', 'Wachtwoord', h`type="password" autocomplete="current-password"`)}`, 'Inloggen', h`<p class="klein">Nog geen account? <a href="#registreren">Maak er een</a>. Of <a href="#code">gebruik je code</a>.</p><p class="klein"><a href="#wachtwoord">Wachtwoord vergeten?</a></p>`));
  formulier($('#poort'), async (v) => binnen(await api('inloggen', v)));
}
function toonVergeten(el) {
  zet(el, kaart('Nieuw wachtwoord aanvragen', 'Vul het e-mailadres van je account in. Je krijgt een link die een uur werkt.', veld('email', 'E-mailadres', h`type="email" autocomplete="username"`), 'Stuur de link', h`<p class="klein"><a href="#inloggen">Terug naar inloggen</a></p>`));
  formulier($('#poort'), async (v) => { await api('wachtwoord.vergeten', v); zet($('#poort'), h`<h1>Kijk in je mail</h1><p>Hoort er een account bij ${v.email}? Dan staat de link daar over een paar minuten.</p><a class="knop breed" href="#inloggen">Terug naar inloggen</a>`); });
}
let sleutel = '';
function toonNieuwWachtwoord(el) {
  if (!sleutel) return toonVergeten(el);
  zet(el, kaart('Kies een nieuw wachtwoord', 'Daarna ben je meteen ingelogd. Op andere apparaten word je uitgelogd.', veld('wachtwoord', 'Nieuw wachtwoord, minstens 10 tekens', h`type="password" minlength="10" autocomplete="new-password" data-uitleg="Kies minstens 10 tekens."`), 'Wachtwoord bewaren', ''));
  formulier($('#poort'), async (v) => { const r = await api('wachtwoord.nieuw', { ...v, token: sleutel }); sleutel = ''; await binnen(r); });
}
const soort = (nu) => h`<nav class="wissel" aria-label="Soort account"><a href="#registreren" ${nu === 'b' ? h`aria-current="page"` : ''}>Voor mijn bedrijf</a><a href="#persoonlijk" ${nu === 'p' ? h`aria-current="page"` : ''}>Persoonlijk</a></nav>`;
const inlog = h`${veld('email', 'E-mailadres', h`type="email" autocomplete="username"`)}${veld('wachtwoord', 'Wachtwoord, minstens 10 tekens', h`type="password" minlength="10" autocomplete="new-password" data-uitleg="Kies minstens 10 tekens."`)}`;
const al = h`<p class="klein">Al een account? <a href="#inloggen">Log in</a>.</p>`;
function toonRegistreren(el) {
  zet(el, kaart('Bedrijfsaccount maken', 'Gratis. Je betaalt pas als je een actie indient en de offerte goedkeurt.', h`${soort('b')}${veld('bedrijf', 'Bedrijfsnaam', h`autocomplete="organization"`)}${veld('kvk', 'KVK-nummer', h`inputmode="numeric" pattern="[0-9]{8}" data-uitleg="Een KVK-nummer heeft acht cijfers."`)}${veld('naam', 'Je naam', h`autocomplete="name"`)}${inlog}`, 'Bedrijfsaccount maken', al));
  formulier($('#poort'), async (v) => binnen(await api('registreren', v)));
}
function toonPersoonlijk(el) {
  const mee = ik.rol === 'medewerker';
  zet(el, kaart('Persoonlijk account maken', mee ? 'Je pakket gaat mee naar je account. Daarna kun alleen jij erbij.' : 'Bewaar je pakketten op één plek. Je voegt ze toe met de link of code van je werkgever.', h`${!mee && soort('p')}${veld('naam', 'Je naam', h`autocomplete="name"`)}${inlog}`, 'Persoonlijk account maken', al));
  formulier($('#poort'), async (v) => binnen(await api('registreren.persoon', v)));
}

// [patroon, rol, scherm]
const ROUTES = [[/^code$/, null, toonCode], [/^inloggen$/, null, toonInloggen], [/^registreren$/, null, toonRegistreren], [/^persoonlijk$/, null, toonPersoonlijk], [/^wachtwoord$/, null, toonVergeten], [/^nieuw-wachtwoord$/, null, toonNieuwWachtwoord], [/^winkel(?:\?(.*))?$/, null, toonWinkel],
  [/^pakket$/, 'medewerker', (el) => toonDoos(el)], [/^pakket-(\d+)$/, 'persoon', toonDoos], [/^mijn$/, 'persoon', (el) => toonPakketten(el, ik)],
  [/^bedrijf$/, 'bedrijf', (el) => toonBedrijf(el, ik)], [/^nieuw$/, 'bedrijf', (el) => toonActieForm(el)], [/^actie-(\d+)$/, 'bedrijf', (el, id) => toonActie(el, id)], [/^wijzig-(\d+)$/, 'bedrijf', (el, id) => toonActieForm(el, id)],
  [/^magazijn$/, 'beheer', toonMagazijn], [/^inkoop$/, 'beheer', toonInkoop], [/^pakken-(\d+)$/, 'beheer', (el, id) => toonPakken(el, id)], [/^producten$/, 'beheer', toonProducten], [/^aanvragen$/, 'beheer', toonAanvragen]];

async function ga() {
  const n = ++beurt, hash = location.hash.slice(1);
  zicht?.weg?.(); zicht = null; app.oninput = app.onsubmit = null; delete document.body.dataset.kleur;
  if ($('#dialoog').open) sluitDialoog();
  const code = /^c-([A-Za-z0-9]+)$/.exec(hash)?.[1];
  if (code) { // haal de code meteen uit de adresbalk
    history.replaceState(null, '', location.pathname + '#code');
    try { return await binnen(await api('code', { code })); } catch (e) { meld(e.message, 'mis'); return ga(); }
  }
  if (/^w-[a-f0-9]{64}$/.test(hash)) { sleutel = hash.slice(2); history.replaceState(null, '', location.pathname + '#nieuw-wachtwoord'); return ga(); }
  const route = ROUTES.find(([p]) => p.test(hash)), open = !route;
  thuis.hidden = !open; app.hidden = open; document.body.classList.toggle('inapp', !open && !/^winkel/.test(hash)); document.body.classList.toggle('inwinkel', /^winkel/.test(hash)); $$('#kopzoek input').forEach((i) => { i.value = ''; });
  if (open) { app.innerHTML = ''; const doel = hash && document.getElementById(hash); doel ? doel.scrollIntoView() : scrollTo(0, 0); return; }
  const [p, rol, scherm] = route;
  if (rol && ik.rol !== rol) { location.hash = rol === 'medewerker' && !ik.rol ? '#code' : '#inloggen'; return; }
  scrollTo(0, 0);
  try {
    const z = await scherm(app, rol ? p.exec(hash)[1] && Number(p.exec(hash)[1]) : p.exec(hash)[1]);
    if (n === beurt) { zicht = z ?? null; app.focus({ preventScroll: true }); }
  } catch (e) {
    if (n !== beurt) return;
    if (e.status === 401) { ik = { rol: null }; kop(); location.hash = rol === 'medewerker' ? '#code' : '#inloggen'; return meld(e.message); }
    zet(app, h`<section class="blad"><div class="leeg"><h1>Dit scherm opent niet</h1><p>${e.message}</p><button class="knop" data-doe="opnieuw">Probeer opnieuw</button></div></section>`);
  }
}
addEventListener('hashchange', ga);
addEventListener('zicht', (e) => { zicht = e.detail; });

// --- homepage en winkel ---------------------------------------------------
const { producten, tarief, themas } = await api('assortiment');
const map = new Map(producten.map((p) => [p.id, p])), ideeen = vindIdeeen(themas, producten), winkel = (o) => `#winkel?${new URLSearchParams(o)}`; let kast;
function toonWinkel(el, start) {
  zet(el, h`<section class="winkelkop geel"><div><h1>Kies wat je echt wilt</h1><p>${producten.length} producten. Eén punt staat voor € 1, exclusief btw.</p></div><button class="knop groot" data-doe="hulp">Help me kiezen</button></section><section class="blad"><div id="kast"></div><p class="klein">Startassortiment met richtprijzen. We bevestigen prijs en voorraad in de offerte. We verkopen geen alcohol.</p></section>`);
  kast = schapkast($('#kast'), producten, { start, url: (s) => history.replaceState(null, '', `${location.pathname}#winkel${s && '?' + s}`) });
}
const TEGELS = [['Chocolade en zoet', 'tony-melk'], ['Borrel en hartig', 'old-amsterdam'], ['Koffie en thee', 'de-bonen'], ['Keuken en tafel', 'gietijzer'], ['Wonen', 'bolsius'], ['Verzorging', 'zeep'], ['Elektronica', 'koptelefoon'],
  ['Spellen en puzzels', 'puzzel'], ['Speelgoed', 'lego'], ['Boeken en schrijven', 'kookboek'], ['Sport', 'yogamat'], ['Buiten en onderweg', 'thermosbeker'], ['Klussen en auto', 'multitool'], ['Cadeaukaarten en uitjes', 'vvv25']];
const UIT = [['meetlint', 'blauw'], ['portemonnee', 'geel'], ['snijplank', 'groen'], ['koptelefoon', 'oranje']].filter(([x]) => map.has(x));
$('#tegels').innerHTML = h`${UIT.map(([x, k]) => { const p = map.get(x); return h`<li><button class="tegel ${k}" data-doe="bekijk" data-id="${x}"><img src="foto/los-${x}.webp" alt="" width="480" height="480"><b>${p.naam}</b><span>${p.munten} punten</span></button></li>`; })}`;
$('#soorten').innerHTML = h`${TEGELS.map(([c, x]) => h`<li><a href="${winkel({ cat: c })}">${foto(map.get(x) ?? producten.find((p) => p.categorie === c))}<span>${c}</span></a></li>`)}`;
$('#leeftijden').innerHTML = h`${LEEFTIJDEN.map(([w, t]) => h`<li><a class="chip" href="${winkel({ leeftijd: w })}">${t}</a></li>`)}`;
$('#ideeen').innerHTML = h`${ideeen.slice(0, 5).map((t) => idee(t, 'punten'))}`;
$('#etalage').innerHTML = h`${['bodum', 'jbl', 'tony-zeezout', 'catan', 'stanley', 'handdoek', 'lavazza', 'yankee', 'snijplank', 'lego'].filter((x) => map.has(x)).map((x) => kaartje(map.get(x), 'punten', ''))}`;
zoekveld($('#kopzoek'), producten, { id: 'hzoek', plek: 'Zoek op product, merk of leeftijd', eenheid: 'punten', doe: { zoek: (q) => { location.hash = q ? winkel({ q }) : '#winkel'; }, groep: (g) => { location.hash = winkel({ cat: g.categorie, groep: g.groep }); }, merk: (m) => { location.hash = winkel({ merk: m }); }, product: (id) => algemeen.bekijk(id) } });
$('#alles').textContent = `Bekijk alle ${producten.length} producten`;
{ // voorbeeldplanning: altijd de eerstvolgende kerst
  const nu = new Date(), j = nu.getMonth() === 11 ? nu.getFullYear() + 1 : nu.getFullYear();
  $('#voorbeeldlijn').innerHTML = tijdlijn({ start: `${j}-10-25`, deadline: `${j}-11-19`, bezorgd: `${j}-12-17` }, 'ruim');
}

function reken() {
  const n = Math.max(0, Number($('#r-aantal').value) || 0), b = Number($('#r-budget').value), t = Number($('#r-thuis').value), loon = Math.max(0, Number($('#r-loon').value) || 0) * 100;
  $('#r-budget-uit').textContent = `€ ${b}`; $('#r-thuis-uit').textContent = `${t}%`;
  const inhoud = n * b * 100, inpak = n * tarief.inpak, bez = Math.round(n * t / 100) * tarief.thuis, ex = inhoud + inpak + bez;
  zet($('#r-uit'), h`<p class="bedrag"><b>${euro(ex, 0)}</b> hoogstens, exclusief btw</p><p>${n ? euro(ex / n) : euro(0)} per persoon: ${euro(b * 100)} aan producten, ${euro(tarief.inpak)} inpakken${bez > 0 && h` en ${euro(bez / n)} bezorging`}.</p>`);
  // Vrije ruimte 2027: 2,16% over de eerste 400.000 euro loonsom, 1,18% daarboven.
  const vrij = Math.min(loon, 4e7) * .0216 + Math.max(0, loon - 4e7) * .0118, incl = ex * 1.21, deel = vrij ? incl / vrij : 0;
  zet($('#r-wkr'), loon ? h`<div class="meter"><i style="width:${Math.min(100, deel * 100)}%"></i></div><p>Je vrije ruimte in 2027 is ongeveer <b>${euro(vrij, 0)}</b>. Deze pakketten gebruiken daar hoogstens <b>${Math.round(deel * 100)}%</b> van${deel > 1 ? '. Over het deel erboven betaal je 80% eindheffing.' : '.'}</p>` : h`<p>Vul je loonsom in om te zien of het binnen de vrije ruimte past.</p>`);
}
$('#rekenaar').addEventListener('input', reken);
formulier($('#aanvraagform'), async (v) => { await api('aanvraag', { ...v, aantal: Number(v.aantal), budget: Number(v.budget) }); zet($('#aanvraagform'), h`<h3>Je aanvraag is binnen</h3><p>We sturen je een voorstel voor ${meer(Number(v.aantal), 'pakket', 'pakketten')}. Wil je zelf alvast beginnen? <a href="#registreren">Maak een account</a>.</p>`); });

const algemeen = {
  bekijk: (id) => toonDialoog(productInfo(map.get(id), 'punten', '', producten)), hart,
  idee: (id) => toonIdee(ideeen.find((t) => t.id === id), 'punten'),
  hulp: () => toonKeuzehulp(producten, { eenheid: 'punten', budget: 50, filter: (f) => { if (kast && $('#kast')) kast.zet(f); else location.hash = winkel({ ...(f.leeftijd && { leeftijd: f.leeftijd }), ...(f.interesse.size && { interesse: [...f.interesse].join('|') }) }); } }),
  async wegaccount() { if (await vraag('Account verwijderen?', 'Je naam, e-mailadres en wachtwoord worden gewist. Een pakket dat je al koos, blijft bestaan en is weer bereikbaar via de link van je werkgever.', 'Account verwijderen')) { await api('account.verwijderen'); ik = { rol: null }; kop(); location.hash = '#top'; } },
  async uit() { await api('uitloggen'); ik = { rol: null }; kop(); location.hash = '#top'; },
  opnieuw: ga, sluitdialoog: sluitDialoog,
};
addEventListener('bekijk', (e) => (zicht?.doe?.bekijk ?? algemeen.bekijk)(e.detail)); // vanuit de zoeksuggesties
document.addEventListener('click', async (e) => {
  const k = e.target.closest('[data-doe]'); if (!k || k.ariaBusy === 'true') return;
  const fn = zicht?.doe?.[k.dataset.doe] ?? algemeen[k.dataset.doe]; if (!fn) return;
  if ('sluit' in k.dataset) sluitDialoog();
  k.ariaBusy = 'true';
  try { await fn(k.dataset.id, k); } catch (x) { meld(x.message, 'mis'); }
  k.ariaBusy = 'false';
});
$('#dialoog').addEventListener('click', (e) => { if (e.target.id === 'dialoog') sluitDialoog(); });

// Ontbreekt een foto, dan blijft er een rustig vlak over.
addEventListener('error', (e) => { if (e.target.closest?.('.foto')) e.target.hidden = true; }, true);
if (DEMO) DEMO.balk({ api, binnen });
reken();
ik = await api('ik'); kop(); ga();
