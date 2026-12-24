import test from 'node:test';
import assert from 'node:assert/strict';
import { maakDienst } from '../kern/dienst.js';
import { CATEGORIEEN, PRODUCTEN, OPSLAG } from '../kern/producten.js';
import { leesPagina } from '../prijzen.js';
import { vulVoorbeeld, VOORBEELD, VOORBEELD_GEGEVENS } from '../kern/voorbeeld.js';
import { nodeCtx, maakServer } from '../server.js';

const WW = 'geheim-genoeg';
const BASIS = { naam: 'Kerst', budget: 50, start: '2027-11-01', deadline: '2027-11-20', bezorgd: '2027-12-10', herinner: 0, soorten: CATEGORIEEN, kleur: 'groen', logo: '', levering: 'keuze', adres: 'Straat 1', doneren: true, geen_keuze: 'standaard' };
function opzet(actie = {}, lijst = 'Anna, anna@x.nl\nBert, bert@x.nl', voorschot = 0) { // zonder voorschot, behalve waar een test daarover gaat
  let t = Date.parse('2027-11-01T10:00:00Z');
  const ctx = nodeCtx(':memory:', { nu: () => t, minimum: 1 });
  const d = maakDienst(ctx); d.maakBeheerder('b@x.nl', WW);
  const r = (n, s, i) => d.roep(n, s?.token, i);
  const beheer = r('inloggen', null, { email: 'B@x.nl', wachtwoord: WW }).sessie;
  const hr = r('registreren', null, { bedrijf: 'Test BV', naam: 'Hr', kvk: '12345678', email: 'hr@x.nl', wachtwoord: WW }).sessie;
  r('instellingen.bewaren', beheer, { ...VOORBEELD_GEGEVENS, meldmail: '', voorschot });
  const { id } = r('actie.maken', hr, { ...BASIS, ...actie });
  r('medewerkers.toevoegen', hr, { id, lijst });
  const start = () => { r('actie.indienen', hr, { id }); r('offerte.sturen', beheer, { id }); r('offerte.akkoord', hr, { id, ...AKKOORD }); return d.codes(id).map((m) => r('code', null, { code: m.code }).sessie); };
  return { d, r, beheer, hr, id, start, db: ctx.db, zet: (x) => { t = Date.parse(x); } };
}
const KLANT = { naam: 'Test BV', contact: 'Hr', kvk: '12345678', adres: 'Weg 1', postcode: '1234AB', plaats: 'Stad', btw_id: '', factuur_email: '', telefoon: '' };
const AKKOORD = { ...KLANT, tekenaar: 'Hr', voorwaarden: true, verwerker: true };
const uitgenodigd = (d) => d.mails().filter((m) => /stel je pakket samen/.test(m.onderwerp)).length;
const fout = (fn, tekst) => assert.throws(fn, (e) => { assert.match(e.message, tekst); return true; });
const wijzig = (r, beheer, id, extra) => r('product.wijzigen', beheer, { ...r('producten', beheer).find((p) => p.id === id), ...extra });
const PLAATJE = 'data:image/png;base64,iVBORw0KGgo=';
const it = (id, aantal = 1) => ({ id, aantal });
const ADRES = { straat: 'Laan 2', postcode: '1234ab', plaats: 'Stad' };

test('budget en ruimte worden op de server bewaakt', () => {
  const { r, start } = opzet(); const [a] = start();
  r('doos.bewaren', a, { items: [it('plaid'), it('bertolli'), it('senseo')] }); // precies 50
  fout(() => r('doos.bewaren', a, { items: [it('tefal', 2)] }), /16 vakjes en je hebt er 10/);
  fout(() => r('doos.bewaren', a, { items: [it('merci', 21)] }), /Aantal/);
  fout(() => r('doos.bewaren', a, { items: [it('senseo', -1)] }), /Aantal/);
  fout(() => r('doos.bewaren', a, { items: [it('senseo', 1.5)] }), /Aantal/);
  fout(() => r('doos.bewaren', a, { items: [it('senseo'), it('senseo')] }), /dubbel/);
  fout(() => r('doos.bewaren', a, { items: [it('bestaat-niet')] }), /niet meer leverbaar/);
  assert.equal(r('doos', a).items.length, 3, 'een geweigerde keuze laat de oude inhoud staan');
});

test('een code werkt pas na goedkeuring', () => {
  const { d, r, id, start } = opzet();
  const [{ code }] = d.codes(id);
  fout(() => r('code', null, { code }), /werkt niet/);
  start();
  assert.ok(r('code', null, { code: `${code.slice(0, 4).toLowerCase()}-${code.slice(4)}` }).sessie.token);
});

test('sluiten, heropenen en de deadline', () => {
  const { r, start, zet } = opzet(); const [a] = start();
  fout(() => r('doos.sluiten', a, { items: [], levering: 'bedrijf' }), /leeg/);
  fout(() => r('doos.sluiten', a, { items: [it('senseo')], levering: 'thuis', adres: { ...ADRES, postcode: '12' } }), /postcode/);
  assert.equal(r('doos.sluiten', a, { items: [it('senseo')], levering: 'thuis', adres: ADRES }).plaats, 'Stad');
  fout(() => r('doos.bewaren', a, { items: [] }), /al doorgegeven/);
  r('doos.openen', a);
  zet('2027-11-20T22:30:00Z'); // 23:30 in Amsterdam, laatste dag
  r('doos.bewaren', a, { items: [it('pickwick')] });
  zet('2027-11-20T23:30:00Z'); // 00:30 de volgende dag
  fout(() => r('doos.bewaren', a, { items: [] }), /gesloten/);
});

test('na de deadline krijgt wie niets koos de standaarddoos', () => {
  const { r, d, id, start, zet } = opzet(); const [a, b] = start();
  r('doos.sluiten', a, { items: [it('senseo')], levering: 'bedrijf' });
  zet('2027-11-21T08:00:00Z'); d.sluitVerlopen();
  const hr2 = r('inloggen', null, { email: 'hr@x.nl', wachtwoord: WW }).sessie; // de sessie van 14 dagen is verlopen
  assert.equal(r('actie', hr2, { id }).status, 'gesloten');
  const x = r('doos', b); assert.ok(x.automatisch && x.items.length > 3);
  assert.ok(x.items.reduce((n, i) => n + i.munten * i.aantal, 0) <= 50);
  assert.deepEqual(r('doos', a).items.map((i) => i.id), ['senseo']);
});

test('kosten tellen precies op, met btw per tarief', () => {
  const { r, hr, id, start } = opzet({ geen_keuze: 'niets' }); const [a, b] = start();
  r('doos.sluiten', a, { items: [it('senseo', 2), it('geurkaars-rood')], levering: 'thuis', adres: ADRES, doneer: true }); // 30 laag, 10 hoog, 10 gedoneerd
  r('doos.sluiten', b, { items: [], levering: 'bedrijf', doneer: true }); // hele budget gedoneerd, geen doos
  const k = r('actie', hr, { id }).kosten;
  assert.deepEqual([k.laag, k.hoog, k.inpak, k.bezorg, k.donatie, k.dozen], [3000, 1000, 1000, 850, 6000, 1]);
  assert.equal(k.btw9, 270); assert.equal(k.btw21, 599); assert.equal(k.ex, 11850); assert.equal(k.incl, 12719);
});

test('een prijswijziging raakt een gesloten doos niet', () => {
  const { r, hr, id, start, beheer } = opzet(); const [a] = start();
  r('doos.sluiten', a, { items: [it('senseo')], levering: 'bedrijf' });
  wijzig(r, beheer, 'senseo', { munten: 20 });
  assert.equal(r('actie', hr, { id }).kosten.laag, 1500);
});

test('beperkte oplage kan niet dubbel worden vergeven', () => {
  const { r, start, beheer } = opzet(); const [a, b] = start();
  wijzig(r, beheer, 'plaid', { maximaal: 1 });
  r('doos.sluiten', a, { items: [it('plaid')], levering: 'bedrijf' });
  fout(() => r('doos.sluiten', b, { items: [it('plaid')], levering: 'bedrijf' }), /niet genoeg/);
  assert.equal(r('doos', a).producten.find((p) => p.id === 'plaid').over, 1);
  assert.equal(r('doos', b).producten.find((p) => p.id === 'plaid').over, 0);
});

test('inkoop rondt af op dozen en trekt de plank af', () => {
  const { r, start, beheer, id, hr } = opzet({ geen_keuze: 'niets' }); const [a, b] = start();
  wijzig(r, beheer, 'senseo', { munten: 10, inkoop: 500, plank: 1, eenheid: 8 });
  r('doos.sluiten', a, { items: [it('senseo', 5)], levering: 'bedrijf' });
  r('doos.sluiten', b, { items: [it('senseo', 5)], levering: 'bedrijf' });
  r('actie.sluiten', beheer, { id });
  const { regels: [k] } = r('inkoop', beheer);
  assert.deepEqual([k.nodig, k.plank, k.bestel, k.bedrag], [10, 1, 16, 8000]);
  fout(() => r('inkoop.ontvangen', beheer, { acties: [] }), /veranderd/);
  r('inkoop.ontvangen', beheer, { acties: [id] });
  assert.equal(r('producten', beheer).find((p) => p.id === 'senseo').plank, 7);
  const { dozen } = r('paklijst', beheer, { id });
  for (const m of dozen) r('pak.zetten', beheer, { medewerker: m.id, pak: 'verzonden' });
  assert.equal(r('actie', hr, { id }).status, 'afgerond');
});

test('rollen zien alleen hun eigen gegevens', () => {
  const { r, start, hr, id } = opzet(); const [a] = start();
  r('doos.sluiten', a, { items: [it('senseo')], levering: 'thuis', adres: ADRES });
  const zicht = JSON.stringify(r('actie', hr, { id }).medewerkers);
  assert.ok(!zicht.includes('Laan 2') && !zicht.includes('senseo'), 'werkgever ziet geen adres of keuze');
  assert.deepEqual(r('actie', hr, { id }).medewerkers.map((m) => !!m.code), [false, true], 'de link verdwijnt zodra iemand begonnen is');
  assert.ok(!JSON.stringify(r('doos', a)).includes('Laan 2'), 'adres komt niet terug op het scherm');
  assert.ok(r('medewerkers.toevoegen', hr, { id, lijst: 'Zonder Mail' }).actie.medewerkers.at(-1).code, 'zonder mail deelt de werkgever de code uit');
  fout(() => r('actie', a, { id }), /geen toegang/);
  fout(() => r('inkoop', hr), /geen toegang/);
  fout(() => r('doos', null), /Log eerst in/);
  fout(() => r('constructor', hr), /Onbekend/);
  const ander = r('registreren', null, { bedrijf: 'Ander', naam: 'X', kvk: '87654321', email: 'a@a.nl', wachtwoord: WW }).sessie;
  for (const n of ['actie', 'actie.indienen', 'medewerkers.toevoegen', 'herinneren', 'actie.verwijderen']) fout(() => r(n, ander, { id, lijst: 'x' }), /bestaat niet/);
  const prod = JSON.stringify(r('doos', a).producten); assert.ok(!prod.includes('inkoop'), 'inkoopprijs blijft intern');
});

test('medewerkers inlezen meldt de foute regel en slaat dubbele over', () => {
  const { r, hr, id } = opzet();
  fout(() => r('medewerkers.toevoegen', hr, { id, lijst: 'Cor, cor@x.nl\nDirk, geen-mail' }), /Regel 2/);
  const u = r('medewerkers.toevoegen', hr, { id, lijst: 'Anna2, ANNA@x.nl\nEef;eef@x.nl\nZonder Mail\n' });
  assert.deepEqual([u.toegevoegd, u.overgeslagen], [2, 1]);
});

test('uitnodigingen, herinnering en opruimen', () => {
  const { r, d, hr, id, start, beheer, db, zet } = opzet(); const [a, b] = start();
  assert.equal(uitgenodigd(d), 2);
  r('doos.sluiten', a, { items: [it('senseo')], levering: 'thuis', adres: ADRES });
  assert.equal(r('herinneren', hr, { id }).aantal, 1);
  fout(() => r('herinneren', hr, { id }), /vandaag al/);
  r('actie.sluiten', beheer, { id }); r('inkoop.ontvangen', beheer, { acties: [id] });
  for (const m of r('paklijst', beheer, { id }).dozen) r('pak.zetten', beheer, { medewerker: m.id, pak: 'verzonden' });
  zet('2028-02-01T10:00:00Z'); d.ruimOp();
  assert.equal(db.get("SELECT COUNT(*) n FROM medewerkers WHERE adres<>''").n, 0);
});

test('via http: cookie, herkomst en limiet', async (t) => {
  const d = maakDienst(nodeCtx(':memory:')); const { code } = vulVoorbeeld(d);
  const s = maakServer(d); await new Promise((k) => s.listen(0, k)); t.after(() => s.close());
  const u = `http://localhost:${s.address().port}`;
  const post = (n, b, h = {}) => fetch(`${u}/api/${n}`, { method: 'POST', headers: { 'Content-Type': 'application/json', ...h }, body: JSON.stringify(b ?? {}) });
  const in1 = await post('code', { code }); const kop = in1.headers.get('set-cookie');
  assert.match(kop, /HttpOnly; SameSite=Lax/); assert.ok(!('token' in (await in1.json()).sessie), 'token komt niet in de pagina');
  const cookie = kop.split(';')[0];
  assert.equal((await (await post('doos', {}, { cookie })).json()).naam, 'Sanne Vos');
  assert.equal((await post('doos')).status, 401);
  assert.equal((await post('doos', {}, { cookie, Origin: 'https://kwaad.example' })).status, 403);
  assert.equal((await fetch(`${u}/api/doos`, { method: 'POST', headers: { cookie }, body: '{}' })).status, 405);
  assert.equal((await fetch(`${u}/..%2fserver.js`)).status, 404);
  let laatste; for (let i = 0; i < 11; i++) laatste = await post('inloggen', { email: VOORBEELD.bedrijf[0], wachtwoord: 'fout' });
  assert.equal(laatste.status, 429);
});

test('een actie heeft een minimum aantal dozen', () => {
  const d = maakDienst(nodeCtx(':memory:')), r = (n, s, i) => d.roep(n, s?.token, i);
  const hr = r('registreren', null, { bedrijf: 'Klein', naam: 'X', kvk: '12345678', email: 'k@x.nl', wachtwoord: WW }).sessie;
  const { id } = r('actie.maken', hr, { ...BASIS, start: '2098-01-01', deadline: '2099-01-01', bezorgd: '2099-02-01' });
  r('medewerkers.toevoegen', hr, { id, lijst: 'A' });
  fout(() => r('actie.indienen', hr, { id }), /minstens 10/);
});

test('planning: eerste dag, doorlooptijd en automatische herinnering', () => {
  const { r, d, hr, id, start, zet, db } = opzet({ start: '2027-11-05', herinner: 3 });
  fout(() => r('actie.wijzigen', hr, { ...BASIS, id, bezorgd: '2027-12-03' }), /14 dagen/);
  fout(() => r('actie.wijzigen', hr, { ...BASIS, id, start: '2027-11-21' }), /eerste keuzedag/);
  const [a, b] = start(); assert.equal(uitgenodigd(d), 0, 'nog geen uitnodiging vóór de eerste dag');
  assert.ok(r('doos', a).wacht); fout(() => r('doos.bewaren', a, { items: [it('senseo')] }), /niet/);
  zet('2027-11-05T08:00:00Z'); d.dagelijks(); d.dagelijks(); assert.equal(uitgenodigd(d), 2);
  r('doos.sluiten', a, { items: [it('senseo')], levering: 'bedrijf' });
  const n = () => db.get("SELECT COUNT(*) n FROM mails WHERE onderwerp='Vergeet je pakket niet'").n;
  zet('2027-11-16T08:00:00Z'); d.dagelijks(); assert.equal(n(), 0);
  const hr2 = r('inloggen', null, { email: 'hr@x.nl', wachtwoord: WW }).sessie;
  zet('2027-11-17T08:00:00Z'); d.dagelijks(); d.dagelijks(); assert.equal(n(), 1, 'één keer, alleen aan wie nog niet klaar is');
  const g = { ...BASIS, id, budget: 500, deadline: '2027-11-22', bezorgd: '2027-12-10' }; const na = r('actie.wijzigen', hr2, g);
  assert.deepEqual([na.deadline, na.budget], ['2027-11-22', 50], 'tijdens de actie schuift de datum, het budget niet');
  assert.ok(r('doos', b).open);
});

test('eigen budget, soorten en vestiging', () => {
  const { r, hr, id, start } = opzet({ soorten: ['Koken', 'Koffie en thee'], adres: 'Straat 1\n Dok 2 ', geen_keuze: 'niets' }, 'Anna, anna@x.nl, 80\nBert, bert@x.nl');
  fout(() => r('medewerkers.toevoegen', hr, { id, lijst: 'Cor, c@x.nl, veel' }), /budget/);
  const [a, b] = start();
  assert.deepEqual([r('doos', a).budget, r('doos', b).budget], [80, 50]);
  assert.equal(r('actie', hr, { id }).kosten.maximaal, 13000 + 2 * 1850);
  assert.deepEqual([...new Set(r('doos', a).producten.map((p) => p.categorie))].sort(), ['Koffie en thee', 'Koken']);
  fout(() => r('doos.bewaren', a, { items: [it('rummikub')] }), /niet meer leverbaar/);
  fout(() => r('doos.sluiten', a, { items: [it('senseo')], levering: 'bedrijf', vestiging: 'Elders' }), /geldige/);
  assert.equal(r('doos.sluiten', a, { items: [it('senseo', 5)], levering: 'bedrijf', vestiging: 'Dok 2' }).vestiging, 'Dok 2');
  fout(() => r('medewerker.budget', hr, { id, medewerker: 1, budget: 90 }), /begonnen/);
  r('medewerker.budget', hr, { id, medewerker: 2, budget: 60 }); assert.equal(r('doos', b).budget, 60);
});

test('persoonlijk account neemt het pakket over en sluit de link', () => {
  const { d, r, id, hr, start } = opzet(); const [a, b] = start(), [{ code }, { code: codeB }] = d.codes(id);
  const p = r('registreren.persoon', a, { naam: 'Anna', email: 'prive@x.nl', wachtwoord: WW }).sessie;
  const [pak] = r('pakketten', p); assert.equal(pak.budget, 50);
  r('doos.sluiten', p, { pakket: pak.id, items: [it('senseo')], levering: 'thuis', adres: ADRES });
  fout(() => r('code', null, { code }), /persoonlijk account/); fout(() => r('doos', a), /Log eerst in/);
  assert.equal(r('actie', hr, { id }).medewerkers[0].code, null);
  const q = r('registreren.persoon', null, { naam: 'X', email: 'x@x.nl', wachtwoord: WW }).sessie;
  fout(() => r('doos', q, { pakket: pak.id }), /niet in je account/); fout(() => r('code', q, { code }), /persoonlijk account/);
  assert.equal(r('code', q, { code: codeB }).pakket, pak.id + 1); fout(() => r('doos', b), /Log eerst in/);
  fout(() => r('actie', q, { id }), /geen toegang/);
  r('account.verwijderen', p); assert.ok(r('code', null, { code }).sessie.token, 'zonder account werkt de link weer');
});

test('cadeaukaarten hebben geen btw en een logo moet een plaatje zijn', () => {
  const { r, hr, id, start } = opzet({ geen_keuze: 'niets' });
  fout(() => r('actie.wijzigen', hr, { ...BASIS, id, logo: 'data:image/svg+xml;base64,AAAA' }), /logo/);
  const [a] = start(); r('doos.sluiten', a, { items: [it('kaart', 5)], levering: 'bedrijf' });
  const k = r('actie', hr, { id }).kosten; assert.deepEqual([k.kaarten, k.btw9, k.ex], [2500, 0, 3500]);
});

test('wachtwoord vergeten: eenmalige link, geen lek over wie een account heeft', () => {
  const { r, db, zet } = opzet(), nieuw = 'een-heel-nieuw';
  assert.deepEqual(r('wachtwoord.vergeten', null, { email: 'onbekend@x.nl' }), r('wachtwoord.vergeten', null, { email: 'HR@x.nl' }));
  const token = () => /#w-([a-f0-9]{64})/.exec(db.get("SELECT tekst FROM mails WHERE onderwerp='Kies een nieuw wachtwoord' ORDER BY id DESC").tekst)[1];
  assert.equal(db.get("SELECT COUNT(*) n FROM mails WHERE onderwerp='Kies een nieuw wachtwoord'").n, 1);
  const t = token(); fout(() => r('wachtwoord.nieuw', null, { token: t, wachtwoord: 'kort' }), /10 tekens/);
  assert.equal(r('wachtwoord.nieuw', null, { token: t, wachtwoord: nieuw }).sessie.rol, 'bedrijf');
  fout(() => r('wachtwoord.nieuw', null, { token: t, wachtwoord: nieuw }), /werkt niet meer/);
  fout(() => r('inloggen', null, { email: 'hr@x.nl', wachtwoord: WW }), /horen niet/);
  r('inloggen', null, { email: 'hr@x.nl', wachtwoord: nieuw });
  r('wachtwoord.vergeten', null, { email: 'hr@x.nl' }); const laat = token(); zet('2027-11-01T11:30:00Z');
  fout(() => r('wachtwoord.nieuw', null, { token: laat, wachtwoord: nieuw }), /werkt niet meer/);
});

test('een maat of bestemming is verplicht bij het doorgeven en komt op inkoop- en paklijst', () => {
  const { r, beheer, id, start } = opzet(); const [a] = start();
  r('doos.bewaren', a, { items: [it('sokken')] });
  for (const o of ['', 'maatje 99']) fout(() => r('doos.sluiten', a, { items: [{ ...it('sokken'), opmerking: o }], levering: 'bedrijf' }), /Welke schoenmaat/);
  r('doos.sluiten', a, { items: [{ ...it('sokken'), opmerking: '39-42' }], levering: 'bedrijf' });
  r('actie.sluiten', beheer, { id });
  assert.equal(r('inkoop', beheer).regels.find((x) => x.id === 'sokken').antwoorden.map((x) => [x.aantal, x.opmerking]).join(), '1,39-42');
  r('inkoop.ontvangen', beheer, { acties: [id] });
  assert.equal(r('paklijst', beheer, { id }).dozen.flatMap((d) => d.items).find((x) => x.id === 'sokken').opmerking, '39-42');
});

test('bedankje naar de werkgever, probleem naar het magazijn', () => {
  const { r, hr, beheer, id, start } = opzet({}, 'Anna, anna@x.nl'); const [a] = start();
  fout(() => r('bedank', a, { tekst: 'Dank' }), /keuze door/);
  r('doos.sluiten', a, { items: [it('senseo')], levering: 'bedrijf' });
  r('bedank', a, { tekst: 'Dank!' }); r('bedank', a, { tekst: 'Dank jullie wel!' });
  assert.deepEqual(r('actie', hr, { id }).bedankjes.map((b) => b.tekst), ['Dank jullie wel!']);
  fout(() => r('probleem', a, { tekst: 'Stuk' }), /nog niet verzonden/);
  r('actie.sluiten', beheer, { id }); r('inkoop.ontvangen', beheer, { acties: [id] });
  r('pak.zetten', beheer, { medewerker: r('paklijst', beheer, { id }).dozen[0].id, pak: 'verzonden' });
  assert.equal(r('probleem', a, { tekst: 'Stuk' }).gemeld, true); fout(() => r('probleem', a, { tekst: 'Stuk' }), /al binnen/);
  const [p] = r('overzicht', beheer).problemen; assert.equal(p.tekst, 'Stuk');
  r('probleem.afhandelen', beheer, { id: p.id }); assert.equal(r('doos', a).gemeld, false);
  assert.ok(!JSON.stringify(r('actie', hr, { id })).includes('Stuk'), 'de werkgever ziet geen problemen');
});

test('wensen tellen op en populariteit blijft onder de vijf verborgen', () => {
  const { r, beheer, start } = opzet({}, Array.from({ length: 5 }, (_, i) => `P${i}, p${i}@x.nl`).join('\n')); const s = start();
  r('wens', null, { tekst: 'Drop ' }); r('wens', null, { tekst: 'drop' });
  assert.deepEqual(r('overzicht', beheer).wensen.map((w) => [w.tekst, w.aantal]), [['drop', 2]]);
  const pop = () => r('assortiment').producten.find((p) => p.id === 'rummikub').populair;
  s.slice(0, 4).forEach((m) => r('doos.sluiten', m, { items: [it('rummikub')], levering: 'bedrijf' })); assert.equal(pop(), 0);
  r('doos.sluiten', s[4], { items: [it('rummikub')], levering: 'bedrijf' }); assert.equal(pop(), 5);
});

test('een database van een oudere versie krijgt nieuwe kolommen, producten en prijzen; eigen werk blijft', () => {
  const ctx = nodeCtx(':memory:', { minimum: 1 }); maakDienst(ctx); const { db } = ctx;
  db.run("UPDATE producten SET categorie='Spellen en puzzels', munten=99, bron='', gecheckt='', plank=3 WHERE id='rummikub'"); // van vóór de vakjes
  db.run("UPDATE producten SET munten=25, plank=2 WHERE id='merci'"); // door het magazijn gezet
  db.run("UPDATE producten SET munten=5, gecheckt='2020-01-01' WHERE id='koksmes'"); // prijs is later opnieuw nagekeken
  db.run("DELETE FROM producten WHERE id='domino'"); db.run("INSERT INTO producten (id,naam,categorie,omschrijving,munten,inkoop,btw,ruimte,leverancier) VALUES ('oud','Oud','Sport','x',13,800,21,1,'x')");
  const l = maakDienst(ctx).roep('assortiment').producten, van = (id) => l.find((p) => p.id === id), eigen = (id) => PRODUCTEN.find((p) => p.id === id).munten;
  assert.deepEqual([van('rummikub').munten, van('rummikub').categorie, db.get("SELECT plank FROM producten WHERE id='rummikub'").plank], [eigen('rummikub'), 'Spelen en maken', 3]);
  assert.deepEqual([van('merci').munten, van('koksmes').munten], [25, eigen('koksmes')]); assert.ok(van('domino')); assert.ok(!van('oud'));
});
test('elke prijs is een heel aantal vakjes en dekt de gewone winkelprijs', () => {
  for (const p of PRODUCTEN) { assert.equal(p.munten % 5, 0, p.id); assert.ok(p.munten * 100 >= p.inkoop * (p.btw ? OPSLAG : 1) - 1, `${p.id} kost ons te veel`); assert.ok(p.soort || p.leverancier === 'bol' || p.bron && p.winkelprijs && p.gecheckt, `${p.id} heeft geen bron`); }
});
test('budgetten gaan in hele vakjes', () => {
  const { r, hr, id } = opzet();
  fout(() => r('actie.wijzigen', hr, { ...BASIS, id, budget: 52 }), /deelbaar/); fout(() => r('medewerkers.toevoegen', hr, { id, lijst: 'Cor, c@x.nl, 47' }), /deelbaar/); fout(() => r('medewerker.budget', hr, { id, medewerker: 1, budget: 33 }), /deelbaar/);
});
test('eigen wens: link verplicht, komt op de inkooplijst en kan een cadeaukaart worden', () => {
  const { r, d, hr, beheer, id, start } = opzet({ geen_keuze: 'niets' }); const [a] = start(), wat = 'https://winkel.voorbeeld/kookboek, € 23,95';
  fout(() => r('doos.bewaren', a, { items: [it('wens', 2)] }), /vakjes/); fout(() => r('doos.bewaren', a, { items: [it('wens', 11)] }), /11 vakjes en je hebt er 10/);
  r('doos.bewaren', a, { items: [it('wens', 5)] }); fout(() => r('doos.sluiten', a, { items: [it('wens', 5)], levering: 'bedrijf' }), /Wat wil je hebben/);
  r('doos.sluiten', a, { items: [{ ...it('wens', 5), opmerking: wat }, it('kaart', 5)], levering: 'bedrijf' });
  assert.ok(!JSON.stringify(r('actie', hr, { id })).includes('kookboek'), 'de werkgever ziet de wens niet');
  fout(() => r('wens.kaart', beheer, { medewerker: 1 }), /niet omzetten/); r('actie.sluiten', beheer, { id });
  const w = r('inkoop', beheer).regels.find((x) => x.soort === 'wens'); assert.deepEqual([w.antwoorden[0].aantal, w.antwoorden[0].opmerking], [5, wat]);
  assert.equal(r('actie', hr, { id }).kosten.hoog, 2500);
  const na = r('wens.kaart', beheer, { medewerker: w.antwoorden[0].medewerker }); assert.deepEqual(na.regels.map((x) => [x.soort, x.nodig]), [['kaart', 10]]);
  assert.deepEqual([r('actie', hr, { id }).kosten.hoog, r('actie', hr, { id }).kosten.kaarten], [0, 5000]); assert.ok(d.mails().some((m) => /cadeaukaart van € 25/.test(m.tekst)));
});
test('de prijscontrole leest prijs en voorraad van een winkelpagina', () => {
  const pagina = (o) => `<script type="application/ld+json">${JSON.stringify(o)}</script>`;
  assert.deepEqual(leesPagina(pagina({ '@type': 'Product', name: 'X', offers: { price: '12.99', availability: 'https://schema.org/InStock' } })), { naam: 'X', prijs: 1299, actie: 0, voorraad: true });
  const actie = leesPagina(pagina({ '@type': 'Product', name: 'X', offers: { price: 45, availability: 'InStock' } }) + '{\\"fromIncludingVat\\":9.99,\\"toIncludingVat\\":9.99}{\\"fromIncludingVat\\":54.99,\\"toIncludingVat\\":45}');
  assert.deepEqual([actie.prijs, actie.actie], [5499, 4500], 'in een actie telt de gewone prijs');
  assert.equal(leesPagina(pagina({ '@graph': [{ '@type': 'Product', name: 'X', offers: [{ price: 5, availability: 'OutOfStock' }] }] })).voorraad, false); assert.equal(leesPagina('<script type="application/ld+json">{kapot</script>'), null);
});
test('offerte: pas na akkoord met naam en voorwaarden gaat een actie open', () => {
  const { r, d, hr, beheer, id } = opzet();
  r('actie.indienen', hr, { id }); fout(() => r('offerte.akkoord', hr, { id, ...AKKOORD }), /geen offerte/);
  r('offerte.sturen', beheer, { id }); fout(() => r('offerte.sturen', beheer, { id }), /geen offerte/);
  const { offerte: o } = r('actie', hr, { id }); assert.deepEqual([o.aantal, o.maximaal, o.geldig], [2, 13700, '2027-11-15']);
  fout(() => r('medewerkers.toevoegen', hr, { id, lijst: 'Extra' }), /offerte ligt klaar/);
  fout(() => r('offerte.akkoord', hr, { id, ...AKKOORD, verwerker: false }), /verwerkersovereenkomst/);
  fout(() => r('offerte.akkoord', hr, { id, ...AKKOORD, adres: '' }), /straat/);
  assert.equal(uitgenodigd(d), 0);
  const a = r('offerte.akkoord', hr, { id, ...AKKOORD, inkoopnummer: 'PO-7' });
  assert.deepEqual([a.status, a.akkoord.naam, a.inkoopnummer], ['open', 'Hr', 'PO-7']); assert.equal(uitgenodigd(d), 2);
});
test('offerte: terughalen, terugsturen en verlopen', () => {
  const { r, hr, beheer, id, zet } = opzet(); const dien = () => { r('actie.indienen', hr, { id }); r('offerte.sturen', beheer, { id }); };
  dien(); assert.equal(r('actie.terughalen', hr, { id }).offerte, null);
  dien(); fout(() => r('actie.terugsturen', beheer, { id }), /Vul in/); r('actie.terugsturen', beheer, { id, reden: 'Datum te krap.' }); assert.equal(r('actie', hr, { id }).status, 'concept');
  dien(); zet('2027-11-16T10:00:00Z'); const later = r('inloggen', null, { email: 'hr@x.nl', wachtwoord: WW }).sessie; fout(() => r('offerte.akkoord', later, { id, ...AKKOORD }), /verlopen/);
});
test('offerte en factuur kunnen niet zonder eigen bedrijfsgegevens', () => {
  const { r, hr, beheer, id, db } = opzet(); db.run('DELETE FROM instellingen');
  r('actie.indienen', hr, { id }); fout(() => r('offerte.sturen', beheer, { id }), /bedrijfsgegevens/);
  for (const [k, w, m] of [['iban', 'NL60VOOR0000000002', /rekeningnummer/], ['btw_id', 'NL1', /btw-id/], ['kvk', '12', /KVK/]]) fout(() => r('instellingen.bewaren', beheer, { ...VOORBEELD_GEGEVENS, [k]: w }), m);
  assert.equal(r('assortiment').gegevens.compleet, false); assert.equal(r('assortiment').gegevens.meldmail, undefined);
});
test('facturen: doorlopende nummers, vaste inhoud, creditnota', () => {
  const { r, hr, beheer, id, start } = opzet({ geen_keuze: 'niets' }); const [a] = start();
  r('doos.sluiten', a, { items: [it('senseo', 2), it('geurkaars-rood')], levering: 'thuis', adres: ADRES });
  fout(() => r('factuur.maken', beheer, { id }), /keuzetijd/); r('actie.sluiten', beheer, { id });
  const f = r('factuur.maken', beheer, { id }); assert.equal(f.nummer, '2027-0001'); fout(() => r('factuur.maken', beheer, { id }), /al een factuur/);
  const d = r('factuur', hr, { id: f.id }); assert.equal(d.ex, d.inhoud.regels.reduce((n, x) => n + x.ex, 0)); assert.equal(d.incl, d.ex + d.inhoud.btw9 + d.inhoud.btw21); assert.equal(d.vervalt, '2027-11-15');
  r('gegevens.bewaren', hr, { ...KLANT, naam: 'Nieuwe naam' }); assert.equal(r('factuur', hr, { id: f.id }).inhoud.koper.naam, 'Test BV');
  const c = r('factuur.crediteren', beheer, { id: f.id, reden: 'Verkeerd adres' }); assert.equal(c.nummer, '2027-0002'); assert.equal(r('factuur', hr, { id: c.id }).incl, -d.incl);
  assert.equal(r('factuur.maken', beheer, { id }).nummer, '2027-0003');
  r('factuur.betaald', beheer, { id: f.id }); assert.equal(r('facturen', hr).at(-1).betaald, '2027-11-01');
  const ander = r('registreren', null, { bedrijf: 'Ander', naam: 'X', kvk: '87654321', email: 'a@a.nl', wachtwoord: WW }).sessie; fout(() => r('factuur', ander, { id: f.id }), /bestaat niet/); fout(() => r('factuur', a, { id: f.id }), /geen toegang/);
});
test('voorschot: na akkoord, blokkeert de inkoop en gaat van de eindfactuur af', () => {
  const { r, hr, beheer, id, start, d } = opzet({ geen_keuze: 'niets' }, undefined, 60); const [a] = start();
  const [v] = r('facturen', hr); assert.deepEqual([v.nummer, v.voorschot, v.incl, v.vervalt], ['2027-0001', 1, 8220, '2027-11-15']); // 60% van 137 euro
  assert.ok(d.mails().some((m) => m.onderwerp === 'Voorschotnota 2027-0001'));
  r('doos.sluiten', a, { items: [it('plaid')], levering: 'bedrijf' }); r('actie.sluiten', beheer, { id });
  assert.deepEqual([r('inkoop', beheer).regels.length, r('inkoop', beheer).wacht.length], [0, 1]); fout(() => r('inkoop.ontvangen', beheer, { acties: [id] }), /niets op de inkooplijst/); fout(() => r('factuur.maken', beheer, { id }), /voorschot staat nog open/);
  r('factuur.betaald', beheer, { id: v.id }); assert.equal(r('inkoop', beheer).acties.length, 1);
  const f = r('factuur', hr, { id: r('factuur.maken', beheer, { id }).id }); assert.equal(f.aftrek, 8220); assert.equal(f.incl, f.ex + f.inhoud.btw9 + f.inhoud.btw21); assert.ok(f.incl < 8220); // meer vooruitbetaald dan gekozen
  assert.match(d.mails().find((m) => m.onderwerp === `Factuur ${f.nummer}`).tekst, /We maken .* naar je over/);
  fout(() => r('factuur.crediteren', beheer, { id: v.id, reden: 'x' }), /eindfactuur/); fout(() => r('factuur.betaald', beheer, { id: v.id }), /verrekend/);
  const c = r('factuur.crediteren', beheer, { id: f.id, reden: 'Fout' }); assert.equal(r('factuur', hr, { id: c.id }).aftrek, -8220); assert.equal(r('factuur', hr, { id: r('factuur.maken', beheer, { id }).id }).aftrek, 8220);
});
test('voorschot: annuleren crediteert het, en 0 procent is alles achteraf', () => {
  const { r, hr, beheer, id, start } = opzet({}, undefined, 60); start(); r('actie.annuleren', beheer, { id, reden: 'Gaat niet door.' });
  assert.deepEqual(r('facturen', hr).map((f) => f.incl), [-8220, 8220]); fout(() => r('actie.verwijderen', hr, { id }), /facturen/);
  r('instellingen.bewaren', beheer, { ...VOORBEELD_GEGEVENS, voorschot: 0 }); r('actie.indienen', hr, { id }); r('offerte.sturen', beheer, { id }); r('offerte.akkoord', hr, { id, ...AKKOORD }); assert.equal(r('facturen', hr).length, 2);
});
test('product maken, foto, en gecontroleerd alleen met een compleet etiket', () => {
  const { r, d, beheer } = opzet(); const basis = { merk: '', naam: 'Appeltaartmix', categorie: 'Koken', groep: 'Bakken', omschrijving: 'Mix voor een taart.', munten: 5, inkoop: 300, btw: 9, ruimte: 1, leverancier: 'FOOD', eenheid: 6, plank: 0, maximaal: '', van: 0, tot: 99, actief: true };
  fout(() => r('product.maken', beheer, basis), /foto/); fout(() => r('product.maken', beheer, { ...basis, foto: 'data:text/html;base64,AAAA' }), /PNG/);
  fout(() => r('product.maken', beheer, { ...basis, foto: PLAATJE, gecontroleerd: true }), /ingrediënten/);
  const p = r('product.maken', beheer, { ...basis, foto: PLAATJE }); assert.equal(d.foto(p.id), PLAATJE); assert.equal(r('assortiment').producten.at(-1).foto_v, 1);
  r('instellingen.bewaren', beheer, { ...VOORBEELD_GEGEVENS, gecontroleerd: true }); assert.deepEqual(r('assortiment').producten.map((x) => x.soort), ['wens', 'kaart']);
  wijzig(r, beheer, p.id, { inhoud: '500 g', ingredienten: 'tarwebloem', allergenen: 'tarwe', voeding: '1500 kJ', bewaren: 'droog', fabrikant: 'X, Weg 1', gecontroleerd: true }); assert.deepEqual(r('assortiment').producten.map((x) => x.id), ['wens', 'kaart', p.id]);
  fout(() => wijzig(r, beheer, p.id, { munten: 7 }), /deelbaar/); fout(() => wijzig(r, beheer, p.id, { munten: 5, inkoop: 480 }), /minstens 2 vakjes/); fout(() => wijzig(r, beheer, p.id, { bron: 'javascript:alert(1)' }), /https/);
});
test('mails: overzicht zonder tekst, verzendbericht en alles tegelijk verzenden', () => {
  const { r, d, beheer, id, start } = opzet(); start(); r('actie.sluiten', beheer, { id }); r('inkoop.ontvangen', beheer, { acties: [id] });
  assert.ok(!JSON.stringify(r('mails', beheer)).includes('#c-')); fout(() => r('pak.verzenden', beheer, { id }), /nog geen/);
  for (const m of r('paklijst', beheer, { id }).dozen) r('pak.zetten', beheer, { medewerker: m.id, pak: 'ingepakt' });
  assert.equal(r('pak.verzenden', beheer, { id }).status, 'afgerond'); assert.equal(d.mails().filter((m) => m.onderwerp === 'Je pakket is onderweg').length, 2);
});
test('annuleren sluit de links en stuurt bericht', () => {
  const { r, d, hr, beheer, id, start } = opzet(); const [a] = start(); r('doos.bewaren', a, { items: [it('senseo')] });
  r('actie.annuleren', beheer, { id, reden: 'Op verzoek.' }); assert.equal(r('actie', hr, { id }).status, 'concept'); assert.equal(d.mails().filter((m) => /gaat niet door/.test(m.onderwerp)).length, 2);
  fout(() => r('doos.bewaren', a, { items: [it('senseo')] }), /gesloten/); fout(() => r('code', null, { code: d.codes(id)[0].code }), /werkt niet/);
});
test('voorbeeldpakketten passen binnen hun budget', () => {
  const { themas, producten } = opzet().r('assortiment'), m = new Map(producten.map((p) => [p.id, p.munten]));
  for (const t of themas.filter((x) => x.budget)) { const som = t.items.reduce((n, x) => n + m.get(x), 0); assert.ok(som <= t.budget && som >= t.budget * .85, `${t.id}: ${som}`); }
});
