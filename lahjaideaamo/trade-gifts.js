// Product prices checked on 3 December 2026. Magazine prices are for the fixed term specified.
const tradeGiftOffers = (() => {
  const tracking = {
    "Inessa": "https://affiliates.inessa.fi/c?c=13366&m=12&a=525413&r=",
    "HAVU": "https://tc.tradetracker.net/?c=35259&m=12&a=525413&r=",
    "yvolve": "https://deals.yvolve.fi/c?c=38019&m=12&a=525413&r=",
    "Digitukku": "https://deals.digitukku.fi/c?c=4626&m=12&a=525413&r=",
    "Virtasenkauppa": "https://www.virtasenkauppa.fi/tradetracker/?tt=25224_12_525413_",
    "Bodylab": "https://tc.tradetracker.net/?c=36079&m=12&a=525413&r=",
    "Kokkiman": "https://affiliates.kokkiman.com/c?c=22348&m=12&a=525413&r=",
    "Lelufantti": "https://affiliates.lelufantti.com/c?c=13367&m=12&a=525413&r=",
    "Mulletoi": "https://affiliates.mulletoi.com/c?c=13482&m=12&a=525413&r=",
    "Lelut24": "https://tc.tradetracker.net/?c=10451&m=12&a=525413&r=",
    "Lehtitukku": "https://partner.lehtitukku.fi/c?c=12563&m=12&a=525413&r="
  };
  const products = [
    {
      key: "sushi", theme: "ruoka", shop: "Kokkiman", brand: "Lékué",
      title: "Sushimatto ensimmäiseen maki-iltaan",
      text: "Sopikaa, kuka keittää riisin ja kuka saa rullata ensimmäisen vinon makinsa. Pakkauksessa on pestävä silikonimatto.",
      note: "Riisi, nori ja täytteet ostetaan erikseen.",
      url: "https://www.kokkiman.com/product/13212/lku-silikoninen-sushimatto",
      price: 11.9
    },
    {
      key: "fondue", theme: "ruoka", shop: "Kokkiman", brand: "Mastrad",
      title: "Suklaafondue kahdelle",
      text: "Laita mukaan levy saajan lempisuklaata. Illalla pöytään tarvitaan enää hedelmälohkoja ja mielipide siitä, mikä niistä on parasta suklaan kanssa.",
      note: "Lasiseen settiin kuuluu neljä fonduehaarukkaa. Suklaa ja dipattavat ovat erillinen ostos.",
      url: "https://www.kokkiman.com/product/15405/mastrad-suklaafondue-kirkas-lasi",
      price: 34.9
    },
    {
      key: "pizza", theme: "ruoka", shop: "Kokkiman", brand: "Emile Henry",
      title: "Pizzakivi perjantain kotipizzeriaan",
      text: "Kirjoita pakettiin ensimmäinen tilaus vaikka saajan omalla nimellä. Ison kiven päällä paistuu koko pöytäseurueen jaettava pizza.",
      note: "Halkaisija on 40 cm. Mittaa ensin uunin ritilä tai grillin paistopinta.",
      url: "https://www.kokkiman.com/product/29680/emile-henry-uritettu-pizzakivi-40-cm",
      price: 82.9
    },
    {
      key: "jungle", theme: "askartelu", shop: "Lelufantti", brand: "Ravensburger",
      title: "Viidakon kuularata pienelle rakentajalle",
      text: "Rakentakaa ensimmäinen mäki yhdessä. Lapsi saa jatkaa rataa siitä, mihin kuula pysähtyi. Viidakkosetin osista pääsee alkuun ilman toista pakkausta.",
      note: "GraviTrax Junior on suunnattu 3–7-vuotiaille.",
      url: "https://www.lelufantti.com/product/28907/ravensburger-gravitrax-junior-starter-set-l-jungle-rakennussetti",
      price: 44.9
    },
    {
      key: "brio", theme: "askartelu", shop: "Lelufantti", brand: "BRIO",
      title: "BRIOn puujuna ensimmäiselle omalle radalle",
      text: "Pieni ympyrärata mahtuu lattialle keskelle leikkejä. Setti sopii myös lapselle, joka haluaa liittää oman ratansa sisaruksen BRIO World -kaupunkiin.",
      note: "Smart Tech Sound -setissä on 14 osaa. Ikäsuositus 3+, kaksi AAA-paristoa ostetaan erikseen.",
      url: "https://www.lelufantti.com/product/26684/brio-smart-tech-sound-ympyranmuotoinen-junarata",
      price: 62.9
    },
    {
      key: "taika", theme: "elamykset", shop: "Lelufantti", brand: "Amazing Magic",
      title: "Taikurin laatikko ja ensi-ilta olohuoneessa",
      text: "Anna lapselle taikasetti ja itsellesi lippu eturiviin. Ensimmäiseen esitykseen riittää yksi temppu, jonka salaisuutta yleisö ei saa arvata.",
      note: "Pakkauksessa on suomenkieliset ohjeet sataan temppuun. Ikäsuositus 6+.",
      url: "https://www.lelufantti.com/product/26573/amazing-magic-taikasetti-100-temppua",
      price: 24.9
    },
    {
      key: "horror", theme: "lautapelit", shop: "Mulletoi", brand: "Escape Room",
      title: "Kaksi kauhupakopeliä koti-iltaan",
      text: "Sammuttakaa kattovalo ja avatkaa ensimmäinen tehtävä. Laatikossa on kahdelle pelaajalle kaksi noin tunnin peliä, joten toisen voi säästää seuraavaan iltaan.",
      note: "Ikäsuositus 16+. Anna peliparille, joka pitää kauhusta ja aikarajasta.",
      url: "https://www.mulletoi.com/product/27367/escape-room-horror-pakohuonepeli",
      price: 21.9
    },
    {
      key: "labyrintti", theme: "lautapelit", shop: "Mulletoi", brand: "Mulletoi",
      title: "Rahalipas, jonka avain on kuula",
      text: "Pujota lippaaseen seteli tai taiteltu viesti. Saaja näkee yllätyksen heti, mutta kansi aukeaa vasta, kun hän ohjaa kuulan sokkelon läpi.",
      note: "Hinta koskee tyhjää lipasta. Päätä rahalahjan summa erikseen.",
      url: "https://www.mulletoi.com/product/27846/labyrinttilipas",
      checkedOn: "29.12.2026",
      price: 9.9
    },
    {
      key: "pullo", theme: "lautapelit", shop: "Mulletoi", brand: "Mulletoi",
      title: "Pullopulma illan isännälle",
      text: "Pue tuliaispullo puiseen pulmaan jo kotona. Illan ensimmäinen arvoitus on, miten pullon saa pöytään avaamatta solmuja väkisin.",
      note: "Pullo ostetaan erikseen. Tarkista pullon muoto myyjän kuvasta.",
      url: "https://www.mulletoi.com/product/6299/pullopuzzle",
      price: 34.9
    },
    {
      key: "astro", theme: "askartelu", shop: "Lelut24", brand: "LEGO Creator",
      title: "Astronautti avaruusharrastajan hyllylle",
      text: "Kultavisiirinen astronautti voi seistä tänään työpöydällä ja vaihtaa myöhemmin muotoa. Samoista palikoista rakentuu kolme vaihtoehtoista mallia.",
      note: "Creator 31152, ikäsuositus 9+. Mallit rakennetaan yksi kerrallaan.",
      url: "https://lelut24.fi/tuote/lego-creator-31152-astronautti-avaruudessa/",
      price: 42.9
    },
    {
      key: "safari", theme: "askartelu", shop: "Lelut24", brand: "LEGO Creator",
      title: "Kirahvi eläinten ystävälle",
      text: "Pitkäkaulainen kirahvi ja pieni flamingo syntyvät samasta laatikosta. Kirahvin saa purkaa, jos seuraavaksi tekisi mieli rakentaa leijona.",
      note: "Creator 31150, ikäsuositus 9+. Kolme vaihtoehtoista rakennelmaa.",
      url: "https://lelut24.fi/tuote/lego-creator-31150-safarin-villielaimet/",
      price: 59.9
    },
    {
      key: "sonic", theme: "pelaaminen", shop: "Lelut24", brand: "LEGO Ideas",
      title: "Sonicin Green Hill Zone pelihyllyyn",
      text: "Palmu, kultarenkaat ja tuttu silmukka näyttävät samalta kuin vanhassa Sonicissa. Tällä kertaa kentän rakentaa itse.",
      note: "LEGO Ideas 21331 on aikuisille suunniteltu rakennussarja.",
      url: "https://lelut24.fi/tuote/lego-21331-sonic-the-hedgehog-green-hill-zone/",
      price: 74.9
    },
    {
      key: "kukka", theme: "koti", shop: "Lelut24", brand: "LEGO Art",
      title: "Palikoista rakennettava kukkataulu",
      text: "Tässä kukkakimpussa saaja päättää myös taustan värityksen. Valmiin mosaiikin voi ripustaa seinälle tai purkaa uutta sommitelmaa varten.",
      note: "LEGO Art 31207 on aikuisille suunniteltu setti. Yksi taulu kerrallaan.",
      url: "https://lelut24.fi/tuote/lego-art-31207-kukkataidetta/",
      price: 59.9
    },
    {
      key: "aku", theme: "kirjat", shop: "Lehtitukku", brand: "Aku Ankka",
      title: "Kolme kuukautta Aku Ankkaa",
      text: "Kirjoita määräaikaisen Aku Ankka -lahjatilauksen kuoreen lempihahmosi nimi ja pyydä saajaa valitsemaan omansa. Lukemista tulee kotiin vielä lahjapäivän jälkeenkin.",
      note: "Valitse määräaikainen lahjatilaus, 3 kk.",
      url: "https://www.lehtitukku.fi/fi/aku-ankka",
      price: 39
    },
    {
      key: "retki", theme: "retkeily", shop: "Lehtitukku", brand: "Retki",
      title: "Viisi Retki-lehteä ja yhteinen retkipäivä",
      text: "Määräaikainen Retki-lahjatilaus tarjoaa seuraavan retken reitin. Saaja saa valita kohteen, sinä lupaat hoitaa ensimmäisen yhteisen retken eväät.",
      note: "Valitse määräaikainen lahjatilaus, 5 numeroa.",
      url: "https://www.lehtitukku.fi/fi/retki",
      price: 39
    },
    {
      key: "pelit", theme: "pelaaminen", shop: "Lehtitukku", brand: "Pelit",
      title: "Pelit-lehden kuusi numeroa",
      text: "Määräaikainen Pelit-lahjatilaus pelaajalle, joka lukee mielellään peleistä myös ruudun ulkopuolella. Pyydä ympyröimään lehdestä peli, jota kokeilette yhdessä.",
      note: "Valitse määräaikainen lahjatilaus, 6 numeroa.",
      url: "https://www.lehtitukku.fi/fi/pelit",
      price: 39.9
    },
    {
      key: "goal-suomi", theme: "liikunta", shop: "Lehtitukku", brand: "GOAL",
      title: "Puoli vuotta futisluettavaa",
      text: "Kun suosikkiseuran paita on jo kaapissa, määräaikainen futislehden lahjatilaus tuo juteltavaa otteluiltaan. Korttiin voi liittää oman veikkauksen viikonlopun tuloksesta.",
      note: "Valitse määräaikainen lahjatilaus, 6 kk.",
      url: "https://www.lehtitukku.fi/fi/goal-suomi",
      price: 31.5
    },
    {
      key: "hevoshullu", theme: "kirjat", shop: "Lehtitukku", brand: "Hevoshullu",
      title: "Hevoshullu tallipäivien väliin",
      text: "Hevosista ja sarjakuvista innostuvalle kolmen kuukauden määräaikainen Hevoshullu-lahjatilaus. Ensimmäisen lehden voi lukea yhdessä ja arvailla, kuka tuntee hevoset parhaiten.",
      note: "Valitse määräaikainen lahjatilaus, 3 kk.",
      url: "https://www.lehtitukku.fi/fi/hevoshullu",
      price: 45
    },
    {
      key: "kotipuutarha", theme: "puutarha", shop: "Lehtitukku", brand: "Kotipuutarha",
      title: "Neljä Kotipuutarhaa ensi kesän suunnitelmiin",
      text: "Anna määräaikaisen Kotipuutarha-lahjatilauksen mukana tyhjä siemenpussi. Pyydä kirjoittamaan siihen yksi kasvi, jota saaja haluaa tänä vuonna kokeilla.",
      note: "Valitse määräaikainen lahjatilaus, 4 diginumeroa.",
      url: "https://www.lehtitukku.fi/fi/kotipuutarha",
      checkedOn: "29.12.2026",
      price: 59.6
    },
    {
      key: "fillari", theme: "liikunta", shop: "Lehtitukku", brand: "Fillari",
      title: "Vuosi Fillaria pyöräilijän ruudulle",
      text: "Anna Fillarin digivuosi määräaikaisena lahjatilauksena pyöräilijälle, jonka varustehyllystä löytyy jo kaikkea. Saaja voi poimia luettavaa oman harrastuksensa mukaan.",
      note: "Valitse määräaikainen lahjatilaus, 12 kk diginä.",
      url: "https://www.lehtitukku.fi/fi/fillari",
      checkedOn: "29.12.2026",
      price: 69
    },
    {
      key: "soundi", theme: "musiikki", shop: "Lehtitukku", brand: "Soundi",
      title: "Soundin vuosikerta levylautasen viereen",
      text: "Anna levynystävälle Soundi määräaikaisena lahjatilauksena. Pyydä lahjansaajaa lähettämään jokaisesta numerosta yksi biisivinkki.",
      note: "Valitse määräaikainen lahjatilaus, 11 numeroa.",
      url: "https://www.lehtitukku.fi/fi/soundi",
      price: 132.9
    },
    {
      key: "episodi", theme: "koti", shop: "Lehtitukku", brand: "Episodi",
      title: "Elokuvavuosi Episodin seurassa",
      text: "Anna määräaikainen Episodi-lahjatilaus ja nimetkää ensimmäinen perjantai leffakerhon illaksi. Saaja valitsee elokuvan lehdestä, sinä tuot naposteltavat.",
      note: "Valitse määräaikainen lahjatilaus, 12 numeroa.",
      url: "https://www.lehtitukku.fi/fi/episodi",
      price: 144.8
    },
    {
      key: "siirapit",
      unavailableSince: "4.12.2026",
      theme: "kahvi",
      shop: "Kokkiman",
      brand: "Monin",
      title: "Kahvisiirappien maistelusetti kotibaristalle",
      text: "Kirjoita paketin kylkeen kahvilista: maanantaina vaniljalatte, lauantaina piparkakkukahvi. Viidestä pikkupullosta riittää kokeiltavaksi myös jääkahviin.",
      note: "Pakkauksessa on 5 × 5 cl makusiirappia. Sopii sille, joka tilaa kahvilassakin kahvinsa makeana.",
      url: "https://www.kokkiman.com/product/29257/monin-kahvisiirappisetti-5-x-5-cl",
      price: 18.9,
      type: "syotava"
    },
    {
      key: "pekonifrisbee",
      theme: "lemmikit",
      shop: "Mulletoi",
      brand: "Kikkerland",
      title: "Pekonilta tuoksuva frisbee koiralle",
      text: "Anna kiekko koirakolle, jonka lempipuuhaa on noutoleikki. Jos koppi menee ohi, nurmelle pudonnutta kiekkoa voi etsiä myös pekonin tuoksun perusteella.",
      note: "Kumisen kiekon halkaisija on noin 22 cm. Kysy omistajalta, onko se koiralle sopivan kokoinen.",
      url: "https://www.mulletoi.com/product/27112/pekonifrisbee-koiralle",
      price: 12.9
    },
    {
      key: "kaleidoskooppi",
      theme: "retkeily",
      shop: "Mulletoi",
      brand: "Kikkerland",
      title: "Kaleidoskooppi pienen retkeilijän löydöille",
      text: "Miltä koivunlehti näyttää kaleidoskoopissa? Lapsi saa täyttää putken lokeron pudonneilla terälehdillä ja heinänkorsilla. Jo yhdellä pysähdyksellä syntyy monta erilaista kuviota.",
      note: "Lokeron voi tyhjentää ja täyttää uudelleen seuraavalla retkellä.",
      url: "https://www.mulletoi.com/product/28997/huckleberry-kaleidoskooppi",
      price: 11.9
    },
    {
      key: "lihansyoja",
      theme: "puutarha",
      shop: "Mulletoi",
      brand: "Gift Republic",
      title: "Kärpäsloukku siemenestä asti",
      text: "Kasvien kasvattajalle, jolla on jo ikkunalauta täynnä pistokkaita. Paketissa on kärpäsloukun ja tötterölehden siemeniä, pienet ruukut ja nimikyltit ensimmäisille taimille.",
      note: "Anna talvella paketin mukana lupaus kevään kylvöpäivästä. Itäminen vaatii valoa ja kärsivällisyyttä.",
      url: "https://www.mulletoi.com/product/29411/lihansyojakasvin-kasvatuspaketti",
      price: 24.9
    },
    {
      key: "roihu",
      theme: "korut",
      shop: "HAVU",
      brand: "HAVU",
      title: "Koivuiset Roihu-korvakorut",
      text: "Pieni liekki erottuu hiusten alta. Hyvä lahja hänelle, joka käyttää riippuvia korvakoruja myös arkena.",
      note: "Puuosa on suomalaista koivuvaneria ja metalliosat sterlinghopeaa. Tarvitsee korvalävistykset.",
      url: "https://www.havuwatches.com/products/roihu-korvakoru",
      price: 32
    },
    {
      key: "visarusetti",
      theme: "vaatteet",
      shop: "HAVU",
      brand: "HAVU",
      title: "Visakoivuinen rusetti juhlapaitaan",
      text: "Anna rusetti jo ennen valmistujaispäivää, niin saaja voi pukea sen juhliin. Visakoivun kuvio näkyy vaaleaa paitaa vasten.",
      note: "Tälle on käyttöä, jos juhlija viihtyy kauluspaidassa ja pitää puun omasta väristä.",
      url: "https://www.havuwatches.com/products/puurusetti-visakoivu",
      price: 67
    },
    {
      key: "korpikello",
      theme: "korut",
      shop: "HAVU",
      brand: "HAVU",
      title: "Korpi-automaattikello porukan merkkipäivälahjaksi",
      text: "Kellotaulusta näkee, miten koneisto käy. Oulussa suunnitellussa kellossa on suomalaista koivua ja terästä.",
      note: "Kuoren halkaisija on 40 mm. Hyvä yhteislahja ihmiselle, joka käyttää jo rannekelloa ja pitää mekaanisista kelloista.",
      url: "https://www.havuwatches.com/products/korpi-unisex-rannekello",
      price: 347
    },
    {
      key: "durin",
      theme: "koti",
      shop: "yvolve",
      brand: "Grupo Erik",
      title: "Morian portit uuden kodin avaimille",
      text: "Tolkienin lukija tunnistaa eteisen seinällä hohtavat portit. Ovien taakse mahtuvat kotiavainten lisäksi myös pyörän ja mökin avaimet.",
      note: "Seinälle tuleva kaappi on 21 × 26 cm. Kuvio hohtaa pimeässä saatuaan ensin valoa.",
      url: "https://yvolve.fi/products/the-lord-of-the-rings-doors-of-durin-key-box",
      price: 24.99
    },
    {
      key: "aksolotli",
      theme: "pelaaminen",
      shop: "yvolve",
      brand: "Minecraft",
      title: "Minecraftin aksolotli yöpöydälle",
      text: "Pelistä tuttu otus vaihtaa väriä myös silloin, kun tietokone on kiinni. Pieni valaisin sopii Minecraftin vedenalaisten maailmojen rakentajalle.",
      note: "Valaisin on noin 21 cm pitkä. Lisää pakettiin kolme AAA-paristoa, jos haluat sen syttyvän heti.",
      url: "https://yvolve.fi/products/minecraft-axolotl-table-lamp",
      price: 34.99
    },
    {
      key: "zelda",
      theme: "pelaaminen",
      shop: "yvolve",
      brand: "The Legend of Zelda",
      title: "Linkin ja Zeldan lasipari",
      text: "Toinen saa Linkin, toinen Zeldan. Anna lasit peliparille, jonka yhteiset illat kuluvat Hyrulessa, ja sovi samalla seuraava peli-ilta.",
      note: "Pakkauksessa on kaksi noin kolmen desin juomalasia. Lasit voi pestä astianpesukoneessa.",
      url: "https://yvolve.fi/products/the-legend-of-zelda-zelda-link-glass-set",
      price: 19.99
    },
    {
      key: "aalto",
      theme: "askartelu",
      shop: "yvolve",
      brand: "Hokusai",
      title: "Hokusain Suuri aalto tuhannesta palasta",
      text: "Aloittakaa veneistä ja jättäkää valkoiset vaahtopäät viimeiseksi. Kaunis lahja kahdelle, jos palapeli saa jäädä ruokapöydän päätyyn muutamaksi illaksi.",
      note: "Valmis kuva on 50 × 70 cm. Tuhannen palan peli sopii jo palapeleihin tottuneelle.",
      url: "https://yvolve.fi/products/hokusai-the-great-wave-off-kanagawa-puzzle",
      price: 19.99
    },
    {
      key: "chocobo",
      theme: "lautapelit",
      shop: "yvolve",
      brand: "Final Fantasy",
      title: "Chocobojen kristallijahti peli-iltaan",
      text: "Final Fantasyn keltaiset linnut pääsevät korttipöytään. Yksi kristallijahti kestää noin vartin, joten peli sopii myös isomman peli-illan alkuun.",
      note: "2–4 pelaajaa, ikäsuositus 6+. Ohjeet ovat muun muassa englanniksi. Suomenkielisiä sääntöjä ei ole mukana.",
      url: "https://yvolve.fi/products/final-fantasy-chocobos-crystal-hunt-card-game",
      price: 29.99
    },
    {
      "key": "wobble",
      "theme": "lemmikit",
      "shop": "Muotitassu",
      "brand": "Staey",
      "title": "Moss Green -nuolumatto koiralle",
      "text": "Sipaise koiran omaa märkäruokaa vihreän maton uriin. Kuono löytää kyllä viimeisenkin nokareen.",
      "note": "Kysy omistajalta, mitä koira saa syödä. Matto on nuolemista varten, ei puruleluksi.",
      "url": "https://muotitassu.fi/products/licking-mat-moss-green?variant=50477492699479&country=FI",
      "price": 14,
      "checkedOn": "17.12.2026",
      "href": "https://in.muotitassu.fi/t/t?a=1956645098&as=2135692721&t=2&tk=1&cupa_sku=shopify_FI_9993731047767_50477492699479&fid=2520&epi=lahjavalitsin&epi2=lemmikit-wobble&url=https%3A%2F%2Fmuotitassu.fi%2Fproducts%2Flicking-mat-moss-green%3Fvariant%3D50477492699479%26country%3DFI",
      "guideHref": "https://in.muotitassu.fi/t/t?a=1956645098&as=2135692721&t=2&tk=1&cupa_sku=shopify_FI_9993731047767_50477492699479&fid=2520&epi=lahja-koiranomistajalle&epi2=lemmikit-wobble&url=https%3A%2F%2Fmuotitassu.fi%2Fproducts%2Flicking-mat-moss-green%3Fvariant%3D50477492699479%26country%3DFI"
    },
    {
      "key": "hiiri",
      "theme": "lemmikit",
      "shop": "Proshop",
      "brand": "Trixie",
      "title": "Matatabi-pallo kissalle",
      "text": "Kun kissa tökkää palloa tassullaan, sen sisällä helähtää kulkunen. Sopii kissalle, joka tykkää jahdata lattialla vieriviä leluja.",
      "note": "Pallon halkaisija on 4 cm. Sujauta se pieneen rasiaan, ettei se karkaa matkalla sohvan alle.",
      "url": "https://www.proshop.fi/Kissat/Trixie-Matatabi-Play-Ball-for-Cats-4cm/3185813",
      "price": 8.05,
      "checkedOn": "17.12.2026",
      "href": "https://go.adt242.com/t/t?a=1875158455&as=2135692721&t=2&tk=1&cupa_sku=3185813&fid=2143&epi=lahjavalitsin&epi2=lemmikit-hiiri&url=https%3A%2F%2Fwww.proshop.fi%2FKissat%2FTrixie-Matatabi-Play-Ball-for-Cats-4cm%2F3185813",
      "guideHref": "https://go.adt242.com/t/t?a=1875158455&as=2135692721&t=2&tk=1&cupa_sku=3185813&fid=2143&epi=mita-vieda-kylaan-kukkien-sijaan&epi2=lemmikit-hiiri&url=https%3A%2F%2Fwww.proshop.fi%2FKissat%2FTrixie-Matatabi-Play-Ball-for-Cats-4cm%2F3185813"
    },
    {
      key: "mikrofoni",
      theme: "musiikki",
      shop: "Digitukku",
      brand: "Maxlife",
      title: "Karaokemikrofoni olohuoneen keikalle",
      text: "Nuori laulaja saa valita avausbiisin ja juontaa seuraavan esiintyjän itse. Mikrofonin omasta kaiuttimesta kuuluu sekä laulu että puhelimesta soitettu tausta.",
      note: "Yhdistä taustamusiikkia soittava puhelin Bluetoothilla. Tämä on lasten mikrofoni kotikäyttöön.",
      url: "https://www.digitukku.fi/aani-kuva/karaoke/maxlife-mxbm-500-lasten-bluetooth-langaton-karaoke-mikrofoni-kaiutin-sininen.html",
      price: 14.7
    },
    {
      key: "itaranta",
      theme: "kalastus",
      shop: "Virtasenkauppa",
      brand: "Väinö",
      title: "Ensimmäinen oma pilkkivapa",
      text: "Korkkikahvaisessa vavassa on siima ja pystypilkki jo paikallaan. Hauskin osa lahjaa on tuttu pilkkikaveri, joka ottaa uuden kalastajan mukaansa.",
      note: "Sopii perinteiseen pystypilkintään. Sopikaa lapsen retki kokeneen aikuisen kanssa jääolojen mukaan.",
      url: "https://www.virtasenkauppa.fi/pilkkivapasetti-itaranta-combo-75-mm-puolalla-vaino-90568",
      price: 10.9,
      fromPrice: true
    },
    {
      key: "pilkkiteltta",
      theme: "kalastus",
      shop: "Virtasenkauppa",
      brand: "Trekker",
      title: "Pilkkiporukan yhteinen tuulensuoja",
      text: "Kolmen hengen pilkkiteltta ilahduttaa porukkaa, joka palaa samalle järvelle talvi toisensa jälkeen. Termarikahvitkin voi juoda tuulelta suojassa.",
      note: "Pohja on 180 × 180 cm ja teltta painaa 7,4 kg. Kysy ensin, miten saaja kuljettaa varusteet jäälle.",
      url: "https://www.virtasenkauppa.fi/pilkkiteltta-3-henkiloa-trekker-96806",
      price: 129
    },
    {
      key: "aarteenetsinta",
      theme: "elamykset",
      shop: "Virtasenkauppa",
      brand: "Klondike",
      title: "Aarteenetsintä omassa pihassa",
      text: "Piilota pihalle muutama kolikko ja piirrä lapselle kartta. Junior-metallinpaljastimella saa itse kokeilla, missä kohtaa nurmikkoa laite piippaa.",
      note: "Säädettävä varsi on 56–83 cm. Lisää pakettiin yksi 9 voltin paristo ja sovi etsintäpaikasta maanomistajan kanssa.",
      url: "https://www.virtasenkauppa.fi/metallinpaljastin-junior-klondike-95859",
      price: 49.9,
      fromPrice: true
    },
    {
      key: "nokipannu",
      theme: "retkeily",
      shop: "Virtasenkauppa",
      brand: "Haghus",
      title: "Nokipannu ja kutsu retkikahville",
      text: "Sujauta pannun sisään lappu, jossa lukee reitti ja retkipäivä. Puolentoista litran pannusta riittää kahvia myös mukaan lähteville ystäville.",
      note: "Teräspannun voi ripustaa kahvasta tulen ylle. Kahvi ja eväät hankitaan erikseen.",
      url: "https://www.virtasenkauppa.fi/nuotiopannu-15-l-haghus-90797",
      price: 19.9,
      checkedOn: "29.12.2026"
    },
    {
      key: "brunssi",
      theme: "liikunta",
      shop: "Bodylab",
      brand: "Bodylab",
      title: "Pannukakkubrunssi treenikaverille",
      text: "Lupaa paistaa ensimmäiset pannukakut yhteisen lenkin jälkeen. Pakettiin saa valita kahta pannukakkuseosta ja kastikkeet saajan maun mukaan.",
      note: "Sopii proteiinipannukakuista jo pitävälle. Valitse maut tilatessa ja tarkista niiden allergeenit.",
      url: "https://www.bodylab.fi/fit-lifestyle-the-complete-brunch",
      price: 51.85,
      type: "syotava"
    },
    {
      key: "kroketti",
      theme: "liikunta",
      shop: "Virtasenkauppa",
      brand: "Atom",
      title: "Kroketti mökkipihan mestaruuskisoihin",
      text: "Asetelkaa kaaret nurmelle niin, että radan viimeinen mutka kiertää omenapuun. Neljän pelaajan setillä pääsee heti ensimmäiseen perheturnaukseen.",
      note: "Mukana on neljä mailaa, neljä palloa, kymmenen kaarta ja kaksi maalitolppaa. Sopii pihaan, jossa kaaret saa painaa maahan.",
      url: "https://www.virtasenkauppa.fi/krokettisetti-atom-52853",
      price: 19.9,
      fromPrice: true
    },
    {
      key: "pontto",
      theme: "puutarha",
      shop: "Virtasenkauppa",
      brand: "Toinen Luonto",
      title: "Sinitiaisen pönttö ja yhteinen ripustuspäivä",
      text: "Pihalintuja seuraavalle lahja alkaa jo siitä, kun valitsette yhdessä paikan pöntölle. Keväällä saaja voi tähyillä keittiön ikkunasta, kuka sen löytää.",
      note: "Käsin tehdyn pöntön lentoaukko on mitoitettu sinitiaiselle. Varmista, että ripustukseen on lupa ja pöntön pääsee myöhemmin puhdistamaan.",
      url: "https://www.virtasenkauppa.fi/linnunpontto-sinitiaiselle-toinen-luonto-91038",
      checkedOn: "29.12.2026",
      price: 39.9,
      fromPrice: true
    },
    {
      key: "saunatakki",
      theme: "vaatteet",
      shop: "Inessa",
      brand: "Finlayson",
      title: "Kylpytakki pitkään saunailtaan",
      text: "Jos hän vilvoittelee saunan jälkeen vielä toisenkin kierroksen, pehmeä kylpytakki tulee käyttöön. Sujauta taskuun kutsu teidän kahden saunavuorolle.",
      note: "Lino Softi on puuvillaa ja pellavaa, sisältä froteeta. Linkki vie vaaleanharmaaseen M-kokoon.",
      url: "https://www.inessa.fi/product/26441/finlayson-lino-softi-kylpytakki-vaaleanharmaa-m",
      price: 99.9
    },
    {
      key: "farkkuessu",
      theme: "ruoka",
      shop: "Inessa",
      brand: "Finlayson",
      title: "Farkkuessu perheen pastamestarille",
      text: "Old Jeans -essussa saa näkyä jauhoiset kädenjäljet. Taita mukaan saajan nimellä kirjoitettu tilaus kahdelle lautaselliselle hänen parasta pastaansa.",
      note: "Essun koko on 70 × 85 cm. Sen kankaassa on mukana kierrätettyä farkkukuitua.",
      url: "https://www.inessa.fi/product/26436/finlayson-old-jeans-essu-70-x-85-cm-sininen",
      price: 26.9
    },
    {
      key: "retkihuopa",
      theme: "elamykset",
      shop: "Inessa",
      brand: "Sagaform",
      title: "Retkihuopa ja eväsretki rantakalliolle",
      text: "Piilota huovan taitokseen kutsu ja kerro, kuka hoitaa eväät. Emilie-huovalle mahtuu kaksi istumaan, ja sen saa retken jälkeen takaisin omaan pussiinsa.",
      note: "Huopa on 130 × 170 cm. Hinta koskee huopaa.",
      url: "https://www.inessa.fi/product/31188/sagaform-emilie-retkihuopa-130-x-170-cm-mustavalkoinen",
      price: 42.9
    },
    {
      key: "mangapinssit",
      theme: "vaatteet",
      shop: "yvolve",
      brand: "One Piece",
      title: "Olkihattupiraattien pinssit farkkutakkiin",
      text: "Luffy takin kaulukseen ja pääkallotunnus reppuun? Kolmen pinssin setistä One Piece -fani voi antaa yhden myös kaverille.",
      note: "Yksi pinssi on 5 cm leveä, kaksi muuta noin 3 cm. Kiinnitys lävistää kankaan.",
      url: "https://yvolve.fi/products/one-piece-skull-luffy-buttons",
      price: 4.99
    },
    {
      key: "korttitasku",
      theme: "vaatteet",
      shop: "yvolve",
      brand: "Difuzed",
      title: "Snorlax-lompakko Pokémon-fanille",
      text: "Oranssin lompakon tunnistaa repun pohjalta uneliaasta Snorlaxista. Kolikkotaskuun voi sujauttaa ensimmäisen jäätelörahan.",
      note: "Kuusi korttipaikkaa ja vetoketjullinen kolikkotasku. Hinta koskee tyhjää lompakkoa.",
      url: "https://yvolve.fi/products/pokemon-snorlax-card-holder",
      price: 19.99
    },
    {
      key: "biisivihko",
      theme: "musiikki",
      shop: "yvolve",
      brand: "Pyramid International",
      title: "HUNTR/X-vihko oman bändin biiseille",
      text: "Kirjoita etusivulle teidän kahden keikan biisilista ja jätä loppuvihko fanin omille sanoituksille. Kannessa ovat KPop Demon Huntersin Rumi, Mira ja Zoey.",
      note: "A4-kokoinen kierrevihko, jossa on viivoitetut sivut.",
      url: "https://yvolve.fi/products/kpop-demon-hunters-huntrix-notebook",
      price: 6.99
    },
    {
      key: "sormus",
      theme: "korut",
      shop: "HAVU",
      brand: "HAVU",
      title: "Tervas-sormus puun ja titaanin ystävälle",
      text: "Tumma puu kiertää titaanirunkoa. Vuosipäivälahjana sormus osuu parhaiten ihmiselle, joka käyttää jo leveitä sormuksia ja pitää puun sävyistä.",
      note: "Varmista koko ennakkoon sopivan sormuksen sisähalkaisijasta. Koot näkyvät kaupassa millimetreinä.",
      url: "https://www.havuwatches.com/products/tervas",
      price: 59
    },
    {
      key: "espressobaari",
      theme: "kahvi",
      shop: "Virtasenkauppa",
      brand: "Kraft & Dele",
      title: "Kotibaristan ensimmäinen espressokeitin",
      text: "Lupaa tulla ensimmäisen cappuccinon koemaistajaksi. KD4291:llä kahviharrastaja pääsee harjoittelemaan sekä espresson valmistusta että maidon vaahdottamista.",
      note: "Kysy, haluaako saaja valmistaa kahvinsa käsin. Varaa keittimen viereen paikka kahville ja maitokannulle.",
      url: "https://www.virtasenkauppa.fi/espressokeitin-maidonvaahdottimella-kraft-dele-102595",
      price: 99.9
    },
    {
      key: "lintukiikarit",
      theme: "retkeily",
      shop: "Virtasenkauppa",
      brand: "Carson",
      title: "Lintukiikarit yhteiselle muuttoretkelle",
      text: "Pakkaa kiikarit ja kaksi eväsleipää ja lähtekää lintutorniin. Kymmenkertainen suurennus sopii rannalta kaukana uivien lintujen tarkkailuun.",
      note: "RD Open Bridge 10×42 on vedenpitävä. Hyvä yhteislahja harrastajalle, joka kaipaa omia kiikareita.",
      url: "https://www.virtasenkauppa.fi/kiikarit-rd-open-bridge-1042-carson-90815",
      checkedOn: "29.12.2026",
      price: 219
    },
    {
      key: "peilipoyta",
      theme: "kauneus",
      shop: "Virtasenkauppa",
      brand: "Lumio Lights",
      title: "Valopeili oman maskeerauspöydän ääreen",
      text: "Jos hän tekee kavereiden juhlameikit tai kokeilee hahmomaskeja, oma valaistu peili on juhlamenojen veroinen yhteislahja. Valon sävyn saa vaihdettua lämpimästä viileään.",
      note: "Peili on 80 × 62 cm. Mittaa pöytä ensin ja tarkista, että lähellä on pistorasia.",
      url: "https://www.virtasenkauppa.fi/meikkipeili-hollywood-80-62-cm-lumio-lights-100184",
      price: 129
    },
    {
      key: "suppilauta",
      theme: "liikunta",
      shop: "Virtasenkauppa",
      brand: "Deep Sea",
      title: "Oma SUP-lauta mökkijärvelle",
      text: "Sille, joka vuokraa laudan kesä toisensa jälkeen. Ilmatäytteinen Flow kulkee kassissa rantaan ja ensimmäisen yhteisen melontapäivän voi sopia jo lahjaa antaessa.",
      note: "Laudan pituus on 300 cm ja enimmäiskuorma 115 kg. Varmista saajalle sopiva kelluntaliivi erikseen.",
      url: "https://www.virtasenkauppa.fi/sup-lautasetti-flow-300cm-deep-sea-95594",
      price: 199
    },
    {
      key: "koronapeli",
      theme: "lautapelit",
      shop: "Virtasenkauppa",
      brand: "Nordcore",
      title: "Koronapeli mökin iltaturnauksiin",
      text: "Perheen vanha mökkimestari saa haastajan, kun kiekot ja kepit löytyvät samasta paketista. Voittaja voi kuitata pelikirjaan nimensä ja seuraavan ottelupäivän.",
      note: "Jalallinen pelipöytä on 88 × 88 cm, ja ympärille tarvitaan tilaa lyönneille. Mukana on kaksi keppiä ja 32 nappulaa.",
      url: "https://www.virtasenkauppa.fi/koronapeli-premium-88x88-cm-nordcore-96336",
      price: 89.9,
      fromPrice: true
    },
    {
      key: "kissapuu",
      theme: "lemmikit",
      shop: "Virtasenkauppa",
      brand: "Trekker",
      title: "Oma tähystyspaikka ikkunan viereen",
      text: "Jos kissa tarkkailee pihaa sohvan selkänojalta, sille voi antaa oman näköalapaikan. Cabin-puussa on kaksi tasoa, piilomökki päiväunille ja sisalia kynsille.",
      note: "Puu on 90 cm korkea. Sovi paikasta kissan omistajan kanssa ennen tilausta.",
      url: "https://www.virtasenkauppa.fi/kissan-kiipeilypuu-cabin-90-cm-trekker-96886",
      price: 89.9,
      fromPrice: true
    },
    {
      key: "lemmikinkylvo",
      theme: "puutarha",
      shop: "Mulletoi",
      brand: "",
      title: "Lemmikkejä ikkunalaudalle",
      text: "Anna pieni kasvatuspurkki ystävälle, joka tarkistaa joka aamu, joko mullasta pilkistää vihreää. Kirjoita korttiin päivä, jolloin kylvitte lemmikit.",
      note: "Siemenet kasvatetaan mukana tulevassa purkissa. Valitse ikkunalta valoisa paikka.",
      url: "https://www.mulletoi.com/product/28189/lemmikin-siemenet-purkissa",
      price: 8.9
    },
    {
      key: "suomimuotti",
      theme: "ruoka",
      shop: "Kokkiman",
      brand: "Heirol",
      title: "Suomen muotoinen piparimuotti",
      text: "Osaisitteko merkitä kotipaikkanne pipariin pelkän Suomen ääriviivan avulla? Anna muotti leipojalle ja kutsu itsesi koristelemaan ensimmäistä pellillistä.",
      note: "Hintaan kuuluu Heirolin muotti. Taikina ja kuorrute hankitaan erikseen.",
      url: "https://www.kokkiman.com/product/27859/heirol-piparkakkumuotti-suomi",
      price: 4.9
    },
    {
      key: "piirrajaarvaa",
      theme: "lautapelit",
      shop: "Lelufantti",
      brand: "Tactic",
      title: "Piirrä ja Arvaa perheen pienimmille",
      text: "Miltä polkupyörä näyttää viisivuotiaan piirtämänä? Tacticin matkapelissä kuvan saa arvata heti, kun keksii mitä toinen piirtää.",
      note: "Junior-version kuvakortit sopivat myös lukutaidottomalle. Ikäsuositus on 5 vuotta.",
      url: "https://www.lelufantti.com/product/7358/piirra-ja-arvaa-junior-matkapeli",
      price: 6.9
    },
    {
      key: "vesimaalaus",
      theme: "askartelu",
      shop: "Lelufantti",
      brand: "Oppi&ilo",
      title: "Piilosilla-vesimaalauskirja",
      text: "Siveltimen jäljestä paljastuu kuva. Kun sivu kuivuu, värit katoavat ja lapsi voi etsiä samat piilot uudestaan.",
      note: "Oppi&ilon kirjassa on 16 sivua. Maalaamiseen käytetään vettä.",
      url: "https://www.lelufantti.com/product/26531/oppiilo-taikamaalaus-piilosilla-puuhakirja",
      price: 8.9
    },
    {
      key: "puistokiekko",
      theme: "liikunta",
      shop: "Lelufantti",
      brand: "",
      title: "Heittokiekko ja haaste puistoon",
      text: "Anna frisbee ja haasta lahjan saaja kymmeneen peräkkäiseen koppiin. Jokaisen onnistuneen kierroksen jälkeen kumpikin ottaa askeleen taaksepäin.",
      note: "Vihreän kiekon halkaisija on 25,5 cm. Nurmikenttä riittää pelipaikaksi.",
      url: "https://www.lelufantti.com/product/19024/frisbee-vihrea",
      price: 4.9
    },
    {
      key: "minecraftjuliste",
      theme: "pelaaminen",
      shop: "yvolve",
      brand: "Minecraft",
      title: "Minecraftin hahmot pelinurkkaukseen",
      text: "Kuka löytää julisteesta ensimmäisenä oman suosikkihahmonsa? Tästä saa Minecraftin pelaajalle lahjan, vaikka et tietäisi, pelaako hän puhelimella vai konsolilla.",
      note: "Pystyjuliste on 61 cm leveä ja 91,5 cm korkea. Se toimitetaan rullalla.",
      url: "https://yvolve.fi/products/minecraft-character-collage-poster",
      price: 7.99
    },
  ];
  function productLink(product, placement) {
    const target = new URL(product.url);
    const path = encodeURIComponent(target.pathname + target.search + target.hash);
    const reference = placement + '-' + product.key;
    const destinationParam = product.shop === 'Virtasenkauppa' ? '&r=' : '&u=';
    return tracking[product.shop] + reference + destinationParam + path;
  }

  return products.map(product => ({
    ...product,
    href: product.href || productLink(product, 'valitsin'),
    guideHref: product.guideHref || productLink(product, 'opas')
  }));
})();

if (typeof module !== 'undefined') module.exports = tradeGiftOffers;
