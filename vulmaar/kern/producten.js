// Voorbeeldassortiment. Namen, prijzen, ingrediënten en leveranciers zijn verzonnen en moeten
// vóór livegang worden vervangen door echte producten met de gegevens van het etiket.
// [id, naam, categorie, munten, inkoop(ct), btw, ruimte, leverancier, eenheid, tekening, labels, allergenen, omschrijving, ingredienten]
const V = 'vegan', G = 'glutenvrij', N = 'zonder noten';
const R = [
 ['zeezoutreep','Pure reep met zeezout','Zoet',4,240,9,1,'Zoetwerk',20,'reep|#0F6E84|#FFD9A0|golf|PUUR',[V,N],'soja; kan melk bevatten','Donkere chocolade van 70 procent met grove vlokken zeezout.','cacaomassa, rietsuiker, cacaoboter, zeezout, emulgator (sojalecithine)'],
 ['karamelreep','Karamelreep','Zoet',4,240,9,1,'Zoetwerk',20,'reep|#F08A24|#FFF0CF|zon|KARAMEL',[N],'melk, soja','Melkchocolade met stukjes karamel die blijven kraken.','rietsuiker, cacaoboter, melkpoeder, cacaomassa, karamel (suiker, boter, room), sojalecithine'],
 ['stroopwafels','Blik stroopwafels','Zoet',9,560,9,2,'Bakkerij Noord',12,'blik|#E0313F|#FFE3B3|ruit|STROOP',[N],'gluten (tarwe), melk, ei, soja','Tien roomboterwafels in een blik dat je daarna blijft gebruiken.','tarwebloem, glucosestroop, roomboter, suiker, ei, kaneel, zout'],
 ['speculaas','Speculaasbrokken','Zoet',5,300,9,2,'Bakkerij Noord',12,'zak|#B4552D|#FFE8C7|ster|SPECU',[],'gluten (tarwe), melk, amandel','Grote brokken roomboterspeculaas met geschaafde amandel.','tarwebloem, roomboter, bruine suiker, amandel, speculaaskruiden, zout'],
 ['honing','Bloemenhoning','Zoet',7,430,9,1,'De Voorraadkast',6,'pot|#F2A81D|#FFF6DC|ruit|HONING',[G,N],'geen','Vloeibare honing, voor in de thee of over de yoghurt.','honing'],
 ['jam','Kersenjam','Zoet',5,300,9,1,'De Voorraadkast',6,'pot|#A3123A|#FFFFFF|stip|KERS',[V,G,N],'geen','Veel kers, weinig suiker, met hele stukken fruit.','kersen (65%), rietsuiker, citroensap, pectine'],
 ['drop','Potje zoute drop','Zoet',4,230,9,1,'Zoetwerk',12,'pot|#2B2230|#FFC72C|streep|DROP',[G,N],'geen','Voor de liefhebber: stevig, zout en eerlijk donker.','suiker, zetmeel, gelatine (rund), zoethoutextract, salmiakzout'],
 ['bonbons','Doosje bonbons','Zoet',12,760,9,2,'Zoetwerk',8,'doosje|#4A0A27|#FFB3C7|hart|BONBON',[],'melk, soja, hazelnoot; kan andere noten bevatten','Twaalf bonbons met onder andere praliné, koffie en framboos.','cacaomassa, suiker, cacaoboter, room, hazelnoot, framboos, koffie, sojalecithine'],
 ['olijfolie','Olijfolie extra vierge','Hartig',12,780,9,2,'De Voorraadkast',6,'fles|#5E7A1F|#FFF3C4|blad|OLIJF',[V,G,N],'geen','Fruitig en licht peperig. Voor over de tomaten, niet voor in de pan.','olijfolie extra vierge'],
 ['notenmix','Geroosterde notenmix','Hartig',6,370,9,2,'De Voorraadkast',10,'zak|#1F8A70|#FFF1C9|stip|NOTEN',[V,G],'amandel, cashew, hazelnoot, walnoot','Vier soorten noten, langzaam geroosterd met rozemarijn.','amandel, cashew, hazelnoot, walnoot, rozemarijn, zeezout'],
 ['truffelchips','Chips met truffelsmaak','Hartig',4,220,9,3,'De Voorraadkast',12,'zak|#2B2230|#F7E7C8|golf|TRUFFEL',[V,G,N],'geen','Dikke, handgeschepte chips. Eén zak is eigenlijk te weinig.','aardappel, zonnebloemolie, zeezout, truffelaroma'],
 ['kaas','Boerenkaas, stuk','Hartig',11,720,9,2,'Kaaskamer',8,'kaas|#F6B82F|#E0313F||',[G,N],'melk','Een halve kilo belegen boerenkaas, vacuüm verpakt.','melk (koe), zout, stremsel, zuursel'],
 ['worst','Gedroogde worst','Hartig',7,440,9,1,'Slagerij Van Zuid',10,'worst|#9C2F2F|#FFF3DE||WORST',[G,N],'geen','Droge worst met venkel, gemaakt van varkensvlees.','varkensvlees, zout, venkelzaad, peper, knoflook'],
 ['crackers','Zadencrackers','Hartig',4,240,9,2,'Bakkerij Noord',12,'doosje|#F2A81D|#4A0A27|streep|ZADEN',[V,G],'sesam; kan noten bevatten','Dun, krokant en goed gezelschap voor de kaas.','lijnzaad, zonnebloempitten, sesam, maïsmeel, zeezout'],
 ['pasta','Pasta en saus voor twee','Hartig',9,560,9,3,'De Voorraadkast',8,'doosje|#1D5FA8|#FFD9A0|golf|PASTA',[V],'gluten (tarwe); kan soja bevatten','Een avond niet nadenken: pasta, tomatensaus en kruiden in één doos.','durumtarwe, tomaat, olijfolie, ui, basilicum, zout'],
 ['mosterd','Grove mosterd','Hartig',4,230,9,1,'De Voorraadkast',6,'pot|#C98A12|#FFFFFF|blad|MOSTERD',[V,G,N],'mosterd','Pittig, met hele zaden. Lekker bij de worst.','mosterdzaad, natuurazijn, water, zout'],
 ['koffie','Koffiebonen, 250 gram','Drinken',8,500,9,2,'Branderij Haven',8,'zak|#E8562A|#FFFFFF|zon|KOFFIE',[V,G,N],'geen','Medium gebrand, met iets van chocola en sinaasappel.','koffiebonen (arabica)'],
 ['thee','Winterthee','Drinken',5,310,9,1,'Branderij Haven',10,'blik|#1F6F5C|#FFD9A0|ster|THEE',[V,G,N],'geen','Rooibos met kaneel, sinaasappel en kardemom.','rooibos, kaneel, sinaasappelschil, kardemom'],
 ['bubbels','Alcoholvrije bubbels','Drinken',11,720,9,3,'Zonder Procent',6,'fles|#D94F70|#FFF6DC|stip|BUBBELS',[V,G,N],'sulfiet','Droge rosé zonder alcohol, met fijne belletjes.','alcoholvrije wijn, druivensap, koolzuur, sulfiet'],
 ['gember','Gembersiroop','Drinken',7,430,9,2,'Zonder Procent',6,'fles|#F2C230|#7A2E0E|golf|GEMBER',[V,G,N],'geen','Scheutje in bruisend water en je hebt een feestdrankje.','water, rietsuiker, gembersap (20%), citroensap'],
 ['choco','Warme chocolademelk, set','Drinken',7,420,9,2,'Zoetwerk',8,'blik|#7A3B1D|#FFB3C7|hart|CHOCO',[G,N],'melk, soja','Cacaopoeder met een zakje marshmallows. Goed voor acht mokken.','rietsuiker, cacaopoeder, melkpoeder, marshmallows (suiker, gelatine)'],
 ['kaars','Geurkaars dennenbos','Thuis',12,740,21,2,'Huis & Haard',6,'kaars|#1F6F5C|#FFF6DC|blad|DENNEN',[V],'','Sojawas in glas, ongeveer dertig branduren.',''],
 ['mok','Mok met groot oor','Thuis',9,520,21,2,'Huis & Haard',12,'mok|#E0313F|#FFFFFF|streep|',[],'','Keramiek, 350 milliliter, mag in de vaatwasser.',''],
 ['plaid','Wollen plaid','Thuis',26,1750,21,6,'Huis & Haard',4,'plaid|#D94F70|#FFD9A0||',[],'','Van gerecyclede wol, 130 bij 170 centimeter.',''],
 ['theedoeken','Twee theedoeken','Thuis',9,540,21,2,'Huis & Haard',10,'plaid|#1D5FA8|#FFFFFF||',[V],'','Zwaar katoen dat echt droogt, in twee kleuren.',''],
 ['snijplank','Eiken snijplank','Thuis',17,1100,21,4,'Huis & Haard',4,'plank|#C98B54|#7A4A22||',[V],'','Geolied eikenhout, met een ophanggat.',''],
 ['plant','Kamerplantje in pot','Thuis',9,560,9,3,'Kas Zeven',6,'plant|#E8562A|#2E8B57||',[V],'','Een pannenkoekplant die tegen een stootje kan.',''],
 ['handcreme','Handcrème','Verwennen',7,410,21,1,'Zeepmakerij Wit',12,'tube|#FFF6DC|#D92D3E|hart|HANDEN',[V],'','Met sheaboter en amandelolie. Trekt snel in.','aqua, sheaboter, amandelolie, glycerine'],
 ['zeep','Blok zeep met sinaasappel','Verwennen',5,290,21,1,'Zeepmakerij Wit',12,'zeep|#F08A24|#FFFFFF|zon|ZEEP',[V],'','Vast stuk zeep, zonder plastic verpakt.','sodium olivate, sodium cocoate, sinaasappelolie, limonene'],
 ['badzout','Badzout','Verwennen',8,470,21,2,'Zeepmakerij Wit',8,'pot|#8E6BB8|#FFFFFF|golf|BAD',[V],'','Zeezout met lavendel. Ook fijn als voetenbad.','zeezout, lavendelolie, linalool'],
 ['sokken','Dikke sokken','Verwennen',10,590,21,2,'Draad & Co',10,'sokken|#E0313F|#FFC72C||',[],'','Warme wolmix. Rekbaar, past van maat 37 tot en met 44.',''],
 ['muts','Gebreide muts','Verwennen',14,880,21,2,'Draad & Co',8,'muts|#1D5FA8|#FFC72C||',[],'','Eén maat, van gerecycled garen.',''],
 ['kaartspel','Kaartspel voor vier','Spelen',8,470,21,1,'Speelkwartier',10,'doosje|#8E2C8A|#FFC72C|ruit|KAARTEN',[],'','Snel uitgelegd, een kwartier per ronde.',''],
 ['puzzel','Puzzel, 500 stukjes','Spelen',14,880,21,4,'Speelkwartier',6,'doosje|#1F8A70|#FFB3C7|zon|PUZZEL',[],'','Een winterse markt vol details.',''],
 ['boek','Kookboek voor doordeweeks','Spelen',19,1290,9,3,'Boekhandel Pagina',5,'boek|#F2A81D|#4A0A27|blad|KOKEN',[],'','Tachtig gerechten die binnen een half uur op tafel staan.',''],
 ['kerstbal','Glazen kerstbal','Thuis',6,340,21,1,'Huis & Haard',12,'bal|#E0313F|#FFC72C|ster|',[],'','Mondgeblazen, in een stevig doosje.',''],
];
const STANDAARD = ['stroopwafels','koffie','thee','jam','crackers','olijfolie','mosterd','zeep','honing'];
export const PRODUCTEN = R.map((r, i) => ({
  id: r[0], naam: r[1], categorie: r[2], munten: r[3], inkoop: r[4], btw: r[5], ruimte: r[6], leverancier: r[7],
  eenheid: r[8], tekening: r[9], labels: r[10].join(','), allergenen: r[11], omschrijving: r[12], ingredienten: r[13],
  standaard: STANDAARD.indexOf(r[0]) + 1, volgorde: i,
}));
export const CATEGORIEEN = ['Zoet', 'Hartig', 'Drinken', 'Thuis', 'Verwennen', 'Spelen'];
