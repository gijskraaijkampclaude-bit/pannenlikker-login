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
   ['cotedor','HEMA','Witte reep praliné 200 g',1,'h10350045','Witte chocolade met een zachte vulling.'],
   ['puur-repen','Tony\'s Chocolonely','Twee repen puur van 180 g',1,'kchocolade-tonys-puur-1 kchocolade-tonys-puur-amandel','Eén gewone reep puur en één met amandel en zeezout.',{l:'8-99',z:'pure chocolade donker'}]]],
  ['Bonbons', '4-99', 'borrel', 'chocolade praline truffel zoet luxe', [
   ['merci','merci','Finest Selection 250 g',1,'kmerci-finest-selection-doos-van-250-gram','Acht soorten chocolade in één doos.'],
   ['bonbons-klein','HEMA','Bonbons 150 g',1,'h10350069','Een doosje om erbij te geven of zelf te houden.'],
   ['bonbondoos','HEMA','Bonbondoos met 16 stuks en flikken',1,'h10350088 h10350060','Zestien gevulde bonbons en een pak musketflikken van 150 g.',{z:'luxe'}],
   ['pistachebonbons','HEMA','Bonbons pistache en koffie',1,'h10350091 h10350071','Twee doosjes: 150 g met pistache en 160 g met koffiecrème.']]],
  ['Koek', '3-99', 'borrel koffie', 'koekjes biscuit zoet bij de koffie', [
   ['stroopwafels','HEMA','Stroopwafels in blik en een pak extra',2,'h10860081 h10860091','Een bewaarblik van 230 g en een pak met karamel en zeezout.',{z:'hollands typisch nederlands'}],
   ['stroopwafels-vers','HEMA','Stroopwafels met honing 365 g',1,'h10860083','Een vol pak voor bij de koffie.',{z:'hollands typisch nederlands'}],
   ['roomboter','Jules Destrooper','Finest koekjes 250 g',1,'kkoekjes-destrooper-finest-ass','Belgische koekjes met boter en chocolade.'],
   ['speculaas','HEMA','Speculaasjes, jan hagel en wafelkoekjes',2,'h24492501 h10860054 h10800014','Drie pakken koek voor bij de koffie. De speculaasjes zijn glutenvrij.',{z:'kerstkoekjes gebak'}],
   ['notenrepen','HEMA','Notenrepen, 3 smaken',1,'h10850001 h10850002 h10850003','Met fruit, vijgen en kokos. Handig voor onderweg.',{z:'gezond tussendoortje mueslireep',i:'borrel sport'}]]],
  ['Snoep', '5-99', 'borrel', 'snoepjes winegums zuur zoet', [
   ['snoepmix','HEMA','Klassieke snoepmix 1 kg',2,'h10200125','Een ruime zak met bekende snoepjes door elkaar.'],
   ['zuurmix','Haribo','Emmer Funny Mix en een zak Starmix',2,'kharibo-snoep-funny-mix-550gr ksnoep-haribo-starmix-zak-250gr','Samen 800 g snoep om te delen.'],
   ['oudhollands','HEMA','Oud-Hollands snoep, 3 zakken',1,'h10200112 h10200115 h10200110','Klassieke snoepmix, zwart-wit en zoethoutdrop.',{z:'drop dropjes nostalgie hollands'}]]]]],
 'Borrel en hartig': [9, [
  ['Noten', '4-99', 'borrel', 'nootjes borrelen snack', [
   ['cashews','HEMA','Cashewnoten 190 g',1,'h10650111','Geroosterd en gezouten.'],
   ['noten','HEMA','Luxe notenmix en kaasvlinders',1,'h10650101 h10661425','Een blik gezouten noten en een pak vlinders van roomboter en kaas.',{z:'kaas'}],
   ['pistache','HEMA','Pistachenoten, truffelchips en fornaccini',2,'h10650112 h10680005 h10713305','Drie dingen om bij een film leeg te eten.'],
   ['vruchtenmix','HEMA','Walnoten en cranberrymix',1,'h10650212 h10650202','Ongezouten, voor door de yoghurt of zo uit de hand.',{z:'gezond gedroogd fruit',i:'borrel sport'}]]],
  ['Chips en crackers', '4-99', 'borrel', 'borrelen hapjes zoutjes snack', [
   ['chips','HEMA','Truffelchips en groentechips',2,'h10680005 h10680018','Een zak met truffel en een zak van biologische groente.'],
   ['superchips','HEMA','Ribbelchips, 2 smaken',2,'h10660104 h10660103','Kruidenboter en crispy chili, elk 125 g.'],
   ['pringles','Pringles','Drie kokers van 165 g',2,'kchips-pringles-original-165gr kchips-pringles-paprika-165gr kchips-pringles-sour-cream-onion-165gr','Original, paprika en sour cream & onion.'],
   ['handchips','HEMA','Borrelpakket zonder alcohol',5,'h10650101 h10680005 h10713205 h10661425 h10740100 h17390120 h10713305','Noten, chips, grissini, kaasvlinders, dipkruiden en een fles sparkling tea.',{z:'borrelplank feest delen bubbels alcoholvrij'}],
   ['popcorn','HEMA','Popcorn, 3 smaken',2,'h10680100 h10680101 h10680102','Zoet-zout, zout en karamel, voor bij een film.',{z:'film bioscoop'}]]],
  ['Olijven en dips', '4-99', 'borrel', 'borrelen hapjes tapas snack', [
   ['olijven','HEMA','Groene olijven, 2 smaken',1,'h10720000 h10720001','Met citrus en pittig met tomaat, elk 200 g.',{z:'tapas'}],
   ['toastdips','HEMA','Toast, grissini en twee dips',2,'h10713312 h10713204 h10740042 h10740041','Aioli en baharat, met genoeg om te dippen.',{z:'saus dip tapas borrelplank'}]]]]],
 'Koffie en thee': [9, [
  ['Koffie', '16-99', 'koffie', 'espresso bakkie', [
   ['de-bonen','HEMA','Koffiebonen espresso 400 g',1,'h17160013','Versgemalen koffie met een volle smaak.',{z:'koffiebonen'}],
   ['bonen-kilo','HEMA','Koffiebonen espresso 1 kg',2,'h17160003','Een kilo voor wie elke dag maalt.',{z:'koffiebonen'}],
   ['lavazza','Lavazza','Qualità Rossa koffiebonen 1 kg',2,'kkoffie-lavazza-bonen-qualita-rossa-1000gr','Italiaanse melange voor espresso en cappuccino.',{z:'koffiebonen'}],
   ['decaf','HEMA','Cafeïnevrije bonen en mini-stroopwafels',2,'h17160006 h10861002','Een pond bonen zonder cafeïne, met iets erbij.',{z:'koffiebonen decafe cafeinevrij'}],
   ['nespresso','HEMA','Koffiecups, 3 dozen van 20',2,'h17180012 h17180014 h17180018','Lungo, espresso en ristretto. Passen op Nespresso.',{z:'capsules nespresso cups'}],
   ['senseo','HEMA','Koffiepads, 2 zakken van 40',2,'h17150061 h17150064','Regular en extra dark. Passen op Senseo.',{z:'senseo pads'}],
   ['crema','HEMA','Koffiebonen crema 1 kg',2,'h17160002','Zachte bonen voor een grote kop koffie.',{z:'koffiebonen'}],
   ['gemalen','Lavazza','Qualità Rossa, gemalen 250 g',1,'kkoffie-lavazza-gemalen-qualita-rossa-250gr','Voor het filter of het percolatorpotje.',{z:'filterkoffie snelfiltermaling'}]]],
  ['Thee en chocolademelk', '4-99', 'koffie rust', 'theezakjes warm drinken', [
   ['losse-thee','HEMA','Losse groene thee, blik en navulling',1,'h17190310 h17190313','Biologische thee met gember en citroengras.',{z:'losse thee'}],
   ['pickwick','HEMA','Biologische thee, 4 doosjes',1,'h17190300 h17190302 h17190303 h17190304','Gember, mango, jasmijn en rooibos. Samen tachtig zakjes.',{z:'bio thee'}],
   ['pukka','Pukka','Lemon, ginger en manukahoning',1,'kpukka-thee-lemon-ginger-manuka-honey-20-zakjes','Twintig zakjes kruidenthee.',{z:'kruidenthee'}],
   ['marshmallow','HEMA','Chocolademelk met marshmallows',2,'h17101013 kharibo-chamallows-speckies-zakje-van-175-g','Een pak poeder van 250 g en een zak marshmallows.',{z:'warme choco chocomel'}],
   ['clipper','Clipper','Biologische thee, 3 doosjes',1,'kthee-clipper-english-breakfast-bio-25stuks kthee-clipper-fairtrade-green-bio-25stuks kthee-clipper-fairtrade-infusion-chamomile-bio-25stuks','English breakfast, groen en kamille. Samen 75 zakjes.',{z:'bio thee fairtrade engelse'}],
   ['kruidenthee','Pukka','Relax en mint, 2 doosjes',1,'kpukka-relax-pent-cs-4x20-org kpukka-thee-mint-20-zakjes-pak-a-20-zak','Veertig zakjes kruidenthee voor de avond.',{z:'kruidenthee'}],
   ['latte','HEMA','Chai latte en tompouce latte',2,'h17101011 h17101012','Twee pakken poeder van 250 g, alleen melk erbij.',{z:'chai latte warm drinken'}]]],
  ['Koffie zetten', '14-99', 'koffie huis', 'koffie zetten servies', [
   ['frenchpress','HEMA','French press Takkie 0,6 liter',3,'h60000608','Zes deciliter koffie zonder apparaat.',{z:'cafetiere koffie zetten',i:'koffie huis'}],
   ['dubbelwand','HEMA','Dubbelwandige glazen, 4 stuks',2,'4*h80660346','Koffie blijft warm, je vingers niet.',{z:'espresso cappuccino glas thee',i:'koffie huis'}]]]]],
 'Drinken zonder alcohol': [9, [
  ['Bubbels en siroop', '4-99', 'borrel', 'alcoholvrij drinken fris 0.0 zonder alcohol', [
   ['bubbels','Darling Cellars','Alcoholvrije sparkling 75 cl',2,'h17390051','Mousserende sauvignon blanc zonder alcohol.',{l:'16-99',z:'champagne prosecco wijn'}],
   ['fever-tree','NOA','Sparkling tea earl grey en citrus 75 cl',2,'h17390121','Bruisende thee voor in een mooi glas.',{l:'12-99',z:'champagne'}],
   ['lemonade','HEMA','Bubbelsap, 2 flessen van 75 cl',3,'h10200210 h10200209','Appel en appel-aardbei, met prik.',{z:'limonade kinderchampagne sap'}],
   ['witte-wijn','Schoone Gevel','Natuurlik wit, alcoholvrij 75 cl',2,'h17378526','Alcoholvrije witte wijn.',{l:'16-99',z:'wijn'}],
   ['cocktails','HEMA','Alcoholvrije cocktails, 4 blikjes',1,'h17420042 h17420043 h17420045 h17420046','G&T, mojito, pink G&T en spritz, elk 25 cl.',{l:'16-99',z:'gin tonic cocktail mocktail'}]]]]],
 'Koken': [9, [
  ['Olie en kruiden', '16-99', 'koken', 'koken italiaans keuken', [
   ['bertolli','HEMA','Olijfolie Kalamata en kruidenmix',2,'h10760032 h10740101','Een halve liter extra vierge uit Griekenland, met café-de-pariskruiden.',{z:'olijfolie'}],
   ['truffelolie','HEMA','Olijfolie met basilicum en scrocchi',1,'h10760031 h10713350','Olie voor over pasta, met Italiaanse crackers.',{z:'olijfolie'}],
   ['verstegen','HEMA','Kruidenmix, 3 smaken',1,'h10740100 h10740101 h10740102','Tzatziki, café de Paris en pittige mango.',{z:'specerijen kruiden'}],
   ['chiliolie','HEMA','Olijfolie met chili en met basilicum',1,'h10760030 h10760031','Twee flesjes van 25 cl, voor pizza en pasta.',{z:'olie pizza pasta'}]]],
  ['Molens en vijzels', '16-99', 'koken', 'kruiden keukengerei', [
   ['molens','HEMA','Peper- en zoutmolen',2,'2*h80837800','Twee glazen molens van 18 cm.',{z:'peper zout molen'}],
   ['vijzel','HEMA','Vijzel van graniet',4,'h80820096','Zwaar en stevig, 13 cm breed.',{z:'kruiden stampen pesto'}]]]]],
 'Keuken en tafel': [21, [
  ['Bakken en snijden', '16-99', 'koken', 'keukengerei koken bakken', [
   ['koksmes','HEMA','Koksmes en universeel mes',2,'h80880024 h80810309','Een groot en een kleiner mes van roestvrij staal.',{l:'18-99',z:'keukenmes'}],
   ['santoku','HEMA','Santokumes',2,'h80880017','Japans model, goed voor dun snijden.',{l:'18-99',z:'keukenmes'}],
   ['weegschaal','Princess','Digitale keukenweegschaal',1,'c840854','Weegt op de gram, tot vijf kilo.'],
   ['bakset','HEMA','Springvorm 24 cm en spatel',4,'h80800601 h80840022','Voor appeltaart en cheesecake. Zonder PFAS.',{z:'bakvorm taart'}],
   ['mengkom','HEMA','Beslagkom 1,5 liter en spatel',4,'h80820110 h80840022','Voor pannenkoeken en koekjesdeeg.'],
   ['uitstekers','HEMA','Koekvormpjes, 12 stuks',1,'h80800630 h80800631','Figuren en dieren, om samen te bakken.',{l:'4-12',z:'uitsteekvormen kinderen koekjes'}],
   ['schort','HEMA','Keukenschort',1,'h5460006','Van katoen, met zakken.'],
   ['muffinvorm','HEMA','Muffinvorm met papiertjes',3,'h80800611 h80800624','Bakvorm zonder PFAS en 150 papieren vormpjes.',{l:'8-99',z:'cupcakes bakvorm'}],
   ['deegroller','HEMA','Houten deegroller en garde',2,'h80851205 h80820103','Voor koekjes, pizza en slagroom.',{l:'8-99',z:'pizza deeg'}],
   ['messenset','HEMA','Keukenmessen, set van 3',1,'h80810053','Drie messen voor elke dag.',{l:'18-99',z:'mes'}],
   ['borrelplank','HEMA','Houten borrelplank 48 × 31 cm',4,'h80810330','Groot genoeg voor een hele borrel.',{i:'koken borrel',z:'serveerplank snijplank'}]]],
  ['Pannen', '18-99', 'koken', 'koken bakken pan inductie', [
   ['tefal','HEMA','Koekenpan 28 cm, Milano',6,'h80120003','Keramische laag zonder PFAS. Ook voor inductie.',{z:'keramisch'}],
   ['wok','HEMA','Wokpan 28 cm, Malmö',7,'h80190034','Diepe pan voor groente en noedels.'],
   ['gietijzer','HEMA','Gietijzeren braadpan 24 cm, Lyon',10,'h80140025','Voor stoofvlees, soep en brood.',{z:'stoofpan'}],
   ['fondue','HEMA','Fondueset',8,'h80020028','Van roestvrij staal, met vorkjes.',{i:'koken borrel',z:'kaasfondue feest'}]]],
  ['Aan tafel', '12-99', 'huis koken', 'servies tafelen glas', [
   ['wijnglazen','HEMA','Wijnglazen, 4 stuks',4,'h9401012','Grote glazen van 490 ml.',{z:'glas'}],
   ['karaf','HEMA','Karaf 1,2 liter',4,'h9401151','Glas met een gedraaid reliëf.',{z:'water kan'}],
   ['cappuccino','HEMA','Cappuccinomokken, 2 stuks',2,'h80660358 h80660357','Aardewerk met spikkels, in rood en groen.',{i:'koffie huis',z:'mok kop'}],
   ['theepot','HEMA','Glazen theepot 1,7 liter',4,'h80660026','Je ziet de thee trekken.',{i:'koffie huis'}],
   ['borden','HEMA','Ontbijtborden en kommen voor twee',5,'2*h9650174 2*h9650134','Aardewerk in beige, twee borden en twee kommen.',{z:'bord kom'}],
   ['saladeschaal','HEMA','Saladeschaal 29 cm',5,'h9650354','Groen aardewerk met spikkels.',{z:'schaal kom'}],
   ['sapglazen','HEMA','Sapglazen, 8 stuks',3,'2*h9402017','Voor water, sap en limonade, elk 250 ml.',{z:'waterglas glazen'}],
   ['mokkenset','HEMA','Witte mokken, 2 stuks',2,'2*h80660302','New bone china, 350 ml.',{z:'mok beker koffie',i:'huis koffie'}],
   ['dienblad','HEMA','Dienblad van bamboe',3,'h80660382','Voor ontbijt op bed of de borrel buiten, 40 × 28 cm.',{z:'ontbijt'}]]],
  ['Apparaten', '18-99', 'koken', 'keukenapparaat elektrisch', [
   ['airfryer','Philips','Airfryer 6,2 liter',20,'h13110007','Groot genoeg voor een gezin.',{z:'heteluchtfriteuse'}],
   ['broodrooster','Philips','Broodrooster Daily',6,'c963102','Twee sleuven, met broodjesrek.',{z:'toaster'}],
   ['waterkoker','Pierre','Waterkoker 1,7 liter',7,'c965241','Snoerloos en snel heet.'],
   ['staafmixer','Philips','Staafmixer',4,'h13110004','Voor soep, saus en smoothies.',{z:'mixer'}],
   ['tosti','HEMA','Tosti-ijzer',6,'h80080014','Voor twee tosti\'s tegelijk.'],
   ['melkopschuimer','Pierre','Elektrische melkopschuimer',3,'c959507','Warm of koud melkschuim.',{i:'koffie koken',z:'cappuccino'}],
   ['handmixer','HEMA','Handmixer',3,'h80080003','Voor beslag, slagroom en aardappelpuree.',{z:'mixer bakken'}],
   ['blender','Tefal','Blendforce blender',8,'c984514','Voor smoothies, soep en saus.',{z:'smoothie',i:'koken sport'}]]],
  ['Eten voor onderweg', '3-99', 'huis buiten', 'lunch brood werk school', [
   ['lunchbox','HEMA','Lunchbox met vakken, groot',2,'h80650292','Losse vakken, dus niets loopt door elkaar.',{z:'broodtrommel'}],
   ['mepal','HEMA','Lunchboxen klein, 2 stuks',2,'h80650290 h80650289','Blauw en grijs, stapelbaar.',{z:'broodtrommel school'}]]]]],
 'Wonen': [21, [
  ['Kaarsen', '16-99', 'huis rust', 'kaars geur sfeer', [
   ['yankee','HEMA','Geurkaars warm wood',1,'h13508007','Kleine kaars in glas.'],
   ['geurkaars-rood','HEMA','Geurkaars cherry musk',2,'h13508012','Middelgrote kaars in glas.'],
   ['woodwick','HEMA','Geurkaars in keramiek',2,'h13508018','Jasmine amber, in een pot die je daarna kunt gebruiken.'],
   ['geurset','HEMA','Geurkaarsen, set van 3',2,'h13508073','Drie geuren in potjes van keramiek.'],
   ['droogbloemkaars','HEMA','Geurkaars kokos en vanille in keramiek',2,'h13508020','In een stenen pot die je daarna kunt gebruiken.',{z:'geurkaars'}],
   ['ledkaarsen','HEMA','Led-stompkaarsen, 2 stuks',2,'h13550232 h13550213','Flakkerend licht zonder vuur, 15 cm hoog.',{z:'nepkaars led'}]]],
  ['Plaids en kussens', '0-99', 'huis rust', 'deken warm bank fleece', [
   ['plaid','HEMA','Plaid sherpa 130 × 150 cm',5,'h7326215','Dikke, zachte deken voor op de bank.'],
   ['gebreid','HEMA','Plaid bouclé 130 × 150 cm',5,'h7326246','Groen, met een grove structuur.'],
   ['kussen','HEMA','Sierkussen 40 × 40 cm, met vulling',7,'h7326227 h7321370','Hoes van teddystof en een binnenkussen.'],
   ['bankdeken','HEMA','Teddyplaid 130 × 150 cm',5,'h7326229','Wit en dik, voor op de bank.']]],
  ['Sfeer', '16-99', 'huis', 'decoratie woonkamer interieur', [
   ['vaas','HEMA','Vaas Bink 18 cm',4,'h13326254','Wit keramiek, ook mooi zonder bloemen.'],
   ['fotolijst-zwart','HEMA','Fotolijst 20 × 30 cm, zwart',2,'h13611131','Van hout.'],
   ['fotolijst-hout','HEMA','Fotolijst 30 × 40 cm, naturel',3,'h13621040','Van licht hout, voor een poster of grote foto.'],
   ['lichtslinger','HEMA','Lichtsnoer met 100 lampjes',1,'h25510010','Twaalf meter, voor binnen en buiten.',{z:'kerstverlichting lampjes'}],
   ['fotolijst','HEMA','Houten fotolijst 30 × 40 cm',3,'h13626069','Voor een foto die je anders alleen op je telefoon hebt.',{z:'lijstje foto'}],
   ['vaas-kub','HEMA','Vaas Kub 28,5 cm',4,'h13326296','Oranje keramiek, sterk genoeg om alleen te staan.',{z:'bloemen'}],
   ['ledster','HEMA','Verlichte ster 28 cm',2,'h25510009','Voor het raam of in de tuin.',{z:'kerst kerstverlichting kerstster'}],
   ['kerstballen','HEMA','Kerstballen goud, 44 stuks',4,'h25100179','Een hele boom in één doos.',{z:'kerst kerstboom versiering'}],
   ['manden','HEMA','Manden van touw, 2 stuks',5,'h39800048 h39800047','Voor sleutels, speelgoed of wol.',{z:'opbergen mand'}],
   ['bellenwekker','HEMA','Wekker met bellen',2,'h13700002','Hier slaap je niet doorheen.',{z:'klok wekker'}]]]]],
 'Verzorging en warmte': [21, [
  ['Bad en huid', '14-99', 'rust', 'verzorging huid ontspannen', [
   ['handcreme','HEMA','Handcrème, 2 tubes',1,'2*h11300805','Voor thuis en in je tas.'],
   ['gezichtsmasker','HEMA','Gezichtsmaskers, 3 stuks',1,'h17860156 h17860164 h17860162','Hydraterend, reinigend en voedend.'],
   ['kneipp','HEMA','Badset met bruisballen',1,'h11304457 h11330065','Twee bruisballen voor een warm bad.',{z:'badzout bad'}],
   ['wellnessset','HEMA','Avond voor jezelf',3,'h11330039 h13508014','Douchegel, bodylotion en een geurkaars.'],
   ['slaapmasker','HEMA','Slaapmasker van satijn',1,'h18670055','Zacht op je gezicht, donker om je heen.',{z:'slapen'}],
   ['badjas','HEMA','Badjas van katoen, heren',6,'h23680070','Donkergrijs, met zakken.',{l:'18-99',v:'Welke maat?',o:'M|L|XL'}],
   ['trimmer','Braun','Baardtrimmer Series 3',2,'c961167','Oplaadbaar, met opzetkam.',{l:'18-99',z:'tondeuse baard scheren'}],
   ['handdoeken','HEMA','Hotelhanddoeken 50 × 100 cm, 2 stuks',3,'2*h5220031','Dik en extra zacht, in donkergrijs.',{z:'handdoek badkamer'}],
   ['fohn','HEMA','Haarföhn met koffer',4,'h11020301','Alles bij elkaar in een koffertje.',{l:'16-99',z:'haardroger haar föhn'}],
   ['haarborstel','HEMA','Haarborstel en scrunchies',1,'h11800412 h11870228','Een brede borstel en vier kleine scrunchies.',{l:'8-99',z:'haar borstel'}],
   ['scheerset','HEMA','Scheersysteem met scheerzeep',1,'h11937000 h11300064','Zes mesjes, een trimmer en een blok scheerschuim.',{l:'16-99',z:'scheren scheermes baard'}]]],
  ['Warm aan', '14-99', 'huis buiten', 'kleding warm winter', [
   ['sokken','HEMA','Herensokken, 5 paar',2,'h4151020','Donkerblauw, met een ribboord.',{v:'Welke schoenmaat?',o:'39-42|43-46'}],
   ['wolsokken','HEMA','Wollen herensokken',1,'h4120420','Naadloos en warm.',{v:'Welke schoenmaat?',o:'39-42|43-46'}],
   ['huissokken','HEMA','Zachte sokken, 2 paar',1,'h61102575 h61102576','Met beren en hartjes, maat 36 tot en met 41.'],
   ['muts-blauw','HEMA','Herenmuts',1,'h16520430','Zwarte beanie, één maat.'],
   ['handschoenen','HEMA','Handschoenen voor je telefoon',1,'h16521530','Gebreid, één maat. Je telefoon reageert er gewoon op.'],
   ['sjaal','HEMA','Sjaal met strepen',2,'h1762010','Lang en zacht, in bruine tinten.'],
   ['damesmuts','HEMA','Ribmuts met wol, dames',1,'h16440055','Zwart, één maat.',{z:'muts beanie'}]]]]],
 'Elektronica en werk': [21, [
  ['Geluid', '12-99', 'tech muziek', 'muziek bluetooth draadloos geluid', [
   ['jbl','JBL','Flip 7, bluetoothspeaker',4,'c959873','Waterdicht en verrassend hard.',{z:'speaker'}],
   ['retrospeaker','Sony','XB100, kleine bluetoothspeaker',2,'c934937','Past in je hand en speelt een hele dag.',{z:'speaker'}],
   ['koptelefoon','Sony','Koptelefoon WH-CH720N',4,'c923501','Draadloos, met ruisonderdrukking. Stil in de trein.',{z:'headphone'}],
   ['oordopjes','JLab','Go Sport ANC, draadloze oortjes',1,'c986597','Blijven zitten als je beweegt.',{i:'tech muziek sport',z:'earbuds oortjes'}],
   ['dabradio','Denver','DAB-18, retro radio',5,'c799246','Digitale radio in donker hout.',{z:'radio dab',l:'14-99'}],
   ['oortjes','HEMA','Draadloze oortjes in oplaadcase',1,'h39680051','Wit en klein, voor muziek en bellen.',{z:'oordopjes'}],
   ['sportoortjes','Soundcore','Sport X20, draadloze oortjes',1,'c953322','Met een haakje dat om je oor blijft zitten.',{i:'tech muziek sport',z:'oordopjes hardlopen'}]]],
  ['Opladen en vinden', '12-99', 'tech', 'telefoon accu usb gadget', [
   ['xtorm','BlueBuilt','Powerbank 20.000 mAh',2,'c959636','Laadt je telefoon een paar keer op.',{z:'opladen'}],
   ['anker','Anker','Nano powerbank 10.000 mAh',1,'c957256','Klein, met een ingebouwde kabel.',{z:'opladen'}],
   ['oplader','BlueBuilt','Draadloze oplader',1,'c948842','Leg je telefoon erop en hij laadt.',{z:'lader qi'}],
   ['airtag','Apple','AirTag 2',1,'c975309','Vindt je sleutels, tas of koffer terug.',{z:'tracker sleutels'}],
   ['kabels','HEMA','Laadkabels van 1,5 meter, 2 stuks',1,'h39680049 h39680019','Eén naar USB-C en één naar 8-pin.',{z:'kabel oplader usb-c lightning'}],
   ['autolader','HEMA','Draadloze autolader',1,'h41750067','Houdt je telefoon vast en laadt hem op.',{l:'18-99',z:'auto telefoonhouder'}]]],
  ['Thuiswerken', '14-99', 'tech lezen', 'bureau kantoor laptop werk', [
   ['laptopstandaard','BlueBuilt','Laptopstandaard, opvouwbaar',3,'c922158','Je scherm op ooghoogte.'],
   ['toetsenbord','BlueBuilt','Draadloos toetsenbord',3,'c958203','Plat en stil.',{z:'keyboard'}],
   ['muis','BlueBuilt','Stille draadloze muis',1,'c920296','Klikt zonder geluid.'],
   ['notitieboek','Moleskine','Notitieboek, 13 × 21 cm',1,'knotitieboek-moleskine-large-130x210-ln-sc-hydr-bl','Gelinieerd papier, zachte blauwe kaft.',{i:'lezen creatief',z:'schrift'}],
   ['vulpen','Parker','Jotter vulpen',1,'kvulpen-par-jot-rvs-gt','Van roestvrij staal, met goudkleurige clip.',{i:'lezen creatief',z:'pen schrijven'}],
   ['wekker','HEMA','Reiswekker',1,'h13780001','Analoog, zodat je telefoon buiten de slaapkamer blijft.',{i:'huis',z:'klok'}],
   ['agenda','HEMA','Agenda 2027, A5',1,'h14503108','Zwarte kaft, een week op twee bladzijden.',{i:'lezen',z:'kalender planner'}],
   ['weekplanner','HEMA','Weekplanner voor op je bureau',1,'h14103700','Scheurblok van 28 × 21 cm.',{i:'lezen',z:'planner bureau'}]]],
  ['Foto', '10-99', 'tech creatief', 'camera foto', [
   ['instax','Fujifilm','Instax Mini 13',4,'c981044','Foto\'s die meteen uit de camera komen. Film koop je er los bij.',{z:'polaroid'}]]],
  ['Gamen', '8-99', 'tech spel', 'gamen spelletjes computer', [
   ['arcade','HEMA','Retro spelcomputer',1,'h39600277','Ouderwetse spelletjes in je broekzak.',{l:'8-99',i:'tech spel',z:'game gameboy gamen spelletjes'}]]]]],
 'Spelen en maken': [21, [
  ['Spellen', '8-99', 'spel', 'spel spelletje gezelschapsspel bordspel spelavond familie', [
   ['rummikub','Goliath','Rummikub, reiseditie',2,'kgoliath-spel-rummikub-reiseditie','Het bekende spel in een blik.',{l:'7-99'}],
   ['domino','Goliath','Triominos, reiseditie',2,'kgoliath-triominos-the-original-travel-tour-edition-tin','Domino met drie hoeken, in een blik.',{l:'6-99'}],
   ['speelkaarten','Ravensburger','Koehandel',1,'kravensburger-spel-koehandel','Kaartspel met bieden en bluffen.',{l:'10-99',z:'kaartspel kaarten'}],
   ['regenwormen','HEMA','Pubquiz jaren 90, met buzzer',1,'h61160209','Voor wie de jaren negentig nog weet.',{l:'14-99',z:'quiz'}],
   ['mens','HEMA','After dinner game, 5 hints',1,'h61160332','Klein raadspel voor aan tafel.',{l:'12-99',z:'raadspel'}],
   ['monopoly','HEMA','Monopoly Takkie en Siepie',4,'h60000621','Het bekende bordspel met een hondje en een kat.',{l:'8-99',z:'bordspel'}],
   ['dobbelspellen','Clown','100 kaart- en dobbelspellen',1,'kclown-spel-kaarten-dobbel-100-spellen','Kaarten, dobbelstenen en genoeg spellen voor een jaar.',{l:'6-99',z:'kaartspel kaarten dobbelen yahtzee'}]]],
  ['Puzzels', '10-99', 'spel rust', 'legpuzzel stukjes puzzelen', [
   ['puzzel','Ravensburger','Magie van het maanlicht, 1000 stukjes',3,'kravensburger-puzzel-magie-van-het-maanlicht-1000st','Een grote puzzel voor lange avonden.'],
   ['jumbo-puzzel','Ravensburger','De dromenvanger, 1000 stukjes',3,'kravensburger-puzzel-de-dromenvanger-1000st','Een puzzel voor een paar avonden.'],
   ['grachtenpuzzel','HEMA','Grachtenpanden, 1000 stukjes',2,'h61102514','Een Hollandse gracht van 70 × 50 cm.',{z:'amsterdam'}]]],
  ['Tekenen en maken', '6-99', 'creatief', 'knutselen hobby tekenen kleuren', [
   ['aquarel','HEMA','Aquarelset, 25-delig',2,'h60720081','Waterverf met penselen.',{z:'verf schilderen'}],
   ['acryl','HEMA','Acrylverf, 18 kleuren',2,'h60720082','Tubes van 20 ml, voor doek en papier.',{z:'verf schilderen'}],
   ['kleur48','HEMA','Kleurpotloden, 36 stuks',1,'h60720062','Met stevige, heldere kleuren.',{z:'kleurpotloden'}],
   ['haken','HEMA','Haakset Takkie',1,'h60702844','Alles om zelf een hondje te haken.',{l:'12-99',z:'haken wol garen'}],
   ['fimo','Fimo','Boetseerklei, 12 kleuren',1,'kfimo-staedtler-klei-fimo-colourpack-12-boho-colours-etui-a-12-stuk','Klei die hard wordt in de oven.',{l:'8-99',z:'klei kleien sieraden'}],
   ['koala-haken','HEMA','Haakset koala',1,'h60700074','Alles om zelf een koala te haken.',{l:'12-99',z:'haken wol garen'}],
   ['borduren','HEMA','Borduurring met 50 kleuren garen',1,'h60702846 h60760052','Twee ringen met stof, naalden en alle kleuren.',{l:'10-99',z:'borduren handwerken naaien'}],
   ['schetsboek','HEMA','Schetsboek A4 met tekenpotloden',1,'h60720075 h60720063','Spiraalboek en zes potloden van hard tot zacht.',{l:'8-99',z:'schetsen tekenen potlood'}],
   ['ezel','HEMA','Canvasdoeken, penselen en mini-ezel',2,'h60702808 h60720067 h60720077','Drie doeken van 20 × 20 cm en vijf penselen.',{z:'schilderen verf canvas'}],
   ['kralen','HEMA','Glaskralen en touw',1,'h15920136 h15900403','Ruim 100 g kralen in heldere kleuren.',{l:'6-99',z:'sieraden armband kralen'}]]]]],
 'Buiten en klussen': [21, [
  ['Onderweg', '10-99', 'buiten', 'reizen wandelen buiten', [
   ['dopper','HEMA','Waterfles 600 ml',2,'h80690064','Blauw, lichtgewicht en lekvrij.',{z:'drinkfles',l:'6-99'}],
   ['staalfles','HEMA','Isoleerfles 500 ml',2,'h80650247','Houdt koud en warm.',{z:'thermosfles drinkfles'}],
   ['wandelthermos','HEMA','Thermoskan 1 liter',3,'h80660025','Voor koffie langs de lijn of op de werkplaats.',{z:'thermosfles isoleerkan'}],
   ['thermosbeker','HEMA','Isoleerfles 350 ml',2,'h80650244','Klein, voor in je tas of de bekerhouder.',{i:'buiten koffie',z:'koffiebeker isoleerbeker'}],
   ['nekkussen','HEMA','Nekkussen van traagschuim',3,'h18640070','Oprolbaar, voor vliegtuig en trein.',{z:'reiskussen'}],
   ['portemonnee','HEMA','Leren portemonnee',1,'h18150059','Bruin leer, voor kaarten en briefjes.',{l:'16-99',i:'huis',z:'portefeuille'}],
   ['koffer','HEMA','Koffer voor onder je stoel',12,'h18670035','Blauw, 19 liter. Past als handbagage.',{z:'handbagage reistas'}],
   ['paraplu','HEMA','Windvaste paraplu, opvouwbaar',2,'h16830013','Zwart, ook als het hard waait.',{i:'buiten huis',z:'regen'}],
   ['rugtas','HEMA','Opvouwbare rugtas',1,'h18640056','Klein in je koffer, groot als je hem nodig hebt.',{z:'rugzak tas'}],
   ['zakmes','HEMA','Zakmes',1,'h81000131','Roestvrij staal, 9 cm dicht.',{l:'18-99',z:'mes kamperen'}],
   ['ehbo','HEMA','EHBO-set, 42-delig',2,'h41760014','Voor in de auto, de rugzak of thuis.',{l:'14-99',i:'buiten huis',z:'verband pleisters'}]]],
  ['Fiets en gereedschap', '12-99', 'klus buiten', 'fiets klussen gereedschap', [
   ['fietslampen','HEMA','Fietslampjes, 2 sets',1,'h41150074 h41150077','Eén set op usb en één als reserve.',{i:'buiten sport',z:'fietsverlichting'}],
   ['schroefset','Bosch','PSR Select, accuschroevendraaier',4,'c207150','Voor kasten, lampen en alles met een schroef.',{l:'18-99',z:'schroefmachine'}],
   ['fietstas','HEMA','Fietstas shopper 25 liter',5,'h41150055','Zwart, met een klik aan je bagagedrager.',{i:'buiten sport',z:'fiets tas'}],
   ['koplamp','HEMA','Ledkoplamp voor je fiets',1,'h41150083','Felle lamp voor aan de voorkant.',{i:'buiten sport',z:'fietslamp verlichting'}],
   ['klusset','HEMA','Hamer, rolmaat en schroevendraaiers',3,'h81000071 h81000073 h81000066','Voor de meeste klussen in huis.',{l:'16-99',i:'klus',z:'gereedschapsset'}],
   ['ijskrabber','HEMA','IJskrabber met handschoen',1,'h41750053','Warme hand, schone ruit.',{l:'18-99',i:'buiten klus',z:'auto winter'}]]],
  ['In de tuin', '14-99', 'tuin', 'tuin terras balkon buiten', [
   ['jeudeboules','HEMA','Jeu de boules',3,'h15800299','Kunststof ballen, voor gras en strand.',{l:'5-99',i:'spel buiten',z:'buitenspel petanque'}]]]]],
 'Voor kinderen': [21, [
  ['Speelgoed', '2-10', 'spel', 'speelgoed kind kinderen spelen', [
   ['lego','LEGO','Technic Ford GT40',6,'c972692','Racewagen uit 1966, om zelf te bouwen.',{l:'9-99',z:'bouwen techniek'}],
   ['knuffel','HEMA','Knuffelbeer',4,'h61102447','Zacht en groot genoeg om vast te houden.',{l:'0-12',z:'teddybeer'}],
   ['kinderkoptelefoon','HEMA','Koptelefoon voor kinderen, USB-C',2,'h39600316','Voor filmpjes op de achterbank.',{l:'3-10',i:'muziek tech',z:'koptelefoon'}],
   ['konijn','HEMA','Knuffelkonijn',2,'h61102446','Zacht konijn om mee te slapen.',{l:'0-10',z:'knuffel konijn'}],
   ['houtauto','HEMA','Houten auto\'s, 6 stuks',2,'h15100560','Een heel wagenpark van hout.',{l:'2-6',z:'houten speelgoed auto autootjes'}],
   ['xylofoon','HEMA','Houten xylofoon en tamboerijn',2,'h15100520 h15100518','Samen een klein orkest.',{l:'2-7',i:'spel muziek',z:'muziekinstrument houten speelgoed'}],
   ['kinderpuzzels','HEMA','Takkie en Siepie puzzels, 3 stuks',1,'h41501006','Drie puzzels met de hond en de kat van HEMA.',{l:'3-8',z:'puzzel legpuzzel'}]]],
  ['Knutselen', '3-12', 'creatief', 'knutselen kind kinderen hobby', [
   ['playdoh','Staedtler','Boetseerklei, 2 sets',2,'2*kstaedtler-boetseerklei-noris-jumbo-set-12-kleuren','Twee keer twaalf kleuren om te kneden.',{l:'3-10',i:'creatief',z:'klei kleien'}],
   ['kleur','Bruynzeel','Kleurpotloden in blik, 60 stuks',2,'kkleurpotloden-bruynzeel-super-sixties-kever-in-blik-60stuks','Zestig kleuren in een blik met een kever erop.',{l:'4-12'}],
   ['stiften','HEMA','Potloden en viltstiften, 200 stuks',3,'h15990156 h15905024','Een emmer met honderd potloden en een emmer met honderd viltstiften.',{l:'4-12',z:'kleurpotloden'}],
   ['strijkkralen','HEMA','Strijkkralen, 6 × 350 stuks',1,'h15940044','Leggen, strijken en klaar.',{l:'5-12',i:'creatief',z:'kralen'}],
   ['stoepkrijt','HEMA','Stoepkrijt en bordkrijt',2,'h15990245 h15988704','Vijftien dikke krijtjes en veertig dunne.',{l:'3-10',i:'creatief buiten',z:'krijt buitenspelen'}]]],
  ['Baby en peuter', '0-4', 'spel', 'baby peuter kind speelgoed kraamcadeau', [
   ['babyslofjes','HEMA','Zachte slofjes voor een pasgeborene',1,'h33200440','Beige teddystof, voor de eerste maanden.',{l:'0-1',z:'baby kraamcadeau geboorte',i:'huis'}],
   ['badeenden','HEMA','Badeendjes, 8 stuks',1,'h15130474','Een hele familie voor in bad.',{l:'1-6',z:'bad speelgoed baby eend'}],
   ['vormentrein','HEMA','Houten vormentrein',3,'h15100501','Trein van 44 cm met blokken om te stapelen.',{l:'1-4',z:'houten speelgoed blokken'}]]]]],
 'Huisdieren': [21, [
  ['Honden', '14-99', 'dier', 'hond honden huisdier puppy', [
   ['hondentouw','HEMA','Bot en frisbee voor je hond',1,'h61140611 h61140626','Om op te kauwen en achteraan te rennen.'],
   ['hondenspeeltjes','HEMA','Rookworst en tompouce, hondenspeeltjes',1,'h61140622 h61140612','De een piept, de ander kraakt.'],
   ['hondenkleed','HEMA','Oprolbaar kleed voor je hond',2,'h61100337','Zachte ligplek van 47 × 67 cm.',{z:'hondenmand deken'}],
   ['voerbak','HEMA','Voerbak Takkie',2,'h61140600','Stevige bak voor brokken of water.',{z:'voerbak drinkbak'}]]],
  ['Katten', '14-99', 'dier', 'kat katten poes huisdier kitten', [
   ['kattenhengel','HEMA','Speelhengel en muis op wieltjes',1,'h61140630 h61140629','Voor katten die liever jagen dan slapen.'],
   ['krabkleed','HEMA','Krabkleed muis 50 cm',1,'h61100348','Beter dan de bank.',{z:'krabpaal'}]]]]],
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
  { id: 'film', naam: 'Filmavond', tekst: 'Popcorn, snoep en een warme deken', items: ['popcorn', 'snoepmix', 'plaid'] },
  { id: 'borrel', naam: 'Borrelen', tekst: 'Een volle tafel, zonder alcohol', items: ['noten', 'pistache', 'pringles', 'cashews', 'bubbels'] },
  { id: 'koffie', naam: 'Koffietijd', tekst: 'Verse bonen, mooie mokken en iets lekkers', items: ['de-bonen', 'stroopwafels', 'cappuccino'] },
  { id: 'spel', naam: 'Spelavond', tekst: 'Voor het hele gezin', items: ['rummikub', 'speelkaarten', 'superchips', 'lemonade'] },
  { id: 'rust', naam: 'Even niks', tekst: 'Bad, kaars en thee', items: ['kneipp', 'geurkaars-rood', 'pukka', 'gezichtsmasker'] },
  { id: 'koken', naam: 'Goed koken', tekst: 'Een scherp mes, olie en kruiden', items: ['santoku', 'bertolli', 'verstegen', 'schort'] },
  { id: 'kind', naam: 'Voor de kinderen', tekst: 'Kleuren, bakken en spelen', items: ['stiften', 'uitstekers', 'konijn'] },
  { id: 'buiten', naam: 'Eropuit', tekst: 'Goed gevuld de deur uit', items: ['staalfles', 'handschoenen', 'fietslampen', 'stroopwafels-vers'] },
  { id: 'hond', naam: 'Voor je hond', tekst: 'Speelgoed, een kleed en een bak', items: ['hondenspeeltjes', 'hondentouw', 'hondenkleed', 'voerbak'] },
  { id: 'kat', naam: 'Voor je kat', tekst: 'Jagen, krabben en een kop thee voor jezelf', items: ['kattenhengel', 'krabkleed', 'clipper'] },
  { id: 'bakken', naam: 'Zelf bakken', tekst: 'Muffins, koekjes en een mixer', items: ['muffinvorm', 'deegroller', 'handmixer'] },
  { id: 'maken', naam: 'Met je handen', tekst: 'Haken, borduren en tekenen', items: ['koala-haken', 'borduren', 'schetsboek'] },
  { id: 'baby', naam: 'Net een kleintje', tekst: 'Slofjes, badeendjes en een konijn', items: ['babyslofjes', 'badeenden', 'konijn'] },
  { id: 'ontbijt', naam: 'Ontbijt op bed', tekst: 'Een dienblad, verse koffie en mooie mokken', items: ['dienblad', 'gemalen', 'mokkenset'] },
  { id: 'fiets', naam: 'Op de fiets', tekst: 'Een tas, een lamp en een warme muts', items: ['fietstas', 'koplamp', 'damesmuts'] },
  { id: 'kerst', naam: 'Kerst in huis', tekst: 'Een ster, kerstballen en ledkaarsen', items: ['ledster', 'kerstballen', 'ledkaarsen'] },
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
