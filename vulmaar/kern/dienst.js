import { SCHEMA } from './schema.js';
import { PRODUCTEN } from './producten.js';

export const RUIMTE = 24;               // zoveel vakjes past er in één doos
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
const datum = (v) => {
  const s = tekst(v, 'deadline', 10);
  const d = new Date(`${s}T12:00:00Z`);
  eis(/^\d{4}-\d\d-\d\d$/.test(s) && !isNaN(d) && d.toISOString().startsWith(s), 'Deze datum klopt niet.');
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
  if (!db.get('SELECT 1 x FROM producten')) {
    for (const p of PRODUCTEN) {
      const k = Object.keys(p);
      db.run(`INSERT INTO producten (${k}) VALUES (${k.map(() => '?')})`, Object.values(p));
    }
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
  const PUBLIEK = 'id,naam,categorie,omschrijving,munten,ruimte,allergenen,ingredienten,labels,tekening';
  // Alleen bevestigde dozen tellen mee voor een beperkte oplage.
  const over = (p, behalve = 0) => p.maximaal === null ? null : Math.max(0, p.maximaal - db.get(
    `SELECT COALESCE(SUM(k.aantal),0) n FROM keuzes k JOIN medewerkers m ON m.id=k.medewerker_id
     WHERE k.product_id=? AND m.status='klaar' AND m.id<>?`, [p.id, behalve]).n);
  const assortiment = (behalve) => db.all(`SELECT ${PUBLIEK},maximaal FROM producten WHERE actief=1 ORDER BY volgorde`)
    .map(({ maximaal, ...p }) => ({ ...p, over: over({ id: p.id, maximaal }, behalve) }));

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
    const per = { 9: 0, 21: 0 };
    for (const r of db.all(`SELECT p.btw, SUM(k.aantal*k.munten) munten FROM keuzes k JOIN medewerkers m ON m.id=k.medewerker_id
      JOIN producten p ON p.id=k.product_id WHERE m.actie_id=? AND m.status='klaar' GROUP BY p.btw`, [actie.id])) per[r.btw] = r.munten * 100;
    const donatie = db.get(`SELECT COALESCE(SUM(? - COALESCE((SELECT SUM(aantal*munten) FROM keuzes WHERE medewerker_id=m.id),0)),0) n
      FROM medewerkers m WHERE actie_id=? AND status='klaar' AND doneer=1`, [actie.budget, actie.id]).n * 100;
    const dozen = m.dozen || 0, thuis = m.thuis || 0;
    const inpak = dozen * actie.inpak, bezorg = thuis * actie.thuis;
    const btw9 = Math.round(per[9] * 0.09), btw21 = Math.round((per[21] + inpak + bezorg) * 0.21);
    const ex = per[9] + per[21] + inpak + bezorg + donatie;
    const maxPer = actie.budget * 100 + actie.inpak + (actie.levering === 'bedrijf' ? 0 : actie.thuis);
    return { aantal: m.aantal, klaar: m.klaar || 0, dozen, thuis, laag: per[9], hoog: per[21], inpak, bezorg, donatie, btw9, btw21,
      ex, incl: ex + btw9 + btw21, maximaal: maxPer * m.aantal };
  };

  const vulStandaard = (medewerker, budget) => {
    let munten = budget, plek = RUIMTE;
    for (const p of db.all('SELECT * FROM producten WHERE standaard>0 AND actief=1 ORDER BY standaard')) {
      const rest = over(p, medewerker);
      if (p.munten <= munten && p.ruimte <= plek && (rest === null || rest > 0)) {
        db.run('INSERT INTO keuzes VALUES (?,?,1,?)', [medewerker, p.id, p.munten]);
        munten -= p.munten; plek -= p.ruimte;
      }
    }
  };
  const sluit = (actie) => tx(() => {
    for (const m of db.all("SELECT id FROM medewerkers WHERE actie_id=? AND status<>'klaar'", [actie.id])) {
      db.run('DELETE FROM keuzes WHERE medewerker_id=?', [m.id]);
      if (actie.geen_keuze === 'standaard') vulStandaard(m.id, actie.budget);
      // Zonder zelf ingevuld adres gaat de doos altijd naar het bedrijf.
      db.run("UPDATE medewerkers SET status='klaar', automatisch=1, levering='bedrijf', adres='', doneer=0 WHERE id=?", [m.id]);
    }
    db.run("UPDATE acties SET status='gesloten' WHERE id=?", [actie.id]);
  });

  const uitnodiging = (actie, bedrijf, m) => mail(m.email, `${bedrijf} heeft een lege doos voor je`,
    `Hallo ${m.naam},\n\n${bedrijf} geeft je ${actie.budget} munten om je eigen pakket te vullen.\n` +
    (actie.boodschap ? `\n"${actie.boodschap}"\n` : '') +
    `\nVul je doos: ${ctx.adres || ''}/#c-${m.code}\nJe code: ${m.code}\nKiezen kan tot en met ${actie.deadline}.\n\nVulmaar`);

  // --- acties per rol --------------------------------------------------------
  const open = {
    assortiment: () => ({ producten: assortiment(), ruimte: RUIMTE, tarief: TARIEF }),

    aanvraag(_, i) {
      const r = [tekst(i.naam, 'je naam'), tekst(i.bedrijf, 'bedrijfsnaam'), mailadres(i.email),
        getal(i.aantal, 'Aantal medewerkers', 1, 100000), getal(i.budget, 'Budget', 10, 500), tekst(i.bericht, 'bericht', 2000, false)];
      db.run('INSERT INTO aanvragen (naam,bedrijf,email,aantal,budget,bericht,aangemaakt) VALUES (?,?,?,?,?,?,?)', [...r, stempel()]);
      return { ok: true };
    },

    code(_, i) {
      const c = tekst(i.code, 'je code', 20).toUpperCase().replace(/[^A-Z0-9]/g, '');
      const m = db.get(`SELECT m.id FROM medewerkers m JOIN acties a ON a.id=m.actie_id
        WHERE m.code=? AND a.status NOT IN ('concept','ingediend')`, [c]);
      eis(m, 'Deze code kennen we niet. Kijk nog eens goed op je kaart of in je mail.', 401);
      return { sessie: nieuweSessie('medewerker', m.id, 30) };
    },

    inloggen(_, i) {
      const a = db.get('SELECT * FROM accounts WHERE email=?', [String(i.email ?? '').trim().toLowerCase()]);
      const goed = ctx.klopt(String(i.wachtwoord ?? '').slice(0, 200), a?.wachtwoord ?? '');
      eis(a && goed, 'Dit e-mailadres en wachtwoord horen niet bij elkaar.', 401);
      return { sessie: nieuweSessie(a.rol, a.id, 14) };
    },

    registreren(_, i) {
      const naam = tekst(i.bedrijf, 'bedrijfsnaam', 120), contact = tekst(i.naam, 'je naam', 120), email = mailadres(i.email);
      const kvk = tekst(i.kvk, 'KVK-nummer', 8);
      eis(/^\d{8}$/.test(kvk), 'Een KVK-nummer heeft acht cijfers.');
      const ww = String(i.wachtwoord ?? '');
      eis(ww.length >= 10 && ww.length <= 200, 'Kies een wachtwoord van minstens 10 tekens.');
      eis(!db.get('SELECT 1 x FROM accounts WHERE email=?', [email]), 'Met dit e-mailadres is al een account gemaakt. Log in.', 409);
      return tx(() => {
        db.run('INSERT INTO bedrijven (naam,contact,kvk,aangemaakt) VALUES (?,?,?,?)', [naam, contact, kvk, stempel()]);
        const b = db.get('SELECT last_insert_rowid() id').id;
        db.run("INSERT INTO accounts (rol,email,wachtwoord,bedrijf_id) VALUES ('bedrijf',?,?,?)", [email, ctx.hash(ww), b]);
        return { sessie: nieuweSessie('bedrijf', db.get('SELECT last_insert_rowid() id').id, 14) };
      });
    },

    ik: (s) => s ? { rol: s.rol, naam: s.naam } : { rol: null },
    uitloggen(s) { if (s) db.run('DELETE FROM sessies WHERE sleutel=?', [s.sleutel]); return { sessie: null }; },
  };

  // Een doos is te wijzigen zolang de actie open is en de deadline niet voorbij is.
  const magKiezen = (a) => a.status === 'open' && vandaag() <= a.deadline;
  const mijn = (s) => {
    const m = db.get('SELECT * FROM medewerkers WHERE id=?', [s.ref]);
    return { m, a: actieBeheer(m.actie_id) };
  };
  const doos = (s) => {
    const { m, a } = mijn(s);
    return {
      naam: m.naam, bedrijf: a.bedrijf, boodschap: a.boodschap, budget: a.budget, deadline: a.deadline, ruimte: RUIMTE,
      levering: a.levering, bedrijfsadres: a.adres, magDoneren: !!a.doneren, open: magKiezen(a), status: m.status,
      automatisch: !!m.automatisch, pak: m.pak, gekozenLevering: m.levering, plaats: m.adres ? JSON.parse(m.adres).plaats : '', doneer: !!m.doneer, // straat en postcode gaan nooit terug naar het scherm
      items: db.all('SELECT product_id id, aantal, munten FROM keuzes WHERE medewerker_id=? ORDER BY rowid', [m.id]),
      producten: assortiment(m.id),
    };
  };
  const bewaar = (m, a, items) => {
    eis(magKiezen(a), 'Kiezen kan niet meer: deze actie is gesloten.', 409);
    eis(Array.isArray(items) && items.length <= 100, 'Deze inhoud klopt niet.');
    let munten = 0, plek = 0;
    const gezien = new Set(), rijen = [];
    for (const it of items) {
      const p = db.get('SELECT * FROM producten WHERE id=? AND actief=1', [String(it?.id)]);
      eis(p, 'Een product in je doos is niet meer leverbaar. Haal het eruit en probeer het opnieuw.', 409);
      eis(!gezien.has(p.id), 'Een product staat dubbel in je doos.'); gezien.add(p.id);
      const n = getal(it.aantal, 'Aantal', 1, RUIMTE), rest = over(p, m.id);
      eis(rest === null || n <= rest, `Van ${p.naam} zijn er niet genoeg meer.`, 409);
      munten += n * p.munten; plek += n * p.ruimte; rijen.push([m.id, p.id, n, p.munten]);
    }
    eis(munten <= a.budget, `Je doos kost ${munten} munten en je hebt er ${a.budget}.`);
    eis(plek <= RUIMTE, 'Dit past niet meer in de doos.');
    db.run('DELETE FROM keuzes WHERE medewerker_id=?', [m.id]);
    for (const r of rijen) db.run('INSERT INTO keuzes VALUES (?,?,?,?)', r);
  };
  const medewerker = {
    doos,
    'doos.bewaren'(s, i) {
      const { m, a } = mijn(s);
      eis(m.status !== 'klaar', 'Je doos is al dicht. Maak hem eerst weer open.', 409);
      tx(() => { bewaar(m, a, i.items); db.run("UPDATE medewerkers SET status='bezig' WHERE id=?", [m.id]); });
      return { ok: true };
    },
    'doos.sluiten'(s, i) {
      const { m, a } = mijn(s);
      eis(m.status !== 'klaar', 'Je doos is al dicht.', 409);
      const levering = a.levering === 'keuze' ? keuze(i.levering, 'levering', ['bedrijf', 'thuis']) : a.levering;
      let adres = '';
      if (levering === 'thuis') {
        const x = i.adres ?? {};
        const pc = tekst(x.postcode, 'postcode', 10).toUpperCase().replace(/\s/g, '');
        eis(/^[1-9]\d{3}[A-Z]{2}$/.test(pc), 'Vul een Nederlandse postcode in, zoals 1234 AB.');
        adres = JSON.stringify({ straat: tekst(x.straat, 'straat en huisnummer'), postcode: `${pc.slice(0, 4)} ${pc.slice(4)}`, plaats: tekst(x.plaats, 'plaats') });
      }
      const doneer = i.doneer && a.doneren ? 1 : 0;
      tx(() => {
        bewaar(m, a, i.items);
        eis(i.items.length || doneer, 'Je doos is nog leeg.');
        db.run("UPDATE medewerkers SET status='klaar', levering=?, adres=?, doneer=? WHERE id=?", [levering, adres, doneer, m.id]);
        mail(m.email, 'Je doos is dicht', `Hallo ${m.naam},\n\nWe hebben je keuze. Wijzigen kan tot en met ${a.deadline} via ${ctx.adres || ''}/#c-${m.code}\n\nVulmaar`);
      });
      return doos(s);
    },
    'doos.openen'(s) {
      const { m, a } = mijn(s);
      eis(magKiezen(a), 'Wijzigen kan niet meer: deze actie is gesloten.', 409);
      db.run("UPDATE medewerkers SET status='bezig', adres='', doneer=0 WHERE id=?", [m.id]);
      return doos(s);
    },
  };

  const actieInvoer = (i) => {
    const levering = keuze(i.levering, 'levering', ['bedrijf', 'thuis', 'keuze']);
    const deadline = datum(i.deadline);
    eis(deadline > vandaag(), 'Kies een deadline in de toekomst.');
    return [tekst(i.naam, 'naam van de actie', 100), getal(i.budget, 'Budget', 10, 500), deadline, levering,
      tekst(i.adres, 'bezorgadres van het bedrijf', 300), tekst(i.boodschap, 'boodschap', 600, false),
      i.doneren ? 1 : 0, keuze(i.geen_keuze, 'wat er gebeurt zonder keuze', ['standaard', 'niets'])];
  };
  // De werkgever ziet wie klaar is, nooit wat iemand koos of het thuisadres. Met een code kun je
  // inloggen, dus de werkgever krijgt alleen codes van mensen zonder e-mailadres.
  const actieDetail = (a) => ({
    ...a, kosten: kosten(a), magKiezen: magKiezen(a),
    medewerkers: db.all(`SELECT id,naam,email,CASE WHEN email='' THEN code END code,status,automatisch,pak FROM medewerkers WHERE actie_id=? ORDER BY naam COLLATE NOCASE`, [a.id]),
  });
  const bedrijf = {
    acties: (s) => db.all('SELECT * FROM acties WHERE bedrijf_id=? ORDER BY id DESC', [s.bedrijf]).map((a) => ({ ...a, kosten: kosten(a) })),
    actie: (s, i) => actieDetail(actieVan(s.bedrijf, i.id)),
    'actie.maken'(s, i) {
      db.run(`INSERT INTO acties (naam,budget,deadline,levering,adres,boodschap,doneren,geen_keuze,bedrijf_id,inpak,thuis,aangemaakt)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`, [...actieInvoer(i), s.bedrijf, TARIEF.inpak, TARIEF.thuis, stempel()]);
      return { id: db.get('SELECT last_insert_rowid() id').id };
    },
    'actie.wijzigen'(s, i) {
      const a = actieVan(s.bedrijf, i.id);
      eis(a.status === 'concept', 'Na het indienen kun je de actie niet meer wijzigen. Neem contact met ons op.', 409);
      db.run('UPDATE acties SET naam=?,budget=?,deadline=?,levering=?,adres=?,boodschap=?,doneren=?,geen_keuze=? WHERE id=?', [...actieInvoer(i), a.id]);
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
      eis(a.deadline > vandaag(), 'De deadline is voorbij. Kies eerst een nieuwe datum.');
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
        try { return { naam: d[0], email: mailadres(d[1] ?? '', false) }; }
        catch { throw new Fout(`Regel ${n + 1}: het e-mailadres "${d[1].slice(0, 60)}" klopt niet.`); }
      });
      const bekend = new Set(db.all("SELECT email FROM medewerkers WHERE actie_id=? AND email<>''", [a.id]).map((m) => m.email));
      let toegevoegd = 0, overgeslagen = 0;
      tx(() => {
        for (const m of nieuw) {
          if (m.email && bekend.has(m.email)) { overgeslagen++; continue; }
          bekend.add(m.email);
          let code; do code = nieuweCode(); while (db.get('SELECT 1 x FROM medewerkers WHERE code=?', [code]));
          db.run('INSERT INTO medewerkers (actie_id,naam,email,code) VALUES (?,?,?,?)', [a.id, m.naam, m.email, code]);
          if (a.status === 'open') uitnodiging(a, s.naam, { ...m, code });
          toegevoegd++;
        }
      });
      return { toegevoegd, overgeslagen, actie: actieDetail(a) };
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
      const wie = db.all("SELECT * FROM medewerkers WHERE actie_id=? AND status<>'klaar' AND email<>''", [a.id]);
      const kort = new Date(nu() - DAG).toISOString();
      eis(!db.get("SELECT 1 x FROM mails m JOIN medewerkers w ON w.email=m.aan WHERE w.actie_id=? AND m.onderwerp='Je doos is nog open' AND m.aangemaakt>?", [a.id, kort]),
        'Je hebt vandaag al een herinnering gestuurd. Probeer het morgen weer.', 429);
      for (const m of wie) mail(m.email, 'Je doos is nog open',
        `Hallo ${m.naam},\n\nJe hebt nog tot en met ${a.deadline} om je doos te vullen: ${ctx.adres || ''}/#c-${m.code}\n\nVulmaar`);
      return { aantal: wie.length };
    },
  };

  const inkooplijst = () => db.all(`SELECT p.id,p.naam,p.leverancier,p.eenheid,p.plank,p.inkoop,SUM(k.aantal) nodig
      FROM keuzes k JOIN medewerkers m ON m.id=k.medewerker_id JOIN acties a ON a.id=m.actie_id JOIN producten p ON p.id=k.product_id
      WHERE a.status='gesloten' GROUP BY p.id ORDER BY p.leverancier,p.naam`)
    .map((r) => { const bestel = Math.ceil(Math.max(0, r.nodig - r.plank) / r.eenheid) * r.eenheid; return { ...r, bestel, bedrag: bestel * r.inkoop }; });
  const beheer = {
    overzicht: () => ({
      acties: db.all(`SELECT a.*, b.naam bedrijf, b.contact, b.kvk FROM acties a JOIN bedrijven b ON b.id=a.bedrijf_id WHERE a.status<>'concept' ORDER BY a.deadline`)
        .map((a) => {
          const inkoop = db.get(`SELECT COALESCE(SUM(k.aantal*p.inkoop),0) n FROM keuzes k JOIN medewerkers m ON m.id=k.medewerker_id JOIN producten p ON p.id=k.product_id WHERE m.actie_id=? AND m.status='klaar'`, [a.id]).n;
          return { ...a, kosten: kosten(a), inkoop, ingepakt: db.get("SELECT COUNT(*) n FROM medewerkers WHERE actie_id=? AND pak<>'wacht'", [a.id]).n };
        }),
      aanvragen: db.all('SELECT * FROM aanvragen ORDER BY afgehandeld, id DESC'),
      mails: db.get('SELECT COUNT(*) totaal, SUM(verstuurd IS NULL) wacht FROM mails'),
    }),
    'actie.goedkeuren'(_, i) {
      const a = actieBeheer(i.id);
      eis(a.status === 'ingediend', 'Deze actie wacht niet op goedkeuring.', 409);
      eis(a.deadline >= vandaag(), 'De deadline is al voorbij. Spreek met het bedrijf een nieuwe af.', 409);
      tx(() => {
        db.run("UPDATE acties SET status='open' WHERE id=?", [a.id]);
        for (const m of db.all('SELECT * FROM medewerkers WHERE actie_id=?', [a.id])) uitnodiging(a, a.bedrijf, m);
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
      return { ...a, dozen: db.all(`SELECT id,naam,levering,adres,pak FROM medewerkers m WHERE actie_id=?
        AND EXISTS (SELECT 1 FROM keuzes WHERE medewerker_id=m.id) ORDER BY levering, naam COLLATE NOCASE`, [a.id]).map((m) => ({
        ...m, adres: m.adres ? JSON.parse(m.adres) : null,
        items: db.all('SELECT p.id,p.naam,p.tekening,k.aantal FROM keuzes k JOIN producten p ON p.id=k.product_id WHERE k.medewerker_id=? ORDER BY p.ruimte DESC', [m.id]) })) };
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
      db.run('UPDATE producten SET munten=?, inkoop=?, plank=?, maximaal=?, actief=? WHERE id=?',
        [getal(i.munten, 'Munten', 1, 500), getal(i.inkoop, 'Inkoop in centen', 0, 1e6), getal(i.plank, 'Op de plank', 0, 1e6), max, i.actief ? 1 : 0, String(i.id)]);
      return { ok: true };
    },
    'aanvraag.afhandelen'(_, i) {
      db.run('UPDATE aanvragen SET afgehandeld=1-afgehandeld WHERE id=?', [Number(i.id) || 0]);
      return { ok: true };
    },
  };

  const PER_ROL = { medewerker, bedrijf, beheer };
  const sessieVan = (token) => {
    if (!token) return null;
    const s = db.get('SELECT * FROM sessies WHERE sleutel=? AND verloopt>?', [ctx.sleutel(token), nu()]);
    if (!s) return null;
    if (s.rol === 'medewerker') { const m = db.get('SELECT naam FROM medewerkers WHERE id=?', [s.ref]); return m && { ...s, naam: m.naam }; }
    const a = db.get('SELECT a.bedrijf_id, b.naam FROM accounts a LEFT JOIN bedrijven b ON b.id=a.bedrijf_id WHERE a.id=?', [s.ref]);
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
