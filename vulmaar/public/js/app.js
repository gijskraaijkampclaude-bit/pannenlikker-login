import { h, $, $$, api, zet, meld, formulier, DEMO } from './hulp.js';
import { foto, kaartje, productInfo, schapkast, zoekveld, vindIdeeen, idee, toonIdee, toonKeuzehulp, hart } from './winkel.js';
import { LEEFTIJDEN } from './zoek.js';
import { toonDoos, toonPakketten } from './doos.js';
import { toonDialoog, sluitDialoog, vraag } from './dialoog.js';
import { toonBedrijf, toonActie, toonActieForm, toonGegevens, bedrijfstabs } from './bedrijf.js';
import { toonMagazijn, toonInkoop, toonPakken, toonProducten, toonProduct, toonAanvragen, toonBeheerFacturen, toonMail, toonInstellingen } from './magazijn.js';
import { toonFactuur, toonOfferte, toonFacturen } from './papier.js';
import { PAGINAS, VRAGEN, vragen, vergelijking, rekenaar, aanvraagForm, voorbeeldlijn, voettekst } from './paginas.js';

if (DEMO) await DEMO.start();
const app = $('#app'), thuis = $('#thuis');
let zicht = null, ik = { rol: null }, beurt = 0;
const START = { medewerker: '#pakket', persoon: '#mijn', bedrijf: '#bedrijf', beheer: '#magazijn' };

const kop = () => zet($('#account'), ik.rol
  ? h`<a href="${START[ik.rol]}">${ik.rol === 'medewerker' ? 'Mijn pakket' : ik.rol === 'persoon' ? 'Mijn pakketten' : ik.rol === 'bedrijf' ? 'Mijn acties' : 'Magazijn'}</a><button class="link" data-doe="uit" id="uit">Uitloggen</button>`
  : h`<a href="#inloggen">Inloggen</a><a class="knop" href="#registreren">Account maken</a>`);
async function binnen(r, doel) {
  if (r.pakket) { location.hash = `#pakket-${r.pakket}`; return; } // al ingelogd met een persoonlijk account
  ik = await api('ik'); kop();
  const naar = doel ?? START[ik.rol]; if (location.hash === naar) ga(); else location.hash = naar;
}

const kaart = (titel, tekst, velden, knop, onder) => h`<section class="poort"><form id="poort"><h1>${titel}</h1><p>${tekst}</p>${DEMO && String(velden).includes('type="password"') && h`<p class="uitleg">Dit is een demo. Verzin een e-mailadres en wachtwoord, en gebruik niets echts.</p>`}${velden}<button class="knop breed" type="submit">${knop}</button>${onder}</form></section>`;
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
  zet(el, kaart('Bedrijfsaccount maken', 'Gratis. Je betaalt pas als je akkoord geeft op een offerte.', h`${soort('b')}${veld('bedrijf', 'Bedrijfsnaam', h`autocomplete="organization"`)}${veld('kvk', 'KVK-nummer', h`inputmode="numeric" pattern="[0-9]{8}" data-uitleg="Een KVK-nummer heeft acht cijfers."`)}${veld('naam', 'Je naam', h`autocomplete="name"`)}${inlog}<p class="klein">Hoe we met gegevens omgaan, staat in de <a href="#privacy">privacyverklaring</a>.</p>`, 'Bedrijfsaccount maken', al));
  formulier($('#poort'), async (v) => binnen(await api('registreren', v)));
}
function toonPersoonlijk(el) {
  const mee = ik.rol === 'medewerker';
  zet(el, kaart('Persoonlijk account maken', mee ? 'Je pakket gaat mee naar je account. Daarna kun alleen jij erbij.' : 'Bewaar je pakketten op één plek. Je voegt ze toe met de link of code van je werkgever.', h`${!mee && soort('p')}${veld('naam', 'Je naam', h`autocomplete="name"`)}${inlog}<p class="klein">Hoe we met gegevens omgaan, staat in de <a href="#privacy">privacyverklaring</a>.</p>`, 'Persoonlijk account maken', al));
  formulier($('#poort'), async (v) => binnen(await api('registreren.persoon', v)));
}

// [patroon, rol, scherm]
const ROUTES = [[/^code$/, null, toonCode], [/^inloggen$/, null, toonInloggen], [/^registreren$/, null, toonRegistreren], [/^persoonlijk$/, null, toonPersoonlijk], [/^wachtwoord$/, null, toonVergeten], [/^nieuw-wachtwoord$/, null, toonNieuwWachtwoord], [/^winkel(?:\?(.*))?$/, null, toonWinkel],
  [/^pakket$/, 'medewerker', (el) => toonDoos(el)], [/^pakket-(\d+)$/, 'persoon', toonDoos], [/^mijn$/, 'persoon', (el) => toonPakketten(el, ik)],
  [/^bedrijf$/, 'bedrijf', (el) => toonBedrijf(el, ik)], [/^nieuw$/, 'bedrijf', (el) => toonActieForm(el)], [/^actie-(\d+)$/, 'bedrijf', (el, id) => toonActie(el, id)], [/^wijzig-(\d+)$/, 'bedrijf', (el, id) => toonActieForm(el, id)], [/^gegevens$/, 'bedrijf', toonGegevens],
  [/^facturen$/, 'bedrijf beheer', (el) => ik.rol === 'beheer' ? toonBeheerFacturen(el) : toonFacturen(el, 'bedrijf', bedrijfstabs('facturen'))], [/^factuur-(\d+)$/, 'bedrijf beheer', (el, id) => toonFactuur(el, id)], [/^offerte-(\d+)$/, 'bedrijf beheer', (el, id) => toonOfferte(el, id, ik.rol)],
  [/^magazijn$/, 'beheer', toonMagazijn], [/^inkoop$/, 'beheer', toonInkoop], [/^pakken-(\d+)$/, 'beheer', (el, id) => toonPakken(el, id)], [/^producten$/, 'beheer', toonProducten], [/^product-([a-z0-9-]+)$/, 'beheer', (el, id) => toonProduct(el, id)], [/^aanvragen$/, 'beheer', toonAanvragen], [/^mail$/, 'beheer', toonMail], [/^instellingen$/, 'beheer', toonInstellingen],
  ...Object.keys(PAGINAS).map((k) => [new RegExp(`^${k}$`), null, (el) => { PAGINAS[k](el, W); }])];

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
  const route = ROUTES.find(([p]) => p.test(hash)), open = !route, pagina = hash in PAGINAS;
  if (oud) { await laad(); if (n !== beurt) return; }
  thuis.hidden = !open; app.hidden = open; document.body.classList.toggle('inapp', !open && !pagina && !/^winkel/.test(hash)); document.body.classList.toggle('inwinkel', /^winkel/.test(hash)); $$('#kopzoek input').forEach((i) => { i.value = ''; });
  if (open) { app.innerHTML = ''; const doel = hash && document.getElementById(hash); doel ? doel.scrollIntoView() : scrollTo(0, 0); return; }
  const [p, rol, scherm] = route;
  if (rol && !rol.split(' ').includes(ik.rol)) { location.hash = rol === 'medewerker' && !ik.rol ? '#code' : '#inloggen'; return; }
  scrollTo(0, 0);
  try {
    const x = p.exec(hash)[1], z = await scherm(app, rol && /^\d+$/.test(x) ? Number(x) : x);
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
// W is alles wat de openbare site nodig heeft. Wijzigt het magazijn iets, dan halen we het opnieuw op.
let W, producten, map, ideeen, kast, oud = true;
addEventListener('assortiment', () => { oud = true; });
const winkel = (o) => `#winkel?${new URLSearchParams(o)}`;
function toonWinkel(el, start) {
  zet(el, h`<section class="winkelkop geel"><div><h1>Kies wat je echt wilt</h1><p>${producten.length} producten. Eén punt staat voor € 1, exclusief btw.</p></div><button class="knop groot" data-doe="hulp">Help me kiezen</button></section><section class="blad"><div id="kast"></div><p class="klein">Startassortiment met richtprijzen. We bevestigen prijs en voorraad in de offerte. We verkopen geen alcohol.</p></section>`);
  kast = schapkast($('#kast'), producten, { start, url: (s) => history.replaceState(null, '', `${location.pathname}#winkel${s && '?' + s}`) });
}
const TEGELS = [['Chocolade en zoet', 'tony-melk'], ['Borrel en hartig', 'old-amsterdam'], ['Koffie en thee', 'de-bonen'], ['Keuken en tafel', 'gietijzer'], ['Wonen', 'bolsius'], ['Verzorging', 'zeep'], ['Elektronica', 'koptelefoon'], ['Thuiswerken', 'laptopstandaard'],
  ['Spellen en puzzels', 'puzzel'], ['Speelgoed', 'lego'], ['Boeken en schrijven', 'kookboek'], ['Sport', 'yogamat'], ['Buiten en onderweg', 'thermosbeker'], ['Cadeaukaarten en uitjes', 'vvv25']];
const UIT = [['meetlint', 'blauw'], ['portemonnee', 'geel'], ['snijplank', 'groen'], ['koptelefoon', 'oranje']];
const ETALAGE = ['bodum', 'jbl', 'tony-zeezout', 'catan', 'stanley', 'handdoek', 'lavazza', 'yankee', 'snijplank', 'lego'];
async function laad() {
  const a = await api('assortiment'); oud = false; producten = a.producten; map = new Map(producten.map((p) => [p.id, p])); ideeen = vindIdeeen(a.themas, producten);
  W = { gegevens: a.gegevens, tarief: a.tarief, themas: ideeen, versie: a.versie, minimum: a.minimum, aantal: producten.length };
  const tegels = UIT.filter(([x]) => map.has(x)), soorten = TEGELS.map(([c, x]) => [c, map.get(x) ?? producten.find((p) => p.categorie === c)]).filter(([, p]) => p);
  $('#tegels').innerHTML = h`${tegels.map(([x, k]) => { const p = map.get(x); return h`<li><button class="tegel ${k}" data-doe="bekijk" data-id="${x}"><img src="foto/los-${x}.webp" alt="" width="480" height="480"><b>${p.naam}</b><span>${p.munten} punten</span></button></li>`; })}`; $('#tegels').hidden = tegels.length < 4;
  $('#soorten').innerHTML = h`${soorten.map(([c, p]) => h`<li><a href="${winkel({ cat: c })}">${foto(p)}<span>${c}</span></a></li>`)}`;
  $('#leeftijden').innerHTML = h`${LEEFTIJDEN.map(([w, t]) => h`<li><a class="chip" href="${winkel({ leeftijd: w })}">${t}</a></li>`)}`;
  $('#ideeen').innerHTML = h`${ideeen.filter((t) => t.budget).slice(0, 5).map((t) => idee({ ...t, tekst: `Past in een budget van € ${t.budget}` }, 'punten'))}`;
  const etalage = ETALAGE.filter((x) => map.has(x)).map((x) => map.get(x));
  $('#etalage').innerHTML = h`${(etalage.length < 5 ? producten.slice(0, 10) : etalage).map((p) => kaartje(p, 'punten', ''))}`;
  $('#aantal').textContent = producten.length; $('#alles').textContent = `Bekijk alle ${producten.length} producten`; $('#voettekst').innerHTML = voettekst(a.gegevens);
  const k = $('#kopzoek').cloneNode(false); $('#kopzoek').replaceWith(k);
  zoekveld(k, producten, { id: 'hzoek', plek: 'Zoek op product, merk of leeftijd', eenheid: 'punten', doe: { zoek: (q) => { location.hash = q ? winkel({ q }) : '#winkel'; }, groep: (g) => { location.hash = winkel({ cat: g.categorie, groep: g.groep }); }, merk: (m) => { location.hash = winkel({ merk: m }); }, product: (id) => algemeen.bekijk(id) } });
}
await laad();
$('#voorbeeldlijn').innerHTML = voorbeeldlijn(); $('#vergelijk').innerHTML = vergelijking; $('#vraaglijst').innerHTML = vragen(VRAGEN);
rekenaar($('#rekenaar'), W.tarief); aanvraagForm($('#aanvraagform'));

const algemeen = {
  bekijk: (id) => toonDialoog(productInfo(map.get(id), 'punten', '', producten)), hart,
  idee: (id) => toonIdee(ideeen.find((t) => t.id === id), 'punten'),
  hulp: () => toonKeuzehulp(producten, { eenheid: 'punten', budget: 50, filter: (f) => { if (kast && $('#kast')) kast.zet(f); else location.hash = winkel({ ...(f.leeftijd && { leeftijd: f.leeftijd }), ...(f.interesse.size && { interesse: [...f.interesse].join('|') }) }); } }),
  async wegaccount() { if (await vraag('Account verwijderen?', 'Je naam, e-mailadres en wachtwoord worden gewist. Een pakket dat je al koos, blijft bestaan en is weer bereikbaar via de link van je werkgever.', 'Account verwijderen')) { await api('account.verwijderen'); ik = { rol: null }; kop(); location.hash = '#top'; } },
  async uit() { await api('uitloggen'); ik = { rol: null }; kop(); location.hash = '#top'; },
  // Een juridische tekst lezen zonder je formulier kwijt te raken.
  lees(k) { toonDialoog(h`<div id="leesvak"></div>`); PAGINAS[k]($('#leesvak'), W); $('#leesvak h1').id = 'dialoogtitel'; },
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
const post = (l) => toonDialoog(h`<h2 id="dialoogtitel">Mail in deze demo</h2><p>De demo verstuurt niets. Dit zouden mensen in hun mail krijgen. De links werken.</p><div class="postvak">${l.slice(0, 60).map((m) => h`<details><summary><b>${m.onderwerp}</b><small>aan ${m.aan}</small></summary><p>${m.tekst.split(/(\/#[a-z0-9-]+)/i).map((d) => d.startsWith('/#') ? h`<button class="link" data-doe="postlink" data-id="${d.slice(1)}">${/^\/#c-/.test(d) ? 'Open dit pakket' : /^\/#w-/.test(d) ? 'Kies een nieuw wachtwoord' : 'Open deze pagina'}</button>` : d)}</p></details>`)}</div>`);
if (DEMO) {
  // Een link uit de mail opent als degene die hem kreeg.
  algemeen.postlink = async (l) => { sluitDialoog(); if (/^#(actie|factuur)-/.test(l)) await DEMO.wissel('bedrijf', l); else if (/^#(magazijn|aanvragen)/.test(l)) await DEMO.wissel('beheer', l); else location.hash = l; };
  DEMO.balk({ api, binnen, post, vraag, meld });
}
ik = await api('ik'); kop(); ga();
