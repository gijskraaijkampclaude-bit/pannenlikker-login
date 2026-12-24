import { CATEGORIEEN } from './producten.js';
// Vult een lege database met één verzonnen bedrijf, zodat je alles kunt uitproberen.
export const VOORBEELD = { bedrijf: ['hr@voorbeeld.nl', 'kerst-voorbeeld'], beheer: ['magazijn@voorbeeld.nl', 'kerst-voorbeeld'] };
const NAMEN = ['Sanne Vos','Youssef Amrani','Lotte Bakker','Daan Visser','Fatima El Idrissi','Bram de Wit','Noor Jansen','Kees Mulder','Aylin Demir','Tim Smit','Iris Dekker','Ravi Baldew'];

// Herkenbaar verzonnen: deze bank, dit KVK-nummer en dit btw-id bestaan niet.
export const VOORBEELD_GEGEVENS = { naam: 'Vulmaar (voorbeeld)', adres: 'Voorbeeldweg 1', postcode: '1234 AB', plaats: 'Voorbeeldstad', kvk: '00000000', btw_id: 'NL000000000B00', iban: 'NL60VOOR0000000001', email: 'info@voorbeeld.nl', telefoon: '000 000 00 00', termijn: 14, voorschot: 60, meldmail: 'magazijn@voorbeeld.nl', gecontroleerd: false };
const KLANT = { naam: 'Van Dalen Installatie', contact: 'Marit van Dalen', kvk: '12345678', adres: 'Handelskade 12', postcode: '1234 AB', plaats: 'Voorbeeldstad', btw_id: 'NL000000001B00', factuur_email: '', telefoon: '' };

export function vulVoorbeeld(dienst) {
  const r = (naam, sessie, invoer) => dienst.roep(naam, sessie?.token, invoer);
  dienst.maakBeheerder(...VOORBEELD.beheer);
  const beheer = r('inloggen', null, { email: VOORBEELD.beheer[0], wachtwoord: VOORBEELD.beheer[1] }).sessie;
  const hr = r('registreren', null, { bedrijf: 'Van Dalen Installatie', naam: 'Marit van Dalen', kvk: '12345678', email: VOORBEELD.bedrijf[0], wachtwoord: VOORBEELD.bedrijf[1] }).sessie;
  r('instellingen.bewaren', beheer, VOORBEELD_GEGEVENS); r('gegevens.bewaren', hr, KLANT);
  const akkoord = (id) => { r('offerte.sturen', beheer, { id }); r('offerte.akkoord', hr, { id, ...KLANT, tekenaar: 'Marit van Dalen', voorwaarden: true, verwerker: true, inkoopnummer: '' }); };
  const over = (dagen) => new Date(Date.parse(dienst.vandaag() + 'T12:00:00Z') + dagen * 864e5).toISOString().slice(0, 10);
  const basis = { start: dienst.vandaag(), herinner: 3, soorten: CATEGORIEEN, kleur: 'groen', logo: '', levering: 'keuze', adres: 'Handelskade 12, 1234 AB Voorbeeldstad\nWerkplaats Noord, Dokweg 4, 1234 CD Voorbeeldstad', doneren: true, geen_keuze: 'standaard' };
  const mk = (extra, namen) => {
    const { id } = r('actie.maken', hr, { ...basis, ...extra });
    r('medewerkers.toevoegen', hr, { id, lijst: namen.map((n) => `${n}, ${n.toLowerCase().replace(/[^a-z]+/g, '.')}@voorbeeld.nl${n === 'Kees Mulder' ? ', 75' : ''}`).join('\n') });
    r('actie.indienen', hr, { id });
    return id;
  };
  const vul = (id, i, keuze, levering) => {
    const m = dienst.codes(id)[i];
    const s = r('code', null, { code: m.code }).sessie;
    r('doos.sluiten', s, { items: keuze.map((k) => typeof k === 'string' ? { id: k, aantal: 1 } : k), levering, doneer: i % 3 === 0,
      adres: { straat: `Voorbeeldlaan ${i + 3}`, postcode: '1234 AB', plaats: 'Voorbeeldstad' } });
  };
  const kaart = (aantal) => ({ id: 'kaart', aantal }), wens = (aantal, opmerking) => ({ id: 'wens', aantal, opmerking });
  const SETS = [['retrospeaker', 'tony-melk'], ['bertolli', 'noten', 'cashews', 'verstegen', 'bubbels'], [wens(5, 'Kookboek met recepten uit de Achterhoek, € 23,95'), 'merci', 'handcreme'],
    ['jumbo-puzzel', 'marshmallow', 'stroopwafels', kaart(3)], ['santoku', 'schort', 'truffelolie', 'cashews', kaart(3)], ['plaid', 'pukka', 'chips', 'rummikub']];

  const zomer = mk({ naam: 'Bedankje na de verbouwing', budget: 45, deadline: over(1), bezorgd: over(16), boodschap: 'Wat een klus was dat. Bedankt!' }, NAMEN.slice(0, 10));
  akkoord(zomer);
  for (let i = 0; i < 5; i++) vul(zomer, i, SETS[i].slice(0, 3), i % 2 ? 'thuis' : 'bedrijf');
  r('actie.sluiten', beheer, { id: zomer });
  r('factuur.betaald', beheer, { id: r('facturen', beheer).find((f) => f.voorschot).id });
  r('inkoop.ontvangen', beheer, { acties: [zomer] });
  r('factuur.maken', beheer, { id: zomer });
  const [een, twee] = dienst.codes(zomer);
  r('bedank', r('code', null, { code: een.code }).sessie, { tekst: 'Wat een goed idee om zelf te mogen kiezen. Dank jullie wel!' });
  r('bedank', r('code', null, { code: twee.code }).sessie, { tekst: 'Leuk gebaar na die drukke weken.' });
  for (const w of ['drop', 'drop', 'legpuzzel 2000 stukjes', 'elektrische deken']) r('wens', null, { tekst: w });

  const kerst = mk({ naam: 'Kerst bij Van Dalen', budget: 50, deadline: over(21), bezorgd: over(38), boodschap: 'Bedankt voor een mooi jaar. Zoek iets uit waar je echt wat aan hebt.' }, NAMEN);
  akkoord(kerst);
  for (let i = 1; i < 7; i++) vul(kerst, i, SETS[i % 6], i % 2 ? 'thuis' : 'bedrijf');

  const wacht = mk({ naam: 'Welkom nieuwe collega\'s', budget: 30, deadline: over(30), bezorgd: over(50), levering: 'bedrijf' }, ['Eva Kuiper', 'Milan Bos', 'Zeynep Kaya', 'Ruben Prins', 'Fleur Willems', 'Omar Haddad', 'Lisa Post', 'Jesse Blom', 'Mila Hoekstra', 'Sem Kok']);
  r('aanvraag', null, { naam: 'Joost Hendriks', bedrijf: 'Tandartspraktijk De Linde', email: 'joost@voorbeeld.nl', aantal: 14, budget: 45, bericht: 'Kunnen jullie ook glutenvrij?' });
  const eerste = dienst.codes(kerst).find((m) => m.naam === 'Sanne Vos');
  return { code: eerste.code, kerst, zomer, wacht };
}
