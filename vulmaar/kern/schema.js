// Bedragen staan in centen, exclusief btw. Eén munt is € 1,00 exclusief btw.
export const SCHEMA = `
CREATE TABLE IF NOT EXISTS bedrijven (
  id INTEGER PRIMARY KEY, naam TEXT NOT NULL, contact TEXT NOT NULL, kvk TEXT NOT NULL DEFAULT '',
  aangemaakt TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS accounts (
  id INTEGER PRIMARY KEY, rol TEXT NOT NULL CHECK (rol IN ('bedrijf','beheer','persoon')),
  email TEXT NOT NULL UNIQUE, wachtwoord TEXT NOT NULL, naam TEXT NOT NULL DEFAULT '', bedrijf_id INTEGER REFERENCES bedrijven(id)
);
CREATE TABLE IF NOT EXISTS sessies (
  sleutel TEXT PRIMARY KEY, rol TEXT NOT NULL, ref INTEGER NOT NULL, verloopt INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS producten (
  id TEXT PRIMARY KEY, merk TEXT NOT NULL DEFAULT '', naam TEXT NOT NULL, categorie TEXT NOT NULL, omschrijving TEXT NOT NULL,
  munten INTEGER NOT NULL CHECK (munten > 0), inkoop INTEGER NOT NULL CHECK (inkoop >= 0),
  btw INTEGER NOT NULL CHECK (btw IN (0,9,21)), ruimte INTEGER NOT NULL CHECK (ruimte > 0),
  leverancier TEXT NOT NULL, eenheid INTEGER NOT NULL DEFAULT 1 CHECK (eenheid > 0),
  plank INTEGER NOT NULL DEFAULT 0 CHECK (plank >= 0), maximaal INTEGER,
  allergenen TEXT NOT NULL DEFAULT '', ingredienten TEXT NOT NULL DEFAULT '', labels TEXT NOT NULL DEFAULT '',
  standaard INTEGER NOT NULL DEFAULT 0, actief INTEGER NOT NULL DEFAULT 1,
  gecontroleerd INTEGER NOT NULL DEFAULT 0, volgorde INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS acties (
  id INTEGER PRIMARY KEY, bedrijf_id INTEGER NOT NULL REFERENCES bedrijven(id),
  naam TEXT NOT NULL, budget INTEGER NOT NULL, deadline TEXT NOT NULL,
  levering TEXT NOT NULL CHECK (levering IN ('bedrijf','thuis','keuze')), adres TEXT NOT NULL DEFAULT '',
  boodschap TEXT NOT NULL DEFAULT '', doneren INTEGER NOT NULL DEFAULT 0,
  geen_keuze TEXT NOT NULL DEFAULT 'standaard' CHECK (geen_keuze IN ('standaard','niets')),
  inpak INTEGER NOT NULL, thuis INTEGER NOT NULL,
  start TEXT NOT NULL, bezorgd TEXT NOT NULL, herinner INTEGER NOT NULL DEFAULT 0, herinnerd INTEGER NOT NULL DEFAULT 0,
  eenheid TEXT NOT NULL DEFAULT 'punten', soorten TEXT NOT NULL DEFAULT '', kleur TEXT NOT NULL DEFAULT 'groen', logo TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'concept'
    CHECK (status IN ('concept','ingediend','open','gesloten','ingekocht','afgerond')),
  aangemaakt TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS medewerkers (
  id INTEGER PRIMARY KEY, actie_id INTEGER NOT NULL REFERENCES acties(id) ON DELETE CASCADE,
  naam TEXT NOT NULL, email TEXT NOT NULL DEFAULT '', code TEXT NOT NULL UNIQUE,
  budget INTEGER, account_id INTEGER REFERENCES accounts(id) ON DELETE SET NULL, genodigd INTEGER NOT NULL DEFAULT 0, vestiging TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'uitgenodigd' CHECK (status IN ('uitgenodigd','bezig','klaar')),
  automatisch INTEGER NOT NULL DEFAULT 0,
  levering TEXT NOT NULL DEFAULT 'bedrijf' CHECK (levering IN ('bedrijf','thuis')), adres TEXT NOT NULL DEFAULT '',
  doneer INTEGER NOT NULL DEFAULT 0, pak TEXT NOT NULL DEFAULT 'wacht' CHECK (pak IN ('wacht','ingepakt','verzonden'))
);
CREATE INDEX IF NOT EXISTS medewerkers_actie ON medewerkers(actie_id);
CREATE TABLE IF NOT EXISTS keuzes (
  medewerker_id INTEGER NOT NULL REFERENCES medewerkers(id) ON DELETE CASCADE,
  product_id TEXT NOT NULL REFERENCES producten(id), aantal INTEGER NOT NULL CHECK (aantal > 0),
  munten INTEGER NOT NULL, PRIMARY KEY (medewerker_id, product_id)
);
CREATE TABLE IF NOT EXISTS aanvragen (
  id INTEGER PRIMARY KEY, naam TEXT NOT NULL, bedrijf TEXT NOT NULL, email TEXT NOT NULL,
  aantal INTEGER NOT NULL, budget INTEGER NOT NULL, bericht TEXT NOT NULL DEFAULT '',
  afgehandeld INTEGER NOT NULL DEFAULT 0, aangemaakt TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS mails (
  id INTEGER PRIMARY KEY, aan TEXT NOT NULL, onderwerp TEXT NOT NULL, tekst TEXT NOT NULL,
  verstuurd TEXT, pogingen INTEGER NOT NULL DEFAULT 0, aangemaakt TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS berichten (
  id INTEGER PRIMARY KEY, medewerker_id INTEGER NOT NULL REFERENCES medewerkers(id) ON DELETE CASCADE,
  soort TEXT NOT NULL CHECK (soort IN ('bedankt','probleem')), tekst TEXT NOT NULL,
  afgehandeld INTEGER NOT NULL DEFAULT 0, aangemaakt TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS instellingen (sleutel TEXT PRIMARY KEY, waarde TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS fotos (product_id TEXT PRIMARY KEY REFERENCES producten(id) ON DELETE CASCADE, data TEXT NOT NULL);
-- Een factuur is een momentopname: wat erin staat, verandert nooit meer. Herstellen gaat met een creditnota.
CREATE TABLE IF NOT EXISTS facturen (
  id INTEGER PRIMARY KEY, nummer TEXT NOT NULL UNIQUE, soort TEXT NOT NULL CHECK (soort IN ('factuur','credit')),
  actie_id INTEGER NOT NULL REFERENCES acties(id), bedrijf_id INTEGER NOT NULL REFERENCES bedrijven(id),
  van INTEGER REFERENCES facturen(id), datum TEXT NOT NULL, vervalt TEXT NOT NULL,
  ex INTEGER NOT NULL, incl INTEGER NOT NULL, inhoud TEXT NOT NULL, betaald TEXT
);
CREATE TABLE IF NOT EXISTS wensen (tekst TEXT PRIMARY KEY, aantal INTEGER NOT NULL DEFAULT 1, laatst TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS herstel (sleutel TEXT PRIMARY KEY, account_id INTEGER NOT NULL REFERENCES accounts(id) ON DELETE CASCADE, verloopt INTEGER NOT NULL);
`;
// Kolommen van later datum. Ontbreken ze in een bestaande database, dan komen ze er bij het opstarten bij.
export const EXTRA = {
  producten: { groep: "TEXT NOT NULL DEFAULT ''", van: 'INTEGER NOT NULL DEFAULT 0', tot: 'INTEGER NOT NULL DEFAULT 99', interesse: "TEXT NOT NULL DEFAULT ''", zoek: "TEXT NOT NULL DEFAULT ''", vraag: "TEXT NOT NULL DEFAULT ''",
    opties: "TEXT NOT NULL DEFAULT ''", inhoud: "TEXT NOT NULL DEFAULT ''", voeding: "TEXT NOT NULL DEFAULT ''", bewaren: "TEXT NOT NULL DEFAULT ''", fabrikant: "TEXT NOT NULL DEFAULT ''", waarschuwing: "TEXT NOT NULL DEFAULT ''", foto_v: 'INTEGER NOT NULL DEFAULT 0',
    soort: "TEXT NOT NULL DEFAULT ''", bron: "TEXT NOT NULL DEFAULT ''", winkelprijs: 'INTEGER NOT NULL DEFAULT 0', gecheckt: "TEXT NOT NULL DEFAULT ''" },
  bedrijven: { adres: "TEXT NOT NULL DEFAULT ''", postcode: "TEXT NOT NULL DEFAULT ''", plaats: "TEXT NOT NULL DEFAULT ''", btw_id: "TEXT NOT NULL DEFAULT ''", factuur_email: "TEXT NOT NULL DEFAULT ''", telefoon: "TEXT NOT NULL DEFAULT ''" },
  acties: { offerte_op: 'TEXT', offerte: "TEXT NOT NULL DEFAULT ''", akkoord: "TEXT NOT NULL DEFAULT ''", inkoopnummer: "TEXT NOT NULL DEFAULT ''" },
  facturen: { voorschot: 'INTEGER NOT NULL DEFAULT 0', aftrek: 'INTEGER NOT NULL DEFAULT 0' }, // voorschotnota, en het voorschot dat van een eindfactuur af gaat
  keuzes: { opmerking: "TEXT NOT NULL DEFAULT ''" },
};
// Oude soorten in een lopende actie, met de soorten waarin die producten nu staan.
const SPELEN = 'Spelen en maken', WARMTE = 'Verzorging en warmte', TECH = 'Elektronica en werk', BUITEN = 'Buiten en klussen', LOS = 'Eigen wens en cadeaukaart', KIND = 'Voor kinderen';
export const OUDE_SOORTEN = { Verzorging: WARMTE, 'Kleding en accessoires': WARMTE, Elektronica: TECH, Thuiswerken: TECH, 'Muziek, film en gamen': TECH, 'Spellen en puzzels': SPELEN, Speelgoed: KIND, 'Baby en peuter': KIND, 'Boeken en schrijven': SPELEN,
  Creatief: SPELEN, 'Spel en ontspanning': SPELEN, 'Kinderen en dieren': KIND, Sport: BUITEN, 'Buiten en onderweg': BUITEN, 'Klussen en auto': BUITEN, 'Klussen en tuin': BUITEN, 'Tuin en planten': BUITEN, Cadeaukaarten: LOS, 'Cadeaukaarten en uitjes': LOS };
