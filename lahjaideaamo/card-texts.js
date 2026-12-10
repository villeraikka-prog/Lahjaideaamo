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
      "text": "Kynttilä ikkunalla hiljaa palaa,\nlumi kaiken alleen kauniisti salaa.",
      "template": "joulu"
    },
    {
      "id": "joulu-kuusen-tuoksu",
      "article": "joulurunot-korttiin",
      "label": "Kuusen tuoksu",
      "text": "Valkea maa ja kuusen tuoksu,\nhiljentyköön vuoden juoksu.",
      "template": "joulu"
    },
    {
      "id": "joulu-tuisku",
      "article": "joulurunot-korttiin",
      "label": "Joulun rauha tuiskussa",
      "text": "Kun ulkona tuiskuaa ja tuulee,\nsisällä joulun rauhan kuulee.",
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
      "text": "Toivon sulle joulua, jossa kinkku on mehevä,\nlaatikoita kolmea sorttia ja sohva pehmeä.",
      "template": "joulu"
    },
    {
      "id": "joulu-tyokaverille",
      "article": "joulurunot-korttiin",
      "label": "Joululoman toivotus työkaverille",
      "text": "Palaverit pidetty, tiketit suljettu,\njoulun ajaksi läppäri kaappiin teljetty.",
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
      "text": "Monta joulua on vietetty,\nmonta muistoa talteen kerätty.\nKiitos kaikista, ja hyvää joulua!",
      "template": "joulu"
    },
    {
      "id": "joulu-annen-paketti",
      "article": "joulurunot-korttiin",
      "label": "Pakettiruno Annelle",
      "text": "Tonttu toi tämän paketin tänne,\navaa se varovasti, hyvä Anne!",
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
      "text": "Pakkanen paukkuu, varpaat jäässä,\ntämä paketti auttaa pahimmassa hädässä.",
      "template": "joulu"
    },
    {
      "id": "joulu-kahvipaketti",
      "article": "joulurunot-korttiin",
      "label": "Vihje kahvipaketin kylkeen",
      "text": "Kun ulkona on pimeää ja tuulee kylmästi,\nkeitä tästä kuppi ja ajattele minua lämpimästi.",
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
      "text": "Kannoit laatikoita kanssani keväällä,\nnyt saat kantaa vain kinkkua lautasella.\nLevollista joulua, ystävä!",
      "template": "joulu"
    }
  ].map(entry => Object.freeze(entry));
  const byId = new Map(entries.map(entry => [entry.id, entry]));
  const api = Object.freeze({
    entries: Object.freeze(entries),
    get(id) { return typeof id === 'string' ? byId.get(id) || null : null; }
  });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.LahjaCardTexts = api;
})();

