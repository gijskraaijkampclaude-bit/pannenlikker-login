import test from 'node:test';
import assert from 'node:assert/strict';
import { maakDienst } from '../kern/dienst.js';
import { vulVoorbeeld, VOORBEELD } from '../kern/voorbeeld.js';
import { nodeCtx, maakServer } from '../server.js';

const WW = 'geheim-genoeg';
function opzet(actie = {}, lijst = 'Anna, anna@x.nl\nBert, bert@x.nl') {
  let t = Date.parse('2027-11-01T10:00:00Z');
  const ctx = nodeCtx(':memory:', { nu: () => t, minimum: 1 });
  const d = maakDienst(ctx); d.maakBeheerder('b@x.nl', WW);
  const r = (n, s, i) => d.roep(n, s?.token, i);
  const beheer = r('inloggen', null, { email: 'B@x.nl', wachtwoord: WW }).sessie;
  const hr = r('registreren', null, { bedrijf: 'Test BV', naam: 'Hr', kvk: '12345678', email: 'hr@x.nl', wachtwoord: WW }).sessie;
  const { id } = r('actie.maken', hr, { naam: 'Kerst', budget: 50, deadline: '2027-11-20', levering: 'keuze', adres: 'Straat 1', doneren: true, geen_keuze: 'standaard', ...actie });
  r('medewerkers.toevoegen', hr, { id, lijst });
  const start = () => { r('actie.indienen', hr, { id }); r('actie.goedkeuren', beheer, { id }); return d.codes(id).map((m) => r('code', null, { code: m.code }).sessie); };
  return { d, r, beheer, hr, id, start, db: ctx.db, zet: (x) => { t = Date.parse(x); } };
}
const fout = (fn, tekst) => assert.throws(fn, (e) => { assert.match(e.message, tekst); return true; });
const it = (id, aantal = 1) => ({ id, aantal });
const ADRES = { straat: 'Laan 2', postcode: '1234ab', plaats: 'Stad' };

test('budget en ruimte worden op de server bewaakt', () => {
  const { r, start } = opzet(); const [a] = start();
  r('doos.bewaren', a, { items: [it('plaid'), it('olijfolie'), it('kaars')] }); // precies 50
  fout(() => r('doos.bewaren', a, { items: [it('plaid', 2)] }), /52 munten/);
  fout(() => r('doos.bewaren', a, { items: [it('truffelchips', 9)] }), /past niet/);
  fout(() => r('doos.bewaren', a, { items: [it('koffie', -1)] }), /Aantal/);
  fout(() => r('doos.bewaren', a, { items: [it('koffie', 1.5)] }), /Aantal/);
  fout(() => r('doos.bewaren', a, { items: [it('koffie'), it('koffie')] }), /dubbel/);
  fout(() => r('doos.bewaren', a, { items: [it('bestaat-niet')] }), /niet meer leverbaar/);
  assert.equal(r('doos', a).items.length, 3, 'een geweigerde keuze laat de oude inhoud staan');
});

test('een code werkt pas na goedkeuring', () => {
  const { d, r, id, start } = opzet();
  const [{ code }] = d.codes(id);
  fout(() => r('code', null, { code }), /kennen we niet/);
  start();
  assert.ok(r('code', null, { code: `${code.slice(0, 4).toLowerCase()}-${code.slice(4)}` }).sessie.token);
});

test('sluiten, heropenen en de deadline', () => {
  const { r, start, zet } = opzet(); const [a] = start();
  fout(() => r('doos.sluiten', a, { items: [], levering: 'bedrijf' }), /leeg/);
  fout(() => r('doos.sluiten', a, { items: [it('koffie')], levering: 'thuis', adres: { ...ADRES, postcode: '12' } }), /postcode/);
  assert.equal(r('doos.sluiten', a, { items: [it('koffie')], levering: 'thuis', adres: ADRES }).plaats, 'Stad');
  fout(() => r('doos.bewaren', a, { items: [] }), /al dicht/);
  r('doos.openen', a);
  zet('2027-11-20T22:30:00Z'); // 23:30 in Amsterdam, laatste dag
  r('doos.bewaren', a, { items: [it('thee')] });
  zet('2027-11-20T23:30:00Z'); // 00:30 de volgende dag
  fout(() => r('doos.bewaren', a, { items: [] }), /gesloten/);
});

test('na de deadline krijgt wie niets koos de standaarddoos', () => {
  const { r, d, id, start, zet } = opzet(); const [a, b] = start();
  r('doos.sluiten', a, { items: [it('koffie')], levering: 'bedrijf' });
  zet('2027-11-21T08:00:00Z'); d.sluitVerlopen();
  const hr2 = r('inloggen', null, { email: 'hr@x.nl', wachtwoord: WW }).sessie; // de sessie van 14 dagen is verlopen
  assert.equal(r('actie', hr2, { id }).status, 'gesloten');
  const x = r('doos', b); assert.ok(x.automatisch && x.items.length > 3);
  assert.ok(x.items.reduce((n, i) => n + i.munten * i.aantal, 0) <= 50);
  assert.deepEqual(r('doos', a).items.map((i) => i.id), ['koffie']);
});

test('kosten tellen precies op, met btw per tarief', () => {
  const { r, hr, id, start } = opzet({ geen_keuze: 'niets' }); const [a, b] = start();
  r('doos.sluiten', a, { items: [it('koffie', 2), it('kaars')], levering: 'thuis', adres: ADRES, doneer: true }); // 16 laag, 12 hoog, 22 gedoneerd
  r('doos.sluiten', b, { items: [], levering: 'bedrijf', doneer: true }); // hele budget gedoneerd, geen doos
  const k = r('actie', hr, { id }).kosten;
  assert.deepEqual([k.laag, k.hoog, k.inpak, k.bezorg, k.donatie, k.dozen], [1600, 1200, 750, 850, 7200, 1]);
  assert.equal(k.btw9, 144); assert.equal(k.btw21, 588); assert.equal(k.ex, 11600); assert.equal(k.incl, 12332);
});

test('een prijswijziging raakt een gesloten doos niet', () => {
  const { r, hr, id, start, beheer } = opzet(); const [a] = start();
  r('doos.sluiten', a, { items: [it('koffie')], levering: 'bedrijf' });
  r('product.wijzigen', beheer, { id: 'koffie', munten: 20, inkoop: 500, plank: 0, maximaal: '', actief: true });
  assert.equal(r('actie', hr, { id }).kosten.laag, 800);
});

test('beperkte oplage kan niet dubbel worden vergeven', () => {
  const { r, start, beheer } = opzet(); const [a, b] = start();
  r('product.wijzigen', beheer, { id: 'plaid', munten: 26, inkoop: 1750, plank: 0, maximaal: 1, actief: true });
  r('doos.sluiten', a, { items: [it('plaid')], levering: 'bedrijf' });
  fout(() => r('doos.sluiten', b, { items: [it('plaid')], levering: 'bedrijf' }), /niet genoeg/);
  assert.equal(r('doos', a).producten.find((p) => p.id === 'plaid').over, 1);
  assert.equal(r('doos', b).producten.find((p) => p.id === 'plaid').over, 0);
});

test('inkoop rondt af op dozen en trekt de plank af', () => {
  const { r, start, beheer, id, hr } = opzet({ geen_keuze: 'niets' }); const [a, b] = start();
  r('product.wijzigen', beheer, { id: 'koffie', munten: 8, inkoop: 500, plank: 1, maximaal: '', actief: true });
  r('doos.sluiten', a, { items: [it('koffie', 6)], levering: 'bedrijf' });
  r('doos.sluiten', b, { items: [it('koffie', 6)], levering: 'bedrijf' });
  r('actie.sluiten', beheer, { id });
  const { regels: [k] } = r('inkoop', beheer);
  assert.deepEqual([k.nodig, k.plank, k.bestel, k.bedrag], [12, 1, 16, 8000]);
  fout(() => r('inkoop.ontvangen', beheer, { acties: [] }), /veranderd/);
  r('inkoop.ontvangen', beheer, { acties: [id] });
  assert.equal(r('producten', beheer).find((p) => p.id === 'koffie').plank, 5);
  const { dozen } = r('paklijst', beheer, { id });
  for (const m of dozen) r('pak.zetten', beheer, { medewerker: m.id, pak: 'verzonden' });
  assert.equal(r('actie', hr, { id }).status, 'afgerond');
});

test('rollen zien alleen hun eigen gegevens', () => {
  const { r, start, hr, id } = opzet(); const [a] = start();
  r('doos.sluiten', a, { items: [it('koffie')], levering: 'thuis', adres: ADRES });
  const zicht = JSON.stringify(r('actie', hr, { id }).medewerkers);
  assert.ok(!zicht.includes('Laan 2') && !zicht.includes('koffie'), 'werkgever ziet geen adres of keuze');
  assert.ok(r('actie', hr, { id }).medewerkers.every((m) => m.code === null), 'met een code kun je inloggen als medewerker');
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
  assert.equal(d.wachtendeMails().length, 2);
  r('doos.sluiten', a, { items: [it('koffie')], levering: 'thuis', adres: ADRES });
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
  const { id } = r('actie.maken', hr, { naam: 'K', budget: 50, deadline: '2099-01-01', levering: 'bedrijf', adres: 'A', geen_keuze: 'niets' });
  r('medewerkers.toevoegen', hr, { id, lijst: 'A' });
  fout(() => r('actie.indienen', hr, { id }), /minstens 10/);
});
