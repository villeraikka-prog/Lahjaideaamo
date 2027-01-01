// Reviewed public article examples. Personal editor text is never added here.
(() => {
  const entries = [
    {
      "id": "50v-lammin",
      "article": "50-v-kortti",
      "label": "Lämmin onnittelu 50-vuotiaalle",
      "text": "Paljon onnea 50-vuotispäivänäsi! Toivon sinulle hyvää seuraa, kiireettömiä aamuja ja monta iltaa, joita tekee mieli muistella.",
      "template": "syntymapaiva"
    },
    {
      "id": "50v-juhlapaiva",
      "article": "50-v-kortti",
      "label": "Lyhyt onnittelu juhlapäivään",
      "text": "Onnea, viisikymppinen! On ilo tuntea sinut ja saada olla mukana juhlimassa tänään.",
      "template": "syntymapaiva"
    },
    {
      "id": "50v-tarina",
      "article": "50-v-kortti",
      "label": "Hauska onnittelu tarinankertojalle",
      "text": "Paljon onnea! Nyt saat kertoa sen saman tarinan viidettäkymmenettä kertaa. Me nauretaan edelleen samassa kohdassa.",
      "template": "syntymapaiva"
    },
    {
      "id": "50v-kakku",
      "article": "50-v-kortti",
      "label": "Hauska onnittelu syntymäpäiväkakusta",
      "text": "Onnea, 50 tuli täyteen! Kynttilät jätettiin laskematta, sillä tärkeämpää oli saada kakku pöytään.",
      "template": "syntymapaiva"
    },
    {
      "id": "50v-tervetullut",
      "article": "50-v-kortti",
      "label": "Kiitos läheisen lämmöstä",
      "text": "Lämpimät onnittelut 50-vuotispäivänäsi. Arvostan sinussa sitä, miten saat ihmiset tuntemaan olonsa tervetulleiksi. Toivon, että tänään saat itse nauttia siitä samasta lämmöstä.",
      "template": "syntymapaiva"
    },
    {
      "id": "80v-lyhyt-onnittelu",
      "article": "onnittelut-80-vuotiaalle-naiselle",
      "label": "Lyhyt onnittelu 80-vuotiaalle",
      "text": "Lämpimät onnittelut 80-vuotispäivänäsi! Toivon sinulle iloista juhlapäivää ja mukavia hetkiä läheistesi kanssa.",
      "template": "syntymapaiva"
    },
    {
      "id": "80v-torikahvit",
      "article": "onnittelut-80-vuotiaalle-naiselle",
      "label": "Onnittelu ja kutsu torikahveille",
      "text": "Onnea 80-vuotiaalle! Seuraavat torikahvit tarjoan minä.",
      "template": "syntymapaiva"
    },
    {
      "id": "80v-kuoro",
      "article": "onnittelut-80-vuotiaalle-naiselle",
      "label": "Onnittelu kuorolta",
      "text": "Lämpimät onnittelut koko kuorolta. Alttojen rivissä on onni laulaa rinnallasi!",
      "template": "syntymapaiva"
    },
    {
      "id": "80v-mummo",
      "article": "onnittelut-80-vuotiaalle-naiselle",
      "label": "Lyhyt onnittelu mummolle",
      "text": "Rakas mummo, paljon onnea. Säästä minulle paikka keittiönpöydän äärestä.",
      "template": "syntymapaiva"
    },
    {
      "id": "80v-aidin-resepti",
      "article": "onnittelut-80-vuotiaalle-naiselle",
      "label": "Onnittelu äidille ja yhteinen muisto",
      "text": "Rakas äiti, muutosta on jo monta vuotta, mutta minulla on yhä tallessa se lappu, johon kirjoitit lempikeittoni ohjeen. Ajattelen sinua joka kerta kun teen sitä. Onnea syntymäpäivänäsi!",
      "template": "syntymapaiva"
    },
    {
      "id": "80v-maljapuhe",
      "article": "onnittelut-80-vuotiaalle-naiselle",
      "label": "Lyhyt maljapuhe 80-vuotiaalle",
      "text": "”Olen Anni, Leenan kummityttö. Opin sinulta sienimetsässä kaksi asiaa. Ensimmäinen oli se, miten löydän takaisin autolle. Toinen oli se, että eväät saa syödä, vaikkei korissa olisi vielä mitään. Jälkimmäistä neuvoa olen noudattanut erityisen tunnollisesti. Nostetaan malja Leenalle!”",
      "template": null
    },
    {
      "id": "80v-juhlapuhe-aidille",
      "article": "onnittelut-80-vuotiaalle-naiselle",
      "label": "Juhlapuhe 80-vuotiaalle äidille",
      "text": "Rakas äiti,\n\nMuistan aamun, jolloin olin menossa ensimmäiseen kesätyöhaastatteluuni. Takistani putosi nappi eteisen lattialle. Sinä hait ompelurasian, pyysit minua istumaan ja ompelit napin takaisin. Sitten sanoit, että puhu siellä siitä, mitä osaat. Ehdin bussille ja sain kesätyön.\n\nOmpelurasia on sittemmin päätynyt minulle. Kun avaan sen, muistan yhä, miten hyvältä tuntui, kun otit minut tosissasi. Kiitos, että olet kuunnellut minua silloinkin, kun olen tarvinnut kolme yritystä saadakseni asian sanottua.\n\nOlen iloinen, että saamme olla täällä sinun kanssasi tänään. Paljon onnea 80-vuotispäivänäsi, äiti! Nostetaan malja äidille.",
      "template": null
    },
    {
      "id": "joulu-kynttila",
      "article": "joulurunot-korttiin",
      "label": "Kynttilä ikkunalla",
      "text": "Kynttilä palaa ikkunalla.\nUlkona sataa hiljaa lunta.\nToivon sinulle juuri tällaista jouluiltaa.",
      "template": "joulu"
    },
    {
      "id": "joulu-kuusen-tuoksu",
      "article": "joulurunot-korttiin",
      "label": "Kuusen tuoksu",
      "text": "Kuusi tuoksuu jo eteiseen.\nKaikki muu saa hetken odottaa.\nHyvää joulua!",
      "template": "joulu"
    },
    {
      "id": "joulu-tuisku",
      "article": "joulurunot-korttiin",
      "label": "Joulun rauha tuiskussa",
      "text": "Tuuli kolistelee ovella.\nSisällä on villasukat ja lämmin kuppi.\nRauhallista joulua!",
      "template": "joulu"
    },
    {
      "id": "joulu-tahtitaivas",
      "article": "joulurunot-korttiin",
      "label": "Valoa jouluun",
      "text": "Pakkasyö ja tähtitaivas.\nValoa sinun jouluusi.",
      "template": "joulu"
    },
    {
      "id": "joulu-hetki-hiljaisuutta",
      "article": "joulurunot-korttiin",
      "label": "Hiljainen joulutoivotus",
      "text": "Hetki hiljaisuutta,\nkynttilän valo\nja ihmiset, joita rakastaa.\nSitä toivon sinulle jouluksi.",
      "template": "joulu"
    },
    {
      "id": "joulu-lunta-valoa",
      "article": "joulurunot-korttiin",
      "label": "Lunta, valoa ja lämpöä",
      "text": "Lunta, valoa ja lämpöä,\npitkiä iltoja ilman kiirettä.\nHyvää joulua!",
      "template": "joulu"
    },
    {
      "id": "joulu-seimen-tahti",
      "article": "joulurunot-korttiin",
      "label": "Siunattua joulua",
      "text": "Seimen yllä tähti loistaa,\nse illan pimeyden poistaa.\nSiunattua joulua!",
      "template": "joulu"
    },
    {
      "id": "joulu-kirkonkellot",
      "article": "joulurunot-korttiin",
      "label": "Joulukirkon kellot",
      "text": "Kun joulukirkon kellot soivat,\nne rauhan joka kotiin tuovat.",
      "template": "joulu"
    },
    {
      "id": "joulu-toivoa",
      "article": "joulurunot-korttiin",
      "label": "Toivoa jouluyöhön",
      "text": "Jouluyön hiljaisuudessa\non toivoa ja valoa.\nRauhallista joulua ja siunattua uutta vuotta.",
      "template": "joulu"
    },
    {
      "id": "joulu-valon-paluu",
      "article": "joulurunot-korttiin",
      "label": "Valon paluu",
      "text": "Pimein aika on takana,\nvalo palaa päivä päivältä.\nJoulun rauhaa kotiinne.",
      "template": "joulu"
    },
    {
      "id": "joulu-erilainen",
      "article": "joulurunot-korttiin",
      "label": "Tervehdys erilaisena jouluna",
      "text": "Sytytän kynttilän ja ajattelen sinua.\nOlkoon joulusi rauhallinen,\nvaikka tänä vuonna se on erilainen.",
      "template": "joulu"
    },
    {
      "id": "joulu-siivous",
      "article": "joulurunot-korttiin",
      "label": "Joulu ilman suursiivousta",
      "text": "Ikkunat pesemättä, pölyt paikallaan,\njoulu tuli silti, ihan aikataulussaan.",
      "template": "joulu"
    },
    {
      "id": "joulu-vino-kuusi",
      "article": "joulurunot-korttiin",
      "label": "Vino joulukuusi",
      "text": "Kuusi vinossa, neulaset lattialla,\njoulumieli silti on oikealla paikalla.",
      "template": "joulu"
    },
    {
      "id": "joulu-tontun-kahvit",
      "article": "joulurunot-korttiin",
      "label": "Tonttu kahvipöydässä",
      "text": "Tonttu kävi kurkkaamassa:\nkahvi kuumaa, pullaa pöydässä.\nTaisi jäädä meille jouluksi!",
      "template": "joulu"
    },
    {
      "id": "joulu-pehmea-sohva",
      "article": "joulurunot-korttiin",
      "label": "Herkkuja ja pehmeä sohva",
      "text": "Toivon sulle jouluksi hyvää ruokaa,\npehmeää sohvaa ja lupaa torkahtaa kesken elokuvan.",
      "template": "joulu"
    },
    {
      "id": "joulu-tyokaverille",
      "article": "joulurunot-korttiin",
      "label": "Joululoman toivotus työkaverille",
      "text": "Viimeinen palaveri on ohi.\nNyt saa laittaa läppärin kiinni.\nHyvää joulua ja kiitos tästä vuodesta!",
      "template": "joulu"
    },
    {
      "id": "joulu-tammikuun-kahvit",
      "article": "joulurunot-korttiin",
      "label": "Kutsu tammikuun kahveille",
      "text": "Tänä vuonna nähtiin harvoin.\nTammikuussa keitän kahvit meille kahdelle.",
      "template": "joulu"
    },
    {
      "id": "joulu-villasukat-ja-pullat",
      "article": "joulurunot-korttiin",
      "label": "Kutsu ystävän luo",
      "text": "Laita villasukat jalkaan,\nminä tuon pullat tullessani.",
      "template": "joulu"
    },
    {
      "id": "joulu-ystavalle",
      "article": "joulurunot-korttiin",
      "label": "Lämpöä ja naurua ystävälle",
      "text": "Ystävälleni joulun lämpöä,\nvaloa pimeään iltaan\nja naurua, jota riittää.",
      "template": "joulu"
    },
    {
      "id": "joulu-piparin-tuoksu",
      "article": "joulurunot-korttiin",
      "label": "Lapsuuden joulun tuoksu",
      "text": "Kun avaan teidän ovenne,\nvastassa on piparin tuoksu.\nSiitä minun jouluni alkaa.",
      "template": "joulu"
    },
    {
      "id": "joulu-kiitos-muistoista",
      "article": "joulurunot-korttiin",
      "label": "Kiitos yhteisistä jouluista",
      "text": "Kun mietin joulua, näen teidät pöydän ääressä.\nKiitos kaikista niistä jouluista.\nHyvää joulua taas!",
      "template": "joulu"
    },
    {
      "id": "joulu-annen-paketti",
      "article": "joulurunot-korttiin",
      "label": "Pakettiruno Annelle",
      "text": "Anne,\ntonttu jätti paketin tähän.\nRavista varovasti ja arvaa, mitä sisällä on!",
      "template": "joulu"
    },
    {
      "id": "joulu-lapselle",
      "article": "joulurunot-korttiin",
      "label": "Joulutoivotus lapselle",
      "text": "Puuroa, piparia ja paljon lunta,\njoulupukilta lahjoja ja makeaa unta!",
      "template": "joulu"
    },
    {
      "id": "joulu-villasukkapaketti",
      "article": "joulurunot-korttiin",
      "label": "Vihje villasukkien pakettiin",
      "text": "Pakkasta ikkunoissa,\nvillaa varpaissa.\nArvaatko jo, mitä paketissa on?",
      "template": "joulu"
    },
    {
      "id": "joulu-kahvipaketti",
      "article": "joulurunot-korttiin",
      "label": "Vihje kahvipaketin kylkeen",
      "text": "Keitä tästä kunnon kuppi.\nSeuraavan kupin juomme yhdessä.",
      "template": "joulu"
    },
    {
      "id": "joulu-kirjapaketti",
      "article": "joulurunot-korttiin",
      "label": "Vihje kirjapakettiin",
      "text": "Tässä on tarina, joka odottaa lukijaa.\nJoulun pitkinä iltoina sille riittää aikaa.",
      "template": "joulu"
    },
    {
      "id": "joulu-yhteinen-ilta",
      "article": "joulurunot-korttiin",
      "label": "Lupaus yhteisestä illasta",
      "text": "Tämä lahja ei mahdu pakettiin:\nse on yhteinen ilta,\njonka vietämme tammikuussa.",
      "template": "joulu"
    },
    {
      "id": "joulu-muuttoapu",
      "article": "joulurunot-korttiin",
      "label": "Kiitos muuttoavusta",
      "text": "Keväällä kannoit mun muuttolaatikoita.\nJouluna saat kantaa vain lautasen sohvalle.\nHyvää joulua, ystävä!",
      "template": "joulu"
    }
  ].map(entry => Object.freeze(entry));
  const byId = new Map(entries.map(entry => [entry.id, entry]));
  // Public, editable wording for gifts that call for an invitation rather than supplies.
  const invitations = new Map([
    ['yleinen-0-0', {template: 'klassinen', gift: 'Kolme hetkeä, jotka muistan', text: 'Muistan, kun tapasimme. Muistan myös sen kerran, kun nauroimme vedet silmissä. Kolmas muisto on minulle kaikkein tärkein.'}],
    ['yleinen-0-1', {template: 'hetki', gift: 'Kahvit kahdelle ulkona', text: 'Minä pakkaan termarin ja etsin meille maisemapaikan. Sinä saat valita, kävelläänkö sinne suoraan vai pienen mutkan kautta.'}],
    ['yleinen-0-4', {template: 'lapset', gift: 'Aarrejahti kotona', text: 'Kolme vihjettä, yksi aarre. Etsi ensimmäinen vihje sieltä, missä sukat odottavat pariaan.'}],
    ['yleinen-0-5', {template: 'hetki', gift: 'Peli-ilta kirjaston aarteilla', text: 'Käydään valitsemassa kirjastosta peli, jota kumpikaan meistä ei tunne. Minä tuon naposteltavat ja luen säännöt ääneen.'}],
    ['yleinen-1-2', {template: 'kahdelle', gift: 'Aamupala valmiina', text: 'Saat nukkua pitkään. Minä katan pöydän ja herätän sinut vasta, kun kaikki on valmista. Tiskitkin ovat minun.'}],
    ['yleinen-2-1', {template: 'elamys', gift: 'Retki uuteen paikkaan', text: 'Lähdetään paikkaan, jossa kumpikaan ei ole käynyt. Minä järjestän kyydin ja pakkaan eväät. Paljastan määränpään vasta matkalla.'}],
    ['retkeily-lisa-0', {template: 'lapset', gift: 'Aarrekartta lähimetsään', text: 'Piirrän sinulle kartan ja piilotan metsään kolme vihjettä. Viimeiseltä rastilta löydät kirjeen, jonka kirjoitin sinulle.'}],
    ['musiikki-lisa-0', {template: 'klassinen', gift: 'Kolme keikkaa, kolme muistoa', text: 'Olen koonnut tähän meille tärkeät keikat. Jätin viimeisen sivun tyhjäksi. Mihin lähdetään seuraavaksi?'}],
    ['kirjat-1', {template: 'klassinen', gift: 'Kolme kirjaa juuri sinulle', text: 'Näitä lukiessani ajattelin sinua. Kirjoitin jokaisen nimen viereen, miksi valitsin sen. Oma kirjanmerkki kulkee mukana.'}],
    ['puutarha-0', {template: 'klassinen', gift: 'Siemeniä ensi kevääksi', text: 'Otin sinulle talteen siemeniä omasta puutarhastani. Kun ensimmäiset taimet näkyvät, tulen mielelläni katsomaan.'}],
    ['puutarha-omenapuu', {template: 'hetki', gift: 'Meidän omenapuumme', text: 'Valitaan keväällä yhdessä omenapuu. Minä hankin taimen ja kaivan kuopan. Ensimmäisen omenan saat sinä.'}],
    ['pelaaminen-0', {template: 'elamys', gift: 'Peli-ilta kahdelle', text: 'Varaan illan meille ja tartun toiseen ohjaimeen. Sinä valitset pelin, minä tuon eväät. Häviäjä saa pyytää uusinnan.'}],
    ['pelaaminen-lisa-0', {template: 'elamys', gift: 'Omat kotikisat', text: 'Valitse peli ja kutsu porukka koolle. Minä teen ottelukaavion ja kiertopokaalin. Kenen nimi siihen kirjoitetaan ensimmäisenä?'}],
    ['liikunta-0', {template: 'hetki', gift: 'Uusi lenkki ja kahvit', text: 'Suunnittelen meille uuden reitin ja tarjoan kahvit maalissa. Vauhdin saat päättää sinä.'}],
    ['vaatteet-lisa-0', {template: 'klassinen', gift: 'Lempivaatteesi huoltoilta', text: 'Valitse lempivaate, joka kaipaa pientä huoltoa. Minä ompelen napin paikalleen tai poistan nukan. Sovitaan yhdessä, mitä vaate tarvitsee.'}],
    ['kauneus-0', {template: 'hetki', gift: 'Vapaa ilta kotikylpylässä', text: 'Laitan musiikin soimaan, haudutan teetä ja teen sinulle jalkakylvyn. Sinulle jää yksi tehtävä. Nosta jalat veteen.'}],
    ['lautapelit-0', {template: 'hetki', gift: 'Pelipäivä porukalla', text: 'Minä järjestän pöydän, naposteltavat ja illan ensimmäisen pelin. Kerro, ketkä pyydetään mukaan.'}],
    ['lautapelit-lisa-0', {template: 'elamys', gift: 'Tietovisa meidän porukalle', text: 'Teen kymmenen kysymystä meidän yhteisistä kommelluksistamme. Väärästäkin vastauksesta saa pisteen, jos tarina on tarpeeksi hyvä.'}],
    ['elamykset-0', {template: 'kahdelle', gift: 'Iltaretki auringonlaskuun', text: 'Olen katsonut meille paikan, jossa aurinko laskee suoraan eteen. Otan mukaan eväät ja jotain lämmintä juotavaa.'}],
    ['kalastus-0', {template: 'lapset', gift: 'Oman järven kalabingo', text: 'Kuusi kalaa ja ensimmäinen yhteinen kalaretki. Merkitään korttiin päivän saalis. Jos kala ei syö, syödään me.'}],
    ['kalastus-lisa-0', {template: 'klassinen', gift: 'Meidän saalispäiväkirjamme', text: 'Piirsin ensimmäiselle sivulle mökkirannan ja merkitsin hyvän ottipaikan. Muistathan kirjata myös sen isoimman, joka pääsi karkuun.'}]
  ]);
  const api = Object.freeze({
    invitation(id) { return invitations.get(id) || null; },
    entries: Object.freeze(entries),
    get(id) { return typeof id === 'string' ? byId.get(id) || null : null; }
  });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.LahjaCardTexts = api;
})();

