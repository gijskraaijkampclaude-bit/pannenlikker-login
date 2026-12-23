import { SCHEMA, EXTRA, OUDE_SOORTEN } from './schema.js';
import { PRODUCTEN, CATEGORIEEN, THEMAS } from './producten.js';

export const DOORLOOP = 14;              // dagen tussen sluiten en bezorgen: inkopen, inpakken, versturen
export const EENHEDEN = ['punten', 'munten', 'credits', 'euro'];
export const KLEUREN = ['groen', 'blauw', 'rood', 'grijs'];
const doosmaat = (ruimte) => ruimte <= 6 ? 'S' : ruimte <= 16 ? 'M' : 'L';
const plusDagen = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * DAG).toISOString().slice(0, 10);
const netjes = (d) => new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(d + 'T12:00:00Z'));
export const TARIEF = { inpak: 750, thuis: 850 }; // centen per doos, exclusief btw
export const MINIMUM = 10;               // minimaal aantal dozen per actie
const DAG = 864e5;
const ALFABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // 32 tekens, zonder I, O, 0 en 1

export class Fout extends Error {
  constructor(bericht, status = 400) { super(bericht); this.status = status; }
}
const eis = (ok, bericht, status) => { if (!ok) throw new Fout(bericht, status); };

const tekst = (v, veld, max = 200, verplicht = true) => {
  const s = typeof v === 'string' ? v.trim() : '';
  eis(!verplicht || s, `Vul in: ${veld}.`);
  eis(s.length <= max, `${veld} is te lang (maximaal ${max} tekens).`);
  return s;
};
const getal = (v, veld, min, max) => {
  const n = typeof v === 'string' && v.trim() ? Number(v) : v;
  eis(Number.isInteger(n) && n >= min && n <= max, `${veld} moet een heel getal zijn van ${min} tot en met ${max}.`);
  return n;
};
const mailadres = (v, verplicht = true) => {
  const s = tekst(v, 'e-mailadres', 200, verplicht).toLowerCase();
  eis(!s || /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(s), 'Dit e-mailadres klopt niet.');
  return s;
};
const keuze = (v, veld, opties) => { eis(opties.includes(v), `Kies een geldige waarde voor ${veld}.`); return v; };
const datum = (v, veld) => {
  const s = tekst(v, veld, 10);
  const d = new Date(`${s}T12:00:00Z`);
  eis(/^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(d) && d.toISOString().startsWith(s), `Deze datum klopt niet: ${veld}.`);
  return s;
};
const willekeurig = (n) => crypto.getRandomValues(new Uint8Array(n));
const nieuweCode = () => [...willekeurig(8)].map((b) => ALFABET[b & 31]).join('');
const nieuwToken = () => [...willekeurig(32)].map((b) => b.toString(16).padStart(2, '0')).join('');

/**
 * ctx: { db: {all,get,run,exec}, hash(ww), klopt(ww,hash), sleutel(token), nu(), adres }
 * Alle functies zijn synchroon, zodat een transactie nooit half door een ander verzoek loopt.
 */
export function maakDienst(ctx) {
  const { db } = ctx;
  const nu = () => ctx.nu?.() ?? Date.now();
  const stempel = () => new Date(nu()).toISOString();
  const vandaag = () => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Amsterdam' }).format(nu());

  db.exec(SCHEMA);
  for (const [tabel, kolommen] of Object.entries(EXTRA)) {
    const heeft = new Set(db.all(`PRAGMA table_info(${tabel})`).map((k) => k.name));
    for (const [k, soort] of Object.entries(kolommen)) if (!heeft.has(k)) db.exec(`ALTER TABLE ${tabel} ADD COLUMN ${k} ${soort}`);
  }
  { // Nieuwe producten erbij. Prijs, voorraad en etiket van bestaande producten blijven zoals het magazijn ze heeft gezet.
    const bekend = new Map(db.all('SELECT id,groep FROM producten').map((p) => [p.id, p.groep]));
    db.exec('BEGIN');
    for (const p of PRODUCTEN) {
      const k = Object.keys(p);
      if (!bekend.has(p.id)) db.run(`INSERT INTO producten (${k}) VALUES (${k.map(() => '?')})`, Object.values(p));
      else if (!bekend.get(p.id)) db.run('UPDATE producten SET categorie=?,groep=?,van=?,tot=?,interesse=?,zoek=?,vraag=?,volgorde=? WHERE id=?', [p.categorie, p.groep, p.van, p.tot, p.interesse, p.zoek, p.vraag, p.volgorde, p.id]);
    }
    for (const a of db.all("SELECT id,soorten FROM acties WHERE soorten<>''")) {
      const n = a.soorten.split('|').map((x) => OUDE_SOORTEN[x] ?? x).join('|');
      if (n !== a.soorten) db.run('UPDATE acties SET soorten=? WHERE id=?', [n, a.id]);
    }
    db.exec('COMMIT');
  }

  const tx = (fn) => {
    db.exec('BEGIN');
    try { const r = fn(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; }
  };
  const mail = (aan, onderwerp, inhoud) => {
    if (aan) db.run('INSERT INTO mails (aan,onderwerp,tekst,aangemaakt) VALUES (?,?,?,?)', [aan, onderwerp, inhoud, stempel()]);
  };
  const nieuweSessie = (rol, ref, dagen) => {
    const token = nieuwToken();
    db.run('DELETE FROM sessies WHERE verloopt < ?', [nu()]);
    db.run('INSERT INTO sessies VALUES (?,?,?,?)', [ctx.sleutel(token), rol, ref, nu() + dagen * DAG]);
    return { rol, token };
  };

  // --- gedeeld -------------------------------------------------------------
  const PUBLIEK = 'id,merk,naam,categorie,groep,van,tot,interesse,zoek,vraag,omschrijving,munten,btw,allergenen,ingredienten,labels,gecontroleerd,volgorde';
  // Hoe vaak een product in een doorgegeven pakket zat. Onder de vijf tonen we niets, zodat het nooit over één persoon gaat.
  const populair = () => new Map(db.all("SELECT k.product_id id, COUNT(*) n FROM keuzes k JOIN medewerkers m ON m.id=k.medewerker_id WHERE m.status='klaar' AND m.automatisch=0 GROUP BY k.product_id HAVING n>=5").map((r) => [r.id, r.n]));
  // Alleen bevestigde dozen tellen mee voor een beperkte oplage.
  const over = (p, behalve = 0) => p.maximaal === null ? null : Math.max(0, p.maximaal - db.get(
    `SELECT COALESCE(SUM(k.aantal),0) n FROM keuzes k JOIN medewerkers m ON m.id=k.medewerker_id
     WHERE k.product_id=? AND m.status='klaar' AND m.id<>?`, [p.id, behalve]).n);
  const mag = (a, p) => !a.soorten || a.soorten.split('|').includes(p.categorie);
  const assortiment = (behalve, a = { soorten: '' }, veel = populair()) => db.all(`SELECT ${PUBLIEK},maximaal FROM producten WHERE actief=1 ORDER BY volgorde`).filter((p) => mag(a, p))
    .map(({ maximaal, ...p }) => ({ ...p, over: over({ id: p.id, maximaal }, behalve), populair: veel.get(p.id) ?? 0 }));

  const actieVan = (bedrijf, id) => {
    const a = db.get('SELECT * FROM acties WHERE id=? AND bedrijf_id=?', [Number(id) || 0, bedrijf]);
    eis(a, 'Deze actie bestaat niet.', 404);
    return a;
  };
  const actieBeheer = (id) => {
    const a = db.get('SELECT a.*, b.naam bedrijf FROM acties a JOIN bedrijven b ON b.id=a.bedrijf_id WHERE a.id=?', [Number(id) || 0]);
    eis(a, 'Deze actie bestaat niet.', 404);
    return a;
  };

  const kosten = (actie) => {
    const m = db.get(`SELECT COUNT(*) aantal, SUM(status='klaar') klaar,
      SUM(status='klaar' AND EXISTS (SELECT 1 FROM keuzes k WHERE k.medewerker_id=medewerkers.id)) dozen,
      SUM(status='klaar' AND levering='thuis' AND EXISTS (SELECT 1 FROM keuzes k WHERE k.medewerker_id=medewerkers.id)) thuis
      FROM medewerkers WHERE actie_id=?`, [actie.id]);
    const per = { 0: 0, 9: 0, 21: 0 };
    for (const r of db.all(`SELECT p.btw, SUM(k.aantal*k.munten) munten FROM keuzes k JOIN medewerkers m ON m.id=k.medewerker_id
      JOIN producten p ON p.id=k.product_id WHERE m.actie_id=? AND m.status='klaar' GROUP BY p.btw`, [actie.id])) per[r.btw] = r.munten * 100;
    const donatie = db.get(`SELECT COALESCE(SUM(COALESCE(m.budget,?) - COALESCE((SELECT SUM(aantal*munten) FROM keuzes WHERE medewerker_id=m.id),0)),0) n
      FROM medewerkers m WHERE actie_id=? AND status='klaar' AND doneer=1`, [actie.budget, actie.id]).n * 100;
    const dozen = m.dozen || 0, thuis = m.thuis || 0;
    const inpak = dozen * actie.inpak, bezorg = thuis * actie.thuis;
    const btw9 = Math.round(per[9] * 0.09), btw21 = Math.round((per[21] + inpak + bezorg) * 0.21);
    const ex = per[0] + per[9] + per[21] + inpak + bezorg + donatie;
    const maxPer = actie.inpak + (actie.levering === 'bedrijf' ? 0 : actie.thuis);
    const budgetten = db.get('SELECT COALESCE(SUM(COALESCE(budget,?)),0) n FROM medewerkers WHERE actie_id=?', [actie.budget, actie.id]).n * 100;
    return { aantal: m.aantal, klaar: m.klaar || 0, dozen, thuis, kaarten: per[0], laag: per[9], hoog: per[21], inpak, bezorg, donatie, btw9, btw21,
      ex, incl: ex + btw9 + btw21, maximaal: budgetten + maxPer * m.aantal };
  };

  const vulStandaard = (medewerker, budget, actie) => {
    let munten = budget;
    for (const p of db.all('SELECT * FROM producten WHERE standaard>0 AND actief=1 ORDER BY standaard').filter((x) => mag(actie, x))) {
      const rest = over(p, medewerker);
      if (p.munten <= munten && (rest === null || rest > 0)) {
        db.run('INSERT INTO keuzes (medewerker_id,product_id,aantal,munten) VALUES (?,?,1,?)', [medewerker, p.id, p.munten]);
        munten -= p.munten;
      }
    }
  };
  const sluit = (actie) => tx(() => {
    for (const m of db.all("SELECT id,budget FROM medewerkers WHERE actie_id=? AND status<>'klaar'", [actie.id])) {
      db.run('DELETE FROM keuzes WHERE medewerker_id=?', [m.id]);
      if (actie.geen_keuze === 'standaard') vulStandaard(m.id, m.budget ?? actie.budget, actie);
      // Zonder zelf ingevuld adres gaat de doos altijd naar het bedrijf.
      db.run("UPDATE medewerkers SET status='klaar', automatisch=1, levering='bedrijf', adres='', doneer=0 WHERE id=?", [m.id]);
    }
    db.run("UPDATE acties SET status='gesloten' WHERE id=?", [actie.id]);
  });

  const link = (m) => `${ctx.adres || ''}/#c-${m.code}`;
  const tegoed = (a, m) => a.eenheid === 'euro' ? `€ ${m.budget ?? a.budget}` : `${m.budget ?? a.budget} ${a.eenheid}`;
  const uitnodiging = (a, m) => mail(m.email, `${a.bedrijf}: stel je pakket samen`,
    `Hallo ${m.naam},\n\n${a.bedrijf} geeft je ${tegoed(a, m)} om zelf een pakket samen te stellen.\n` +
    (a.boodschap ? `\n"${a.boodschap}"\n` : '') +
    `\nKies je producten: ${link(m)}\nKiezen kan tot en met ${netjes(a.deadline)}. Je pakket wordt uiterlijk ${netjes(a.bezorgd)} bezorgd.\n\nVulmaar`);
  const herinnering = (a, m) => mail(m.email, 'Vergeet je pakket niet',
    `Hallo ${m.naam},\n\nJe kunt nog tot en met ${netjes(a.deadline)} je pakket samenstellen: ${link(m)}\n\nVulmaar`);
  // Uitnodigen kan pas als de actie open is en de eerste keuzedag is bereikt.
  const nodigUit = (a) => {
    if (a.status !== 'open' || vandaag() < a.start) return;
    for (const m of db.all('SELECT * FROM medewerkers WHERE actie_id=? AND genodigd=0', [a.id])) {
      uitnodiging(a, m); db.run('UPDATE medewerkers SET genodigd=1 WHERE id=?', [m.id]);
    }
  };
  const nogBezig = (a) => db.all("SELECT * FROM medewerkers WHERE actie_id=? AND status<>'klaar' AND email<>''", [a.id]);

  // --- acties per rol --------------------------------------------------------
  const koppel = (medewerker, account) => {
    const m = db.get('SELECT account_id FROM medewerkers WHERE id=?', [medewerker]);
    eis(m && (!m.account_id || m.account_id === account), 'Dit pakket hoort al bij een ander account.', 409);
    db.run('UPDATE medewerkers SET account_id=? WHERE id=?', [account, medewerker]);
    db.run("DELETE FROM sessies WHERE rol='medewerker' AND ref=?", [medewerker]);
  };
  const sterk = (i) => { const ww = String(i.wachtwoord ?? ''); eis(ww.length >= 10 && ww.length <= 200, 'Kies een wachtwoord van minstens 10 tekens.'); return ww; };
  const nieuwWachtwoord = (i, email) => {
    const ww = sterk(i);
    eis(!db.get('SELECT 1 x FROM accounts WHERE email=?', [email]), 'Met dit e-mailadres is al een account gemaakt. Log in.', 409);
    return ww;
  };
  const open = {
    assortiment: () => ({ producten: assortiment(), themas: THEMAS, tarief: TARIEF, doorloop: DOORLOOP }),

    aanvraag(_, i) {
      const r = [tekst(i.naam, 'je naam'), tekst(i.bedrijf, 'bedrijfsnaam'), mailadres(i.email),
        getal(i.aantal, 'Aantal medewerkers', 1, 100000), getal(i.budget, 'Budget', 10, 500), tekst(i.bericht, 'bericht', 2000, false)];
      db.run('INSERT INTO aanvragen (naam,bedrijf,email,aantal,budget,bericht,aangemaakt) VALUES (?,?,?,?,?,?,?)', [...r, stempel()]);
      return { ok: true };
    },

    code(s, i) {
      const c = tekst(i.code, 'je code', 20).toUpperCase().replace(/[^A-Z0-9]/g, '');
      const m = db.get(`SELECT m.id,m.account_id FROM medewerkers m JOIN acties a ON a.id=m.actie_id
        WHERE m.code=? AND a.status NOT IN ('concept','ingediend')`, [c]);
      eis(m, 'Deze link of code werkt niet. Controleer hem of vraag je werkgever om een nieuwe.', 401);
      const mij = s?.rol === 'persoon' ? s.ref : null;
      eis(!m.account_id || m.account_id === mij, 'Dit pakket hoort bij een persoonlijk account. Log daar eerst mee in.', 401);
      if (mij) { koppel(m.id, mij); return { pakket: m.id }; }
      return { sessie: nieuweSessie('medewerker', m.id, 30) };
    },

    inloggen(s, i) {
      const a = db.get('SELECT * FROM accounts WHERE email=?', [String(i.email ?? '').trim().toLowerCase()]);
      const goed = ctx.klopt(String(i.wachtwoord ?? '').slice(0, 200), a?.wachtwoord ?? '');
      eis(a && goed, 'Dit e-mailadres en wachtwoord horen niet bij elkaar.', 401);
      if (a.rol === 'persoon' && s?.rol === 'medewerker') koppel(s.ref, a.id);
      return { sessie: nieuweSessie(a.rol, a.id, 14) };
    },

    registreren(_, i) {
      const naam = tekst(i.bedrijf, 'bedrijfsnaam', 120), contact = tekst(i.naam, 'je naam', 120), email = mailadres(i.email);
      const kvk = tekst(i.kvk, 'KVK-nummer', 8);
      eis(/^\d{8}$/.test(kvk), 'Een KVK-nummer heeft acht cijfers.');
      const ww = nieuwWachtwoord(i, email);
      return tx(() => {
        db.run('INSERT INTO bedrijven (naam,contact,kvk,aangemaakt) VALUES (?,?,?,?)', [naam, contact, kvk, stempel()]);
        const b = db.get('SELECT last_insert_rowid() id').id;
        db.run("INSERT INTO accounts (rol,email,wachtwoord,bedrijf_id) VALUES ('bedrijf',?,?,?)", [email, ctx.hash(ww), b]);
        return { sessie: nieuweSessie('bedrijf', db.get('SELECT last_insert_rowid() id').id, 14) };
      });
    },

    // Wie via een link binnenkwam, neemt dat pakket mee naar het nieuwe account. Daarna werkt de link alleen nog na inloggen.
    'registreren.persoon'(s, i) {
      const naam = tekst(i.naam, 'je naam', 120), email = mailadres(i.email), ww = nieuwWachtwoord(i, email);
      return tx(() => {
        db.run("INSERT INTO accounts (rol,email,wachtwoord,naam) VALUES ('persoon',?,?,?)", [email, ctx.hash(ww), naam]);
        const id = db.get('SELECT last_insert_rowid() id').id;
        if (s?.rol === 'medewerker') koppel(s.ref, id);
        return { sessie: nieuweSessie('persoon', id, 30) };
      });
    },

    // Er komt altijd hetzelfde antwoord, zodat niemand kan aflezen welke adressen een account hebben.
    'wachtwoord.vergeten'(_, i) {
      const a = db.get('SELECT id,email FROM accounts WHERE email=?', [mailadres(i.email)]);
      if (a) {
        const token = nieuwToken();
        db.run('DELETE FROM herstel WHERE account_id=? OR verloopt<?', [a.id, nu()]);
        db.run('INSERT INTO herstel VALUES (?,?,?)', [ctx.sleutel(token), a.id, nu() + 36e5]);
        mail(a.email, 'Kies een nieuw wachtwoord', `Hallo,\n\nKies hier een nieuw wachtwoord: ${ctx.adres || ''}/#w-${token}\nDe link werkt een uur. Heb je dit niet zelf gevraagd? Dan hoef je niets te doen.\n\nVulmaar`);
      }
      return { ok: true };
    },
    'wachtwoord.nieuw'(_, i) {
      const h = db.get('SELECT * FROM herstel WHERE sleutel=? AND verloopt>?', [ctx.sleutel(String(i.token ?? '')), nu()]);
      eis(h, 'Deze link werkt niet meer. Vraag een nieuwe aan.', 410);
      const ww = sterk(i), a = db.get('SELECT id,rol FROM accounts WHERE id=?', [h.account_id]);
      return tx(() => {
        db.run('UPDATE accounts SET wachtwoord=? WHERE id=?', [ctx.hash(ww), a.id]);
        db.run('DELETE FROM herstel WHERE account_id=?', [a.id]);
        db.run("DELETE FROM sessies WHERE rol<>'medewerker' AND ref=?", [a.id]);
        return { sessie: nieuweSessie(a.rol, a.id, 14) };
      });
    },
    wens(_, i) {
      const t = tekst(i.tekst, 'wat je mist', 80).toLowerCase().replace(/\s+/g, ' ');
      db.run('INSERT INTO wensen (tekst,laatst) VALUES (?,?) ON CONFLICT(tekst) DO UPDATE SET aantal=aantal+1, laatst=excluded.laatst', [t, stempel()]);
      return { ok: true };
    },

    ik: (s) => s ? { rol: s.rol, naam: s.naam } : { rol: null },
    uitloggen(s) { if (s) db.run('DELETE FROM sessies WHERE sleutel=?', [s.sleutel]); return { sessie: null }; },
  };

  // Een doos is te wijzigen zolang de actie open is en de deadline niet voorbij is.
  const magKiezen = (a) => a.status === 'open' && vandaag() >= a.start && vandaag() <= a.deadline;
  const mijn = (s, i) => {
    const m = s.rol === 'persoon' ? db.get('SELECT * FROM medewerkers WHERE id=? AND account_id=?', [Number(i.pakket) || 0, s.ref]) : db.get('SELECT * FROM medewerkers WHERE id=?', [s.ref]);
    eis(m, 'Dit pakket staat niet in je account.', 404);
    return { m, a: actieBeheer(m.actie_id) };
  };
  const vestigingen = (a) => a.adres.split('\n');
  const doos = (s, i) => {
    const { m, a } = mijn(s, i);
    return {
      naam: m.naam, bedrijf: a.bedrijf, boodschap: a.boodschap, budget: m.budget ?? a.budget, start: a.start, deadline: a.deadline, bezorgd: a.bezorgd,
      eenheid: a.eenheid, kleur: a.kleur, logo: a.logo, wacht: a.status === 'open' && vandaag() < a.start, account: !!m.account_id,
      levering: a.levering, adressen: vestigingen(a), vestiging: m.vestiging || vestigingen(a)[0], magDoneren: !!a.doneren, open: magKiezen(a), status: m.status,
      automatisch: !!m.automatisch, pak: m.pak, gekozenLevering: m.levering, plaats: m.adres ? JSON.parse(m.adres).plaats : '', doneer: !!m.doneer, // straat en postcode gaan nooit terug naar het scherm
      bedankje: db.get("SELECT tekst FROM berichten WHERE medewerker_id=? AND soort='bedankt'", [m.id])?.tekst ?? '', magMelden: m.pak === 'verzonden', gemeld: !!db.get("SELECT 1 x FROM berichten WHERE medewerker_id=? AND soort='probleem' AND afgehandeld=0", [m.id]),
      items: db.all('SELECT product_id id, aantal, munten, opmerking FROM keuzes WHERE medewerker_id=? ORDER BY rowid', [m.id]),
      producten: assortiment(m.id, a), themas: THEMAS,
    };
  };
  const bewaar = (m, a, items, af) => {
    eis(magKiezen(a), 'Kiezen kan niet meer: deze actie is gesloten.', 409);
    eis(Array.isArray(items) && items.length <= 100, 'Deze inhoud klopt niet.');
    let munten = 0; const budget = m.budget ?? a.budget;
    const gezien = new Set(), rijen = [];
    for (const it of items) {
      const p = db.get('SELECT * FROM producten WHERE id=? AND actief=1', [String(it?.id)]);
      eis(p && mag(a, p), 'Een product in je pakket is niet meer leverbaar. Haal het eruit en probeer het opnieuw.', 409);
      eis(!gezien.has(p.id), 'Een product staat dubbel in je pakket.'); gezien.add(p.id);
      const n = getal(it.aantal, 'Aantal', 1, 20), rest = over(p, m.id);
      eis(rest === null || n <= rest, `Van ${p.naam} zijn er niet genoeg meer.`, 409);
      const o = tekst(it.opmerking, 'antwoord', 120, false);
      eis(!af || !p.vraag || o, `Beantwoord nog de vraag bij ${p.naam}: ${p.vraag}`);
      munten += n * p.munten; rijen.push([m.id, p.id, n, p.munten, p.vraag ? o : '']);
    }
    eis(munten <= budget, `Je pakket kost ${munten} ${a.eenheid} en je hebt er ${budget}.`);
    db.run('DELETE FROM keuzes WHERE medewerker_id=?', [m.id]);
    for (const r of rijen) db.run('INSERT INTO keuzes (medewerker_id,product_id,aantal,munten,opmerking) VALUES (?,?,?,?,?)', r);
  };
  const medewerker = {
    doos,
    'doos.bewaren'(s, i) {
      const { m, a } = mijn(s, i);
      eis(m.status !== 'klaar', 'Je keuze is al doorgegeven. Klik eerst op Keuze wijzigen.', 409);
      tx(() => { bewaar(m, a, i.items); db.run("UPDATE medewerkers SET status='bezig' WHERE id=?", [m.id]); });
      return { ok: true };
    },
    'doos.sluiten'(s, i) {
      const { m, a } = mijn(s, i);
      eis(m.status !== 'klaar', 'Je keuze is al doorgegeven.', 409);
      const levering = a.levering === 'keuze' ? keuze(i.levering, 'levering', ['bedrijf', 'thuis']) : a.levering;
      let adres = '';
      const vestiging = i.vestiging ? keuze(i.vestiging, 'het bezorgadres', vestigingen(a)) : vestigingen(a)[0];
      if (levering === 'thuis') {
        const x = i.adres ?? {};
        const pc = tekst(x.postcode, 'postcode', 10).toUpperCase().replace(/\s/g, '');
        eis(/^[1-9]\d{3}[A-Z]{2}$/.test(pc), 'Vul een Nederlandse postcode in, zoals 1234 AB.');
        adres = JSON.stringify({ straat: tekst(x.straat, 'straat en huisnummer'), postcode: `${pc.slice(0, 4)} ${pc.slice(4)}`, plaats: tekst(x.plaats, 'plaats') });
      }
      const doneer = i.doneer && a.doneren ? 1 : 0;
      tx(() => {
        bewaar(m, a, i.items, true);
        eis(i.items.length || doneer, 'Je pakket is nog leeg.');
        db.run("UPDATE medewerkers SET status='klaar', levering=?, adres=?, doneer=?, vestiging=? WHERE id=?", [levering, adres, doneer, vestiging, m.id]);
        mail(m.email, 'We hebben je keuze ontvangen', `Hallo ${m.naam},\n\nJe pakket wordt uiterlijk ${netjes(a.bezorgd)} bezorgd. Wijzigen kan tot en met ${netjes(a.deadline)} via ${link(m)}\n\nVulmaar`);
      });
      return doos(s, i);
    },
    'doos.openen'(s, i) {
      const { m, a } = mijn(s, i);
      eis(magKiezen(a), 'Wijzigen kan niet meer: deze actie is gesloten.', 409);
      db.run("UPDATE medewerkers SET status='bezig', adres='', doneer=0 WHERE id=?", [m.id]);
      return doos(s, i);
    },
    // Een bedankje gaat naar de werkgever, een probleem naar het magazijn.
    bedank(s, i) {
      const { m } = mijn(s, i), t = tekst(i.tekst, 'je bericht', 400);
      eis(m.status === 'klaar', 'Geef eerst je keuze door.', 409);
      tx(() => { db.run("DELETE FROM berichten WHERE medewerker_id=? AND soort='bedankt'", [m.id]); db.run("INSERT INTO berichten (medewerker_id,soort,tekst,aangemaakt) VALUES (?,'bedankt',?,?)", [m.id, t, stempel()]); });
      return doos(s, i);
    },
    probleem(s, i) {
      const { m } = mijn(s, i), t = tekst(i.tekst, 'wat er mis is', 1000);
      eis(m.pak === 'verzonden', 'Je pakket is nog niet verzonden.', 409);
      eis(!db.get("SELECT 1 x FROM berichten WHERE medewerker_id=? AND soort='probleem' AND afgehandeld=0", [m.id]), 'Je melding is al binnen. We nemen contact met je op.', 409);
      db.run("INSERT INTO berichten (medewerker_id,soort,tekst,aangemaakt) VALUES (?,'probleem',?,?)", [m.id, t, stempel()]);
      return doos(s, i);
    },
  };

  const persoon = {
    ...medewerker,
    pakketten: (s) => db.all(`SELECT m.id,m.status,m.pak,a.naam actie,a.deadline,a.bezorgd,a.eenheid,COALESCE(m.budget,a.budget) budget,b.naam bedrijf
      FROM medewerkers m JOIN acties a ON a.id=m.actie_id JOIN bedrijven b ON b.id=a.bedrijf_id WHERE m.account_id=? ORDER BY m.id DESC`, [s.ref]),
    'account.verwijderen'(s) {
      tx(() => { db.run("DELETE FROM sessies WHERE rol='persoon' AND ref=?", [s.ref]); db.run('DELETE FROM accounts WHERE id=?', [s.ref]); });
      return { sessie: null };
    },
  };

  const BUDGET = [5, 1000];
  // Eén adres per regel; bij meer regels kiest de medewerker zelf een vestiging.
  const adressen = (v) => { const l = [...new Set(tekst(v, 'bezorgadres van het bedrijf', 2000).split(/\r?\n/).map((x) => x.trim()).filter(Boolean))]; eis(l.length <= 25, 'Vul hoogstens 25 adressen in.'); return l.join('\n'); };
  const logo = (v) => { const s = typeof v === 'string' ? v : ''; eis(!s || (s.length < 2e5 && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s)), 'Gebruik als logo een PNG, JPG of WebP tot 140 kB.'); return s; };
  const planning = (start, deadline, bezorgd) => {
    eis(deadline > vandaag(), 'Kies een sluitdatum in de toekomst.');
    eis(start <= deadline, 'De eerste keuzedag moet vóór de sluitdatum liggen.');
    eis(bezorgd >= plusDagen(deadline, DOORLOOP), `Tussen sluiten en bezorgen hebben we ${DOORLOOP} dagen nodig. Bezorgen kan vanaf ${netjes(plusDagen(deadline, DOORLOOP))}.`);
  };
  const VELDEN = ['naam', 'budget', 'start', 'deadline', 'bezorgd', 'herinner', 'eenheid', 'soorten', 'levering', 'adres', 'boodschap', 'kleur', 'logo', 'doneren', 'geen_keuze'];
  const actieInvoer = (i) => {
    const levering = keuze(i.levering, 'levering', ['bedrijf', 'thuis', 'keuze']);
    const start = datum(i.start, 'eerste keuzedag'), deadline = datum(i.deadline, 'sluitdatum'), bezorgd = datum(i.bezorgd, 'bezorgdatum');
    planning(start, deadline, bezorgd);
    const soorten = Array.isArray(i.soorten) ? CATEGORIEEN.filter((c) => i.soorten.includes(c)) : [];
    eis(soorten.length, 'Kies minstens één soort producten.');
    return [tekst(i.naam, 'naam van de actie', 100), getal(i.budget, 'Budget', ...BUDGET), start, deadline, bezorgd, getal(i.herinner, 'Herinnering', 0, 30),
      keuze(i.eenheid, 'de eenheid', EENHEDEN), soorten.length === CATEGORIEEN.length ? '' : soorten.join('|'), levering,
      adressen(i.adres), tekst(i.boodschap, 'boodschap', 600, false), keuze(i.kleur, 'de kleur', KLEUREN), logo(i.logo),
      i.doneren ? 1 : 0, keuze(i.geen_keuze, 'wat er gebeurt zonder keuze', ['standaard', 'niets'])];
  };
  // De werkgever ziet wie klaar is, nooit wat iemand koos of het thuisadres. De persoonlijke link kan hij
  // doorsturen zolang iemand nog niet begonnen is; daarna verdwijnt hij, want met die link open je het pakket.
  const actieDetail = (a) => ({
    ...a, kosten: kosten(a), magKiezen: magKiezen(a),
    bedankjes: db.all("SELECT m.naam,b.tekst FROM berichten b JOIN medewerkers m ON m.id=b.medewerker_id WHERE m.actie_id=? AND b.soort='bedankt' ORDER BY b.id DESC", [a.id]),
    medewerkers: db.all(`SELECT id,naam,email,CASE WHEN account_id IS NULL AND (email='' OR status='uitgenodigd') THEN code END code,budget,status,automatisch,pak FROM medewerkers WHERE actie_id=? ORDER BY naam COLLATE NOCASE`, [a.id]),
  });
  const bedrijf = {
    acties: (s) => db.all('SELECT * FROM acties WHERE bedrijf_id=? ORDER BY id DESC', [s.bedrijf]).map((a) => ({ ...a, kosten: kosten(a) })),
    actie: (s, i) => actieDetail(actieVan(s.bedrijf, i.id)),
    'actie.maken'(s, i) {
      db.run(`INSERT INTO acties (${VELDEN},bedrijf_id,inpak,thuis,aangemaakt) VALUES (${VELDEN.map(() => '?')},?,?,?,?)`, [...actieInvoer(i), s.bedrijf, TARIEF.inpak, TARIEF.thuis, stempel()]);
      return { id: db.get('SELECT last_insert_rowid() id').id };
    },
    'actie.wijzigen'(s, i) {
      const a = actieVan(s.bedrijf, i.id);
      eis(['concept', 'open'].includes(a.status), 'Deze actie kun je nu niet wijzigen.', 409);
      if (a.status === 'open') { // tijdens de actie blijven budget en levering vast; datum en uiterlijk mogen nog
        const deadline = datum(i.deadline, 'sluitdatum'), bezorgd = datum(i.bezorgd, 'bezorgdatum');
        planning(a.start, deadline, bezorgd);
        db.run('UPDATE acties SET deadline=?,bezorgd=?,herinner=?,herinnerd=0,boodschap=?,kleur=?,logo=? WHERE id=?',
          [deadline, bezorgd, getal(i.herinner, 'Herinnering', 0, 30), tekst(i.boodschap, 'boodschap', 600, false), keuze(i.kleur, 'de kleur', KLEUREN), logo(i.logo), a.id]);
      } else db.run(`UPDATE acties SET ${VELDEN.map((v) => v + '=?')} WHERE id=?`, [...actieInvoer(i), a.id]);
      return actieDetail(actieVan(s.bedrijf, a.id));
    },
    'actie.verwijderen'(s, i) {
      const a = actieVan(s.bedrijf, i.id);
      eis(a.status === 'concept', 'Alleen een concept kun je verwijderen.', 409);
      db.run('DELETE FROM acties WHERE id=?', [a.id]);
      return { ok: true };
    },
    'actie.indienen'(s, i) {
      const a = actieVan(s.bedrijf, i.id);
      eis(a.status === 'concept', 'Deze actie is al ingediend.', 409);
      planning(a.start, a.deadline, a.bezorgd);
      const min = ctx.minimum ?? MINIMUM;
      eis(kosten(a).aantal >= min, `Voeg eerst minstens ${min} medewerkers toe.`);
      db.run("UPDATE acties SET status='ingediend' WHERE id=?", [a.id]);
      return actieDetail(actieVan(s.bedrijf, a.id));
    },
    'medewerkers.toevoegen'(s, i) {
      const a = actieVan(s.bedrijf, i.id);
      eis(['concept', 'ingediend', 'open'].includes(a.status), 'Deze actie is gesloten.', 409);
      const regels = tekst(i.lijst, 'minstens één medewerker', 200000).split(/\r?\n/).map((r) => r.trim()).filter(Boolean);
      const nieuw = regels.map((r, n) => {
        const d = r.split(/[,;\t]/).map((x) => x.trim());
        eis(d[0] && d[0].length <= 120 && !d[0].includes('@'), `Regel ${n + 1}: begin met een naam, dan een komma en het e-mailadres.`);
        const budget = d[2] ? Number(d[2].replace(/^€\s*/, '')) : null;
        eis(budget === null || (Number.isInteger(budget) && budget >= BUDGET[0] && budget <= BUDGET[1]), `Regel ${n + 1}: het budget moet een heel getal zijn van ${BUDGET[0]} tot en met ${BUDGET[1]}.`);
        try { return { naam: d[0], email: mailadres(d[1] ?? '', false), budget }; }
        catch { throw new Fout(`Regel ${n + 1}: het e-mailadres "${d[1].slice(0, 60)}" klopt niet.`); }
      });
      const bekend = new Set(db.all("SELECT email FROM medewerkers WHERE actie_id=? AND email<>''", [a.id]).map((m) => m.email));
      let toegevoegd = 0, overgeslagen = 0;
      tx(() => {
        for (const m of nieuw) {
          if (m.email && bekend.has(m.email)) { overgeslagen++; continue; }
          bekend.add(m.email);
          let code; do code = nieuweCode(); while (db.get('SELECT 1 x FROM medewerkers WHERE code=?', [code]));
          db.run('INSERT INTO medewerkers (actie_id,naam,email,code,budget) VALUES (?,?,?,?,?)', [a.id, m.naam, m.email, code, m.budget]);
          toegevoegd++;
        }
        nodigUit({ ...a, bedrijf: s.naam });
      });
      return { toegevoegd, overgeslagen, actie: actieDetail(a) };
    },
    'medewerker.budget'(s, i) {
      const a = actieVan(s.bedrijf, i.id);
      const m = db.get('SELECT * FROM medewerkers WHERE id=? AND actie_id=?', [Number(i.medewerker) || 0, a.id]);
      eis(m, 'Deze medewerker staat niet in de lijst.', 404);
      eis(a.status === 'concept' || (a.status === 'open' && m.status === 'uitgenodigd'), `${m.naam} is al begonnen of de actie wordt nagekeken. Het budget staat vast.`, 409);
      db.run('UPDATE medewerkers SET budget=? WHERE id=?', [i.budget === '' || i.budget === null ? null : getal(i.budget, 'Budget', ...BUDGET), m.id]);
      return actieDetail(a);
    },
    'medewerker.verwijderen'(s, i) {
      const a = actieVan(s.bedrijf, i.id);
      eis(['concept', 'ingediend', 'open'].includes(a.status), 'Deze actie is gesloten.', 409);
      const m = db.get('SELECT id FROM medewerkers WHERE id=? AND actie_id=?', [Number(i.medewerker) || 0, a.id]);
      eis(m, 'Deze medewerker staat niet in de lijst.', 404);
      db.run("DELETE FROM sessies WHERE rol='medewerker' AND ref=?", [m.id]);
      db.run('DELETE FROM medewerkers WHERE id=?', [m.id]);
      return actieDetail(a);
    },
    herinneren(s, i) {
      const a = actieVan(s.bedrijf, i.id);
      eis(magKiezen(a), 'Deze actie is niet open.', 409);
      const wie = nogBezig(a);
      const kort = new Date(nu() - DAG).toISOString();
      eis(!db.get("SELECT 1 x FROM mails m JOIN medewerkers w ON w.email=m.aan WHERE w.actie_id=? AND m.onderwerp='Vergeet je pakket niet' AND m.aangemaakt>?", [a.id, kort]),
        'Je hebt vandaag al een herinnering gestuurd. Probeer het morgen weer.', 429);
      for (const m of wie) herinnering(a, m);
      return { aantal: wie.length };
    },
  };

  const inkooplijst = () => db.all(`SELECT p.id,p.merk,p.naam,p.vraag,p.leverancier,p.eenheid,p.plank,p.inkoop,SUM(k.aantal) nodig
      FROM keuzes k JOIN medewerkers m ON m.id=k.medewerker_id JOIN acties a ON a.id=m.actie_id JOIN producten p ON p.id=k.product_id
      WHERE a.status='gesloten' GROUP BY p.id ORDER BY p.leverancier,p.naam`)
    .map((r) => { const bestel = Math.ceil(Math.max(0, r.nodig - r.plank) / r.eenheid) * r.eenheid; return { ...r, bestel, bedrag: bestel * r.inkoop, opmerkingen: !r.vraag ? '' : db.all("SELECT k.aantal,k.opmerking FROM keuzes k JOIN medewerkers m ON m.id=k.medewerker_id JOIN acties a ON a.id=m.actie_id WHERE a.status='gesloten' AND k.product_id=?", [r.id]).map((o) => `${o.aantal}× ${o.opmerking || 'onbekend'}`).join(', ') }; });
  const beheer = {
    overzicht: () => ({
      acties: db.all(`SELECT a.*, b.naam bedrijf, b.contact, b.kvk FROM acties a JOIN bedrijven b ON b.id=a.bedrijf_id WHERE a.status<>'concept' ORDER BY a.deadline`)
        .map((a) => {
          const inkoop = db.get(`SELECT COALESCE(SUM(k.aantal*p.inkoop),0) n FROM keuzes k JOIN medewerkers m ON m.id=k.medewerker_id JOIN producten p ON p.id=k.product_id WHERE m.actie_id=? AND m.status='klaar'`, [a.id]).n;
          return { ...a, kosten: kosten(a), inkoop, ingepakt: db.get("SELECT COUNT(*) n FROM medewerkers WHERE actie_id=? AND pak<>'wacht'", [a.id]).n };
        }),
      ongecontroleerd: db.get('SELECT COUNT(*) n FROM producten WHERE actief=1 AND gecontroleerd=0').n,
      aanvragen: db.all('SELECT * FROM aanvragen ORDER BY afgehandeld, id DESC'),
      wensen: db.all('SELECT * FROM wensen ORDER BY aantal DESC, laatst DESC LIMIT 50'),
      problemen: db.all("SELECT b.*,m.naam,m.email,c.naam bedrijf FROM berichten b JOIN medewerkers m ON m.id=b.medewerker_id JOIN acties a ON a.id=m.actie_id JOIN bedrijven c ON c.id=a.bedrijf_id WHERE b.soort='probleem' ORDER BY b.afgehandeld, b.id DESC"),
      mails: db.get('SELECT COUNT(*) totaal, SUM(verstuurd IS NULL) wacht FROM mails'),
    }),
    'actie.goedkeuren'(_, i) {
      const a = actieBeheer(i.id);
      eis(a.status === 'ingediend', 'Deze actie wacht niet op goedkeuring.', 409);
      eis(a.deadline >= vandaag(), 'De deadline is al voorbij. Spreek met het bedrijf een nieuwe af.', 409);
      tx(() => {
        db.run("UPDATE acties SET status='open' WHERE id=?", [a.id]);
        nodigUit({ ...a, status: 'open' });
      });
      return { ok: true };
    },
    'actie.terugsturen'(_, i) {
      const a = actieBeheer(i.id);
      eis(a.status === 'ingediend', 'Deze actie wacht niet op goedkeuring.', 409);
      db.run("UPDATE acties SET status='concept' WHERE id=?", [a.id]);
      return { ok: true };
    },
    'actie.sluiten'(_, i) {
      const a = actieBeheer(i.id);
      eis(a.status === 'open', 'Deze actie is niet open.', 409);
      sluit(a);
      return { ok: true };
    },
    inkoop: () => ({ regels: inkooplijst(), acties: db.all("SELECT a.id,a.naam,b.naam bedrijf FROM acties a JOIN bedrijven b ON b.id=a.bedrijf_id WHERE a.status='gesloten'") }),
    // De beheerder bevestigt precies de acties die op het scherm stonden.
    'inkoop.ontvangen'(_, i) {
      const nuGesloten = db.all("SELECT id FROM acties WHERE status='gesloten'").map((a) => a.id);
      eis(nuGesloten.length, 'Er staat niets op de inkooplijst.', 409);
      eis(Array.isArray(i.acties) && nuGesloten.length === i.acties.length && nuGesloten.every((x) => i.acties.includes(x)),
        'De inkooplijst is intussen veranderd. Bekijk hem opnieuw.', 409);
      tx(() => {
        for (const r of inkooplijst()) db.run('UPDATE producten SET plank=? WHERE id=?', [r.plank + r.bestel - r.nodig, r.id]);
        db.run("UPDATE acties SET status='ingekocht' WHERE status='gesloten'");
        // Een doos zonder inhoud hoeft niemand in te pakken.
        db.run(`UPDATE medewerkers SET pak='verzonden' WHERE actie_id IN (${nuGesloten.map(() => '?')})
          AND NOT EXISTS (SELECT 1 FROM keuzes WHERE medewerker_id=medewerkers.id)`, nuGesloten);
      });
      return { ok: true };
    },
    paklijst(_, i) {
      const a = actieBeheer(i.id);
      eis(['ingekocht', 'afgerond'].includes(a.status), 'Inpakken kan pas als de inkoop binnen is.', 409);
      return { ...a, dozen: db.all(`SELECT id,naam,levering,adres,vestiging,pak FROM medewerkers m WHERE actie_id=?
        AND EXISTS (SELECT 1 FROM keuzes WHERE medewerker_id=m.id) ORDER BY levering, naam COLLATE NOCASE`, [a.id]).map((m) => ({
        ...m, adres: m.adres ? JSON.parse(m.adres) : null,
        doos: doosmaat(db.get('SELECT SUM(k.aantal*p.ruimte) n FROM keuzes k JOIN producten p ON p.id=k.product_id WHERE k.medewerker_id=?', [m.id]).n),
        items: db.all('SELECT p.id,p.merk,p.naam,k.aantal,k.opmerking FROM keuzes k JOIN producten p ON p.id=k.product_id WHERE k.medewerker_id=? ORDER BY p.ruimte DESC', [m.id]) })) };
    },
    'pak.zetten'(_, i) {
      const pak = keuze(i.pak, 'status', ['wacht', 'ingepakt', 'verzonden']);
      const m = db.get('SELECT m.id,m.actie_id,a.status FROM medewerkers m JOIN acties a ON a.id=m.actie_id WHERE m.id=?', [Number(i.medewerker) || 0]);
      eis(m && ['ingekocht', 'afgerond'].includes(m.status), 'Deze doos kan nu niet worden ingepakt.', 409);
      db.run('UPDATE medewerkers SET pak=? WHERE id=?', [pak, m.id]);
      const rest = db.get("SELECT COUNT(*) n FROM medewerkers WHERE actie_id=? AND pak<>'verzonden'", [m.actie_id]).n;
      db.run('UPDATE acties SET status=? WHERE id=?', [rest ? 'ingekocht' : 'afgerond', m.actie_id]);
      return beheer.paklijst(_, { id: m.actie_id });
    },
    producten: () => db.all('SELECT * FROM producten ORDER BY volgorde'),
    'product.wijzigen'(_, i) {
      eis(db.get('SELECT 1 x FROM producten WHERE id=?', [String(i.id)]), 'Dit product bestaat niet.', 404);
      const max = i.maximaal === '' || i.maximaal === null || i.maximaal === undefined ? null : getal(i.maximaal, 'Oplage', 0, 1e6);
      const van = getal(i.van, 'Leeftijd vanaf', 0, 99), tot = getal(i.tot, 'Leeftijd tot', 0, 99); eis(van <= tot, 'De eerste leeftijd moet lager zijn dan de tweede.');
      db.run('UPDATE producten SET van=?, tot=?, zoek=?, leverancier=?, allergenen=?, labels=?, gecontroleerd=?, munten=?, inkoop=?, plank=?, maximaal=?, actief=? WHERE id=?',
        [van, tot, tekst(i.zoek, 'zoekwoorden', 400, false).toLowerCase(), tekst(i.leverancier, 'leverancier', 120), tekst(i.allergenen, 'allergenen', 500, false), tekst(i.labels, 'dieet', 200, false).toLowerCase().split(',').map((x) => x.trim()).filter(Boolean).join(','), i.gecontroleerd ? 1 : 0, getal(i.munten, 'Punten', 1, 1000), getal(i.inkoop, 'Inkoop in centen', 0, 1e6), getal(i.plank, 'Op de plank', 0, 1e6), max, i.actief ? 1 : 0, String(i.id)]);
      return { ok: true };
    },
    'probleem.afhandelen'(_, i) {
      db.run("UPDATE berichten SET afgehandeld=1-afgehandeld WHERE soort='probleem' AND id=?", [Number(i.id) || 0]);
      return { ok: true };
    },
    'aanvraag.afhandelen'(_, i) {
      db.run('UPDATE aanvragen SET afgehandeld=1-afgehandeld WHERE id=?', [Number(i.id) || 0]);
      return { ok: true };
    },
  };

  const PER_ROL = { medewerker, persoon, bedrijf, beheer };
  const sessieVan = (token) => {
    if (!token) return null;
    const s = db.get('SELECT * FROM sessies WHERE sleutel=? AND verloopt>?', [ctx.sleutel(token), nu()]);
    if (!s) return null;
    if (s.rol === 'medewerker') { const m = db.get('SELECT naam FROM medewerkers WHERE id=?', [s.ref]); return m && { ...s, naam: m.naam }; }
    const a = db.get(`SELECT a.bedrijf_id, CASE a.rol WHEN 'persoon' THEN a.naam ELSE b.naam END naam FROM accounts a LEFT JOIN bedrijven b ON b.id=a.bedrijf_id WHERE a.id=?`, [s.ref]);
    return a && { ...s, bedrijf: a.bedrijf_id, naam: a.naam ?? 'Magazijn' };
  };

  return {
    roep(naam, token, invoer) {
      const s = sessieVan(token), i = invoer && typeof invoer === 'object' ? invoer : {};
      if (Object.hasOwn(open, naam)) return open[naam](s, i);
      const rollen = Object.keys(PER_ROL).filter((r) => Object.hasOwn(PER_ROL[r], naam));
      eis(rollen.length, 'Onbekende opdracht.', 404);
      eis(s, 'Log eerst in.', 401);
      eis(rollen.includes(s.rol), 'Daar heb je geen toegang toe.', 403);
      return PER_ROL[s.rol][naam](s, i);
    },
    maakBeheerder(email, wachtwoord) {
      const e = mailadres(email);
      db.run("INSERT INTO accounts (rol,email,wachtwoord) VALUES ('beheer',?,?) ON CONFLICT(email) DO UPDATE SET wachtwoord=excluded.wachtwoord WHERE rol='beheer'", [e, ctx.hash(wachtwoord)]);
    },
    heeftBeheerder: () => !!db.get("SELECT 1 x FROM accounts WHERE rol='beheer'"),
    sluitVerlopen() { for (const a of db.all("SELECT * FROM acties WHERE status='open' AND deadline<?", [vandaag()])) sluit(a); },
    dagelijks() {
      for (const a of db.all("SELECT a.*, b.naam bedrijf FROM acties a JOIN bedrijven b ON b.id=a.bedrijf_id WHERE a.status='open' AND a.deadline>=?", [vandaag()])) tx(() => {
        nodigUit(a);
        if (a.herinner && !a.herinnerd && vandaag() >= a.start && vandaag() >= plusDagen(a.deadline, -a.herinner)) {
          for (const m of nogBezig(a)) herinnering(a, m);
          db.run('UPDATE acties SET herinnerd=1 WHERE id=?', [a.id]);
        }
      });
    },
    // Adressen en keuzes zijn na de afhandeling niet meer nodig.
    ruimOp(dagen = 60) {
      const grens = new Date(nu() - dagen * DAG).toISOString().slice(0, 10);
      db.run("UPDATE medewerkers SET adres='' WHERE adres<>'' AND actie_id IN (SELECT id FROM acties WHERE status='afgerond' AND deadline<?)", [grens]);
      db.run('DELETE FROM mails WHERE verstuurd IS NOT NULL AND aangemaakt<?', [grens]);
    },
    wachtendeMails: () => db.all('SELECT * FROM mails WHERE verstuurd IS NULL AND pogingen<5 ORDER BY id LIMIT 20'),
    mailKlaar: (id, gelukt) => db.run('UPDATE mails SET pogingen=pogingen+1, verstuurd=? WHERE id=?', [gelukt ? stempel() : null, id]),
    vandaag,
    // Alleen voor voorbeelden en tests; niet bereikbaar via roep().
    codes: (actie) => db.all('SELECT naam,code FROM medewerkers WHERE actie_id=? ORDER BY naam COLLATE NOCASE', [actie]),
  };
}
