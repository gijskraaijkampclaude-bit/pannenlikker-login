// Startassortiment met bestaande producten. De leverancier is een voorstel, en punten en inkoop zijn
// ramingen: groothandels tonen hun prijs pas na inloggen. Alles staat daarom op gecontroleerd = 0
// tot het magazijn prijs en etiket (allergenen!) heeft nagekeken. Ook de leeftijd is een richtlijn.
const FOOD = 'Foodgroothandel (Sligro, HANOS, Makro)', SPEL = 'Otto Simon', GESCHENK = 'Xindao of PF Concept', THUIS = 'Keukengroothandel', IMPORT = 'Importeur met voorraad in Nederland';
const DROGIST = 'Drogisterijgroothandel', TECH = 'Elektronicagroothandel', KLUS = 'Gereedschapsgroothandel', BOEK = 'CB (boekengroothandel)', KAART = 'Uitgever van de kaart';
const DIER = 'Dierengroothandel', PLANT = 'Plantenkweker', SPORT = 'Sportgroothandel', KANTOOR = 'Kantoorgroothandel', HOBBY = 'Hobbygroothandel';

// categorie: [btw, [[groep, leeftijd, interesses, zoekwoorden, [producten]]]]
// product: [id, merk, naam, punten, ruimte, leverancier, per verpakking, omschrijving, { l: leeftijd, i: interesses, z: zoekwoorden, v: vraag bij het doorgeven, o: vaste antwoorden, btw }]
const S = {
 'Chocolade en zoet': [9, [
  ['Chocolade', '4-99', 'borrel', 'choco reep tablet snoepen zoet', [
   ['tony-melk','Tony\'s Chocolonely','Melkchocolade 180 g',4,1,FOOD,15,'De bekende dikke reep met ongelijke stukken.'],
   ['tony-zeezout','Tony\'s Chocolonely','Melk karamel zeezout 180 g',4,1,FOOD,15,'Melkchocolade met karamel en een vleugje zeezout.'],
   ['tony-puur','Tony\'s Chocolonely','Extra puur 70% 180 g',4,1,FOOD,15,'Pure chocolade voor wie het minder zoet wil.'],
   ['verkade','Verkade','Chocoladerepen, 3 smaken',7,1,FOOD,10,'Melk, puur en wit in één pakket.'],
   ['cotedor','Côte d\'Or','Tabletten melk en puur, 2 stuks',6,1,FOOD,12,'Belgische chocolade met een volle smaak.'],
   ['milka','Milka','Hele hazelnoten 270 g',5,1,FOOD,12,'Melkchocolade met hele hazelnoten.'],
   ['droste','Droste','Pastilles puur 100 g',3,1,FOOD,12,'Klassieke chocoladepastilles in een koker.'],
   ['breekchocolade','Callebaut','Melkchocolade, breekstukken 400 g',9,1,FOOD,8,'Dikke stukken om van te snoepen of mee te bakken.',{i:'borrel koken',z:'bakchocolade'}]]],
  ['Bonbons', '4-99', 'borrel', 'chocolade praline truffel zoet luxe', [
   ['ferrero','Ferrero Rocher','Doos 200 g',7,2,FOOD,8,'Bonbons met hazelnoot en een krokant laagje.'],
   ['lindor','Lindt','Lindor melk 200 g',7,1,FOOD,8,'Zachte chocoladeballen, los verpakt.'],
   ['merci','merci','Finest Selection 250 g',6,1,FOOD,10,'Acht soorten chocolade in één doos.'],
   ['leonidas','Leonidas','Belgische pralines 250 g',14,1,FOOD,6,'Een doosje gemengde pralines.'],
   ['truffels','Mathez','Cacaotruffels 250 g',7,1,FOOD,8,'Zachte truffels met een laagje cacao.'],
   ['bonbondoos','Ongemerkt','Handgemaakte bonbons, 16 stuks',22,1,FOOD,6,'Zestien gevulde bonbons, elk met een eigen kleur.',{z:'luxe'}],
   ['bonbons-klein','Ongemerkt','Bonbons in doosje, 4 stuks',8,1,FOOD,12,'Klein doosje om erbij te geven.'],
   ['truffelschaal','Ongemerkt','Gemengde truffels 300 g',15,1,FOOD,6,'Truffels met cacao, kokos en stukjes noot.']]],
  ['Koek', '3-99', 'borrel koffie', 'koekjes biscuit zoet bij de koffie', [
   ['stroopwafels','Daelmans','Stroopwafels in blik 230 g',7,2,FOOD,8,'Karamelstroopwafels in een bewaarblik.',{z:'hollands typisch nederlands'}],
   ['lotus','Lotus','Biscoff speculoos 250 g',3,1,FOOD,10,'Het koekje dat je kent van bij de koffie.',{z:'speculaas'}],
   ['roomboter','Jules Destrooper','Roomboterkoekjes 250 g',7,2,FOOD,8,'Belgische koekjes met echte boter.'],
   ['amandelrepen','Ongemerkt','Amandelrepen, 6 stuks',8,1,FOOD,10,'Knapperige repen met amandel en honing.'],
   ['stroopwafels-vers','Ongemerkt','Verse stroopwafels, 2 pakken',9,2,FOOD,8,'Van de bakker, kort van tevoren ingekocht.',{z:'hollands typisch nederlands bakker'}]]],
  ['Snoep', '5-99', 'borrel', 'snoepjes winegums zuur zoet', [
   ['snoepmix','Haribo','Snoepmix 1 kg',8,2,FOOD,6,'Een ruime zak winegums en zuur snoep.'],
   ['jellybelly','Jelly Belly','Jelly beans, 20 smaken',8,1,FOOD,10,'Kleine boontjes met uitgesproken smaken.'],
   ['zuurtjes','Napoleon','Zuurtjesmix 1 kg',9,1,FOOD,6,'Harde snoepjes met een zure kern.',{l:'6-99'}],
   ['zuurmix','Ongemerkt','Zure snoepmix 1 kg',8,2,FOOD,6,'Zure matten, staven en ringen door elkaar.'],
   ['oudhollands','Ongemerkt','Oud-Hollands snoep in pot',10,2,FOOD,6,'Gekleurde zuurtjes zoals vroeger, in een glazen pot.']]],
  ['Voor op brood', '3-99', 'borrel koken', 'ontbijt broodbeleg beleg', [
   ['bonne-maman','Bonne Maman','Aardbeienjam 370 g',4,1,FOOD,6,'Jam met grote stukken fruit.'],
   ['honing','De Traay','Bloemenhoning 350 g',6,1,FOOD,6,'Honing van een Nederlandse imkerij.',{z:'bijen imker'}],
   ['jamset','Ongemerkt','Jam in potjes, 3 smaken',12,2,FOOD,6,'Drie kleine potten met veel fruit.'],
   ['acaciahoning','Ongemerkt','Acaciahoning 500 g',9,1,FOOD,6,'Lichte, vloeibare honing.',{z:'bijen imker'}]]],
  ['Ontbijt en fruit', '4-99', 'koken', 'ontbijt gezond yoghurt', [
   ['granola','Ongemerkt','Granola met noten 500 g',8,2,FOOD,6,'Geroosterde haver met noten en honing.',{z:'muesli cruesli'}],
   ['dadels','Ongemerkt','Medjouldadels 500 g',9,1,FOOD,8,'Grote, zachte dadels.',{i:'borrel',z:'gedroogd fruit ramadan'}],
   ['droogfruit','Ongemerkt','Gedroogd fruit en noten 750 g',14,2,FOOD,6,'Mix van fruit en noten om uit te delen.',{i:'borrel',z:'snack gezond'}]]]]],
 'Borrel en hartig': [9, [
  ['Kaas en worst', '4-99', 'borrel', 'borrelplank borrelen hapjes', [
   ['old-amsterdam','Old Amsterdam','Oude kaas, stuk 300 g',8,1,FOOD,8,'Gerijpte Goudse kaas, vacuüm verpakt.'],
   ['beemster','Beemster','Extra belegen kaas 450 g',10,1,FOOD,6,'Noord-Hollandse kaas van melk uit de polder.'],
   ['edammer','Frico','Edammer kaasbol 900 g',15,2,FOOD,6,'Hele Edammer in rode waslaag.'],
   ['fuet','Casademont','Fuet 150 g',5,1,FOOD,10,'Spaanse gedroogde worst van varkensvlees.',{z:'droge worst salami'}],
   ['salami','Citterio','Salame Milano 200 g',7,1,FOOD,8,'Fijne Italiaanse salami van varkensvlees.'],
   ['borrelpakket','Ongemerkt','Borrelpakket voor vier',24,5,FOOD,1,'Kaas, worst, toast, dip en olijven bij elkaar.',{z:'borrelplank feest delen'}],
   ['kaaschutney','Ongemerkt','Kazen met chutney',23,3,FOOD,4,'Drie stukken kaas met vijgen- en uienchutney.',{z:'borrelplank vegetarisch'}],
   ['droogvlees','Ongemerkt','Gerijpte ham, dun gesneden 200 g',9,1,FOOD,8,'Droog gerijpte ham van varkensvlees.',{z:'vleeswaren'}]]],
  ['Noten en chips', '5-99', 'borrel muziek', 'snacks filmavond hartig zout', [
   ['chips','Lay\'s','Sensations Thai Sweet Chilli',3,3,FOOD,10,'Zoet en licht pittig, voor bij de film.'],
   ['superchips','Lay\'s','Superchips paprika 200 g',3,3,FOOD,10,'Dikke ribbelchips met paprikasmaak.'],
   ['pringles','Pringles','Paprika, 2 bussen',6,2,FOOD,9,'Gestapelde chips in een bus die weer dicht kan.'],
   ['popcorn','Jimmy\'s','Popcorn, 3 smaken',6,3,FOOD,8,'Zoet, zout en karamel voor een filmavond.',{z:'film bioscoop'}],
   ['noten','Duyvis','Oven Roasted notenmix 175 g',4,1,FOOD,12,'Gemengde noten uit de oven.'],
   ['pistache','Wonderful','Pistachenoten 220 g',6,1,FOOD,8,'Geroosterd en gezouten, in de dop.'],
   ['cashews','Ongemerkt','Cashewnoten en amandelen 300 g',8,1,FOOD,10,'Ongezouten noten, kort geroosterd.'],
   ['handchips','Ongemerkt','Handgebakken chips 150 g',4,2,FOOD,10,'Dikke chips met schil, licht gezouten.']]],
  ['Olijven, dip en toast', '4-99', 'borrel', 'borrelplank tapas hapjes', [
   ['olijven','Fragata','Groene olijven 3 blikjes',5,1,FOOD,8,'Spaanse olijven met verschillende vullingen.'],
   ['toast','Haust','Toastjes, 2 pakken',3,2,FOOD,10,'Ronde toastjes voor kaas en salade.',{z:'crackers'}],
   ['tapenade','Bertolli','Pesto alla Genovese 185 g',4,1,FOOD,6,'Pesto met basilicum, voor pasta en brood.',{i:'borrel koken',z:'groene saus'}],
   ['olijven-gevuld','Ongemerkt','Gevulde olijven 350 g',7,1,FOOD,6,'Groene olijven zonder pit, met paprika.']]]]],
 'Koffie en thee': [9, [
  ['Koffiebonen en gemalen koffie', '16-99', 'koffie', 'espresso filterkoffie', [
   ['de-bonen','Douwe Egberts','Aroma Rood koffiebonen 500 g',10,2,FOOD,4,'De vertrouwde Nederlandse smaak, als bonen.'],
   ['lavazza','Lavazza','Qualità Oro bonen 500 g',12,2,FOOD,6,'Italiaanse arabica, zacht en rond.'],
   ['segafredo','Segafredo','Intermezzo bonen 1 kg',15,2,FOOD,6,'Stevige Italiaanse melange voor espresso.'],
   ['simonlevelt','Simon Lévelt','Biologische koffiebonen 250 g',9,1,FOOD,8,'Biologische koffie van een Nederlandse brander.',{z:'bio duurzaam'}],
   ['illy','illy','Classico gemalen 250 g',9,1,FOOD,6,'Espresso in het bekende blik.'],
   ['bonen-kilo','Ongemerkt','Espressobonen 1 kg',17,2,FOOD,6,'Donker gebrand, voor de volautomaat.',{z:'voordeel'}],
   ['decaf','Ongemerkt','Cafeïnevrije bonen 500 g',12,2,FOOD,6,'De smaak van koffie, ook laat op de avond.',{z:'decaf cafeinevrij'}]]],
  ['Cups en pads', '16-99', 'koffie', 'capsules koffiecups koffiepads', [
   ['nespresso','L\'OR','Espressocups, 40 stuks',15,2,FOOD,5,'Vier smaken voor Nespresso-apparaten.'],
   ['senseo','Senseo','Classic koffiepads, 48 stuks',8,2,FOOD,8,'Voorraad voor een paar weken koffie.']]],
  ['Thee', '8-99', 'koffie rust', 'theezakjes warme drank', [
   ['pickwick','Pickwick','Theedoos, 6 smaken',9,2,FOOD,6,'Kistje met zes soorten thee.'],
   ['pukka','Pukka','Selection box, 45 zakjes',13,2,FOOD,4,'Biologische kruidenthee in negen smaken.',{z:'bio kruiden'}],
   ['twinings','Twinings','Earl Grey, 50 zakjes',6,1,FOOD,12,'Zwarte thee met bergamot.',{z:'engels zwarte thee'}],
   ['clipper','Clipper','Groene thee, 40 zakjes',5,1,FOOD,12,'Biologische groene thee.',{z:'bio'}],
   ['yogitea','Yogi Tea','Gember citroen, 17 zakjes',4,1,FOOD,12,'Kruidenthee met gember en citroengras.',{z:'verkouden keel bio'}],
   ['losse-thee','Ongemerkt','Losse thee, 4 soorten',14,1,FOOD,6,'Zwart, groen, rooibos en kruiden, met een theezeefje.',{z:'theeproeverij'}]]],
  ['Warme chocolade', '4-99', 'koffie borrel', 'chocolademelk cacao', [
   ['cacao','Blooker','Cacaopoeder 250 g',5,1,FOOD,6,'Voor warme chocolademelk en om mee te bakken.',{i:'koffie koken'}],
   ['monbana','Monbana','Chocoladepoeder 1 kg',14,2,FOOD,6,'Voor romige warme chocolademelk zoals in het café.'],
   ['marshmallow','Ongemerkt','Warme chocolade met marshmallows',11,1,FOOD,6,'Vier porties chocolade, met een zakje marshmallows.',{z:'chocomel winter'}]]]]],
 'Drinken zonder alcohol': [9, [
  ['Bier en bubbels zonder alcohol', '18-99', 'borrel', 'alcoholvrij 0.0 feest proosten', [
   ['heineken00','Heineken','0.0, 6 flesjes',7,5,FOOD,4,'Alcoholvrij pils in een handige draagdoos.',{z:'pils biertje'}],
   ['bubbels','Freixenet','0,0% Sparkling Rosé 75 cl',8,3,FOOD,6,'Alcoholvrije bubbels voor oud en nieuw.',{z:'champagne prosecco cava wijn'}],
   ['crodino','Crodino','Alcoholvrij aperitief, 8 flesjes',10,3,FOOD,6,'Italiaans aperitief met een bittere smaak.',{z:'mocktail cocktail spritz'}]]],
  ['Fris en siroop', '5-99', 'borrel', 'frisdrank limonade alcoholvrij', [
   ['fever-tree','Fever-Tree','Tonic, 4 flesjes',6,3,FOOD,6,'Tonic met een fijne, droge smaak.'],
   ['lemonade','Fever-Tree','Sicilian Lemonade, 4 flesjes',6,3,FOOD,6,'Frisse limonade van Siciliaanse citroenen.',{z:'citroen'}],
   ['monin','Monin','Karamelsiroop 25 cl',7,2,FOOD,6,'Voor in de koffie of over het ijs.',{i:'koffie borrel'}]]]]],
 'Koken': [9, [
  ['Olie, azijn en kruiden', '16-99', 'koken', 'smaakmakers keuken specerijen', [
   ['bertolli','Bertolli','Olijfolie extra vergine 500 ml',10,2,FOOD,6,'Voor over de salade en in de keuken.'],
   ['balsamico','Ponti','Aceto balsamico 250 ml',5,1,FOOD,6,'Azijn uit Modena, zoet en zuur.'],
   ['verstegen','Verstegen','Kruidenmolens, set van 3',9,1,FOOD,6,'Zout, peper en Italiaanse kruiden.'],
   ['pimenton','La Chinata','Gerookt paprikapoeder 70 g',5,1,FOOD,12,'Spaanse paprika, gerookt op eikenhout.',{z:'pimenton'}],
   ['peper','Verstegen','Pepermelange, hele korrels',6,1,FOOD,8,'Vijf soorten peper voor in de molen.'],
   ['sriracha','Flying Goose','Sriracha 455 ml',5,1,FOOD,12,'Pittige saus met knoflook.',{z:'hete saus aziatisch chili'}],
   ['olie-azijn','Ongemerkt','Olijfolie en azijn, 2 flessen',17,3,FOOD,4,'Twee flessen met schenktuit voor op tafel.',{z:'dressing'}],
   ['truffelolie','Ongemerkt','Olijfolie met truffelsmaak 250 ml',12,1,FOOD,6,'Een paar druppels over pasta of risotto.'],
   ['picual','Hojiblanca','Spaanse olijfolie 500 ml',13,2,FOOD,6,'Extra vergine uit Andalusië.'],
   ['sichuan','Ongemerkt','Sichuanpeper 50 g',6,1,FOOD,12,'Peper die tintelt op je tong.',{z:'chinees aziatisch'}]]],
  ['Pasta en wereldkeuken', '8-99', 'koken', 'maaltijd eten italiaans', [
   ['pasta','De Cecco','Pastapakket, 3 soorten',8,3,FOOD,6,'Spaghetti, penne en fusilli uit Abruzzo.'],
   ['rummo','Rummo','Bijzondere pasta, 3 pakken',9,3,FOOD,6,'Langzaam gedroogde pasta in vormen die saus vasthouden.'],
   ['conimex','Conimex','Wereldgerechtenpakket',9,4,FOOD,6,'Alles voor een avond Indonesisch koken, zonder vlees.',{z:'indonesisch aziatisch nasi'}],
   ['soeppakket','Ongemerkt','Soeppakket, 4 smaken',15,3,FOOD,6,'Vier potten soep zonder vlees.',{z:'soep lunch vegetarisch'}]]]]],
 'Keuken en tafel': [21, [
  ['Koffie en thee zetten', '18-99', 'koffie huis', 'koffiezetter servies', [
   ['bodum','Bodum','Chambord cafetière 1 l',29,4,THUIS,4,'De klassieke cafetière met verchroomd frame.',{z:'french press'}],
   ['bialetti','Bialetti','Moka Express, 3 kops',27,2,THUIS,6,'Italiaans potje voor sterke koffie op het fornuis.',{z:'percolator espresso'}],
   ['theepot','Bredemeijer','Theepot met filter 1 l',34,4,THUIS,4,'Dubbelwandige pot die thee lang warm houdt.'],
   ['mok','Villeroy & Boch','Koffiemokken, 2 stuks',22,3,THUIS,6,'Wit porselein, geschikt voor de vaatwasser.',{z:'beker kopje'}],
   ['cappuccino','Ongemerkt','Keramische mokken, 2 stuks',15,3,IMPORT,8,'Geribbelde mokken in aardetinten.',{z:'beker kopje'}],
   ['cafetiere-bamboe','Ongemerkt','Cafetière met bamboe deksel 600 ml',24,3,IMPORT,6,'Voor vier kleine koppen.',{z:'french press'}],
   ['koffieset','Hario','Handmolen en filterset',46,4,THUIS,4,'Zelf malen en langzaam opschenken.',{z:'koffiemolen slow coffee filter'}],
   ['mok-groot','Ongemerkt','Grote witte mok 450 ml',9,2,IMPORT,12,'Extra veel koffie in één keer.',{z:'beker kopje'}]]],
  ['Messen en planken', '18-99', 'koken', 'snijden keukengerei', [
   ['victorinox-mes','Victorinox','Schilmesjes, set van 3',14,1,THUIS,10,'Scherp, licht en veilig in de vaatwasser.'],
   ['koksmes','Zwilling','Koksmes 20 cm',49,2,THUIS,4,'Allround mes van Duits staal.'],
   ['fiskars','Fiskars','Keukenschaar',16,1,THUIS,6,'Stevige schaar voor kruiden en verpakkingen.'],
   ['snijplank','Boska','Eikenhouten serveerplank',24,3,THUIS,4,'Om op te snijden en om mee op tafel te zetten.',{z:'borrelplank kaasplank'}],
   ['acacia','Ongemerkt','Acaciahouten snijplank',18,3,IMPORT,8,'Warme houtkleur, elke plank is anders.'],
   ['santoku','Ongemerkt','Keukenmes met houten heft 18 cm',42,2,THUIS,4,'Allround mes voor groente, vis en vlees.',{z:'koksmes'}],
   ['broodplank','Ongemerkt','Eiken broodplank met handvat',26,3,IMPORT,6,'Massief hout, met een oog om op te hangen.',{z:'serveerplank borrelplank'}],
   ['kaasplank','Ongemerkt','Zwarte kaasplank',19,2,IMPORT,8,'Donker hout waar kaas mooi op uitkomt.',{z:'serveerplank borrelplank'}]]],
  ['Pannen en ovenvormen', '16-99', 'koken', 'pan bakken braden', [
   ['tefal','Tefal','Koekenpan 28 cm',30,6,THUIS,4,'Met antiaanbaklaag, ook voor inductie.'],
   ['gietijzer','Lodge','Gietijzeren pan 26 cm',36,6,THUIS,3,'Voor fornuis, oven en kampvuur.',{i:'koken buiten'}],
   ['wok','Ken Hom','Wok 31 cm',28,7,THUIS,4,'Lichte wok van koolstofstaal.',{z:'wokpan aziatisch'}],
   ['fondue','Boska','Kaasfondue voor twee',22,4,THUIS,4,'Klein pannetje op een waxinelicht.',{z:'gezellig samen eten'}],
   ['bakset','Dr. Oetker','Springvorm 26 cm',15,3,THUIS,6,'Voor appeltaart en cheesecake.',{z:'taart cake bakvorm',l:'8-99'}]]],
  ['Bakken en meten', '8-99', 'koken', 'taart cake koekjes bakspullen', [
   ['weegschaal','Soehnle','Digitale keukenweegschaal',19,2,THUIS,6,'Weegt tot 5 kilo, nauwkeurig op de gram.',{l:'16-99'}],
   ['mengkom','Rosti','Margrethe beslagkom 3 l',21,4,THUIS,6,'Met handvat, schenktuit en antislipring.'],
   ['uitstekers','Städter','Uitsteekvormen kerst, 6 stuks',9,1,THUIS,10,'Ster, boom en andere vormen voor kerstkoekjes.',{l:'4-99',i:'koken creatief',z:'kinderen kerstkoekjes'}],
   ['weegschaal-analoog','Ongemerkt','Klassieke keukenweegschaal',27,5,THUIS,4,'Met wijzerplaat en rvs schaal. Batterijen niet nodig.',{z:'retro',l:'16-99'}],
   ['schort','Ongemerkt','Kookschort met leren band',21,2,IMPORT,8,'Stevig katoen met twee zakken.',{l:'16-99',z:'bbq keukenschort'}]]],
  ['Glazen en servies', '18-99', 'huis borrel', 'tafel dekken', [
   ['duralex','Duralex','Picardie glazen, 6 stuks',12,4,THUIS,6,'Glazen die tegen een stootje kunnen.'],
   ['wijnglazen','Schott Zwiesel','Wijnglazen, 6 stuks',34,7,THUIS,4,'Kristalglas voor elke dag.'],
   ['karaf','Bormioli Rocco','Waterkaraf met kurk',14,3,THUIS,6,'Glazen karaf voor op tafel of het bureau.'],
   ['kommen','Ongemerkt','Schaaltjes, 4 stuks',18,4,IMPORT,6,'Voor soep, yoghurt of borrelhapjes.',{z:'soepkom tapas'}],
   ['amberglas','Ongemerkt','Amberkleurige glazen, 4 stuks',22,4,IMPORT,6,'Gekleurd glas voor water of sap.'],
   ['proefglazen','Glencairn','Proefglazen, 4 stuks',28,3,THUIS,6,'Tulpvormig glas dat geur vasthoudt.',{z:'tasting'}],
   ['slabestek','Ongemerkt','Houten slabestek',13,1,IMPORT,10,'Lepel en vork van donker hout.',{z:'salade couvert'}]]],
  ['Bewaren en meenemen', '6-99', 'koken', 'lunch bakjes restjes duurzaam', [
   ['mepal','Mepal','Cirqula bewaarbakken, 3 stuks',21,4,THUIS,4,'Kunnen in vriezer, magnetron en vaatwasser.',{l:'18-99'}],
   ['lunchbox','Mepal','Ellipse lunchpot 500 ml',14,2,THUIS,6,'Yoghurt en muesli blijven gescheiden.'],
   ['broodtrommel','Mepal','Campus broodtrommel',12,2,THUIS,6,'Met vakje voor fruit. Past in een schooltas.',{l:'4-14',z:'school lunchtrommel kind'}],
   ['bamboebestek','Ongemerkt','Bamboe bestek in etui',11,1,IMPORT,12,'Mes, vork, lepel en rietje voor de lunch op je werk.',{l:'14-99',z:'reisbestek kamperen'}]]]]],
 'Wonen': [21, [
  ['Kaarsen en geur', '18-99', 'huis rust', 'gezellig sfeer geurkaars', [
   ['bolsius','Bolsius','Stompkaarsen, set van 3',12,3,THUIS,6,'Rustieke kaarsen in drie hoogtes.'],
   ['yankee','Yankee Candle','Geurkaars, grote pot',24,3,THUIS,6,'Brandt meer dan honderd uur.'],
   ['woodwick','WoodWick','Geurkaars met knisperlont',19,2,THUIS,6,'De houten lont knispert zacht als een haard.'],
   ['geurset','Bolsius','Geurkaarsjes in glas, 3 stuks',13,2,THUIS,8,'Drie kleine glazen met elk een eigen geur.'],
   ['geurstokjes','Janzen','Geurstokjes 200 ml',21,2,THUIS,6,'Verspreiden wekenlang een lichte geur.',{z:'huisparfum'}],
   ['droogbloemkaars','Ongemerkt','Geurkaars met droogbloemen',15,2,IMPORT,8,'Vierkant glas met bloemblaadjes in de was.'],
   ['geurkaars-rood','Ongemerkt','Geurkaars in donkerrood glas',21,2,THUIS,6,'Warme, kruidige geur in een pot met deksel.'],
   ['stompkaars','Ongemerkt','Grote witte stompkaars',9,2,IMPORT,10,'Rustig licht, zonder geur.'],
   ['diffuser','Ongemerkt','Aromadiffuser met 4 oliën',34,4,IMPORT,6,'Verspreidt een lichte geur en zachte nevel.',{i:'rust huis',z:'verstuiver etherische olie'}],
   ['diffuser-wit','Ongemerkt','Aromadiffuser van keramiek',27,3,IMPORT,6,'Slank wit model, zonder olie.',{i:'rust huis',z:'verstuiver etherische olie'}]]],
  ['Dekens en textiel', '14-99', 'huis rust', 'warm zacht bank slaapkamer badkamer', [
   ['plaid','Ongemerkt','Fleecedeken 130 × 170 cm',14,5,IMPORT,10,'Warme deken voor op de bank.',{z:'plaid'}],
   ['gebreid','Ongemerkt','Grofgebreide plaid',29,6,IMPORT,6,'Dikke plaid met een mooie structuur.',{z:'deken'}],
   ['kussen','Ongemerkt','Sierkussen 45 × 45 cm',16,5,IMPORT,8,'Kussen met afneembare hoes.'],
   ['handdoek','Walra','Badhanddoeken, 2 stuks',24,5,THUIS,5,'Zacht katoen, 60 bij 110 centimeter.'],
   ['hamam','Ongemerkt','Hamamdoek 100 × 180 cm',15,2,IMPORT,10,'Licht en snel droog, voor sauna en strand.',{i:'rust buiten',z:'strandlaken handdoek sauna'}],
   ['kabeldeken','Ongemerkt','Gebreide deken met kabels',33,6,IMPORT,5,'Zware, warme deken in lichte kleuren.',{z:'plaid'}],
   ['franjeplaid','Ongemerkt','Geweven plaid met franjes',26,4,IMPORT,6,'Grijs en geel geruit, voor over je stoel.',{z:'deken'}],
   ['bedsprei','Ongemerkt','Bedsprei 220 × 240 cm',39,9,IMPORT,3,'Zachte sprei, ook mooi over de bank.',{z:'deken slaapkamer'}],
   ['theedoeken-gast','Ongemerkt','Gastendoekjes, 4 stuks',15,2,IMPORT,8,'Kleine zachte handdoeken in zandkleur.',{z:'handdoek'}]]],
  ['Lampen', '16-99', 'huis', 'verlichting licht sfeer', [
   ['lamp','Philips Hue','White lamp E27, 2 stuks',28,1,TECH,6,'Dimbare lampen die je met je telefoon bedient.',{i:'huis tech',z:'slimme lamp'}],
   ['tafellamp','Ongemerkt','Oplaadbare tafellamp',26,3,IMPORT,8,'Draadloos, dimbaar en ook voor buiten.'],
   ['calex','Calex','Filamentlamp XXL',16,2,TECH,6,'Grote sierlamp met warm licht.',{z:'gloeilamp'}],
   ['lichtslinger','Konstsmide','Lichtslinger, 80 lampjes',15,2,TECH,8,'Warm wit licht voor boom, balkon of kamer.',{z:'kerstverlichting kerstlampjes kerstboom',l:'6-99'}],
   ['bureaulamp','Ongemerkt','Lamp met messingkleurige kap',37,6,IMPORT,4,'Draaibare kap voor bureau of nachtkastje.',{z:'bureaulamp leeslamp nachtlamp thuiswerken'}],
   ['houtlamp','Ongemerkt','Tafellamp met houten voet',29,3,IMPORT,6,'Eén grote lamp op een blok hout.'],
   ['sfeerlamp','Ongemerkt','Sfeerlamp met papieren kap',24,5,IMPORT,4,'Zacht licht door handgeschept papier.'],
   ['spiraallamp','Calex','Ledlamp met spiraal',12,1,TECH,10,'Past in een gewone grote fitting.',{z:'gloeilamp'}]]],
  ['Opbergen en decoratie', '18-99', 'huis', 'interieur woonaccessoires', [
   ['opbergmand','Ongemerkt','Zeegras opbergmand',16,6,IMPORT,6,'Voor speelgoed, dekens of tijdschriften.',{z:'mand'}],
   ['mandenset','Ongemerkt','Gevlochten manden, 2 stuks',22,6,IMPORT,5,'Twee manden met zwart patroon.',{z:'mand'}],
   ['fotolijst','Ongemerkt','Houten fotolijst 30 × 40 cm',12,3,IMPORT,10,'Eenvoudige lijst met passe-partout.'],
   ['fotolijst-zwart','Ongemerkt','Zwarte fotolijst A4',9,2,IMPORT,12,'Strakke lijst om neer te zetten of op te hangen.'],
   ['vaas','Serax','Glazen vaas',24,5,THUIS,4,'Eenvoudige vaas voor een groot boeket.',{z:'bloemen'}],
   ['kerstballen','Ongemerkt','Kerstballen, 12 stuks',13,4,IMPORT,8,'Glazen ballen in goud en wit.',{z:'kerstboom versiering kerst',l:'6-99'}],
   ['fotolijst-hout','Ongemerkt','Blankhouten lijst A3',15,3,IMPORT,8,'Voor een poster of kindertekening.',{z:'poster'}]]],
  ['Klokken', '6-99', 'huis', 'tijd slaapkamer', [
   ['wekker','Braun','Klassieke reiswekker',26,1,TECH,6,'Kleine analoge wekker met zacht lampje.',{z:'reizen alarm'}],
   ['belwekker','Karlsson','Wekker met dubbele bel',18,2,IMPORT,6,'Ouderwets luid, met lichtje.',{z:'alarm'}]]]]],
 'Verzorging': [21, [
  ['Bad en douche', '14-99', 'rust', 'wellness verwennen badkamer ontspanning', [
   ['rituals','Rituals','Geschenkset Sakura, klein',26,3,'Rituals zakelijk',6,'Douche en body in de geur van kersenbloesem.'],
   ['kneipp','Kneipp','Badzout, 6 geuren',10,1,DROGIST,8,'Zes zakjes voor zes keer in bad.'],
   ['badzout','Treets Traditions','Badzout in fles',13,2,DROGIST,6,'Grof zout voor een warm bad.'],
   ['weleda','Weleda','Badmelk lavendel 200 ml',13,1,DROGIST,6,'Voor een rustig bad voor het slapengaan.',{z:'slapen'}],
   ['zeep','Marius Fabre','Marseillezeep 400 g',8,1,DROGIST,12,'Blok zeep op basis van olijfolie.'],
   ['zeepset','Ongemerkt','Handgemaakte zeep, 4 stukken',14,1,IMPORT,8,'Vier stukken met elk een eigen geur en kleur.'],
   ['badjas','Ongemerkt','Badjas van katoen',42,6,IMPORT,4,'Dikke witte badjas met ceintuur.',{v:'Welke maat?',o:'S|M|L|XL',z:'ochtendjas sauna'}],
   ['wellnessset','Ongemerkt','Wellnesspakket met kaars en zeep',29,4,IMPORT,4,'Badzout, zeep, handdoekje en een geurkaars.',{z:'cadeauset'}],
   ['rozenzout','Ongemerkt','Grof badzout met schepje',14,1,DROGIST,8,'Een schep in het bad en even niets.'],
   ['strandlaken','Ongemerkt','Strandlaken 90 × 180 cm',22,4,IMPORT,6,'Zacht katoen met brede strepen.',{i:'rust buiten',z:'handdoek zwemmen'}],
   ['glycerinezeep','Ongemerkt','Glycerinezeep met honinggeur',6,1,DROGIST,12,'Doorzichtig blok voor je handen.']]],
  ['Handen en huid', '14-99', 'rust', 'creme huidverzorging droge huid', [
   ['handcreme','Neutrogena','Handcrème, 2 tubes',8,1,DROGIST,12,'Voor droge handen in de winter.'],
   ['loccitane','L\'Occitane','Handcrème karité, 2 tubes',16,1,DROGIST,8,'Rijke crème met sheaboter.',{z:'loccitane'}],
   ['skinfood','Weleda','Skin Food 75 ml',11,1,DROGIST,8,'Dikke crème voor heel droge huid.'],
   ['handzeep','Marie-Stella-Maris','Handzeep 470 ml',17,2,DROGIST,6,'Zeep in een mooie bruine pompfles.'],
   ['gezichtsmasker','Garnier','Tissuemaskers, 5 stuks',9,1,DROGIST,10,'Kwartiertje rust met een verkoelend masker.',{z:'gezicht'}],
   ['gezichtsolie','Ongemerkt','Gezichtsolie 30 ml',16,1,DROGIST,8,'Een paar druppels voor het slapengaan.',{z:'gezicht serum'}],
   ['handlotion','Grown Alchemist','Handcrème en lotion, 2 tubes',27,1,DROGIST,6,'Twee tubes voor je handen en je lichaam.']]],
  ['Scheren en baard', '16-99', 'rust', 'man heren baardverzorging', [
   ['nivea-men','NIVEA MEN','Verzorgingsset',13,2,DROGIST,6,'Douchegel, deodorant en balsem.'],
   ['scheerset','Mühle','Klassieke scheerset',38,2,GESCHENK,4,'Scheermes, kwast en houder.'],
   ['trimmer','Philips','Baardtrimmer serie 3000',29,2,TECH,4,'Twintig lengtes, draadloos te gebruiken.',{z:'tondeuse'}],
   ['tondeuse','Wahl','Tondeuse met opzetkammen',52,3,TECH,3,'Voor haar en baard, met snoer.',{z:'haar knippen kapper'}]]],
  ['Tanden en haar', '6-99', 'rust', 'badkamer', [
   ['bamboe','Hydrophil','Bamboe tandenborstels, 4 stuks',11,1,DROGIST,8,'Steel van bamboe, zachte haren.',{z:'duurzaam'}],
   ['haarborstel','Tangle Teezer','The Original haarborstel',12,1,DROGIST,8,'Haalt klitten uit nat en droog haar.'],
   ['tandreisset','Ongemerkt','Bamboe tandenborstel in koker',9,1,DROGIST,10,'Koker van bamboe voor onderweg.',{z:'duurzaam reizen'}]]],
  ['Slapen', '12-99', 'rust', 'slaap nachtrust reizen', [
   ['slaapmasker','Ongemerkt','Zacht slaapmasker',9,1,IMPORT,12,'Houdt licht tegen, thuis en in het vliegtuig.']]]]],
 'Kleding en accessoires': [21, [
  ['Warm aangekleed', '14-99', 'buiten', 'winter kou mode', [
   ['muts','Ongemerkt','Gebreide muts',12,1,IMPORT,20,'Warm en in één maat.'],
   ['muts-blauw','Barts','Muts met kabelpatroon',22,1,IMPORT,10,'Donkerblauwe muts met zachte voering.'],
   ['sjaal','Ongemerkt','Wollen sjaal',24,2,IMPORT,8,'Zachte sjaal voor koude dagen.',{z:'das shawl'}],
   ['handschoenen','Ongemerkt','Handschoenen voor touchscreen',11,1,IMPORT,20,'Je telefoon bedienen met warme handen.',{v:'Welke maat?',o:'S|M|L',z:'wanten'}],
   ['sokken','Heat Holders','Thermosokken',14,1,GESCHENK,12,'Dikke sokken voor koude voeten.',{v:'Welke schoenmaat?',o:'36-41|42-46'}],
   ['huissokken','Ongemerkt','Huissokken met zachte voering',11,1,IMPORT,12,'Voor op de bank, met noppen onder de voet.',{v:'Welke schoenmaat?',o:'35-38|39-42|43-46',i:'rust',z:'sloffen'}],
   ['pantoffels','Ongemerkt','Gevoerde pantoffels',21,3,IMPORT,6,'Zachte voering en een stevige zool.',{v:'Welke schoenmaat?',o:'36-37|38-39|40-41|42-43|44-45',i:'rust',z:'sloffen'}],
   ['muts-pompon','Ongemerkt','Muts met pompon',16,1,IMPORT,12,'Rood met wit patroon, in één maat.'],
   ['wolsokken','Ongemerkt','Wollen sokken, 2 paar',16,1,IMPORT,12,'Voor in wandelschoenen of laarzen.',{v:'Welke schoenmaat?',o:'35-38|39-42|43-46'}]]],
  ['Tassen en portemonnees', '14-99', 'buiten', 'leer pasjes', [
   ['secrid','Secrid','Cardprotector',25,1,GESCHENK,10,'Pasjes schuiven met één klik omhoog.',{z:'portemonnee pasjeshouder pashouder'}],
   ['portemonnee','Ongemerkt','Leren portemonnee',28,1,IMPORT,10,'Ruimte voor pasjes, briefgeld en munten.',{z:'billfold beurs'}],
   ['shopper','Ongemerkt','Katoenen shopper',9,1,IMPORT,20,'Stevige tas voor boodschappen.',{z:'tote bag boodschappentas duurzaam'}],
   ['rietentas','Ongemerkt','Gevlochten strandtas',24,6,IMPORT,5,'Ruime tas voor markt of strand.',{z:'mand boodschappentas'}]]],
  ['Horloges en brillen', '12-99', 'buiten', 'accessoires sieraden', [
   ['casio','Casio','Digitaal horloge F-91W',19,1,TECH,10,'Licht horloge met stopwatch en alarm.',{l:'10-99',z:'retro'}],
   ['zonnebril','Ongemerkt','Gepolariseerde zonnebril',18,1,IMPORT,12,'Minder schittering op het water en in de auto.']]]]],
 'Elektronica': [21, [
  ['Opladen', '12-99', 'tech', 'telefoon accu lader opladen iphone samsung usb', [
   ['anker','Anker','Powerbank 10.000 mAh',26,1,TECH,10,'Laadt een telefoon ongeveer twee keer op.',{z:'batterij reizen'}],
   ['xtorm','Xtorm','Powerbank 5.000 mAh',18,1,TECH,10,'Klein genoeg voor je jaszak.',{z:'batterij reizen'}],
   ['oplader','Ongemerkt','Draadloze oplader 15 W',15,1,IMPORT,20,'Telefoon neerleggen en opladen.'],
   ['kabel','Anker','USB-C-kabel 1,8 m',11,1,TECH,20,'Stevige kabel die snel laadt.',{z:'snoer laadkabel'}],
   ['powerbank-mini','Ongemerkt','Mini-powerbank',12,1,IMPORT,20,'Genoeg voor één extra lading, met kabel.',{z:'batterij reizen'}]]],
  ['Speakers en koptelefoons', '12-99', 'tech muziek', 'muziek luisteren geluid audio', [
   ['jbl','JBL','Go 4 bluetooth-speaker',37,1,TECH,6,'Klein, waterdicht en verrassend luid.',{z:'box'}],
   ['marshall','Marshall','Willen II bluetooth-speaker',84,1,TECH,4,'Compacte speaker met vol geluid.',{z:'box'}],
   ['koptelefoon','Sony','Koptelefoon WH-CH520',44,3,TECH,4,'Draadloos, met een accu die dagen meegaat.',{z:'headphone'}],
   ['koptelefoon-kind','JBL','Kinderkoptelefoon JR310BT',37,3,TECH,4,'Draadloos, met begrensd volume voor kinderoren.',{l:'3-12',z:'kind headphone'}],
   ['oordopjes','JBL','Wave Beam oordopjes',46,1,TECH,6,'Draadloos, met oplaaddoosje.',{z:'earbuds oortjes'}],
   ['sony-dopjes','Sony','WF-C510 oordopjes',44,1,TECH,6,'Klein en licht, met helder geluid.',{z:'earbuds oortjes'}],
   ['soundcore','Soundcore','P20i oordopjes',24,1,TECH,8,'Draadloos met diepe bas.',{z:'earbuds oortjes'}],
   ['soundcore-hoofd','Soundcore','Space One koptelefoon',79,3,TECH,3,'Dempt omgevingsgeluid, met opberghoes.',{z:'headphone noise cancelling thuiswerken'}],
   ['galaxybuds','Samsung','Galaxy Buds FE',72,1,TECH,4,'Draadloze oordopjes met geluidsdemping.',{z:'earbuds oortjes'}],
   ['retrospeaker','Ongemerkt','Bluetooth-speaker in retrostijl',29,2,IMPORT,6,'Lichte speaker voor keuken of balkon.',{z:'box'}],
   ['partyspeaker','Ongemerkt','Draagbare speaker met handvat',42,6,IMPORT,4,'Groter geluid voor tuin en feest.',{z:'box partybox'}]]],
  ['Slim in huis', '16-99', 'tech huis', 'smart home app', [
   ['smartplug','TP-Link','Tapo slimme stekker, 2 stuks',18,1,TECH,8,'Schakel lampen op tijd of met je telefoon.'],
   ['airtag','Apple','AirTag',30,1,TECH,10,'Vind je sleutels of koffer terug.',{z:'tracker kwijt'}],
   ['airtag-hanger','Ongemerkt','Sleutelhanger voor AirTag',11,1,IMPORT,20,'Leren hanger, zonder de AirTag zelf.'],
   ['smartwatch','Ongemerkt','Smartwatch met stappenteller',45,1,IMPORT,8,'Berichten, stappen en slaap op je pols.',{l:'14-99',i:'tech sport',z:'horloge fitness hartslag'}]]],
  ['Keukenapparaten', '18-99', 'koken tech', 'apparaat keuken', [
   ['airfryer','Philips','Airfryer Essential 4,1 l',84,24,TECH,1,'Krokant bakken met weinig olie.',{z:'hetelucht friteuse'}],
   ['blender','Philips','Blender 5000',62,14,TECH,2,'Voor smoothies, soep en gebroken ijs.',{z:'smoothie'}],
   ['staafmixer','Braun','MultiQuick staafmixer',39,4,TECH,4,'Voor soep, smoothies en saus.'],
   ['waterkoker','Philips','Waterkoker 1,7 l',32,9,TECH,3,'Kookt snel en slaat vanzelf af.'],
   ['tosti','Tefal','Tosti-ijzer',36,8,TECH,3,'Voor tosti\'s en paninis.',{z:'contactgrill'}],
   ['melkopschuimer','Ongemerkt','Elektrische melkopschuimer',12,1,IMPORT,20,'Schuim voor cappuccino in een halve minuut.',{i:'koffie'}],
   ['broodrooster','Ongemerkt','Broodrooster voor 2 sneden',34,8,TECH,3,'Witte rooster met zeven standen.',{z:'toaster'}],
   ['waterkoker-retro','Swan','Retro waterkoker 1,5 l',52,9,TECH,2,'Blauwe ketel met koperkleurige tuit.',{z:'fluitketel'}]]],
  ['Foto', '8-99', 'tech creatief', 'fotograferen camera', [
   ['instax','Fujifilm','Instax Mini 12 camera',71,4,TECH,4,'Foto maken en meteen in je hand. Filmpje apart.',{z:'polaroid'}]]]]],
 'Thuiswerken': [21, [
  ['Op je bureau', '16-99', 'tech', 'kantoor bureau werk werkplek ergonomisch', [
   ['laptopstandaard','Ongemerkt','Verstelbare laptopstandaard',31,4,IMPORT,6,'Zet je scherm op ooghoogte.',{z:'laptop houding rug'}],
   ['laptopsteun','Ongemerkt','Opvouwbare laptopsteun',16,1,IMPORT,12,'Plat in je tas, zo weer opgezet.',{z:'laptop houding reizen'}],
   ['toetsenbord','Logitech','Draadloos toetsenbord',42,3,TECH,4,'Stil typen, met cijferblok.',{z:'keyboard computer'}],
   ['muis','Logitech','Draadloze muis',29,1,TECH,6,'Vormt naar je hand, stille klik.',{z:'computer'}],
   ['onderlegger','Ongemerkt','Bureauonderlegger',18,2,IMPORT,8,'Groot vlak voor toetsenbord en muis.',{z:'muismat'}]]],
  ['Schrijven en plannen', '14-99', 'lezen creatief', 'kantoor bureau werk school', [
   ['spiraalschrift','Ongemerkt','Zwart spiraalschrift A5',8,1,KANTOOR,12,'Dik papier, plat open te leggen.',{z:'schrift notitieboek'}]]]]],
 'Muziek, film en gamen': [21, [
  ['Gamen', '10-99', 'muziek tech', 'game games console spelcomputer computer playstation xbox nintendo', [
   ['controller','Xbox','Draadloze controller',52,3,TECH,4,'Werkt op Xbox, pc en telefoon.',{z:'joystick'}],
   ['headset','Corsair','Gamingheadset HS55',50,4,TECH,4,'Zacht op de oren, met microfoon.',{z:'koptelefoon'}],
   ['mariokart','Nintendo','Mario Kart 8 Deluxe',45,1,TECH,6,'Racen met het hele gezin op de Switch.',{l:'6-99',i:'muziek spel',z:'switch'}]]],
  ['Muziek maken en luisteren', '6-99', 'muziek creatief', 'instrument', [
   ['ukelele','Mahalo','Ukelele sopraan',34,6,IMPORT,4,'Klein instrument waarop je snel een liedje speelt.',{z:'gitaar'}],
   ['mondharmonica','Hohner','Mondharmonica in C',26,1,IMPORT,8,'Past in je jaszak, klinkt meteen goed.'],
   ['platenspeler','Crosley','Platenspeler in koffer',68,10,TECH,2,'Speelt lp\'s en singles, met ingebouwde speakers.',{l:'14-99',z:'vinyl lp pick-up retro'}]]]]],
 'Spellen en puzzels': [21, [
  ['Bordspellen', '8-99', 'spel', 'gezelschapsspel spelletje gezin samen spelavond familie', [
   ['catan','999 Games','Catan basisspel',32,5,SPEL,6,'Bouwen en handelen met drie of vier spelers.',{l:'10-99',z:'kolonisten'}],
   ['ticket','Days of Wonder','Ticket to Ride Europa',39,6,SPEL,4,'Leg treinroutes aan door heel Europa.',{z:'trein'}],
   ['monopoly','Hasbro','Monopoly Classic',25,5,SPEL,6,'Straten kopen en huizen bouwen.'],
   ['scrabble','Mattel','Scrabble',25,5,SPEL,6,'Woorden leggen en punten tellen.',{l:'10-99',z:'taal letters'}],
   ['cluedo','Hasbro','Cluedo',25,5,SPEL,6,'Zoek uit wie het gedaan heeft.',{z:'detective moord'}],
   ['mens','Jumbo','Mens erger je niet',14,4,SPEL,8,'Pionnen naar huis en elkaar dwarszitten.',{l:'5-99'}],
   ['vieropeenrij','Hasbro','4 op een rij',17,4,SPEL,6,'Snel spel voor twee.',{l:'6-99'}],
   ['schaak','Ongemerkt','Houten schaakspel',19,3,IMPORT,8,'Inklapbaar bord met houten stukken.',{l:'6-99',z:'schaken schaakbord'}],
   ['jenga','Hasbro','Jenga',18,3,SPEL,6,'Trek een blokje en houd de toren overeind.',{l:'6-99'}],
   ['rummikub','Goliath','Rummikub',28,4,SPEL,6,'Rijen en series leggen met cijferstenen.',{l:'7-99',z:'cijfers stenen'}],
   ['schaak-luxe','Ongemerkt','Schaakspel met verzwaarde stukken',42,5,IMPORT,4,'Grote houten stukken op een los bord.',{z:'schaken schaakbord'}],
   ['ganzenbord','Ongemerkt','Ganzenbord',12,3,SPEL,8,'Gooien, vooruit en soms de put in.',{l:'4-99'}]]],
  ['Kaart- en dobbelspellen', '7-99', 'spel', 'gezelschapsspel spelletje klein reisspel', [
   ['regenwormen','999 Games','Regenwormen',14,1,SPEL,8,'Dobbelspel waarbij je steeds meer durft.',{l:'8-99'}],
   ['uno','Mattel','UNO',8,1,SPEL,12,'Het kaartspel dat iedereen kent.'],
   ['speelkaarten','Bicycle','Speelkaarten, 2 sets',9,1,SPEL,12,'Soepele kaarten voor klaverjassen en poker.',{z:'kaarten'}],
   ['domino','Ongemerkt','Domino in houten kist',12,1,IMPORT,10,'Klassieke stenen in een kistje.',{l:'5-99'}],
   ['skipbo','Ongemerkt','Kaartspel met actiekaarten',11,1,SPEL,12,'Als eerste al je kaarten kwijt zien te raken.',{l:'7-99',z:'kaartspel'}]]],
  ['Puzzels', '10-99', 'spel rust', 'legpuzzel puzzelen stukjes', [
   ['puzzel','Ravensburger','Puzzel 1000 stukjes',14,4,SPEL,6,'Een paar avonden rustig puzzelen.',{l:'14-99'}],
   ['jumbo-puzzel','Jumbo','Jan van Haasteren 1000 stukjes',16,4,SPEL,6,'Drukke, grappige plaat vol details.',{l:'12-99'}],
   ['puzzel-kind','Ravensburger','Kinderpuzzel 100 stukjes',11,3,SPEL,6,'Grote stukjes met een vrolijke plaat.',{l:'6-10',z:'kind'}],
   ['rubik','Rubik\'s','Kubus 3 × 3',13,1,SPEL,10,'De bekende draaipuzzel met zes kleuren.',{l:'8-99',z:'rubiks cube breinbreker'}],
   ['puzzel2000','Ravensburger','Puzzel 2000 stukjes',22,5,SPEL,5,'Voor wie duizend stukjes te makkelijk vindt.',{l:'14-99'}],
   ['puzzel500','Ravensburger','Puzzel 500 stukjes',12,3,SPEL,6,'Klaar in een middag.',{l:'10-99'}]]],
  ['Actief spelen', '6-99', 'spel sport', 'cafe feest', [
   ['darts','Ongemerkt','Dartbord met zes pijlen',26,8,SPORT,4,'Voor in de schuur, garage of hobbykamer.',{l:'12-99',z:'darten'}]]]]],
 'Speelgoed': [21, [
  ['Bouwen', '4-12', 'spel creatief', 'bouwstenen blokken constructie bouwset', [
   ['lego','LEGO','Creator 3-in-1 set',26,3,SPEL,6,'Eén set, drie verschillende bouwwerken.',{l:'7-99'}],
   ['lego-classic','LEGO','Classic creatieve stenen',28,4,SPEL,4,'Losse stenen in veel kleuren om zelf iets te bedenken.',{l:'4-99'}],
   ['duplo','LEGO','DUPLO bouwstenen',26,4,SPEL,4,'Grote stenen voor kleine handen.',{l:'1-5',z:'peuter lego'}],
   ['treinbaan','BRIO','Houten treinbaan starterset',36,6,SPEL,3,'Rails, trein en brug van hout.',{l:'3-6',z:'trein'}]]],
  ['Auto\'s en poppen', '3-8', 'spel', 'speelfiguren rollenspel', [
   ['hotwheels','Hot Wheels','Auto\'s, set van 5',12,1,SPEL,8,'Vijf metalen auto\'s in één doos.',{z:'autootjes racen'}],
   ['dino','Ongemerkt','Speeldinosaurussen, set van 10',16,2,IMPORT,8,'Van triceratops tot T-rex.',{l:'4-12',z:'dinosaurussen dier'}],
   ['pop','Corolle','Babypop 30 cm',32,4,SPEL,4,'Zachte pop met slaapogen.',{l:'2-7',z:'poppen'}],
   ['balansstenen','Ongemerkt','Houten balansstenen, 12 stuks',16,2,IMPORT,8,'Stapelen tot de toren omvalt.',{l:'3-9',z:'blokken bouwen stapelen'}],
   ['houtauto','Ongemerkt','Houten voertuigen, 3 stuks',19,2,IMPORT,8,'Kraanwagen, brandweer en bus van hout.',{l:'3-7',z:'autootjes'}],
   ['houttrein','Ongemerkt','Houten trein met wagons',21,2,IMPORT,8,'Losse wagons die je aan elkaar haakt.',{l:'3-6',z:'trein'}]]],
  ['Buitenspeelgoed', '3-12', 'buiten sport', 'buiten spelen tuin', [
   ['vlieger','Ongemerkt','Eenlijnsvlieger',13,2,IMPORT,10,'Voor strand en veld, met lijn.',{l:'5-99',z:'strand wind'}],
   ['stoepkrijt','Crayola','Stoepkrijt, 48 stuks',10,3,SPEL,6,'Felle kleuren die met water weer weg zijn.',{i:'buiten creatief',z:'tekenen',l:'4-10'}],
   ['bellenblaas','Ongemerkt','Bellenblaas, 6 potjes',7,2,IMPORT,12,'Voor op een verjaardag of in de tuin.',{z:'zeepbellen'}]]]]],
 'Baby en peuter': [21, [
  ['Knuffels en eerste speelgoed', '0-3', 'spel', 'baby kraamcadeau geboorte zwanger', [
   ['knuffel','Ongemerkt','Knuffelbeer 30 cm',14,4,IMPORT,12,'Zachte beer voor de allerkleinsten.',{l:'0-8',z:'teddybeer'}],
   ['stapelblokken','Janod','Stapelblokken van karton',22,4,SPEL,4,'Tien blokken met dieren en cijfers.',{l:'1-4',z:'toren'}],
   ['badeend','Ongemerkt','Badeendjes, 4 stuks',8,1,IMPORT,12,'Drijven rechtop en zijn makkelijk schoon te maken.',{l:'0-6',z:'badspeelgoed eend'}],
   ['regenboog','Ongemerkt','Houten stapelregenboog',18,2,IMPORT,8,'Zes bogen om te stapelen en mee te bouwen.',{l:'1-6',z:'montessori'}]]],
  ['Voor de baby', '0-2', 'rust', 'baby kraamcadeau geboorte zwanger', [
   ['babydeken','Jollein','Wiegdeken',27,3,IMPORT,5,'Zachte gebreide deken voor wieg of wandelwagen.',{z:'dekentje'}],
   ['slofjes','Ongemerkt','Gebreide babyslofjes',11,1,IMPORT,12,'Zacht en warm, voor de eerste maanden.',{l:'0-1',z:'schoentjes sokjes'}]]]]],
 'Boeken en schrijven': [9, [
  ['Boeken', '16-99', 'lezen rust', 'boek lezen', [
   ['kookboek','Boekhandel','Kookboek, recente titel',26,3,BOEK,1,'Een recent Nederlands kookboek, door ons gekozen.',{i:'koken lezen',z:'recepten'}],
   ['roman','Boekhandel','Roman, recente titel',21,2,BOEK,1,'Een veelgelezen roman van dit jaar, door ons gekozen.',{z:'literatuur verhaal'}],
   ['thriller','Boekhandel','Thriller, recente titel',21,2,BOEK,1,'Een spannend boek dat je niet weglegt, door ons gekozen.',{z:'spannend misdaad detective'}],
   ['reisgids','Boekhandel','Reisgids naar keuze',22,2,BOEK,1,'Jij noemt de bestemming, wij zoeken de gids.',{v:'Welke stad, streek of welk land?',i:'lezen buiten',z:'vakantie stad land reizen'}],
   ['kinderboek','Boekhandel','Leesboek voor 7 tot 12 jaar',15,2,BOEK,1,'Een verhaal om zelf te lezen, passend bij de leeftijd.',{v:'Voor welke leeftijd?',l:'7-12',z:'kind jeugdboek'}],
   ['prentenboek','Boekhandel','Prentenboek',14,2,BOEK,1,'Om samen voor het slapen te lezen.',{l:'2-6',z:'voorleesboek voorlezen kind peuter kleuter'}]]],
  ['Schrijven', '10-99', 'lezen creatief', 'kantoor school studie werk bureau', [
   ['notitieboek','Moleskine','Notitieboek, gelinieerd',15,1,GESCHENK,10,'Harde kaft met elastiek.',{btw:21,z:'schrift dagboek'}],
   ['rhodia','Rhodia','Spiraalblok met pen',12,1,KANTOOR,10,'Glad papier dat plat openligt.',{btw:21,z:'schrift schetsboek'}],
   ['vulpen','LAMY','Safari vulpen',19,1,KANTOOR,6,'Lichte vulpen die goed in de hand ligt.',{btw:21,z:'pen'}],
   ['weekplanner','Ongemerkt','Weekplanner voor op het bureau',10,1,KANTOOR,10,'Eén vel per week, met ruimte voor lijstjes.',{btw:21,l:'14-99',z:'agenda kalender'}],
   ['gastenboek','Ongemerkt','Gastenboek',17,2,KANTOOR,6,'Voor een feest, bruiloft of vakantiehuis.',{btw:21,z:'album'}]]]]],
 'Creatief': [21, [
  ['Tekenen en schilderen', '6-99', 'creatief', 'knutselen kunst hobby verf', [
   ['kleur','Faber-Castell','Kleurpotloden, 24 stuks',13,1,SPEL,6,'Heldere kleuren in een metalen blik.',{l:'5-99',z:'kleuren'}],
   ['aquarel','Talens','Aquareldoos, 12 kleuren',17,1,HOBBY,6,'Met penseel en mengvakjes.',{l:'8-99',z:'waterverf'}],
   ['stiften','STABILO','Viltstiften, 30 stuks',16,1,KANTOOR,6,'Dunne en dikke punt in dertig kleuren.',{z:'fineliners kleuren'}],
   ['acryl','Ongemerkt','Schilderset met doek',21,4,HOBBY,5,'Acrylverf, penselen en twee doeken.',{l:'10-99',z:'schildersdoek'}],
   ['kleur48','Ongemerkt','Kleurpotloden, 48 stuks',22,2,HOBBY,5,'Zachte potloden in fijne kleurverschillen.',{z:'kleuren volwassenen'}]]],
  ['Handwerk en knutselen', '8-99', 'creatief rust', 'hobby zelf maken diy', [
   ['playdoh','Play-Doh','Klei, 10 potjes',11,2,SPEL,6,'Tien kleuren om mee te kneden.',{l:'3-8',i:'creatief spel',z:'boetseren kind'}],
   ['fimo','FIMO','Boetseerklei, 12 kleuren',18,1,HOBBY,6,'Klei die je afbakt in de oven.'],
   ['haken','Durable','Haakpakket met wol',19,2,HOBBY,6,'Garen, haaknaald en patroon.',{l:'10-99',z:'breien haken garen'}],
   ['naaiset','Prym','Naaiset in etui',14,1,HOBBY,8,'Schaar, garen, naalden en meetlint.',{l:'12-99',z:'naaien kleding repareren'}],
   ['scharen','Ongemerkt','Scharen, 2 stuks',14,1,HOBBY,8,'Een zwarte voor papier en een goudkleurige voor stof.',{l:'16-99',z:'knippen'}]]]]],
 'Sport': [21, [
  ['Thuis trainen', '14-99', 'sport rust', 'fitness sporten gym oefeningen', [
   ['yogamat','Ongemerkt','Yogamat 6 mm',16,5,IMPORT,10,'Antislip, met draagriem.',{z:'pilates'}],
   ['dumbbells','Tunturi','Dumbbells 2 × 2 kg',19,3,SPORT,4,'Met zachte laag, rolt niet weg.',{i:'sport',z:'gewichten halters'}],
   ['weerstandsband','Ongemerkt','Weerstandsbanden, set van 5',12,1,SPORT,12,'Vijf sterktes in een zakje.',{i:'sport',z:'elastiek'}],
   ['springtouw','Ongemerkt','Springtouw met lager',9,1,SPORT,12,'In lengte verstelbaar.',{l:'8-99',i:'sport',z:'touwtje springen'}],
   ['foamroller','Tunturi','Foamroller 33 cm',18,5,SPORT,6,'Rol stijve spieren los.',{z:'massage spierpijn rug'}],
   ['yogamat-pro','Ongemerkt','Yogamat extra dik 8 mm',26,6,IMPORT,6,'Zacht voor je knieën, met goede grip.',{z:'pilates'}]]],
  ['Ballen en rackets', '6-99', 'sport buiten', 'teamsport spelen buiten', [
   ['voetbal','Derbystar','Voetbal maat 5',21,5,SPORT,6,'Stevige bal voor veld en plein.',{l:'8-99',z:'voetballen'}],
   ['basketbal','Spalding','Basketbal maat 7',23,6,SPORT,6,'Rubberen bal voor binnen en buiten.',{l:'10-99',z:'basketballen'}],
   ['badminton','Yonex','Badmintonset voor twee',26,5,SPORT,5,'Twee rackets en shuttles in een hoes.',{z:'racket camping'}],
   ['tafeltennis','DONIC','Tafeltennisset',19,2,SPORT,6,'Twee batjes en drie ballen.',{z:'pingpong batje'}]]],
  ['Fietsen en lopen', '12-99', 'sport buiten', 'fiets hardlopen wielrennen', [
   ['bidon','Tacx','Bidon 750 ml',8,1,SPORT,12,'Knijpfles met brede opening.',{z:'drinkfles'}],
   ['fietslampen','AXA','Fietslampjes, oplaadbaar',18,1,SPORT,8,'Voor en achter, met usb-kabel.',{z:'verlichting'}]]]]],
 'Buiten en onderweg': [21, [
  ['Flessen en bekers', '6-99', 'buiten sport', 'drinkfles waterfles thermos duurzaam meenemen', [
   ['stanley','Stanley','Classic thermosfles 1 l',36,4,GESCHENK,6,'Houdt koffie een hele dag warm.',{l:'16-99',i:'buiten koffie'}],
   ['dopper','Dopper','Original waterfles 450 ml',11,1,GESCHENK,12,'Met een dop die ook een bekertje is.',{z:'school'}],
   ['thermosbeker','Contigo','Lekvrije thermosbeker',21,2,GESCHENK,6,'Past in de bekerhouder van de auto.',{l:'16-99',i:'buiten koffie'}],
   ['24bottles','24Bottles','Travel tumbler 350 ml',29,1,GESCHENK,6,'Dubbelwandige beker met print.',{l:'14-99',i:'buiten koffie',z:'koffiebeker'}],
   ['staalfles','Ongemerkt','Stalen drinkflessen, 2 stuks',32,3,GESCHENK,6,'Eén voor jou en één voor een ander.'],
   ['coleman','Coleman','Thermosbeker met drinkdeksel',22,2,GESCHENK,6,'Dubbelwandig staal in wit.',{l:'16-99',i:'buiten koffie'}],
   ['wandelthermos','Ongemerkt','Thermosfles met 2 mokken',29,4,GESCHENK,5,'Voor koffie halverwege de wandeling.',{l:'16-99',i:'buiten koffie'}]]],
  ['Rugzakken en reizen', '12-99', 'buiten', 'tas vakantie reis reizen', [
   ['rugzak','XD Design','Bobby laptoprugzak',55,8,GESCHENK,4,'Rits aan de rugzijde tegen zakkenrollers.',{l:'14-99',z:'laptop werk school'}],
   ['eastpak','Eastpak','Padded Pak\'r rugzak',46,8,GESCHENK,4,'Eenvoudige rugzak die jaren meegaat.',{z:'school schooltas'}],
   ['weekendtas','Ongemerkt','Canvas weekendtas',38,9,IMPORT,4,'Voor een weekend weg of naar de sport.',{l:'16-99',z:'reistas sporttas'}],
   ['nekkussen','Ongemerkt','Nekkussen voor onderweg',15,4,IMPORT,8,'Met traagschuim, voor vliegtuig en trein.',{i:'buiten rust',z:'reiskussen slapen'}],
   ['paraplu','senz°','Stormparaplu, opvouwbaar',37,2,GESCHENK,6,'Klapt niet om bij harde wind.',{z:'regen'}],
   ['wandelrugzak','Ongemerkt','Rugzak met gespen 22 l',49,8,GESCHENK,4,'Met zijvakken voor een fles.',{z:'wandelen school werk'}],
   ['paraplu-groot','Ongemerkt','Grote paraplu',18,3,GESCHENK,8,'Breed genoeg voor twee.',{z:'regen'}],
   ['ehbo','Ongemerkt','EHBO-tas voor onderweg',17,2,DROGIST,8,'Voor in de auto, de rugzak of de caravan.',{z:'verbanddoos eerste hulp kamperen'}]]],
  ['Picknick, kamperen en barbecue', '16-99', 'buiten', 'camping zomer park tent', [
   ['picknick','Ongemerkt','Picknickkleed 150 × 200 cm',15,3,IMPORT,10,'Met waterdichte onderkant en draagband.',{l:'12-99',z:'strand'}],
   ['picknickmand','Ongemerkt','Rieten picknickmand',39,14,IMPORT,2,'Met servies en bestek voor twee.'],
   ['bbq','Weber','Barbecuegereedschap, 3-delig',31,4,KLUS,4,'Tang, spatel en borstel van staal.',{i:'buiten koken',z:'bbq grillen'}],
   ['hangmat','Ongemerkt','Reishangmat met touwen',24,2,IMPORT,8,'Hangt in een paar minuten tussen twee bomen.',{l:'8-99',i:'buiten rust'}],
   ['opinel','Opinel','Zakmes No 08',15,1,KLUS,12,'Frans mes met houten heft en borgring.',{l:'18-99',z:'mes wandelen'}],
   ['verrekijker','Bresser','Verrekijker 8 × 21',27,1,TECH,6,'Klein en licht, voor vogels en wandelingen.',{l:'8-99',z:'vogels kijken natuur'}],
   ['hoofdlamp','Ledlenser','Hoofdlamp',27,1,KLUS,6,'Handen vrij in het donker, oplaadbaar.',{l:'10-99',i:'buiten sport klus',z:'licht hardlopen'}],
   ['vuurschaal','Ongemerkt','Vuurschaal 60 cm',59,22,IMPORT,1,'Zwart staal, voor lange avonden in de tuin.',{l:'18-99',i:'buiten tuin',z:'vuurkorf'}]]]]],
 'Klussen en auto': [21, [
  ['Gereedschap', '16-99', 'klus', 'klussen repareren gereedschapset doe-het-zelf', [
   ['bosch-ixo','Bosch','IXO accuschroevendraaier',42,3,KLUS,5,'Handig voor kasten en kleine klussen.',{z:'schroefmachine'}],
   ['accuboor','Bosch','Accuboormachine 12 V',84,8,KLUS,2,'Boren en schroeven in hout en metaal.',{z:'boor boormachine schroefmachine'}],
   ['multitool','Ongemerkt','Multitool',22,1,KLUS,10,'Tang, mes en schroevendraaiers in één.',{i:'klus buiten'}],
   ['bitset','Bosch','Bitset, 43-delig',17,2,KLUS,6,'Bits en doppen in een stevig doosje.'],
   ['meetlint','Stanley Tools','Rolmaat 5 m',11,1,KLUS,12,'Met stevige klik en schokvaste kast.',{z:'meten'}],
   ['sorteerdoos','Stanley Tools','Sorteerdoos voor schroeven',13,3,KLUS,6,'Losse vakjes voor schroeven en pluggen.',{z:'organizer opbergen'}],
   ['zaklamp','Ledlenser','Zaklamp, oplaadbaar',28,1,KLUS,6,'Veel licht uit een klein formaat.',{l:'8-99',i:'klus buiten',z:'licht kamperen'}],
   ['gereedschapsset','Ongemerkt','Gereedschapsset voor thuis',36,5,KLUS,4,'Hamer, tangen, schroevendraaiers en rolmaat.',{z:'eerste huis student'}],
   ['klauwhamer','Stanley Tools','Klauwhamer',17,2,KLUS,6,'Slaat spijkers erin en trekt ze eruit.'],
   ['schroefset','Worx','Accuschroevendraaier met bits',45,3,KLUS,4,'Met trommel waarin je snel van bit wisselt.',{z:'schroefmachine'}],
   ['sleutelset','Ongemerkt','Doppen- en sleutelset',54,8,KLUS,2,'Complete koffer voor fiets en auto.',{z:'steeksleutels ringsleutel'}]]],
  ['Auto', '18-99', 'klus tech', 'autoaccessoires rijden', [
   ['autohouder','Ongemerkt','Telefoonhouder voor de auto',13,1,IMPORT,15,'Klemt op het ventilatierooster.',{z:'telefoon navigatie'}],
   ['ijskrabber','Ongemerkt','IJskrabber met handschoen',8,2,IMPORT,12,'Droge en warme hand bij bevroren ruiten.',{z:'winter'}]]]]],
 'Tuin en planten': [21, [
  ['Planten', '16-99', 'tuin huis', 'kamerplant groen plantje', [
   ['plant','Kweker','Kamerplant in pot',13,4,PLANT,6,'Makkelijke groene plant in een sierpot.',{btw:9}],
   ['monstera','Kweker','Monstera in pot',18,7,PLANT,4,'Gatenplant met grote bladeren.',{btw:9,z:'gatenplant'}],
   ['hangplant','Kweker','Hangplant Tradescantia',14,4,PLANT,6,'Groeit snel en stekt makkelijk.',{btw:9}],
   ['vetplantjes','Kweker','Vetplantjes, 3 stuks',12,3,PLANT,6,'Weinig water nodig, kan bijna niet misgaan.',{btw:9,z:'cactus succulent',l:'8-99'}],
   ['bloembollen','Kweker','Bloembollen, 50 stuks',11,2,PLANT,10,'Tulpen en krokussen om nog snel te planten.',{btw:9,z:'tulpen'}],
   ['zzplant','Kweker','ZZ-plant in witte pot',17,5,PLANT,6,'Kan goed tegen weinig licht en weinig water.',{btw:9,z:'zamioculcas kantoorplant'}],
   ['groeneplant','Kweker','Groene kamerplant, 40 cm',19,6,PLANT,4,'Volle plant in een witte pot.',{btw:9,z:'ficus'}],
   ['tulpenbollen','Kweker','Tulpenbollen, 25 stuks',8,1,PLANT,12,'Roze en paars, voor tuin of bak.',{btw:9,z:'tulpen'}]]],
  ['Tuinieren', '16-99', 'tuin', 'moestuin balkon', [
   ['gardena','Gardena','Tuingereedschap, 3-delig',19,3,KLUS,6,'Schepje, harkje en handschoenen.'],
   ['tuinhandschoenen','Gardena','Tuinhandschoenen',9,1,KLUS,12,'Goede grip en gewoon in de was.'],
   ['snoeischaar','Fiskars','Snoeischaar',23,2,KLUS,6,'Knipt takken tot twee centimeter.'],
   ['gieter','Elho','Gieter 1,5 l',11,5,PLANT,6,'Met lange tuit voor kamerplanten.'],
   ['kruidentuin','Buzzy','Kweekset met kruiden',10,2,PLANT,8,'Potjes, aarde en zaden voor op de vensterbank.',{l:'5-99',i:'tuin koken',z:'basilicum zaaien kind'}],
   ['verpotset','Ongemerkt','Verpotset voor kamerplanten',18,4,PLANT,6,'Terracotta pot, potgrond en schepje.'],
   ['bonsaischaar','Ongemerkt','Snoeischaartje van smeedijzer',14,1,IMPORT,10,'Voor bonsai, kruiden en bloemen.',{z:'bonsai'}]]],
  ['Vogels', '4-99', 'tuin dier', 'vogels voeren natuur', [
   ['vogelhuis','Vogelbescherming','Vogelvoederhuis',22,6,'Vivara',4,'Voor vogels in de tuin of op het balkon.'],
   ['nestkast','Vivara','Houten nestkast',20,6,'Vivara',4,'Voor mezen en andere kleine vogels.',{z:'vogelhuisje'}],
   ['vogelhuis-rood','Ongemerkt','Rood vogelvoederhuis',24,6,IMPORT,4,'Geschilderd hout, om op te hangen.']]]]],
 'Huisdieren': [21, [
  ['Voor de hond', '18-99', 'dier', 'hond hondenspeelgoed puppy', [
   ['hond','KONG','Classic hondenspeelgoed',13,1,DIER,6,'Sterk rubber dat je kunt vullen met iets lekkers.'],
   ['flostouw','Trixie','Flostouw',7,1,DIER,12,'Om te trekken en op te kauwen.'],
   ['hondenbal','Chuckit!','Stuiterballen, 2 stuks',10,1,DIER,8,'Drijven en stuiteren hoog.'],
   ['hondenmand','Trixie','Zacht hondenkussen',28,14,DIER,3,'Wasbaar kussen voor middelgrote honden.',{z:'slaapplek mand bed'}],
   ['hondenkoekjes','Ongemerkt','Hondenkoekjes 1 kg',9,2,DIER,8,'Botjes in twee smaken.',{z:'snack beloning'}]]],
  ['Voor de kat', '18-99', 'dier', 'kat poes kattenspeelgoed kitten', [
   ['kat','Ongemerkt','Krabplank voor katten',11,3,DIER,8,'Van karton, met een zakje kattenkruid.'],
   ['krabpaal','Trixie','Krabpaal met ligplek',44,20,DIER,1,'Krabben, klimmen en uitkijken.'],
   ['kattenhengel','Ongemerkt','Speelhengel met veren',7,1,DIER,12,'Tien minuten rennen en springen.']]]]],
 'Cadeaukaarten en uitjes': [0, [
  ['Winkelen', '12-99', 'huis lezen', 'cadeaubon bon giftcard tegoed', [
   ['vvv10','VVV','Cadeaukaart € 10',11,1,KAART,1,'Te besteden bij veel winkels en restaurants.'],
   ['vvv25','VVV','Cadeaukaart € 25',26,1,KAART,1,'Te besteden bij veel winkels en restaurants.'],
   ['bol20','bol','Cadeaukaart € 20',21,1,KAART,1,'Vrij te besteden bij bol.'],
   ['boekenbon','Nationale Boekenbon','Boekenbon € 15',16,1,KAART,1,'In te leveren bij de boekhandel.',{i:'lezen',z:'boek'}],
   ['tuinbon','Nationale Tuinbon','Tuinbon € 20',21,1,KAART,1,'Voor planten en spullen van het tuincentrum.',{i:'tuin',z:'plant'}],
   ['vvv50','VVV','Cadeaukaart € 50',51,1,KAART,1,'Te besteden bij veel winkels en restaurants.'],
   ['bol50','bol','Cadeaukaart € 50',51,1,KAART,1,'Vrij te besteden bij bol.']]],
  ['Eropuit', '4-99', 'muziek buiten', 'uitje dagje uit beleving belevenis ervaring cadeaubon bon', [
   ['bioscoop','Nationale Bioscoopbon','Bioscoopbon € 15',16,1,KAART,1,'Voor een film naar keuze.',{z:'film'}],
   ['diner','Nationale Diner Cadeaukaart','Dinerkaart € 25',26,1,KAART,1,'Uit eten bij aangesloten restaurants.',{l:'16-99',i:'borrel',z:'restaurant uit eten'}],
   ['podium','Podium Cadeaukaart','Theater en concert € 20',21,1,KAART,1,'Voor theater, concert of festival.',{l:'8-99',i:'muziek',z:'concert theater festival voorstelling'}],
   ['wellness','Wellnessbon','Saunabon € 25',26,1,KAART,1,'Tegoed voor een dag sauna of een massage.',{l:'16-99',i:'rust',z:'sauna massage spa'}]]]]],
};
const STANDAARD = ['tony-melk','stroopwafels','de-bonen','merci','honing','noten','lotus','bertolli','droste','pickwick'];
export const CATEGORIEEN = Object.keys(S);
export const PRODUCTEN = Object.entries(S).flatMap(([categorie, [btw, groepen]]) => groepen.flatMap(([groep, leeftijd, interesse, zoek, l]) => l.map(([id, merk, naam, munten, ruimte, leverancier, eenheid, omschrijving, x = {}]) => {
  const [van, tot] = (x.l ?? leeftijd).split('-').map(Number);
  return { id, merk, naam: naam.replace(/(\d) (?=(?:g|kg|ml|cl|l|cm|mm|m|mAh|W|V|kops)\b)/g, '$1\u00a0'), categorie, groep, van, tot, interesse: x.i ?? interesse, zoek: `${zoek} ${x.z ?? ''}`.trim(), vraag: x.v ?? '', opties: x.o ?? '', omschrijving, munten, ruimte, leverancier, eenheid, btw: x.btw ?? btw,
    // Geraamde inkoop: 62% van de verkoopprijs; een cadeaukaart kost ons de waarde die erop staat.
    inkoop: btw === 0 ? (munten - 1) * 100 : Math.round(munten * 62.4), standaard: STANDAARD.indexOf(id) + 1 };
}))).map((p, volgorde) => ({ ...p, volgorde }));

// Kant-en-klare ideeën. Een product dat er niet (meer) is, valt vanzelf weg.
export const THEMAS = [
  { id: 'film', naam: 'Filmavond', tekst: 'Popcorn, chips en een warme deken', items: ['popcorn', 'pringles', 'snoepmix', 'plaid'] },
  { id: 'borrel', naam: 'Borrelen', tekst: 'Een plank vol, zonder alcohol', items: ['old-amsterdam', 'fuet', 'olijven', 'toast', 'heineken00', 'noten'] },
  { id: 'koffie', naam: 'Koffietijd', tekst: 'Verse bonen en iets lekkers', items: ['lavazza', 'stroopwafels', 'melkopschuimer', 'monin'] },
  { id: 'spel', naam: 'Spelavond', tekst: 'Voor het hele gezin', items: ['regenwormen', 'uno', 'superchips', 'lemonade', 'merci'] },
  { id: 'rust', naam: 'Even niks', tekst: 'Bad, kaars en thee', items: ['kneipp', 'geurset', 'pukka', 'huissokken'] },
  { id: 'koken', naam: 'Italiaans koken', tekst: 'Pasta, olie en pesto', items: ['rummo', 'bertolli', 'tapenade', 'balsamico', 'verstegen'] },
  { id: 'kind', naam: 'Voor de kinderen', tekst: 'Bouwen, kleien en kleuren', items: ['playdoh', 'kleur', 'uitstekers', 'hotwheels'] },
  { id: 'buiten', naam: 'Eropuit', tekst: 'Goed gevuld de deur uit', items: ['dopper', 'zaklamp', 'handschoenen'] },
  // Voorbeelden per budget: samen altijd binnen het bedrag.
  { id: 'v25', budget: 25, naam: 'Kleine dank', tekst: 'Chocolade, koekjes en een kaars', items: ['merci', 'cacao', 'stompkaars', 'lotus'] },
  { id: 'v35', budget: 35, naam: 'Goed ontbijt', tekst: 'Granola, koffie en jam', items: ['granola', 'lavazza', 'jamset'] },
  { id: 'v50', budget: 50, naam: 'Klassiek kerstpakket', tekst: 'Kaas, worst, bubbels en chocolade', items: ['borrelpakket', 'bubbels', 'merci', 'noten', 'superchips', 'droste'] },
  { id: 'v50b', budget: 50, naam: 'Beter thuiswerken', tekst: 'Laptopsteun, mok, koffie en notitieblok', items: ['laptopsteun', 'mok-groot', 'decaf', 'rhodia'] },
  { id: 'v50c', budget: 50, naam: 'Minder wegwerp', tekst: 'Fles, bestek, borstel en zeep', items: ['dopper', 'bamboebestek', 'dadels', 'tandreisset', 'zeep'] },
  { id: 'v75', budget: 75, naam: 'Klussen in huis', tekst: 'Gereedschap, meetlint en zaklamp', items: ['gereedschapsset', 'zaklamp', 'meetlint'] },
  { id: 'v75b', budget: 75, naam: 'Weekend rust', tekst: 'Bad, geur en een goede nacht', items: ['wellnessset', 'diffuser', 'slaapmasker'] },
  { id: 'v100', budget: 100, naam: 'Lang tafelen', tekst: 'Gietijzeren pan, mes, pasta en kruiden', items: ['gietijzer', 'santoku', 'rummo', 'verstegen'] },
];

// Soorten waarvoor de etiketregels voor eten gelden.
export const ETEN = ['Chocolade en zoet', 'Borrel en hartig', 'Koffie en thee', 'Drinken zonder alcohol', 'Koken'];
/** Wat er volgens de regels nog mist voordat een product als gecontroleerd mag gelden. */
export function ontbreekt(p) {
  const eis = ETEN.includes(p.categorie) ? { inhoud: 'inhoud', ingredienten: 'ingrediënten', allergenen: 'allergenen', voeding: 'voedingswaarde', bewaren: 'bewaaradvies', fabrikant: 'fabrikant' }
    : p.categorie === 'Cadeaukaarten en uitjes' ? {} : { fabrikant: 'fabrikant', ...((p.van < 14 && !['Tuin en planten', 'Boeken en schrijven'].includes(p.categorie) || p.categorie === 'Speelgoed') && { waarschuwing: 'waarschuwing' }) };
  return Object.keys(eis).filter((k) => !String(p[k] ?? '').trim()).map((k) => eis[k]);
}
