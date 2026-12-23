// Vult een lege database met één verzonnen bedrijf, zodat je alles kunt uitproberen.
export const VOORBEELD = { bedrijf: ['hr@voorbeeld.nl', 'kerst-voorbeeld'], beheer: ['magazijn@voorbeeld.nl', 'kerst-voorbeeld'] };
const NAMEN = ['Sanne Vos','Youssef Amrani','Lotte Bakker','Daan Visser','Fatima El Idrissi','Bram de Wit','Noor Jansen','Kees Mulder','Aylin Demir','Tim Smit','Iris Dekker','Ravi Baldew'];

export function vulVoorbeeld(dienst) {
  const r = (naam, sessie, invoer) => dienst.roep(naam, sessie?.token, invoer);
  dienst.maakBeheerder(...VOORBEELD.beheer);
  const beheer = r('inloggen', null, { email: VOORBEELD.beheer[0], wachtwoord: VOORBEELD.beheer[1] }).sessie;
  const hr = r('registreren', null, { bedrijf: 'Van Dalen Installatie', naam: 'Marit van Dalen', kvk: '12345678', email: VOORBEELD.bedrijf[0], wachtwoord: VOORBEELD.bedrijf[1] }).sessie;
  const over = (dagen) => new Date(Date.parse(dienst.vandaag() + 'T12:00:00Z') + dagen * 864e5).toISOString().slice(0, 10);
  const basis = { levering: 'keuze', adres: 'Handelskade 12, 1234 AB Voorbeeldstad', doneren: true, geen_keuze: 'standaard' };
  const mk = (extra, namen) => {
    const { id } = r('actie.maken', hr, { ...basis, ...extra });
    r('medewerkers.toevoegen', hr, { id, lijst: namen.map((n) => `${n}, ${n.toLowerCase().replace(/[^a-z]+/g, '.')}@voorbeeld.nl`).join('\n') });
    r('actie.indienen', hr, { id });
    return id;
  };
  const vul = (id, i, keuze, levering) => {
    const m = dienst.codes(id)[i];
    const s = r('code', null, { code: m.code }).sessie;
    r('doos.sluiten', s, { items: keuze.map((k) => ({ id: k, aantal: 1 })), levering, doneer: i % 3 === 0,
      adres: { straat: `Voorbeeldlaan ${i + 3}`, postcode: '1234 AB', plaats: 'Voorbeeldstad' } });
  };
  const SETS = [['plaid','koffie','karamelreep','thee'],['olijfolie','kaas','worst','crackers','mosterd'],['kaars','badzout','handcreme','bonbons'],
    ['puzzel','choco','stroopwafels','mok'],['boek','olijfolie','pasta'],['bubbels','notenmix','truffelchips','kaartspel','honing']];

  const zomer = mk({ naam: 'Bedankdoos na de verbouwing', budget: 45, deadline: over(1), boodschap: 'Wat een klus was dat. Bedankt!' }, NAMEN.slice(0, 10));
  r('actie.goedkeuren', beheer, { id: zomer });
  for (let i = 0; i < 5; i++) vul(zomer, i, SETS[i].slice(0, 3), i % 2 ? 'thuis' : 'bedrijf');
  r('actie.sluiten', beheer, { id: zomer });
  r('inkoop.ontvangen', beheer, { acties: [zomer] });

  const kerst = mk({ naam: 'Kerst bij Van Dalen', budget: 50, deadline: over(21), boodschap: 'Jullie hebben er dit jaar weer iets moois van gemaakt. Vul maar!' }, NAMEN);
  r('actie.goedkeuren', beheer, { id: kerst });
  for (let i = 1; i < 7; i++) vul(kerst, i, SETS[i % 6], i % 2 ? 'thuis' : 'bedrijf');

  const wacht = mk({ naam: 'Welkomstdoos nieuwe collega\'s', budget: 30, deadline: over(30), levering: 'bedrijf' }, ['Eva Kuiper', 'Milan Bos', 'Zeynep Kaya', 'Ruben Prins', 'Fleur Willems', 'Omar Haddad', 'Lisa Post', 'Jesse Blom', 'Mila Hoekstra', 'Sem Kok']);
  r('aanvraag', null, { naam: 'Joost Hendriks', bedrijf: 'Tandartspraktijk De Linde', email: 'joost@voorbeeld.nl', aantal: 14, budget: 45, bericht: 'Kunnen jullie ook glutenvrij?' });
  const eerste = dienst.codes(kerst).find((m) => m.naam === 'Sanne Vos');
  return { code: eerste.code, kerst, zomer, wacht };
}
