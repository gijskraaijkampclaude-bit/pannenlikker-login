import test from 'node:test';
import assert from 'node:assert/strict';
import { PRODUCTEN, THEMAS } from '../kern/producten.js';
import { maakZoeker, begrijp, stam, afstand, stelSamen, past, verwant, vooraan, maakVol } from '../public/js/zoek.js';

const z = maakZoeker(PRODUCTEN), ids = (q) => z.suggesties(q).producten.map((p) => p.id), eerste = (q) => ids(q)[0];

test('enkelvoud, meervoud en verkleinwoord zijn hetzelfde woord', () => {
  for (const [a, b] of [['kaarsen', 'kaarsje'], ['glazen', 'glas'], ['puzzels', 'puzzel'], ['boekje', 'boeken'], ['mokken', 'mok']]) assert.equal(stam(a), stam(b), `${a} en ${b}`);
});
test('spelfouten en synoniemen', () => {
  assert.equal(afstand('haedphone', 'headphone'), 1);
  assert.equal(eerste('koptelfoon'), 'koptelefoon'); assert.match(eerste('pusel'), /puzzel/); assert.match(ids('chocolda').join(), /tony/);
  assert.ok(ids('oortjes').includes('oordopjes')); assert.equal(eerste('moleskin'), 'notitieboek'); assert.match(eerste('tonys'), /^tony/);
  assert.deepEqual([z.zoek('koptelfoon').bedoel !== '', z.zoek('koptelefoon').bedoel], [true, '']);
});
test('een zin met persoon, leeftijd en prijs', () => {
  const b = begrijp('cadeau voor een jongen van 8 onder de 20 euro');
  assert.deepEqual([b.leeftijd, b.prijs, b.woorden], [[8, 8], [0, 20], []]);
  assert.deepEqual(begrijp('spel 3-5 jaar').leeftijd, [3, 5]); assert.deepEqual(begrijp('tussen 2 en 3 vakjes').prijs, [10, 15]); assert.deepEqual(begrijp('spel tot 4 vakjes').prijs, [0, 20]);
  assert.deepEqual(begrijp('peuter').leeftijd, [2, 3]); assert.deepEqual(begrijp('vanaf 30 euro').prijs, [30, 9999]);
  const s = z.suggesties('cadeau voor een jongen van 8 onder de 20 euro'); assert.ok(s.producten.every((p) => past(p, [8, 8]) && p.munten <= 20 && p.tot < 18), 'echt voor kinderen, niet zomaar iets algemeens');
});
test('getallen in productnamen zijn geen leeftijd of prijs', () => {
  assert.equal(begrijp('puzzel 1000 stukjes').leeftijd, null); assert.equal(begrijp('puzzel 1000 stukjes').prijs, null); assert.match(eerste('puzzel 1000 stukjes'), /puzzel/);
});
test('uitsluiten werkt, maar een allergie beloven we niet', () => {
  assert.ok([...z.zoek('snoep geen haribo').score.keys()].every((p) => p.merk !== 'Haribo'));
  assert.match(z.zoek('koek zonder noten').let, /etiket/); assert.deepEqual(z.zoek('koek zonder noten').niet, []);
  assert.ok([...z.zoek('zonder alcohol').score.keys()].some((p) => p.id === 'bubbels'));
});
test('vragen krijgen antwoord en onzin geeft niets', () => {
  assert.match(z.suggesties('wanneer bezorging').hulp[0][1], /pakket/); assert.equal(z.suggesties('xyzqwk').aantal, 0); assert.equal(z.zoek('').score.size, PRODUCTEN.length);
  assert.doesNotThrow(() => ['(', '\\', '%', '   ', 'constructor', '__proto__', '😀', 'a'.repeat(100)].forEach((q) => z.suggesties(q)));
});
test('elk product vind je op zijn eigen naam', () => {
  const mis = PRODUCTEN.filter((p) => !z.suggesties(`${p.merk} ${p.naam}`.replace(/\u00a0/g, ' ')).producten.includes(p)).map((p) => p.id); assert.deepEqual(mis, []);
});
test('een voorstel blijft binnen budget en leeftijd', () => {
  for (let i = 0; i < 30; i++) { const l = stelSamen(PRODUCTEN, 40, { leeftijd: [5, 6] }); assert.ok(l.length && l.reduce((n, p) => n + p.munten, 0) <= 40 && l.every((p) => past(p, [5, 6])) && l.every((p) => !p.soort) && new Set(l).size === l.length); }
  assert.deepEqual(stelSamen(PRODUCTEN, 1), []);
});
test('ideeën en verwante producten bestaan', () => {
  const bekend = new Set(PRODUCTEN.map((p) => p.id)); assert.deepEqual(THEMAS.flatMap((t) => t.items).filter((x) => !bekend.has(x)), []);
  assert.ok(PRODUCTEN.every((p) => p.van <= p.tot && p.groep && verwant(p, PRODUCTEN).length === 4));
});
test('wat vooraan staat past bij je interesse en is gevarieerd', () => {
  const l = vooraan(PRODUCTEN, 'koken', ['koken', 'koffie']); assert.equal(l.length, 10); assert.ok(l.every((p) => p.interesse.includes('koken'))); assert.ok(new Set(l.map((p) => p.groep)).size >= 4);
  assert.ok(vooraan(PRODUCTEN, 'spel').every((p) => p.categorie !== 'Voor kinderen'), 'speelgoed staat alleen bij kinderen'); assert.ok(vooraan(PRODUCTEN, 'kind').every((p) => p.categorie === 'Voor kinderen'));
});
test('de laatste vakjes: hoogstens drie producten die nog passen', () => {
  for (const over of [5, 10, 15, 25]) { const l = maakVol(PRODUCTEN, over, ['koffie']); assert.equal(l.length, 3); assert.ok(l.every((p) => p.munten <= over && !p.soort)); assert.ok(l.some((p) => p.munten === over)); assert.equal(new Set(l.map((p) => p.groep)).size, 3); }
  assert.deepEqual(maakVol(PRODUCTEN, 0), []);
});
