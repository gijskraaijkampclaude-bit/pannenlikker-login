import { SCHEMA, EXTRA, OUDE_SOORTEN } from './schema.js';
import { PRODUCTEN, CATEGORIEEN, THEMAS, VAKJE, WENS, KAART, ontbreekt, vakjesVoor } from './producten.js';
import { BRONNEN, winkelVan } from './bronnen.js';

export const DOORLOOP = 14;              // dagen tussen sluiten en bezorgen: inkopen, inpakken, versturen
export const KLEUREN = ['groen', 'blauw', 'rood', 'grijs'];
const doosmaat = (ruimte) => ruimte <= 6 ? 'S' : ruimte <= 16 ? 'M' : 'L';
const plusDagen = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + n * DAG).toISOString().slice(0, 10);
const netjes = (d) => new Intl.DateTimeFormat('nl-NL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }).format(new Date(d + 'T12:00:00Z'));
export const TARIEF = { inpak: 1000, thuis: 850 }; // centen per doos, exclusief btw
export const MINIMUM = 10;               // minimaal aantal dozen per actie
const DAG = 864e5;
// Een voorschot dat nog niet betaald is. Zolang het openstaat, kopen we voor die actie niets in.
const VOORSCHOT_OPEN = "EXISTS (SELECT 1 FROM facturen v WHERE v.actie_id=a.id AND v.voorschot=1 AND v.soort='factuur' AND v.betaald IS NULL AND NOT EXISTS (SELECT 1 FROM facturen c WHERE c.van=v.id))";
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
/** Een budget of prijs gaat altijd in hele vakjes. */
const heleVakjes = (v, veld, min, max) => { const n = getal(v, veld, min, max); eis(n % VAKJE === 0, `${veld} moet deelbaar zijn door ${VAKJE}. Eén vakje is € ${VAKJE}.`); return n; };
const vakjes = (munten) => munten === VAKJE ? '1 vakje' : `${munten / VAKJE} vakjes`;
/** De winkels waar een product te koop is: een verwijzing uit bronnen.js of een gewone link. */
const bronnenVan = (bron) => bron.split(/\s+/).filter(Boolean).map((d) => { const [, n, ref] = /^(?:(\d+)\*)?(.+)$/.exec(d), b = BRONNEN[ref]; return { aantal: Number(n ?? 1), ...(b ? { naam: b[0], prijs: b[1], op: b[2], url: winkelVan(ref).url } : { naam: ref.replace(/^https?:\/\/(www\.)?/, '').split('/')[0], prijs: null, op: '', url: ref }) }; });
const mailadres = (v, verplicht = true) => {
  const s = tekst(v, 'e-mailadres', 200, verplicht).toLowerCase();
  eis(!s || /^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(s), 'Dit e-mailadres klopt niet.');
  return s;
};
const postcode = (v) => { const pc = tekst(v, 'postcode', 10).toUpperCase().replace(/\s/g, ''); eis(/^[1-9]\d{3}[A-Z]{2}$/.test(pc), 'Vul een Nederlandse postcode in, zoals 1234 AB.'); return `${pc.slice(0, 4)} ${pc.slice(4)}`; };
const kvknummer = (v) => { const k = tekst(v, 'KVK-nummer', 12).replace(/\s/g, ''); eis(/^\d{8}$/.test(k), 'Een KVK-nummer heeft acht cijfers.'); return k; };
const btwnummer = (v, verplicht) => { const b = tekst(v, 'btw-id', 24, verplicht).toUpperCase().replace(/[\s.]/g, ''); eis(!b || /^NL\d{9}B\d{2}$/.test(b), 'Een Nederlands btw-id ziet eruit als NL123456789B01.'); return b; };
const ibannummer = (v) => {
  const s = tekst(v, 'IBAN', 42).toUpperCase().replace(/\s/g, ''), c = /^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(s) && (s.slice(4) + s.slice(0, 4)).replace(/[A-Z]/g, (l) => l.charCodeAt(0) - 55);
  eis(c && [...c].reduce((n, d) => (n * 10 + Number(d)) % 97, 0) === 1, 'Dit rekeningnummer klopt niet. Controleer de cijfers.');
  return s.replace(/(.{4})(?=.)/g, '$1 ');
};
const beeld = (v, wat) => { const s = typeof v === 'string' ? v : ''; eis(!s || (s.length < 2e5 && /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(s)), `Gebruik als ${wat} een PNG, JPG of WebP tot 140 kB.`); return s; };
const geld = (ct) => new Intl.NumberFormat('nl-NL', { style: 'currency', currency: 'EUR' }).format(ct / 100);
export const VOORWAARDEN = '24 december 2026'; // versie van de voorwaarden en verwerkersovereenkomst waar de werkgever mee instemt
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
    const bekend = new Map(db.all('SELECT id,bron,gecheckt FROM producten').map((p) => [p.id, p]));
    db.exec('BEGIN');
    for (const p of PRODUCTEN) {
      const k = Object.keys(p), oud = bekend.get(p.id);
      if (!oud) db.run(`INSERT INTO producten (${k}) VALUES (${k.map(() => '?')})`, Object.values(p));
      else {
        // Andere winkel of samenstelling: het product is anders geworden. Alleen een nieuwere prijscontrole: dan volgen de prijzen.
        const zet = oud.bron !== p.bron ? k.filter((x) => x !== 'id') : p.gecheckt > oud.gecheckt ? ['munten', 'inkoop', 'winkelprijs', 'gecheckt'] : [];
        if (zet.length) db.run(`UPDATE producten SET ${zet.map((x) => x + '=?')} WHERE id=?`, [...zet.map((x) => p[x]), p.id]);
      }
    }
    db.run('UPDATE producten SET actief=0 WHERE munten%?<>0', [VAKJE]); // van vóór de vakjes en niet meer in het assortiment
    for (const a of db.all("SELECT id,soorten FROM acties WHERE soorten<>''")) {
      const n = [...new Set(a.soorten.split('|').map((x) => OUDE_SOORTEN[x] ?? x))].join('|');
      if (n !== a.soorten) db.run('UPDATE acties SET soorten=? WHERE id=?', [n, a.id]);
    }
    db.exec('COMMIT');
  }

  let bezig = false; // een tx binnen een tx hoort bij de buitenste
  const tx = (fn) => {
    if (bezig) return fn();
    db.exec('BEGIN'); bezig = true;
    try { const r = fn(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; } finally { bezig = false; }
  };
  // --- gegevens van de webshop zelf: voettekst, contact, offertes en facturen lezen ze hier ---
  const GEGEVENS = ['naam', 'adres', 'postcode', 'plaats', 'kvk', 'btw_id', 'iban', 'email', 'telefoon'];
  const instellingen = () => ({ ...Object.fromEntries(GEGEVENS.map((k) => [k, ''])), termijn: '14', voorschot: '60', meldmail: '', gecontroleerd: '', jurist: '', hosting: '', vervoerder: '', ...Object.fromEntries(db.all('SELECT * FROM instellingen').map((r) => [r.sleutel, r.waarde])) });
  const gegevens = () => { const g = instellingen(); return { ...Object.fromEntries(GEGEVENS.map((k) => [k, g[k]])), termijn: Number(g.termijn), voorschot: Number(g.voorschot), jurist: g.jurist === '1', hosting: g.hosting, vervoerder: g.vervoerder, compleet: GEGEVENS.every((k) => g[k]) }; };
  // Elke mail sluit af met wie we zijn. Het KVK-nummer hoort ook in zakelijke mail te staan.
  const mail = (aan, onderwerp, inhoud) => {
    if (!aan) return;
    const g = instellingen();
    db.run('INSERT INTO mails (aan,onderwerp,tekst,aangemaakt) VALUES (?,?,?,?)', [aan, onderwerp, `${inhoud}\n\nVulmaar${g.kvk ? `\n${g.naam}, ${g.adres}, ${g.postcode} ${g.plaats}\nKVK ${g.kvk}, ${g.telefoon}` : ''}`, stempel()]);
  };
  const meldBeheer = (onderwerp, inhoud) => mail(instellingen().meldmail, onderwerp, inhoud);
  const naarWerkgever = (a, onderwerp, inhoud, factuur) => {
    const b = db.get('SELECT * FROM bedrijven WHERE id=?', [a.bedrijf_id]), e = db.get("SELECT email FROM accounts WHERE rol='bedrijf' AND bedrijf_id=? ORDER BY id", [b.id])?.email;
    mail(factuur && b.factuur_email || e, onderwerp, `Hallo ${factuur && b.factuur_email ? b.naam : b.contact},\n\n${inhoud}`);
  };
  const nieuweSessie = (rol, ref, dagen) => {
    const token = nieuwToken();
    db.run('DELETE FROM sessies WHERE verloopt < ?', [nu()]);
    db.run('INSERT INTO sessies VALUES (?,?,?,?)', [ctx.sleutel(token), rol, ref, nu() + dagen * DAG]);
    return { rol, token };
  };

  // --- gedeeld -------------------------------------------------------------
  const PUBLIEK = 'id,merk,naam,categorie,groep,van,tot,interesse,zoek,vraag,opties,omschrijving,munten,btw,allergenen,ingredienten,inhoud,voeding,bewaren,fabrikant,waarschuwing,labels,gecontroleerd,foto_v,volgorde,soort';
  // Hoe vaak een product in een doorgegeven pakket zat. Onder de vijf tonen we niets, zodat het nooit over één persoon gaat.
  const populair = () => new Map(db.all("SELECT k.product_id id, COUNT(*) n FROM keuzes k JOIN medewerkers m ON m.id=k.medewerker_id WHERE m.status='klaar' AND m.automatisch=0 GROUP BY k.product_id HAVING n>=5").map((r) => [r.id, r.n]));
  // Alleen bevestigde dozen tellen mee voor een beperkte oplage.
  const over = (p, behalve = 0) => p.maximaal === null ? null : Math.max(0, p.maximaal - db.get(
    `SELECT COALESCE(SUM(k.aantal),0) n FROM keuzes k JOIN medewerkers m ON m.id=k.medewerker_id
     WHERE k.product_id=? AND m.status='klaar' AND m.id<>?`, [p.id, behalve]).n);
  const strikt = () => instellingen().gecontroleerd === '1'; // dan staat alleen in de winkel wat helemaal is nagekeken
  const mag = (a, p, s = strikt()) => (!s || p.gecontroleerd) && (!a.soorten || a.soorten.split('|').includes(p.categorie));
  const assortiment = (behalve, a = { soorten: '' }, veel = populair(), s = strikt()) => db.all(`SELECT ${PUBLIEK},maximaal FROM producten WHERE actief=1 ORDER BY volgorde`).filter((p) => mag(a, p, s))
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
    const per = { 0: 0, 9: 0, 21: 0 }, stuks = { 0: 0, 9: 0, 21: 0 };
    for (const r of db.all(`SELECT p.btw, SUM(k.aantal) stuks, SUM(k.aantal*k.munten) munten FROM keuzes k JOIN medewerkers m ON m.id=k.medewerker_id
      JOIN producten p ON p.id=k.product_id WHERE m.actie_id=? AND m.status='klaar' GROUP BY p.btw`, [actie.id])) { per[r.btw] = r.munten * 100; stuks[r.btw] = r.stuks; }
    const donatie = db.get(`SELECT COALESCE(SUM(COALESCE(m.budget,?) - COALESCE((SELECT SUM(aantal*munten) FROM keuzes WHERE medewerker_id=m.id),0)),0) n
      FROM medewerkers m WHERE actie_id=? AND status='klaar' AND doneer=1`, [actie.budget, actie.id]).n * 100;
    const dozen = m.dozen || 0, thuis = m.thuis || 0;
    const inpak = dozen * actie.inpak, bezorg = thuis * actie.thuis;
    const btw9 = Math.round(per[9] * 0.09), btw21 = Math.round((per[21] + inpak + bezorg) * 0.21);
    const ex = per[0] + per[9] + per[21] + inpak + bezorg + donatie;
    const maxPer = actie.inpak + (actie.levering === 'bedrijf' ? 0 : actie.thuis);
    const budgetten = db.get('SELECT COALESCE(SUM(COALESCE(budget,?)),0) n FROM medewerkers WHERE actie_id=?', [actie.budget, actie.id]).n * 100;
    return { aantal: m.aantal, klaar: m.klaar || 0, dozen, thuis, stuks, kaarten: per[0], laag: per[9], hoog: per[21], inpak, bezorg, donatie, btw9, btw21,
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
  const tegoed = (a, m) => vakjes(m.budget ?? a.budget);
  const uitnodiging = (a, m) => mail(m.email, `${a.bedrijf}: stel je pakket samen`,
    `Hallo ${m.naam},\n\n${a.bedrijf} geeft je ${tegoed(a, m)} om zelf een pakket samen te stellen.\n` +
    (a.boodschap ? `\n"${a.boodschap}"\n` : '') +
    `\nKies je producten: ${link(m)}\nKiezen kan tot en met ${netjes(a.deadline)}. Je pakket wordt uiterlijk ${netjes(a.bezorgd)} bezorgd.`);
  const herinnering = (a, m) => mail(m.email, 'Vergeet je pakket niet',
    `Hallo ${m.naam},\n\nJe kunt nog tot en met ${netjes(a.deadline)} je pakket samenstellen: ${link(m)}`);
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
    assortiment: () => ({ producten: assortiment(), themas: THEMAS, tarief: TARIEF, doorloop: DOORLOOP, minimum: ctx.minimum ?? MINIMUM, gegevens: gegevens(), versie: VOORWAARDEN }),

    aanvraag(_, i) {
      const r = [tekst(i.naam, 'je naam'), tekst(i.bedrijf, 'bedrijfsnaam'), mailadres(i.email),
        getal(i.aantal, 'Aantal medewerkers', 1, 100000), getal(i.budget, 'Budget', 10, 500), tekst(i.bericht, 'bericht', 2000, false)];
      db.run('INSERT INTO aanvragen (naam,bedrijf,email,aantal,budget,bericht,aangemaakt) VALUES (?,?,?,?,?,?,?)', [...r, stempel()]);
      mail(r[2], 'We hebben je aanvraag', `Hallo ${r[0]},\n\nJe vroeg een voorstel aan voor ${r[3]} pakketten van € ${r[4]}. We reageren binnen twee werkdagen.\n\nWil je alvast beginnen? Maak een account: ${ctx.adres || ''}/#registreren`);
      meldBeheer('Nieuwe aanvraag', `${r[1]} vraagt een voorstel voor ${r[3]} pakketten van € ${r[4]}.\nContact: ${r[0]}, ${r[2]}\n${r[5]}`);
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
      const kvk = kvknummer(i.kvk);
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
        mail(a.email, 'Kies een nieuw wachtwoord', `Hallo,\n\nKies hier een nieuw wachtwoord: ${ctx.adres || ''}/#w-${token}\nDe link werkt een uur. Heb je dit niet zelf gevraagd? Dan hoef je niets te doen.`);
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
      kleur: a.kleur, logo: a.logo, wacht: a.status === 'open' && vandaag() < a.start, account: !!m.account_id,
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
      const wens = p.soort === WENS, n = getal(it.aantal, wens ? 'De prijs van je wens, in vakjes,' : 'Aantal', wens ? 3 : 1, p.soort === KAART ? 30 : 20), rest = over(p, m.id);
      eis(rest === null || n <= rest, `Van ${p.naam} zijn er niet genoeg meer.`, 409);
      const o = tekst(it.opmerking, 'antwoord', wens ? 400 : 120, false);
      eis(!af || !p.vraag || (p.opties ? p.opties.split('|').includes(o) : o), `Beantwoord nog de vraag bij ${p.naam}: ${p.vraag}`);
      munten += n * p.munten; rijen.push([m.id, p.id, n, p.munten, p.vraag ? o : '']);
    }
    eis(munten <= budget, `Je pakket is ${vakjes(munten)} en je hebt er ${budget / VAKJE}.`);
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
        adres = JSON.stringify({ straat: tekst(x.straat, 'straat en huisnummer'), postcode: postcode(x.postcode), plaats: tekst(x.plaats, 'plaats') });
      }
      const doneer = i.doneer && a.doneren ? 1 : 0;
      tx(() => {
        bewaar(m, a, i.items, true);
        eis(i.items.length || doneer, 'Je pakket is nog leeg.');
        db.run("UPDATE medewerkers SET status='klaar', levering=?, adres=?, doneer=?, vestiging=? WHERE id=?", [levering, adres, doneer, vestiging, m.id]);
        mail(m.email, 'We hebben je keuze ontvangen', `Hallo ${m.naam},\n\nJe pakket wordt uiterlijk ${netjes(a.bezorgd)} bezorgd. Wijzigen kan tot en met ${netjes(a.deadline)} via ${link(m)}`);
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
      meldBeheer('Probleem met een pakket', `${m.naam} meldt: ${t}\n\nBekijk het bij Berichten: ${ctx.adres || ''}/#aanvragen`);
      return doos(s, i);
    },
  };

  const persoon = {
    ...medewerker,
    pakketten: (s) => db.all(`SELECT m.id,m.status,m.pak,a.naam actie,a.deadline,a.bezorgd,COALESCE(m.budget,a.budget) budget,b.naam bedrijf
      FROM medewerkers m JOIN acties a ON a.id=m.actie_id JOIN bedrijven b ON b.id=a.bedrijf_id WHERE m.account_id=? ORDER BY m.id DESC`, [s.ref]),
    'account.verwijderen'(s) {
      tx(() => { db.run("DELETE FROM sessies WHERE rol='persoon' AND ref=?", [s.ref]); db.run('DELETE FROM accounts WHERE id=?', [s.ref]); });
      return { sessie: null };
    },
  };

  const BUDGET = [5, 1000];
  // Eén adres per regel; bij meer regels kiest de medewerker zelf een vestiging.
  const adressen = (v) => { const l = [...new Set(tekst(v, 'bezorgadres van het bedrijf', 2000).split(/\r?\n/).map((x) => x.trim()).filter(Boolean))]; eis(l.length <= 25, 'Vul hoogstens 25 adressen in.'); return l.join('\n'); };
  const logo = (v) => beeld(v, 'logo');
  const planning = (start, deadline, bezorgd) => {
    eis(deadline > vandaag(), 'Kies een sluitdatum in de toekomst.');
    eis(start <= deadline, 'De eerste keuzedag moet vóór de sluitdatum liggen.');
    eis(bezorgd >= plusDagen(deadline, DOORLOOP), `Tussen sluiten en bezorgen hebben we ${DOORLOOP} dagen nodig. Bezorgen kan vanaf ${netjes(plusDagen(deadline, DOORLOOP))}.`);
  };
  const VELDEN = ['naam', 'budget', 'start', 'deadline', 'bezorgd', 'herinner', 'soorten', 'levering', 'adres', 'boodschap', 'kleur', 'logo', 'doneren', 'geen_keuze'];
  const actieInvoer = (i) => {
    const levering = keuze(i.levering, 'levering', ['bedrijf', 'thuis', 'keuze']);
    const start = datum(i.start, 'eerste keuzedag'), deadline = datum(i.deadline, 'sluitdatum'), bezorgd = datum(i.bezorgd, 'bezorgdatum');
    planning(start, deadline, bezorgd);
    const soorten = Array.isArray(i.soorten) ? CATEGORIEEN.filter((c) => i.soorten.includes(c)) : [];
    eis(soorten.length, 'Kies minstens één soort producten.');
    return [tekst(i.naam, 'naam van de actie', 100), heleVakjes(i.budget, 'Budget', ...BUDGET), start, deadline, bezorgd, getal(i.herinner, 'Herinnering', 0, 30),
      soorten.length === CATEGORIEEN.length ? '' : soorten.join('|'), levering,
      adressen(i.adres), tekst(i.boodschap, 'boodschap', 600, false), keuze(i.kleur, 'de kleur', KLEUREN), logo(i.logo),
      i.doneren ? 1 : 0, keuze(i.geen_keuze, 'wat er gebeurt zonder keuze', ['standaard', 'niets'])];
  };
  // De werkgever ziet wie klaar is, nooit wat iemand koos of het thuisadres. De persoonlijke link kan hij
  // doorsturen zolang iemand nog niet begonnen is; daarna verdwijnt hij, want met die link open je het pakket.
  const factuurkop = 'f.id,f.nummer,f.soort,f.datum,f.vervalt,f.ex,f.incl,f.betaald,f.voorschot,f.aftrek,EXISTS (SELECT 1 FROM facturen c WHERE c.van=f.id) gecrediteerd';
  const facturenVan = (actie) => db.all(`SELECT ${factuurkop} FROM facturen f WHERE f.actie_id=? ORDER BY f.id`, [actie]);
  const actieDetail = ({ offerte, akkoord, ...a }) => ({
    ...a, offerte: offerte ? JSON.parse(offerte) : null, akkoord: akkoord ? JSON.parse(akkoord) : null, kosten: kosten(a), magKiezen: magKiezen(a), minimum: ctx.minimum ?? MINIMUM, perExtra: a.budget * 100 + a.inpak + (a.levering === 'bedrijf' ? 0 : a.thuis),
    facturen: facturenVan(a.id),
    bedankjes: db.all("SELECT m.naam,b.tekst FROM berichten b JOIN medewerkers m ON m.id=b.medewerker_id WHERE m.actie_id=? AND b.soort='bedankt' ORDER BY b.id DESC", [a.id]),
    medewerkers: db.all(`SELECT id,naam,email,CASE WHEN account_id IS NULL AND (email='' OR status='uitgenodigd') THEN code END code,budget,status,automatisch,pak FROM medewerkers WHERE actie_id=? ORDER BY naam COLLATE NOCASE`, [a.id]),
  });
  // Tijdens de offerte staat de lijst vast, anders klopt het bedrag niet meer waar iemand akkoord op geeft.
  const lijstOpen = (a) => { eis(['concept', 'ingediend', 'open'].includes(a.status), 'Deze actie is gesloten.', 409); eis(a.status !== 'ingediend' || !a.offerte_op, 'De offerte ligt klaar. Geef eerst akkoord of haal de actie terug naar concept.', 409); };
  const klant = (id) => db.get('SELECT naam,contact,kvk,adres,postcode,plaats,btw_id,factuur_email,telefoon FROM bedrijven WHERE id=?', [id]);
  const klantInvoer = (i) => [tekst(i.naam, 'bedrijfsnaam', 120), tekst(i.contact, 'contactpersoon', 120), kvknummer(i.kvk), tekst(i.adres, 'straat en huisnummer'), postcode(i.postcode), tekst(i.plaats, 'plaats'), btwnummer(i.btw_id, false), mailadres(i.factuur_email, false), tekst(i.telefoon, 'telefoonnummer', 30, false)];
  const bewaarKlant = (id, i) => db.run('UPDATE bedrijven SET naam=?,contact=?,kvk=?,adres=?,postcode=?,plaats=?,btw_id=?,factuur_email=?,telefoon=? WHERE id=?', [...klantInvoer(i), id]);
  const factuurDoc = (f) => { eis(f, 'Deze factuur bestaat niet.', 404); return { ...f, inhoud: JSON.parse(f.inhoud) }; };
  const bedrijf = {
    gegevens: (s) => klant(s.bedrijf),
    'gegevens.bewaren'(s, i) { bewaarKlant(s.bedrijf, i); return klant(s.bedrijf); },
    facturen: (s) => db.all(`SELECT ${factuurkop},a.naam actie FROM facturen f JOIN acties a ON a.id=f.actie_id WHERE f.bedrijf_id=? ORDER BY f.id DESC`, [s.bedrijf]),
    factuur: (s, i) => factuurDoc(db.get('SELECT * FROM facturen WHERE id=? AND bedrijf_id=?', [Number(i.id) || 0, s.bedrijf])),
    // Akkoord maakt de bestelling. We bewaren wie het deed, wanneer en met welke versie van de voorwaarden.
    'offerte.akkoord'(s, i) {
      const a = actieVan(s.bedrijf, i.id);
      eis(a.status === 'ingediend' && a.offerte_op, 'Er ligt geen offerte klaar om goed te keuren.', 409);
      const o = JSON.parse(a.offerte);
      eis(vandaag() <= o.geldig, 'Deze offerte is verlopen. Haal de actie terug naar concept, kies nieuwe datums en dien hem opnieuw in.', 409);
      const wie = tekst(i.tekenaar, 'je naam', 120);
      eis(i.voorwaarden === true && i.verwerker === true, 'Vink de voorwaarden en de verwerkersovereenkomst aan om akkoord te geven.');
      tx(() => {
        bewaarKlant(s.bedrijf, i);
        db.run("UPDATE acties SET status='open', akkoord=?, inkoopnummer=? WHERE id=?", [JSON.stringify({ naam: wie, op: stempel(), versie: VOORWAARDEN }), tekst(i.inkoopnummer, 'inkoopnummer', 60, false), a.id]);
        naarWerkgever(a, `Akkoord ontvangen: ${a.naam}`, `Je gaf akkoord op offerte ${o.nummer}. ${vandaag() < a.start ? `Je team krijgt op ${netjes(a.start)} de uitnodiging.` : 'Je team krijgt nu de uitnodiging.'} De voortgang volg je hier: ${ctx.adres || ''}/#actie-${a.id}`);
        if (o.voorschot > 0) maakVoorschot(actieVan(s.bedrijf, a.id), o);
        meldBeheer('Offerte akkoord', `${s.naam} gaf akkoord op offerte ${o.nummer} voor ${a.naam}.`);
        nodigUit({ ...a, status: 'open', bedrijf: s.naam });
      });
      return actieDetail(actieVan(s.bedrijf, a.id));
    },
    'actie.terughalen'(s, i) {
      const a = actieVan(s.bedrijf, i.id);
      eis(a.status === 'ingediend', 'Deze actie kun je niet meer terughalen.', 409);
      db.run("UPDATE acties SET status='concept', offerte_op=NULL, offerte='' WHERE id=?", [a.id]);
      return actieDetail(actieVan(s.bedrijf, a.id));
    },
    acties: (s) => db.all('SELECT * FROM acties WHERE bedrijf_id=? ORDER BY id DESC', [s.bedrijf]).map(({ offerte, akkoord, logo: _, ...a }) => ({ ...a, kosten: kosten(a) })),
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
      eis(!facturenVan(a.id).length, 'Bij deze actie horen facturen. Die moeten we bewaren, dus de actie blijft staan.', 409);
      db.run('DELETE FROM acties WHERE id=?', [a.id]);
      return { ok: true };
    },
    'actie.indienen'(s, i) {
      const a = actieVan(s.bedrijf, i.id);
      eis(a.status === 'concept', 'Deze actie is al ingediend.', 409);
      planning(a.start, a.deadline, a.bezorgd);
      const min = ctx.minimum ?? MINIMUM;
      eis(kosten(a).aantal >= min, `Voeg eerst minstens ${min} medewerkers toe.`);
      db.run("UPDATE acties SET status='ingediend', offerte_op=NULL, offerte='' WHERE id=?", [a.id]);
      meldBeheer('Actie ingediend', `${s.naam} vraagt een offerte voor ${a.naam}: ${kosten(a).aantal} pakketten van € ${a.budget}.\n\nBekijk de actie: ${ctx.adres || ''}/#magazijn`);
      return actieDetail(actieVan(s.bedrijf, a.id));
    },
    'medewerkers.toevoegen'(s, i) {
      const a = actieVan(s.bedrijf, i.id);
      lijstOpen(a);
      const regels = tekst(i.lijst, 'minstens één medewerker', 200000).split(/\r?\n/).map((r) => r.trim()).filter(Boolean);
      const nieuw = regels.map((r, n) => {
        const d = r.split(/[,;\t]/).map((x) => x.trim());
        eis(d[0] && d[0].length <= 120 && !d[0].includes('@'), `Regel ${n + 1}: begin met een naam, dan een komma en het e-mailadres.`);
        const budget = d[2] ? Number(d[2].replace(/^€\s*/, '')) : null;
        eis(budget === null || (Number.isInteger(budget) && budget >= BUDGET[0] && budget <= BUDGET[1] && budget % VAKJE === 0), `Regel ${n + 1}: het budget moet deelbaar zijn door ${VAKJE}, van ${BUDGET[0]} tot en met ${BUDGET[1]}.`);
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
      db.run('UPDATE medewerkers SET budget=? WHERE id=?', [i.budget === '' || i.budget === null ? null : heleVakjes(i.budget, 'Budget', ...BUDGET), m.id]);
      return actieDetail(a);
    },
    'medewerker.verwijderen'(s, i) {
      const a = actieVan(s.bedrijf, i.id);
      lijstOpen(a);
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

  const zetPak = (id, pak) => {
    const m = db.get('SELECT m.*, a.bezorgd FROM medewerkers m JOIN acties a ON a.id=m.actie_id WHERE m.id=?', [id]);
    db.run('UPDATE medewerkers SET pak=? WHERE id=?', [pak, id]);
    if (pak === 'verzonden' && m.pak !== 'verzonden') mail(m.email, 'Je pakket is onderweg', `Hallo ${m.naam},\n\nJe pakket is verzonden en komt uiterlijk ${netjes(m.bezorgd)} aan, ${m.levering === 'thuis' ? 'bij je thuis' : `op ${m.vestiging || 'je werk'}`}. Klopt er iets niet? Meld het via ${link(m)}`);
  };

  const inkooplijst = () => db.all(`SELECT p.id,p.merk,p.naam,p.vraag,p.leverancier,p.eenheid,p.plank,p.inkoop,p.soort,p.bron,p.winkelprijs,p.gecheckt,SUM(k.aantal) nodig
      FROM keuzes k JOIN medewerkers m ON m.id=k.medewerker_id JOIN acties a ON a.id=m.actie_id JOIN producten p ON p.id=k.product_id
      WHERE a.status='gesloten' AND NOT ${VOORSCHOT_OPEN} GROUP BY p.id ORDER BY p.leverancier,p.naam`)
    .map((r) => { const bestel = Math.ceil(Math.max(0, r.nodig - r.plank) / r.eenheid) * r.eenheid; return { ...r, bestel, bedrag: bestel * r.inkoop, bronnen: bronnenVan(r.bron), antwoorden: !r.vraag && r.soort !== KAART ? [] : db.all(`SELECT m.id medewerker,m.naam,k.aantal,k.munten,k.opmerking FROM keuzes k JOIN medewerkers m ON m.id=k.medewerker_id JOIN acties a ON a.id=m.actie_id WHERE a.status='gesloten' AND NOT ${VOORSCHOT_OPEN} AND k.product_id=? ORDER BY m.naam`, [r.id]) }; });
  // Eén doorlopende reeks per jaar, zonder gaten: een nummer ontstaat pas als de factuur echt wordt opgeslagen.
  const factuurOpslaan = (a, soort, van, ex, incl, inhoud, vervalt, { voorschot = 0, aftrek = 0 } = {}) => tx(() => {
    const j = vandaag().slice(0, 4), n = db.get("SELECT COALESCE(MAX(CAST(SUBSTR(nummer,6) AS INTEGER)),0)+1 n FROM facturen WHERE nummer LIKE ?", [`${j}-%`]).n, nummer = `${j}-${String(n).padStart(4, '0')}`;
    db.run('INSERT INTO facturen (nummer,soort,actie_id,bedrijf_id,van,datum,vervalt,ex,incl,inhoud,voorschot,aftrek) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)', [nummer, soort, a.id, a.bedrijf_id, van?.id ?? null, vandaag(), vervalt, ex, incl, JSON.stringify(inhoud), voorschot, aftrek]);
    const id = db.get('SELECT last_insert_rowid() id').id;
    const kijk = `${ctx.adres || ''}/#factuur-${id}`, betaal = `Betaal uiterlijk ${netjes(vervalt)} op ${inhoud.verkoper.iban} onder vermelding van ${nummer}.`, rest = incl - aftrek;
    if (soort === 'credit') naarWerkgever(a, `Creditnota ${nummer}`, `Creditnota ${nummer} hoort bij ${inhoud.voorschot ? 'voorschotnota' : 'factuur'} ${van.nummer}. Bekijk hem hier: ${kijk}`, true);
    else if (voorschot) naarWerkgever(a, `Voorschotnota ${nummer}`, `Het voorschot voor ${a.naam} is ${geld(incl)}. ${betaal} Zodra het binnen is, kunnen we na de sluitdatum inkopen. Het voorschot gaat van je eindfactuur af. Daar staat ook de btw op.\n\nBekijk de voorschotnota: ${kijk}`, true);
    else naarWerkgever(a, `Factuur ${nummer}`, `De factuur voor ${a.naam} is ${geld(incl)} inclusief btw. ${aftrek ? `Je betaalde al ${geld(aftrek)} vooraf. ` : ''}${rest > 0 ? `${aftrek ? `Je betaalt nog ${geld(rest)}. ` : ''}${betaal}` : rest < 0 ? `We maken ${geld(-rest)} naar je over.` : 'Je hoeft niets meer te betalen.'}\n\nBekijk de factuur: ${kijk}`, true);
    return { id, nummer };
  });
  // Bij akkoord vragen we een deel van het hoogste bedrag vooraf. Wat er gekozen wordt staat dan nog niet vast, dus de btw komt pas op de eindfactuur.
  const maakVoorschot = (a, o) => factuurOpslaan(a, 'factuur', null, o.voorschot, o.voorschot, { verkoper: gegevens(), koper: klant(a.bedrijf_id), actie: a.naam, bezorgd: a.bezorgd, inkoopnummer: a.inkoopnummer, offerte: o.nummer, voorschot: true,
    regels: [{ wat: `Voorschot, ${o.voorschotdeel}% van het hoogste bedrag op de offerte`, aantal: 1, ex: o.voorschot, btw: 0 }], btw9: 0, btw21: 0 }, [plusDagen(vandaag(), gegevens().termijn), a.deadline].sort()[0], { voorschot: 1 });
  const crediteer = (f, reden) => { const d = JSON.parse(f.inhoud);
    return factuurOpslaan(actieBeheer(f.actie_id), 'credit', f, -f.ex, -f.incl, { ...d, verkoper: gegevens(), reden, bij: f.nummer, regels: d.regels.map((r) => ({ ...r, ex: -r.ex })), btw9: -d.btw9, btw21: -d.btw21, ...(d.aftrek ? { aftrek: -d.aftrek } : {}) }, vandaag(), { aftrek: -f.aftrek }); };
  const lijstje = (v) => tekst(v, 'dieet', 200, false).toLowerCase().split(',').map((x) => x.trim()).filter(Boolean).join(',');
  const productInvoer = (i) => {
    const van = getal(i.van, 'Leeftijd vanaf', 0, 99), tot = getal(i.tot, 'Leeftijd tot', 0, 99); eis(van <= tot, 'De eerste leeftijd moet lager zijn dan de tweede.');
    const opties = tekst(i.opties, 'keuzes', 400, false).split(/[|,]/).map((x) => x.trim()).filter(Boolean);
    const p = { merk: tekst(i.merk, 'merk', 80, false) || 'Ongemerkt', naam: tekst(i.naam, 'naam', 120), categorie: keuze(i.categorie, 'de soort', CATEGORIEEN), groep: tekst(i.groep, 'groep', 80), omschrijving: tekst(i.omschrijving, 'omschrijving', 600),
      munten: heleVakjes(i.munten, 'De prijs', VAKJE, 1000), inkoop: getal(i.inkoop, 'Inkoop in centen', 0, 1e6), btw: keuze(Number(i.btw), 'het btw-tarief', [0, 9, 21]), ruimte: getal(i.ruimte, 'Ruimte in de doos', 1, 100), leverancier: tekst(i.leverancier, 'leverancier', 120), eenheid: getal(i.eenheid, 'Per verpakking', 1, 10000),
      plank: getal(i.plank, 'Op voorraad', 0, 1e6), maximaal: i.maximaal === '' || i.maximaal === null || i.maximaal === undefined ? null : getal(i.maximaal, 'Oplage', 0, 1e6), van, tot, zoek: tekst(i.zoek, 'zoekwoorden', 400, false).toLowerCase(), vraag: tekst(i.vraag, 'vraag', 120, !!opties.length), opties: opties.join('|'), labels: lijstje(i.labels),
      inhoud: tekst(i.inhoud, 'inhoud', 200, false), ingredienten: tekst(i.ingredienten, 'ingrediënten', 3000, false), allergenen: tekst(i.allergenen, 'allergenen', 500, false), voeding: tekst(i.voeding, 'voedingswaarde', 1000, false), bewaren: tekst(i.bewaren, 'bewaaradvies', 300, false), fabrikant: tekst(i.fabrikant, 'fabrikant', 400, false), waarschuwing: tekst(i.waarschuwing, 'waarschuwing', 600, false),
      bron: tekst(i.bron, 'bron', 600, false), winkelprijs: getal(i.winkelprijs || 0, 'Winkelprijs in centen', 0, 1e6), gecheckt: i.gecheckt ? datum(i.gecheckt, 'dag van de prijscontrole') : '',
      actief: i.actief ? 1 : 0, gecontroleerd: i.gecontroleerd ? 1 : 0 };
    eis(p.bron.split(/\s+/).every((d) => !d || BRONNEN[d.replace(/^\d+\*/, '')] || /^https:\/\/[^\s"'<>]+$/.test(d)), 'Vul als bron een link in die begint met https://.');
    const laagst = p.btw === 0 ? Math.ceil(p.inkoop / (VAKJE * 100)) : vakjesVoor(p.inkoop); eis(p.munten >= laagst * VAKJE, `Met deze inkoop moet dit product minstens ${vakjes(laagst * VAKJE)} kosten, anders leggen we erop toe.`);
    const mis = p.gecontroleerd ? ontbreekt(p) : []; eis(!mis.length, `Als gecontroleerd bewaren kan nog niet. Vul eerst in: ${mis.join(', ')}.`);
    return p;
  };
  const fotoOpslaan = (id, v) => { const b = beeld(v, 'foto'); if (b) { db.run('INSERT INTO fotos VALUES (?,?) ON CONFLICT(product_id) DO UPDATE SET data=excluded.data', [id, b]); db.run('UPDATE producten SET foto_v=foto_v+1 WHERE id=?', [id]); } };
  const metBron = (id) => { const p = db.get('SELECT * FROM producten WHERE id=?', [id]); return { ...p, bronnen: bronnenVan(p.bron) }; };
  const beheer = {
    // Een eigen wens die niet te koop is, wordt een cadeaukaart met dezelfde waarde. De medewerker krijgt daar bericht van.
    'wens.kaart'(_, i) {
      const k = db.get("SELECT k.*,m.naam,m.email,m.actie_id FROM keuzes k JOIN medewerkers m ON m.id=k.medewerker_id JOIN acties a ON a.id=m.actie_id JOIN producten p ON p.id=k.product_id WHERE k.medewerker_id=? AND p.soort=? AND a.status='gesloten'", [Number(i.medewerker) || 0, WENS]);
      const kaart = db.get('SELECT * FROM producten WHERE soort=? AND actief=1', [KAART]); eis(k && kaart, 'Deze wens kun je nu niet omzetten.', 409);
      tx(() => {
        db.run('DELETE FROM keuzes WHERE medewerker_id=? AND product_id=?', [k.medewerker_id, k.product_id]);
        db.run('INSERT INTO keuzes (medewerker_id,product_id,aantal,munten) VALUES (?,?,?,?) ON CONFLICT(medewerker_id,product_id) DO UPDATE SET aantal=aantal+excluded.aantal', [k.medewerker_id, kaart.id, k.aantal, kaart.munten]);
        mail(k.email, 'Je wens is een cadeaukaart geworden', `Hallo ${k.naam},\n\nWat je zelf uitzocht, konden we niet voor je krijgen: ${k.opmerking}\n\nDaarom zit er een cadeaukaart van € ${k.aantal * k.munten} in je pakket. Zo kun je het zelf nog kopen of iets anders kiezen.`);
      });
      return beheer.inkoop();
    },
    overzicht: () => ({
      acties: db.all(`SELECT a.*, b.naam bedrijf, b.contact, b.kvk FROM acties a JOIN bedrijven b ON b.id=a.bedrijf_id WHERE a.status<>'concept' ORDER BY a.deadline`)
        .map((a) => {
          const inkoop = db.get(`SELECT COALESCE(SUM(k.aantal*p.inkoop),0) n FROM keuzes k JOIN medewerkers m ON m.id=k.medewerker_id JOIN producten p ON p.id=k.product_id WHERE m.actie_id=? AND m.status='klaar'`, [a.id]).n;
          return { ...a, logo: '', offerte: a.offerte ? JSON.parse(a.offerte) : null, akkoord: a.akkoord ? JSON.parse(a.akkoord) : null, facturen: facturenVan(a.id), kosten: kosten(a), inkoop, ingepakt: db.get("SELECT COUNT(*) n FROM medewerkers WHERE actie_id=? AND pak<>'wacht'", [a.id]).n };
        }),
      ongecontroleerd: db.get('SELECT COUNT(*) n FROM producten WHERE actief=1 AND gecontroleerd=0').n,
      aanvragen: db.all('SELECT * FROM aanvragen ORDER BY afgehandeld, id DESC'),
      wensen: db.all('SELECT * FROM wensen ORDER BY aantal DESC, laatst DESC LIMIT 50'),
      problemen: db.all("SELECT b.*,m.naam,m.email,c.naam bedrijf FROM berichten b JOIN medewerkers m ON m.id=b.medewerker_id JOIN acties a ON a.id=m.actie_id JOIN bedrijven c ON c.id=a.bedrijf_id WHERE b.soort='probleem' ORDER BY b.afgehandeld, b.id DESC"),
      mails: { ...db.get('SELECT COUNT(*) totaal, COALESCE(SUM(verstuurd IS NULL AND pogingen<5),0) wacht, COALESCE(SUM(verstuurd IS NULL AND pogingen>=5),0) mislukt FROM mails'), aan: ctx.mailAan !== false },
      start: [['Bedrijfsgegevens invullen', gegevens().compleet, 'instellingen'], ['E-mailadres voor meldingen kiezen', !!instellingen().meldmail, 'instellingen'], ['Mail aansluiten', ctx.mailAan !== false, 'instellingen'], ['Voorwaarden en privacytekst laten nakijken', gegevens().jurist, 'instellingen'], ['Alleen gecontroleerde producten tonen', strikt(), 'instellingen']],
    }),
    'offerte.sturen'(_, i) {
      const a = actieBeheer(i.id), g = gegevens();
      eis(a.status === 'ingediend' && !a.offerte_op, 'Voor deze actie kun je nu geen offerte sturen.', 409);
      eis(g.compleet, 'Vul eerst je bedrijfsgegevens in bij Instellingen. Die moeten op de offerte staan.', 409);
      eis(a.deadline > vandaag(), 'De sluitdatum is al voorbij. Stuur de actie terug en spreek een nieuwe datum af.', 409);
      const k = kosten(a), geldig = [plusDagen(vandaag(), 14), plusDagen(a.deadline, -1)].sort()[0];
      const o = { nummer: `O${vandaag().slice(0, 4)}-${String(a.id).padStart(4, '0')}`, datum: vandaag(), geldig, verkoper: g, koper: klant(a.bedrijf_id), naam: a.naam, aantal: k.aantal, budget: a.budget, inpak: a.inpak, thuis: a.thuis, levering: a.levering, start: a.start, deadline: a.deadline, bezorgd: a.bezorgd, budgetten: k.maximaal - k.aantal * (a.inpak + (a.levering === 'bedrijf' ? 0 : a.thuis)), maximaal: k.maximaal, voorschotdeel: g.voorschot, voorschot: Math.round(k.maximaal * g.voorschot / 100) };
      tx(() => {
        db.run('UPDATE acties SET offerte_op=?, offerte=? WHERE id=?', [stempel(), JSON.stringify(o), a.id]);
        naarWerkgever(a, `Je offerte voor ${a.naam}`, `Offerte ${o.nummer} staat klaar: ${o.aantal} pakketten, hoogstens ${geld(o.maximaal)} exclusief btw.${o.voorschot > 0 ? ` Na je akkoord betaal je ${geld(o.voorschot)} vooraf.` : ''} Je kunt akkoord geven tot en met ${netjes(geldig)}.\n\nBekijk de offerte en geef akkoord: ${ctx.adres || ''}/#actie-${a.id}`);
      });
      return { ok: true };
    },
    'actie.terugsturen'(_, i) {
      const a = actieBeheer(i.id), reden = tekst(i.reden, 'wat er moet veranderen', 600);
      eis(a.status === 'ingediend', 'Deze actie wacht niet op een offerte.', 409);
      tx(() => { db.run("UPDATE acties SET status='concept', offerte_op=NULL, offerte='' WHERE id=?", [a.id]); naarWerkgever(a, `Nog even kijken naar ${a.naam}`, `We hebben je actie teruggezet naar concept. ${reden}\n\nPas hem aan en dien hem opnieuw in: ${ctx.adres || ''}/#actie-${a.id}`); });
      return { ok: true };
    },
    // Gaat een lopende actie niet door, dan krijgt iedereen die al een uitnodiging had bericht.
    'actie.annuleren'(_, i) {
      const a = actieBeheer(i.id), reden = tekst(i.reden, 'de reden', 600); eis(a.status === 'open', 'Annuleren kan alleen zolang er gekozen wordt.', 409);
      tx(() => {
        for (const m of db.all('SELECT * FROM medewerkers WHERE actie_id=? AND genodigd=1', [a.id])) mail(m.email, `Het pakket van ${a.bedrijf} gaat niet door`, `Hallo ${m.naam},\n\n${a.bedrijf} heeft de actie ${a.naam} gestopt. Je link werkt niet meer. Heb je vragen? Stel ze aan je werkgever.`);
        db.run('DELETE FROM keuzes WHERE medewerker_id IN (SELECT id FROM medewerkers WHERE actie_id=?)', [a.id]);
        db.run("UPDATE medewerkers SET status='uitgenodigd', genodigd=0, adres='', doneer=0 WHERE actie_id=?", [a.id]);
        db.run("UPDATE acties SET status='concept', offerte_op=NULL, offerte='', akkoord='', herinnerd=0 WHERE id=?", [a.id]);
        const vooraf = facturenVan(a.id).filter((f) => f.voorschot && !f.gecrediteerd);
        for (const f of vooraf) crediteer(db.get('SELECT * FROM facturen WHERE id=?', [f.id]), 'De actie is geannuleerd');
        naarWerkgever(a, `${a.naam} is geannuleerd`, `We hebben je actie gestopt. ${reden}\n\nJe betaalt niets.${vooraf.some((f) => f.betaald) ? ' Het voorschot dat je al betaalde, maken we over.' : ''} De actie staat weer als concept in je account: ${ctx.adres || ''}/#actie-${a.id}`);
      });
      return { ok: true };
    },
    'actie.sluiten'(_, i) {
      const a = actieBeheer(i.id);
      eis(a.status === 'open', 'Deze actie is niet open.', 409);
      sluit(a);
      return { ok: true };
    },
    facturen: () => db.all(`SELECT ${factuurkop},a.naam actie,b.naam bedrijf FROM facturen f JOIN acties a ON a.id=f.actie_id JOIN bedrijven b ON b.id=f.bedrijf_id ORDER BY f.id DESC`),
    factuur: (_, i) => factuurDoc(db.get('SELECT * FROM facturen WHERE id=?', [Number(i.id) || 0])),
    'factuur.maken'(_, i) {
      const a = actieBeheer(i.id), g = gegevens(), b = klant(a.bedrijf_id);
      eis(['gesloten', 'ingekocht', 'afgerond'].includes(a.status), 'Een factuur maken kan zodra de keuzetijd voorbij is.', 409);
      eis(g.compleet, 'Vul eerst je bedrijfsgegevens in bij Instellingen. Die moeten op de factuur staan.', 409);
      eis(b.adres, 'Het factuuradres van dit bedrijf ontbreekt nog.', 409);
      eis(!db.get("SELECT 1 x FROM facturen f WHERE actie_id=? AND soort='factuur' AND voorschot=0 AND NOT EXISTS (SELECT 1 FROM facturen c WHERE c.van=f.id)", [a.id]), 'Voor deze actie is al een factuur gemaakt.', 409);
      const k = kosten(a); eis(k.ex > 0, 'Er is niets om te factureren: niemand koos een pakket. Is er een voorschot, crediteer dat dan bij Facturen.', 409);
      const vooraf = facturenVan(a.id).filter((f) => f.voorschot && !f.gecrediteerd), aftrek = vooraf.reduce((n, f) => n + f.incl, 0);
      eis(vooraf.every((f) => f.betaald), 'Het voorschot staat nog open. Zet het bij Facturen op betaald, of crediteer het.', 409);
      const regels = [['Levensmiddelen, boeken en planten, gekozen door medewerkers', k.stuks[9], k.laag, 9], ['Overige producten, gekozen door medewerkers', k.stuks[21], k.hoog, 21], ['Inpakken per pakket', k.dozen, k.inpak, 21], ['Bezorgen aan huis per pakket', k.thuis, k.bezorg, 21],
        ['Cadeaukaarten, btw bij besteding', k.stuks[0], k.kaarten, 0], ['Gift aan de voedselbank namens medewerkers', 1, k.donatie, 0]].filter((x) => x[2] > 0).map(([wat, aantal, ex, btw]) => ({ wat, aantal, ex, btw }));
      return factuurOpslaan(a, 'factuur', null, k.ex, k.incl, { verkoper: g, koper: b, actie: a.naam, bezorgd: a.bezorgd, inkoopnummer: a.inkoopnummer, offerte: a.offerte ? JSON.parse(a.offerte).nummer : '', regels, btw9: k.btw9, btw21: k.btw21, aftrek, voorschotnummer: vooraf.map((f) => f.nummer).join(', ') }, plusDagen(vandaag(), g.termijn), { aftrek });
    },
    'factuur.betaald'(_, i) {
      const f = db.get("SELECT * FROM facturen WHERE id=? AND soort='factuur'", [Number(i.id) || 0]); eis(f, 'Deze factuur bestaat niet.', 404);
      eis(!f.voorschot || !facturenVan(f.actie_id).some((x) => x.aftrek > 0 && !x.gecrediteerd), 'Dit voorschot is al verrekend op de eindfactuur.', 409);
      db.run('UPDATE facturen SET betaald=? WHERE id=?', [f.betaald ? null : vandaag(), f.id]);
      return { ok: true };
    },
    'factuur.crediteren'(_, i) {
      const f = db.get("SELECT * FROM facturen WHERE id=? AND soort='factuur'", [Number(i.id) || 0]); eis(f, 'Deze factuur bestaat niet.', 404);
      eis(!db.get('SELECT 1 x FROM facturen WHERE van=?', [f.id]), 'Voor deze factuur is al een creditnota gemaakt.', 409);
      eis(!f.voorschot || !facturenVan(f.actie_id).some((x) => x.aftrek > 0 && !x.gecrediteerd), 'Dit voorschot is al verrekend. Crediteer eerst de eindfactuur.', 409);
      return crediteer(f, tekst(i.reden, 'reden', 300));
    },
    // Alleen aan wie en waarover. De tekst laten we weg, want daar kan een persoonlijke link in staan.
    mails: () => ({ aan: ctx.mailAan !== false, lijst: db.all('SELECT id,aan,onderwerp,verstuurd,pogingen,aangemaakt FROM mails ORDER BY id DESC LIMIT 200') }),
    'mail.opnieuw'(_, i) { db.run('UPDATE mails SET pogingen=0 WHERE id=? AND verstuurd IS NULL', [Number(i.id) || 0]); return { ok: true }; },
    instellingen,
    'instellingen.bewaren'(_, i) {
      const n = { naam: tekst(i.naam, 'naam zoals bij de KVK', 120), adres: tekst(i.adres, 'straat en huisnummer'), postcode: postcode(i.postcode), plaats: tekst(i.plaats, 'plaats'), kvk: kvknummer(i.kvk), btw_id: btwnummer(i.btw_id, true), iban: ibannummer(i.iban),
        email: mailadres(i.email), telefoon: tekst(i.telefoon, 'telefoonnummer', 30), termijn: String(getal(i.termijn, 'Betaaltermijn', 7, 60)), voorschot: String(getal(i.voorschot ?? instellingen().voorschot, 'Vooraf betalen', 0, 100)), meldmail: mailadres(i.meldmail, false), gecontroleerd: i.gecontroleerd ? '1' : '', jurist: i.jurist ? '1' : '', hosting: tekst(i.hosting, 'hostingbedrijf', 120, false), vervoerder: tekst(i.vervoerder, 'vervoerder', 120, false) };
      tx(() => { for (const [k, w] of Object.entries(n)) db.run('INSERT INTO instellingen VALUES (?,?) ON CONFLICT(sleutel) DO UPDATE SET waarde=excluded.waarde', [k, w]); });
      return instellingen();
    },
    inkoop: () => ({ regels: inkooplijst(), acties: db.all(`SELECT a.id,a.naam,b.naam bedrijf FROM acties a JOIN bedrijven b ON b.id=a.bedrijf_id WHERE a.status='gesloten' AND NOT ${VOORSCHOT_OPEN}`),
      wacht: db.all(`SELECT a.id,a.naam,b.naam bedrijf FROM acties a JOIN bedrijven b ON b.id=a.bedrijf_id WHERE a.status='gesloten' AND ${VOORSCHOT_OPEN}`) }),
    // De beheerder bevestigt precies de acties die op het scherm stonden.
    'inkoop.ontvangen'(_, i) {
      const nuGesloten = db.all(`SELECT a.id FROM acties a WHERE a.status='gesloten' AND NOT ${VOORSCHOT_OPEN}`).map((a) => a.id);
      eis(nuGesloten.length, 'Er staat niets op de inkooplijst.', 409);
      eis(Array.isArray(i.acties) && nuGesloten.length === i.acties.length && nuGesloten.every((x) => i.acties.includes(x)),
        'De inkooplijst is intussen veranderd. Bekijk hem opnieuw.', 409);
      tx(() => {
        for (const r of inkooplijst()) db.run('UPDATE producten SET plank=? WHERE id=?', [r.plank + r.bestel - r.nodig, r.id]);
        db.run(`UPDATE acties SET status='ingekocht' WHERE id IN (${nuGesloten.map(() => '?')})`, nuGesloten);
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
        items: db.all('SELECT p.id,p.foto_v,p.merk,p.naam,k.aantal,k.opmerking FROM keuzes k JOIN producten p ON p.id=k.product_id WHERE k.medewerker_id=? ORDER BY p.ruimte DESC', [m.id]) })) };
    },
    'pak.zetten'(_, i) {
      const pak = keuze(i.pak, 'status', ['wacht', 'ingepakt', 'verzonden']);
      const m = db.get('SELECT m.id,m.actie_id,a.status FROM medewerkers m JOIN acties a ON a.id=m.actie_id WHERE m.id=?', [Number(i.medewerker) || 0]);
      eis(m && ['ingekocht', 'afgerond'].includes(m.status), 'Deze doos kan nu niet worden ingepakt.', 409);
      zetPak(m.id, pak);
      const rest = db.get("SELECT COUNT(*) n FROM medewerkers WHERE actie_id=? AND pak<>'verzonden'", [m.actie_id]).n;
      db.run('UPDATE acties SET status=? WHERE id=?', [rest ? 'ingekocht' : 'afgerond', m.actie_id]);
      return beheer.paklijst(_, { id: m.actie_id });
    },
    'pak.verzenden'(_, i) {
      const a = actieBeheer(i.id); eis(a.status === 'ingekocht', 'Voor deze actie valt niets te verzenden.', 409);
      const l = db.all("SELECT id FROM medewerkers WHERE actie_id=? AND pak='ingepakt'", [a.id]); eis(l.length, 'Er staat nog geen ingepakt pakket klaar.', 409);
      tx(() => {
        for (const m of l) zetPak(m.id, 'verzonden');
        if (!db.get("SELECT 1 x FROM medewerkers WHERE actie_id=? AND pak<>'verzonden'", [a.id])) db.run("UPDATE acties SET status='afgerond' WHERE id=?", [a.id]);
      });
      return beheer.paklijst(_, { id: a.id });
    },
    producten: () => db.all('SELECT * FROM producten ORDER BY volgorde').map((p) => ({ ...p, bronnen: bronnenVan(p.bron) })),
    'product.wijzigen'(_, i) {
      const id = String(i.id), p = productInvoer(i), k = Object.keys(p);
      eis(db.get('SELECT 1 x FROM producten WHERE id=?', [id]), 'Dit product bestaat niet.', 404);
      tx(() => { db.run(`UPDATE producten SET ${k.map((x) => x + '=?')} WHERE id=?`, [...Object.values(p), id]); fotoOpslaan(id, i.foto); });
      return metBron(id);
    },
    'product.maken'(_, i) {
      const p = productInvoer(i); eis(i.foto, 'Kies een foto van het product.');
      const id = `${p.naam.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40)}-${nieuweCode().slice(0, 4).toLowerCase()}`;
      const rij = { id, ...p, volgorde: db.get('SELECT COALESCE(MAX(volgorde),0)+1 n FROM producten').n }, k = Object.keys(rij);
      tx(() => { db.run(`INSERT INTO producten (${k}) VALUES (${k.map(() => '?')})`, Object.values(rij)); fotoOpslaan(id, i.foto); });
      return metBron(id);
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
      const grens = new Date(nu() - dagen * DAG).toISOString().slice(0, 10), jaar = new Date(nu() - 365 * DAG).toISOString().slice(0, 10);
      // Na een jaar blijft er geen naam of e-mailadres over. De factuur heeft die niet nodig.
      db.run("DELETE FROM berichten WHERE medewerker_id IN (SELECT m.id FROM medewerkers m JOIN acties a ON a.id=m.actie_id WHERE a.status='afgerond' AND a.deadline<?)", [jaar]);
      db.run("UPDATE medewerkers SET naam='Oud-deelnemer', email='', vestiging='', account_id=NULL WHERE naam<>'Oud-deelnemer' AND actie_id IN (SELECT id FROM acties WHERE status='afgerond' AND deadline<?)", [jaar]);
      db.run('DELETE FROM aanvragen WHERE aangemaakt<?', [jaar]);
      db.run("UPDATE medewerkers SET adres='' WHERE adres<>'' AND actie_id IN (SELECT id FROM acties WHERE status='afgerond' AND deadline<?)", [grens]);
      db.run('DELETE FROM mails WHERE aangemaakt<?', [grens]);
    },
    wachtendeMails: () => db.all('SELECT * FROM mails WHERE verstuurd IS NULL AND pogingen<5 ORDER BY id LIMIT 20'),
    mailKlaar: (id, gelukt) => db.run('UPDATE mails SET pogingen=pogingen+1, verstuurd=? WHERE id=?', [gelukt ? stempel() : null, id]),
    vandaag,
    foto: (id) => db.get('SELECT data FROM fotos WHERE product_id=?', [String(id)])?.data,
    mails: () => db.all('SELECT * FROM mails ORDER BY id DESC'), // alleen voor de demo en tests
    // Alleen voor voorbeelden en tests; niet bereikbaar via roep().
    codes: (actie) => db.all('SELECT naam,code FROM medewerkers WHERE actie_id=? ORDER BY naam COLLATE NOCASE', [actie]),
  };
}
