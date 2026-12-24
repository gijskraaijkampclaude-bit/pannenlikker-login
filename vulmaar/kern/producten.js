// Het assortiment. Elk product heeft een bestaande winkel als bron, met de gewone winkelprijs in bronnen.js.
// Daaruit volgt vanzelf hoeveel vakjes het kost: ook als wij het voor de gewone winkelprijs moeten kopen, blijft er iets over.
// Controleer de prijzen opnieuw met: npm run prijzen
import { BRONNEN, winkelVan } from './bronnen.js';

/** Eén vakje in het pakket is € 5, exclusief btw. In de database staan hele euro's (munten), altijd een veelvoud van vijf. */
export const VAKJE = 5;
/** Wat we minstens bovenop de winkelprijs rekenen: verzendkosten, breuk en prijsverschillen. */
export const OPSLAG = 1.15;
export const WENS = 'wens', KAART = 'kaart';
const EIGEN = 'Eigen wens en cadeaukaart';

// categorie: [btw, [[groep, leeftijd, interesses, zoekwoorden, [producten]]]]
// product: [id, merk, naam, ruimte, bronnen, omschrijving, { l: leeftijd, i: interesses, z: zoekwoorden, v: vraag bij het doorgeven, o: vaste antwoorden }]
// bronnen: verwijzingen naar bronnen.js, met een spatie ertussen. "2*h123" is twee stuks.
const S = {
 'Chocolade en zoet': [9, [
  ['Chocolade', '4-99', 'borrel', 'choco reep tablet snoepen zoet', [
   ['tony-melk','Tony\'s Chocolonely','Drie repen van 90 g',1,'2*ktonys-chocolonely-chocolade-tony-chocolonely-melk-90-gram-1 ktonys-chocolonely-chocolade-tony-chocolonely-melk-karamel-zee-90gr','Twee keer melk en één keer melk met karamel en zeezout.'],
   ['tony-zeezout','Tony\'s Chocolonely','Tiny Tony\'s, mix 200 g',1,'kchocolade-tiny-tonys-chocolonely-200gr-mix','Kleine stukjes in verschillende smaken, om uit te delen.'],
   ['breekchocolade','HEMA','Reep pistache, Dubai-stijl 145 g',1,'h10351094','Melkchocolade gevuld met pistachecrème.'],
   ['cotedor','HEMA','Witte reep praliné 200 g',1,'h10350045','Witte chocolade met een zachte vulling.']]],
  ['Bonbons', '4-99', 'borrel', 'chocolade praline truffel zoet luxe', [
   ['merci','merci','Finest Selection 250 g',1,'kmerci-finest-selection-doos-van-250-gram','Acht soorten chocolade in één doos.'],
   ['bonbons-klein','HEMA','Bonbons 150 g',1,'h10350069','Een doosje om erbij te geven of zelf te houden.'],
   ['bonbondoos','HEMA','Bonbondoos met 16 stuks en flikken',1,'h10350088 h10350060','Zestien gevulde bonbons en een pak musketflikken van 150 g.',{z:'luxe'}]]],
  ['Koek', '3-99', 'borrel koffie', 'koekjes biscuit zoet bij de koffie', [
   ['stroopwafels','HEMA','Stroopwafels in blik en een pak extra',2,'h10860081 h10860091','Een bewaarblik van 230 g en een pak met karamel en zeezout.',{z:'hollands typisch nederlands'}],
   ['stroopwafels-vers','HEMA','Stroopwafels met honing 365 g',1,'h10860083','Een vol pak voor bij de koffie.',{z:'hollands typisch nederlands'}],
   ['roomboter','Jules Destrooper','Finest koekjes 250 g',1,'kkoekjes-destrooper-finest-ass','Belgische koekjes met boter en chocolade.']]],
  ['Snoep', '5-99', 'borrel', 'snoepjes winegums zuur zoet', [
   ['snoepmix','HEMA','Klassieke snoepmix 1 kg',2,'h10200125','Een ruime zak met bekende snoepjes door elkaar.'],
   ['zuurmix','Haribo','Emmer Funny Mix en een zak Starmix',2,'kharibo-snoep-funny-mix-550gr ksnoep-haribo-starmix-zak-250gr','Samen 800 g snoep om te delen.']]]]],
 'Borrel en hartig': [9, [
  ['Noten', '4-99', 'borrel', 'nootjes borrelen snack', [
   ['cashews','HEMA','Cashewnoten 190 g',1,'h10650111','Geroosterd en gezouten.'],
   ['noten','HEMA','Luxe notenmix en kaasvlinders',1,'h10650101 h10661425','Een blik gezouten noten en een pak vlinders van roomboter en kaas.',{z:'kaas'}],
   ['pistache','HEMA','Pistachenoten, truffelchips en fornaccini',2,'h10650112 h10680005 h10713305','Drie dingen om bij een film leeg te eten.']]],
  ['Chips en crackers', '4-99', 'borrel', 'borrelen hapjes zoutjes snack', [
   ['chips','HEMA','Truffelchips en groentechips',2,'h10680005 h10680018','Een zak met truffel en een zak van biologische groente.'],
   ['superchips','HEMA','Ribbelchips, 2 smaken',2,'h10660104 h10660103','Kruidenboter en crispy chili, elk 125 g.'],
   ['pringles','Pringles','Drie kokers van 165 g',2,'kchips-pringles-original-165gr kchips-pringles-paprika-165gr kchips-pringles-sour-cream-onion-165gr','Original, paprika en sour cream & onion.'],
   ['handchips','HEMA','Borrelpakket zonder alcohol',5,'h10650101 h10680005 h10713205 h10661425 h10740100 h17390120 h10713305','Noten, chips, grissini, kaasvlinders, dipkruiden en een fles sparkling tea.',{z:'borrelplank feest delen bubbels alcoholvrij'}]]]]],
 'Koffie en thee': [9, [
  ['Koffie', '16-99', 'koffie', 'espresso bakkie', [
   ['de-bonen','HEMA','Koffiebonen espresso 400 g',1,'h17160013','Versgemalen koffie met een volle smaak.',{z:'koffiebonen'}],
   ['bonen-kilo','HEMA','Koffiebonen espresso 1 kg',2,'h17160003','Een kilo voor wie elke dag maalt.',{z:'koffiebonen'}],
   ['lavazza','Lavazza','Qualità Rossa koffiebonen 1 kg',2,'kkoffie-lavazza-bonen-qualita-rossa-1000gr','Italiaanse melange voor espresso en cappuccino.',{z:'koffiebonen'}],
   ['decaf','HEMA','Cafeïnevrije bonen en mini-stroopwafels',2,'h17160006 h10861002','Een pond bonen zonder cafeïne, met iets erbij.',{z:'koffiebonen decafe cafeinevrij'}],
   ['nespresso','HEMA','Koffiecups, 3 dozen van 20',2,'h17180012 h17180014 h17180018','Lungo, espresso en ristretto. Passen op Nespresso.',{z:'capsules nespresso cups'}],
   ['senseo','HEMA','Koffiepads, 2 zakken van 40',2,'h17150061 h17150064','Regular en extra dark. Passen op Senseo.',{z:'senseo pads'}]]],
  ['Thee en chocolademelk', '4-99', 'koffie rust', 'theezakjes warm drinken', [
   ['losse-thee','HEMA','Losse groene thee, blik en navulling',1,'h17190310 h17190313','Biologische thee met gember en citroengras.',{z:'losse thee'}],
   ['pickwick','HEMA','Biologische thee, 4 doosjes',1,'h17190300 h17190302 h17190303 h17190304','Gember, mango, jasmijn en rooibos. Samen tachtig zakjes.',{z:'bio thee'}],
   ['pukka','Pukka','Lemon, ginger en manukahoning',1,'kpukka-thee-lemon-ginger-manuka-honey-20-zakjes','Twintig zakjes kruidenthee.',{z:'kruidenthee'}],
   ['marshmallow','HEMA','Chocolademelk met marshmallows',2,'h17101013 kharibo-chamallows-speckies-zakje-van-175-g','Een pak poeder van 250 g en een zak marshmallows.',{z:'warme choco chocomel'}]]]]],
 'Drinken zonder alcohol': [9, [
  ['Bubbels en siroop', '4-99', 'borrel', 'alcoholvrij drinken fris 0.0 zonder alcohol', [
   ['bubbels','Darling Cellars','Alcoholvrije sparkling 75 cl',2,'h17390051','Mousserende sauvignon blanc zonder alcohol.',{l:'16-99',z:'champagne prosecco wijn'}],
   ['fever-tree','NOA','Sparkling tea earl grey en citrus 75 cl',2,'h17390121','Bruisende thee voor in een mooi glas.',{l:'12-99',z:'champagne'}],
   ['lemonade','HEMA','Bubbelsap, 2 flessen van 75 cl',3,'h10200210 h10200209','Appel en appel-aardbei, met prik.',{z:'limonade kinderchampagne sap'}]]]]],
 'Koken': [9, [
  ['Olie en kruiden', '16-99', 'koken', 'koken italiaans keuken', [
   ['bertolli','HEMA','Olijfolie Kalamata en kruidenmix',2,'h10760032 h10740101','Een halve liter extra vierge uit Griekenland, met café-de-pariskruiden.',{z:'olijfolie'}],
   ['truffelolie','HEMA','Olijfolie met basilicum en scrocchi',1,'h10760031 h10713350','Olie voor over pasta, met Italiaanse crackers.',{z:'olijfolie'}],
   ['verstegen','HEMA','Kruidenmix, 3 smaken',1,'h10740100 h10740101 h10740102','Tzatziki, café de Paris en pittige mango.',{z:'specerijen kruiden'}]]]]],
 'Keuken en tafel': [21, [
  ['Bakken en snijden', '16-99', 'koken', 'keukengerei koken bakken', [
   ['koksmes','HEMA','Koksmes en universeel mes',2,'h80880024 h80810309','Een groot en een kleiner mes van roestvrij staal.',{l:'18-99',z:'keukenmes'}],
   ['santoku','HEMA','Santokumes',2,'h80880017','Japans model, goed voor dun snijden.',{l:'18-99',z:'keukenmes'}],
   ['weegschaal','Princess','Digitale keukenweegschaal',1,'c840854','Weegt op de gram, tot vijf kilo.'],
   ['bakset','HEMA','Springvorm 24 cm en spatel',4,'h80800601 h80840022','Voor appeltaart en cheesecake. Zonder PFAS.',{z:'bakvorm taart'}],
   ['mengkom','HEMA','Beslagkom 1,5 liter en spatel',4,'h80820110 h80840022','Voor pannenkoeken en koekjesdeeg.'],
   ['uitstekers','HEMA','Koekvormpjes, 12 stuks',1,'h80800630 h80800631','Figuren en dieren, om samen te bakken.',{l:'4-12',z:'uitsteekvormen kinderen koekjes'}],
   ['schort','HEMA','Keukenschort',1,'h5460006','Van katoen, met zakken.']]],
  ['Pannen', '18-99', 'koken', 'koken bakken pan inductie', [
   ['tefal','HEMA','Koekenpan 28 cm, Milano',6,'h80120003','Keramische laag zonder PFAS. Ook voor inductie.',{z:'keramisch'}],
   ['wok','HEMA','Wokpan 28 cm, Malmö',7,'h80190034','Diepe pan voor groente en noedels.'],
   ['gietijzer','HEMA','Gietijzeren braadpan 24 cm, Lyon',10,'h80140025','Voor stoofvlees, soep en brood.',{z:'stoofpan'}],
   ['fondue','HEMA','Fondueset',8,'h80020028','Van roestvrij staal, met vorkjes.',{i:'koken borrel',z:'kaasfondue feest'}]]],
  ['Aan tafel', '12-99', 'huis koken', 'servies tafelen glas', [
   ['wijnglazen','HEMA','Wijnglazen, 4 stuks',4,'h9401012','Grote glazen van 490 ml.',{z:'glas'}],
   ['karaf','HEMA','Karaf 1,2 liter',4,'h9401151','Glas met een gedraaid reliëf.',{z:'water kan'}],
   ['cappuccino','HEMA','Cappuccinomokken, 2 stuks',2,'h80660358 h80660357','Aardewerk met spikkels, in rood en groen.',{i:'koffie huis',z:'mok kop'}],
   ['theepot','HEMA','Glazen theepot 1,7 liter',4,'h80660026','Je ziet de thee trekken.',{i:'koffie huis'}]]],
  ['Apparaten', '18-99', 'koken', 'keukenapparaat elektrisch', [
   ['airfryer','Philips','Airfryer 6,2 liter',20,'h13110007','Groot genoeg voor een gezin.',{z:'heteluchtfriteuse'}],
   ['broodrooster','Philips','Broodrooster Daily',6,'c963102','Twee sleuven, met broodjesrek.',{z:'toaster'}],
   ['waterkoker','Pierre','Waterkoker 1,7 liter',7,'c965241','Snoerloos en snel heet.'],
   ['staafmixer','Philips','Staafmixer',4,'h13110004','Voor soep, saus en smoothies.',{z:'mixer'}],
   ['tosti','HEMA','Tosti-ijzer',6,'h80080014','Voor twee tosti\'s tegelijk.'],
   ['melkopschuimer','Pierre','Elektrische melkopschuimer',3,'c959507','Warm of koud melkschuim.',{i:'koffie koken',z:'cappuccino'}]]],
  ['Eten voor onderweg', '3-99', 'huis buiten', 'lunch brood werk school', [
   ['lunchbox','HEMA','Lunchbox met vakken, groot',2,'h80650292','Losse vakken, dus niets loopt door elkaar.',{z:'broodtrommel'}],
   ['mepal','HEMA','Lunchboxen klein, 2 stuks',2,'h80650290 h80650289','Blauw en grijs, stapelbaar.',{z:'broodtrommel school'}]]]]],
 'Wonen': [21, [
  ['Kaarsen', '16-99', 'huis rust', 'kaars geur sfeer', [
   ['yankee','HEMA','Geurkaars warm wood',1,'h13508007','Kleine kaars in glas.'],
   ['geurkaars-rood','HEMA','Geurkaars cherry musk',2,'h13508012','Middelgrote kaars in glas.'],
   ['woodwick','HEMA','Geurkaars in keramiek',2,'h13508018','Jasmine amber, in een pot die je daarna kunt gebruiken.'],
   ['geurset','HEMA','Geurkaarsen, set van 3',2,'h13508073','Drie geuren in potjes van keramiek.']]],
  ['Plaids en kussens', '0-99', 'huis rust', 'deken warm bank fleece', [
   ['plaid','HEMA','Plaid sherpa 130 × 150 cm',5,'h7326215','Dikke, zachte deken voor op de bank.'],
   ['gebreid','HEMA','Plaid bouclé 130 × 150 cm',5,'h7326246','Groen, met een grove structuur.'],
   ['kussen','HEMA','Sierkussen 40 × 40 cm, met vulling',7,'h7326227 h7321370','Hoes van teddystof en een binnenkussen.']]],
  ['Sfeer', '16-99', 'huis', 'decoratie woonkamer interieur', [
   ['vaas','HEMA','Vaas Bink 18 cm',4,'h13326254','Wit keramiek, ook mooi zonder bloemen.'],
   ['fotolijst-zwart','HEMA','Fotolijst 20 × 30 cm, zwart',2,'h13611131','Van hout.'],
   ['fotolijst-hout','HEMA','Fotolijst 30 × 40 cm, naturel',3,'h13621040','Van licht hout, voor een poster of grote foto.'],
   ['lichtslinger','HEMA','Lichtsnoer met 100 lampjes',1,'h25510010','Twaalf meter, voor binnen en buiten.',{z:'kerstverlichting lampjes'}]]]]],
 'Verzorging en warmte': [21, [
  ['Bad en huid', '14-99', 'rust', 'verzorging huid ontspannen', [
   ['handcreme','HEMA','Handcrème, 2 tubes',1,'2*h11300805','Voor thuis en in je tas.'],
   ['gezichtsmasker','HEMA','Gezichtsmaskers, 3 stuks',1,'h17860156 h17860164 h17860162','Hydraterend, reinigend en voedend.'],
   ['kneipp','HEMA','Badset met bruisballen',1,'h11304457 h11330065','Twee bruisballen voor een warm bad.',{z:'badzout bad'}],
   ['wellnessset','HEMA','Avond voor jezelf',3,'h11330039 h13508014','Douchegel, bodylotion en een geurkaars.'],
   ['slaapmasker','HEMA','Slaapmasker van satijn',1,'h18670055','Zacht op je gezicht, donker om je heen.',{z:'slapen'}],
   ['badjas','HEMA','Badjas van katoen, heren',6,'h23680070','Donkergrijs, met zakken.',{l:'18-99',v:'Welke maat?',o:'M|L|XL'}],
   ['trimmer','Braun','Baardtrimmer Series 3',2,'c961167','Oplaadbaar, met opzetkam.',{l:'18-99',z:'tondeuse baard scheren'}]]],
  ['Warm aan', '14-99', 'huis buiten', 'kleding warm winter', [
   ['sokken','HEMA','Herensokken, 5 paar',2,'h4151020','Donkerblauw, met een ribboord.',{v:'Welke schoenmaat?',o:'39-42|43-46'}],
   ['wolsokken','HEMA','Wollen herensokken',1,'h4120420','Naadloos en warm.',{v:'Welke schoenmaat?',o:'39-42|43-46'}],
   ['huissokken','HEMA','Zachte sokken, 2 paar',1,'h61102575 h61102576','Met beren en hartjes, maat 36 tot en met 41.'],
   ['muts-blauw','HEMA','Herenmuts',1,'h16520430','Zwarte beanie, één maat.'],
   ['handschoenen','HEMA','Handschoenen voor je telefoon',1,'h16521530','Gebreid, één maat. Je telefoon reageert er gewoon op.'],
   ['sjaal','HEMA','Sjaal met strepen',2,'h1762010','Lang en zacht, in bruine tinten.']]]]],
 'Elektronica en werk': [21, [
  ['Geluid', '12-99', 'tech muziek', 'muziek bluetooth draadloos geluid', [
   ['jbl','JBL','Flip 7, bluetoothspeaker',4,'c959873','Waterdicht en verrassend hard.',{z:'speaker'}],
   ['retrospeaker','Sony','XB100, kleine bluetoothspeaker',2,'c934937','Past in je hand en speelt een hele dag.',{z:'speaker'}],
   ['koptelefoon','Sony','Koptelefoon WH-CH720N',4,'c923501','Draadloos, met ruisonderdrukking. Stil in de trein.',{z:'headphone'}],
   ['oordopjes','JLab','Go Sport ANC, draadloze oortjes',1,'c986597','Blijven zitten als je beweegt.',{i:'tech muziek sport',z:'earbuds oortjes'}]]],
  ['Opladen en vinden', '12-99', 'tech', 'telefoon accu usb gadget', [
   ['xtorm','BlueBuilt','Powerbank 20.000 mAh',2,'c959636','Laadt je telefoon een paar keer op.',{z:'opladen'}],
   ['anker','Anker','Nano powerbank 10.000 mAh',1,'c957256','Klein, met een ingebouwde kabel.',{z:'opladen'}],
   ['oplader','BlueBuilt','Draadloze oplader',1,'c948842','Leg je telefoon erop en hij laadt.',{z:'lader qi'}],
   ['airtag','Apple','AirTag 2',1,'c975309','Vindt je sleutels, tas of koffer terug.',{z:'tracker sleutels'}]]],
  ['Thuiswerken', '14-99', 'tech lezen', 'bureau kantoor laptop werk', [
   ['laptopstandaard','BlueBuilt','Laptopstandaard, opvouwbaar',3,'c922158','Je scherm op ooghoogte.'],
   ['toetsenbord','BlueBuilt','Draadloos toetsenbord',3,'c958203','Plat en stil.',{z:'keyboard'}],
   ['muis','BlueBuilt','Stille draadloze muis',1,'c920296','Klikt zonder geluid.'],
   ['notitieboek','Moleskine','Notitieboek, 13 × 21 cm',1,'knotitieboek-moleskine-large-130x210-ln-sc-hydr-bl','Gelinieerd papier, zachte blauwe kaft.',{i:'lezen creatief',z:'schrift'}],
   ['vulpen','Parker','Jotter vulpen',1,'kvulpen-par-jot-rvs-gt','Van roestvrij staal, met goudkleurige clip.',{i:'lezen creatief',z:'pen schrijven'}],
   ['wekker','HEMA','Reiswekker',1,'h13780001','Analoog, zodat je telefoon buiten de slaapkamer blijft.',{i:'huis',z:'klok'}]]],
  ['Foto', '10-99', 'tech creatief', 'camera foto', [
   ['instax','Fujifilm','Instax Mini 13',4,'c981044','Foto\'s die meteen uit de camera komen. Film koop je er los bij.',{z:'polaroid'}]]]]],
 'Spelen en maken': [21, [
  ['Spellen', '8-99', 'spel', 'spel spelletje gezelschapsspel bordspel spelavond familie', [
   ['rummikub','Goliath','Rummikub, reiseditie',2,'kgoliath-spel-rummikub-reiseditie','Het bekende spel in een blik.',{l:'7-99'}],
   ['domino','Goliath','Triominos, reiseditie',2,'kgoliath-triominos-the-original-travel-tour-edition-tin','Domino met drie hoeken, in een blik.',{l:'6-99'}],
   ['speelkaarten','Ravensburger','Koehandel',1,'kravensburger-spel-koehandel','Kaartspel met bieden en bluffen.',{l:'10-99',z:'kaartspel kaarten'}],
   ['regenwormen','HEMA','Pubquiz jaren 90, met buzzer',1,'h61160209','Voor wie de jaren negentig nog weet.',{l:'14-99',z:'quiz'}],
   ['mens','HEMA','After dinner game, 5 hints',1,'h61160332','Klein raadspel voor aan tafel.',{l:'12-99',z:'raadspel'}]]],
  ['Puzzels', '10-99', 'spel rust', 'legpuzzel stukjes puzzelen', [
   ['puzzel','Ravensburger','Magie van het maanlicht, 1000 stukjes',3,'kravensburger-puzzel-magie-van-het-maanlicht-1000st','Een grote puzzel voor lange avonden.'],
   ['jumbo-puzzel','Ravensburger','De dromenvanger, 1000 stukjes',3,'kravensburger-puzzel-de-dromenvanger-1000st','Een puzzel voor een paar avonden.']]],
  ['Tekenen en maken', '6-99', 'creatief', 'knutselen hobby tekenen kleuren', [
   ['aquarel','HEMA','Aquarelset, 25-delig',2,'h60720081','Waterverf met penselen.',{z:'verf schilderen'}],
   ['acryl','HEMA','Acrylverf, 18 kleuren',2,'h60720082','Tubes van 20 ml, voor doek en papier.',{z:'verf schilderen'}],
   ['kleur48','HEMA','Kleurpotloden, 36 stuks',1,'h60720062','Met stevige, heldere kleuren.',{z:'kleurpotloden'}],
   ['kleur','Bruynzeel','Kleurpotloden in blik, 60 stuks',2,'kkleurpotloden-bruynzeel-super-sixties-kever-in-blik-60stuks','Zestig kleuren in een blik met een kever erop.',{l:'4-12'}],
   ['stiften','HEMA','Potloden en viltstiften, 200 stuks',3,'h15990156 h15905024','Een emmer met honderd potloden en een emmer met honderd viltstiften.',{l:'4-12',z:'kleurpotloden'}],
   ['haken','HEMA','Haakset Takkie',1,'h60702844','Alles om zelf een hondje te haken.',{l:'12-99',z:'haken wol garen'}]]],
  ['Voor kinderen', '3-10', 'spel', 'speelgoed kind kinderen spelen', [
   ['lego','LEGO','Technic Ford GT40',6,'c972692','Racewagen uit 1966, om zelf te bouwen.',{l:'9-99',z:'bouwen techniek'}],
   ['knuffel','HEMA','Knuffelbeer',4,'h61102447','Zacht en groot genoeg om vast te houden.',{l:'0-12',z:'teddybeer'}],
   ['playdoh','Staedtler','Boetseerklei, 2 sets',2,'2*kstaedtler-boetseerklei-noris-jumbo-set-12-kleuren','Twee keer twaalf kleuren om te kneden.',{l:'3-10',i:'creatief',z:'klei kleien'}]]]]],
 'Buiten en klussen': [21, [
  ['Onderweg', '10-99', 'buiten', 'reizen wandelen buiten', [
   ['dopper','HEMA','Waterfles 600 ml',2,'h80690064','Blauw, lichtgewicht en lekvrij.',{z:'drinkfles',l:'6-99'}],
   ['staalfles','HEMA','Isoleerfles 500 ml',2,'h80650247','Houdt koud en warm.',{z:'thermosfles drinkfles'}],
   ['wandelthermos','HEMA','Thermoskan 1 liter',3,'h80660025','Voor koffie langs de lijn of op de werkplaats.',{z:'thermosfles isoleerkan'}],
   ['thermosbeker','HEMA','Isoleerfles 350 ml',2,'h80650244','Klein, voor in je tas of de bekerhouder.',{i:'buiten koffie',z:'koffiebeker isoleerbeker'}],
   ['nekkussen','HEMA','Nekkussen van traagschuim',3,'h18640070','Oprolbaar, voor vliegtuig en trein.',{z:'reiskussen'}],
   ['portemonnee','HEMA','Leren portemonnee',1,'h18150059','Bruin leer, voor kaarten en briefjes.',{l:'16-99',i:'huis',z:'portefeuille'}]]],
  ['Fiets en gereedschap', '12-99', 'klus buiten', 'fiets klussen gereedschap', [
   ['fietslampen','HEMA','Fietslampjes, 2 sets',1,'h41150074 h41150077','Eén set op usb en één als reserve.',{i:'buiten sport',z:'fietsverlichting'}],
   ['schroefset','Bosch','PSR Select, accuschroevendraaier',4,'c207150','Voor kasten, lampen en alles met een schroef.',{l:'18-99',z:'schroefmachine'}]]]]],
};
const STANDAARD = ['merci', 'stroopwafels', 'noten', 'de-bonen', 'pickwick', 'chips', 'bubbels', 'bertolli', 'tony-melk', 'verstegen', 'cashews', 'snoepmix'];
const verpakt = (naam) => naam.replace(/(\d) (?=(?:g|kg|ml|cl|l|liter|cm|mm|m|mAh|W|V|stuks|paar)\b)/g, '$1\u00a0');

/** Wat dit product ons kost in de winkel. bronnen is de tekst uit de lijst hierboven. */
export function inkoopVan(bronnen, btw) {
  const delen = bronnen.split(' ').map((d) => { const [, n, ref] = /^(?:(\d+)\*)?(.+)$/.exec(d), b = BRONNEN[ref]; if (!b) throw new Error(`Bron ontbreekt: ${ref}`); return { n: Number(n ?? 1), ref, naam: b[0], prijs: b[1], op: b[2] }; });
  const incl = delen.reduce((s, d) => s + d.n * d.prijs, 0), inkoop = delen.reduce((s, d) => s + d.n * Math.round(d.prijs / (1 + btw / 100)), 0);
  return { delen, incl, inkoop, op: delen.map((d) => d.op).sort()[0], winkels: [...new Set(delen.map((d) => winkelVan(d.ref).naam))] };
}
/** Het aantal vakjes waarbij we ook bij de gewone winkelprijs nog iets overhouden. */
export const vakjesVoor = (inkoop) => Math.ceil(inkoop * OPSLAG / (VAKJE * 100) - 1e-9);

const uitS = Object.entries(S).flatMap(([categorie, [btw, groepen]]) => groepen.flatMap(([groep, leeftijd, interesse, zoek, l]) => l.map(([id, merk, naam, ruimte, bronnen, omschrijving, x = {}]) => {
  const [van, tot] = (x.l ?? leeftijd).split('-').map(Number), k = inkoopVan(bronnen, btw);
  return { id, merk, naam: verpakt(naam), categorie, groep, van, tot, interesse: x.i ?? interesse, zoek: `${zoek} ${x.z ?? ''}`.trim(), vraag: x.v ?? '', opties: x.o ?? '', omschrijving,
    munten: vakjesVoor(k.inkoop) * VAKJE, ruimte, leverancier: k.winkels.join(' en '), eenheid: 1, btw, inkoop: k.inkoop, soort: '', bron: bronnen, winkelprijs: k.incl, gecheckt: k.op, gecontroleerd: 0, standaard: STANDAARD.indexOf(id) + 1 };
})));
const los = (id, merk, naam, munten, soort, x) => ({ id, merk, naam: verpakt(naam), categorie: EIGEN, groep: soort === WENS ? 'Eigen wens' : 'Cadeaukaarten', van: 0, tot: 99, interesse: '', zoek: '', vraag: '', opties: '', omschrijving: '', munten, ruimte: 1, leverancier: '', eenheid: 1, btw: 0, inkoop: munten * 100, soort, bron: '', winkelprijs: munten * 100, gecheckt: '', gecontroleerd: soort ? 1 : 0, standaard: 0, ...x });
export const CATEGORIEEN = [EIGEN, ...Object.keys(S)];
export const PRODUCTEN = [
  los('wens', '', 'Je eigen wens', VAKJE, WENS, { btw: 21, inkoop: Math.round(VAKJE * 100 / 1.21), winkelprijs: VAKJE * 100, leverancier: 'Losse wensen', ruimte: 3, van: 14, zoek: 'zelf kiezen link andere winkel iets anders', omschrijving: 'Staat het er niet bij? Geef de link en de prijs, dan kopen wij het voor je.', vraag: 'Wat wil je hebben?' }),
  los('kaart', 'VVV', 'Cadeaukaart', VAKJE, KAART, { leverancier: 'VVV Cadeaukaarten', van: 12, interesse: 'huis', zoek: 'cadeaubon bon giftcard tegoed vvv geld', omschrijving: 'Elk vakje is € 5 op je kaart. Te besteden bij veel winkels, restaurants en uitjes.' }),
  los('bol20', 'bol', 'Cadeaukaart € 20', 20, '', { leverancier: 'bol', van: 12, interesse: 'huis lezen', zoek: 'cadeaubon bon giftcard tegoed', omschrijving: 'Vrij te besteden bij bol.' }),
  los('bol50', 'bol', 'Cadeaukaart € 50', 50, '', { leverancier: 'bol', van: 12, interesse: 'huis lezen', zoek: 'cadeaubon bon giftcard tegoed', omschrijving: 'Vrij te besteden bij bol.' }),
  ...uitS].map((p, volgorde) => ({ ...p, volgorde }));

// Kant-en-klare ideeën. Een product dat er niet (meer) is, valt vanzelf weg.
export const THEMAS = [
  { id: 'film', naam: 'Filmavond', tekst: 'Chips, snoep en een warme deken', items: ['chips', 'snoepmix', 'plaid'] },
  { id: 'borrel', naam: 'Borrelen', tekst: 'Een volle tafel, zonder alcohol', items: ['noten', 'pistache', 'pringles', 'cashews', 'bubbels'] },
  { id: 'koffie', naam: 'Koffietijd', tekst: 'Verse bonen, mooie mokken en iets lekkers', items: ['de-bonen', 'stroopwafels', 'cappuccino'] },
  { id: 'spel', naam: 'Spelavond', tekst: 'Voor het hele gezin', items: ['rummikub', 'speelkaarten', 'superchips', 'lemonade'] },
  { id: 'rust', naam: 'Even niks', tekst: 'Bad, kaars en thee', items: ['kneipp', 'geurkaars-rood', 'pukka', 'gezichtsmasker'] },
  { id: 'koken', naam: 'Goed koken', tekst: 'Een scherp mes, olie en kruiden', items: ['santoku', 'bertolli', 'verstegen', 'schort'] },
  { id: 'kind', naam: 'Voor de kinderen', tekst: 'Kleuren, bakken en spelen', items: ['stiften', 'uitstekers', 'knuffel'] },
  { id: 'buiten', naam: 'Eropuit', tekst: 'Goed gevuld de deur uit', items: ['staalfles', 'handschoenen', 'fietslampen', 'stroopwafels-vers'] },
  // Voorbeelden per budget: samen altijd binnen het bedrag.
  { id: 'v25', budget: 25, naam: 'Kleine dank', tekst: 'Chocolade, thee en een kaars', items: ['merci', 'pickwick', 'yankee'] },
  { id: 'v50', budget: 50, naam: 'Klassiek kerstpakket', tekst: 'Bubbels, noten, koffie en chocolade', items: ['bubbels', 'noten', 'de-bonen', 'merci', 'stroopwafels'] },
  { id: 'v50b', budget: 50, naam: 'Avond op de bank', tekst: 'Plaid, puzzels en chocolademelk', items: ['plaid', 'puzzel', 'marshmallow', 'bonbons-klein'] },
  { id: 'v75', budget: 75, naam: 'Beter thuiswerken', tekst: 'Toetsenbord, muis en verse koffie', items: ['toetsenbord', 'muis', 'de-bonen'] },
];

// Soorten waarvoor de etiketregels voor eten gelden.
export const ETEN = ['Chocolade en zoet', 'Borrel en hartig', 'Koffie en thee', 'Drinken zonder alcohol', 'Koken'];
/** Wat er volgens de regels nog mist voordat een product als gecontroleerd mag gelden. */
export function ontbreekt(p) {
  const eis = ETEN.includes(p.categorie) ? { inhoud: 'inhoud', ingredienten: 'ingrediënten', allergenen: 'allergenen', voeding: 'voedingswaarde', bewaren: 'bewaaradvies', fabrikant: 'fabrikant' }
    : p.categorie === EIGEN ? {} : { fabrikant: 'fabrikant', ...(p.van < 14 && { waarschuwing: 'waarschuwing' }) };
  return Object.keys(eis).filter((k) => !String(p[k] ?? '').trim()).map((k) => eis[k]);
}
