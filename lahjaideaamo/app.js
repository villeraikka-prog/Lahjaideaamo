(() => {
  const priceRanges = [[0, 5], [7, 14], [16, 24], [25, 35], [38, 55], [58, 75], [80, 125], [130, 280]];
  const budgetLabels = {15: 'Alle 15 €', 35: '15–35 €', 75: '36–75 €', 150: 'Yli 75 €'};
  const bands = Object.keys(budgetLabels).map(Number);
  const catalog = {
    retkeily: {icon:'⛰', audience:'retkeilijälle', items:[
      ['Itse tehty retkieväsrasia','Pakkaa mukaan pari hyvää evästä ja käsin piirretty kartta teidän seuraavalle retkelle.'],
      ['Lämmin juoma ja uusi lähireitti','Termarikahvit, suklaapatukka ja valmiiksi valittu polku tekevät pienen retken.'],
      ['Retkipyyhe tai istuinalusta','Kevyt pikkuvaruste löytää paikkansa repusta.'],
      ['Kuksa ja makkaratikku','Pakkaa mukaan kaakaota ja kutsu hänet nuotiolle. Tarkista, löytyykö häneltä jo kuksa.'],
      ['Hyvä otsalamppu','Valitse ladattava malli, jossa valo riittää myös pimeälle polulle.'],
      ['Riippumatto päiväretkille','Pakkaa mukaan kevyt malli, joka kulkee helposti repussa.'],
      ['Päiväreppu tunnetulta merkiltä','Noin sadalla eurolla löytyy jo retkikäyttöön tehtyjä, mukavia malleja.'],
      ['Kahden hengen teltta tai laadukas makuupussi','Yhteiseen reissuun tai vuosien käyttöön tarkoitettu varuste on isompi panostus.']
    ]},
    ruoka: {icon:'🍋', audience:'ruoan ystävälle', items:[
      ['Kolme itse tehtyä mausteseosta','Sekoita pieniin purkkeihin hänen lempparimaut ja lisää omat nimet tarroihin.'],
      ['Leipomon aamupala kahdelle','Hae tuoreet pullat, hyvä kahvi ja syy pitää hidas aamu.'],
      ['Chiliöljy tai erikoismauste','Pieni purkki voi muuttaa arkiruoan ihan uudeksi jutuksi.'],
      ['Lähituottajan herkkukassi','Valitse jotain makeaa, suolaista ja sellaista, mitä hän ei ole vielä maistanut.'],
      ['Kokkauskirja ja hyvä raaka-aine','Poimi kirja hänen lempikeittiöstään ja lisää mukaan yksi reseptin erikoisjuttu.'],
      ['Yhteinen kokkausilta','Osta raaka-aineet kunnolliseen menuun ja lupaa hoitaa tiskit.'],
      ['Kokkauskurssi tai maisteluilta','Esimerkiksi pastan, suklaan tai viinin ympärille rakennettu elämys.'],
      ['Illallinen huippuravintolassa','Valitse paikka, josta hän on puhunut — tai anna lahjakortti valittavaksi.']
    ]},
    musiikki: {icon:'♫', audience:'musiikki-ihmiselle', items:[
      ['Oma soittolista ja keikkamuisto','Kokoa biisejä yhteisistä hetkistä ja kirjoita mukaan pieni tarina.'],
      ['Käytetty levy yllätyksenä','Etsi hyväkuntoinen löytö tutulta artistilta tai genrestä.'],
      ['Keikkajuliste tai levypussi','Pieni pala musiikkia kotiin tai levyhyllylle.'],
      ['Vinyylikaupan oma kierros','Lähde mukaan ja anna hänen valita yksi levy itse.'],
      ['Puhdistussetti vinyyleille','Hyödyllinen päivitys levyharrastajalle, jolla on jo soitin.'],
      ['Keikkalippu','Katso saajan suosikkiartistit ja tarkista, pääseekö hän lähtemään kyseisenä iltana.'],
      ['Laadukkaat kuulokkeet','Valitse käyttötavan mukaan: työmatkalle, kotikuunteluun tai treeniin.'],
      ['Levysoitin tai festaripäivä','Kun musiikki on iso osa arkea, yhteinen festaripäivä tai hyvä soitin jää mieleen.']
    ]},
    kirjat: {icon:'▤', audience:'lukijalle', items:[
      ['Käytetty kirja omistuskirjoituksella','Valitse oma suosikki ja kerro, miksi haluat antaa juuri sen eteenpäin.'],
      ['Itse tehty lukulista ja kirjanmerkki','Kolme kirjaa, yksi hyvä kahvilavinkki ja pahvista leikattu kirjanmerkki.'],
      ['Uutuuskirja tutusta genrestä','Valitse kirjailija, jota hän ei ole vielä kokeillut.'],
      ['Kirjakaupan lahjakortti ja täsmävinkki','Kirjoita korttiin, minkä hyllyn ääreen kannattaa suunnata.'],
      ['Kaunis lukulamppu','Pieni pöytä- tai kirjanlukuvalo helpottaa iltalukemista.'],
      ['Kirjailijatapahtuma kahdelle','Liput keskusteluun tai kirjallisuusfestareille tuovat lukemiseen uuden sävyn.'],
      ['Äänikirja- tai e-kirjalaitteen lahjakortti','Sopii lukijalle, joka kuuntelee tai lukee paljon puhelimella tai lukulaitteella.'],
      ['Lukuloma tai kirjallisuusviikonloppu','Yöpyminen, kirjakauppa ja aikaa lukea — siinäpä kokonainen lahja.']
    ]},
    puutarha: {icon:'✿', audience:'puutarhurille', items:[
      ['Siemenkirje seuraavaa kautta varten','Valitse pari erikoista lajiketta ja lisää mukaan hassut kasvatusnimet.'],
      ['Pistokas kivassa purkissa','Ota kasvi omasta viherkokoelmasta ja kirjoita mukaan sen kasvutarina.'],
      ['Puutarhakäsineet tai siemenet','Pieni hyödyke, jolle löytyy käyttöä seuraavassa kylvössä.'],
      ['Maalaamaton saviruukku ja värit','Järjestä yhteinen ruukun tuunaushetki.'],
      ['Hyvät oksasakset','Valitse harrastuskäyttöön sopiva, kestävä perusmalli.'],
      ['Puutarhamyymälän valintakierros','Anna hänen valita oma kasvi ja tarjoa kahvit päälle.'],
      ['Laadukas istutuslaatikko','Parvekkeelle tai kasvimaalle sopiva, kestävä laatikko tekee tilaa uudelle kasvulle.'],
      ['Puutarhakurssi tai kasvihuonepäivä','Päivä taimistossa, kurssilla tai kasvitieteellisessä puutarhassa.']
    ]},
    korut: {icon:'✧', audience:'korujen ja kivien ystävälle', items:[
      ['Itse tehty kivien löytöretki','Pakkaa mukaan termari ja etsi yhdessä kiinnostavia kiviä rantapolulta.'],
      ['Kaunis mineraali tai korurasia','Pieni löytö kokoelmaan tai korut siististi talteen.'],
      ['Kivinäyte tai siro koru','Valitse materiaali, jota hän keräilee tai käyttää mielellään.'],
      ['Paikallisen tekijän korvakorut','Noin 30 eurolla löytyy jo monenlaisia käsintehtyjä koruja.'],
      ['Matkakorurasia ja kaulakoru','Pieneen rasiaan mahtuvat korut reissulla. Valitse koru saajan suosimassa sävyssä.'],
      ['Kivien tunnistus- tai korupaja','Yhteinen kurssi, josta lähtee kotiin myös oma luomus.'],
      ['Hopeakoru paikalliselta tekijältä','Valitse hänen tyyliinsä sopiva muoto ja tutustu korun materiaaliin.'],
      ['Jalokivi tai uniikki tilaustyö','Kysy tekijältä aitoustiedot ja valitse kivi tai koru, jolla on oma tarina.']
    ]},
    pelaaminen: {icon:'⌘', audience:'pelaajalle', items:[
      ['Peliaiheinen tarra tai itse tehty lahjakortti','Lupaa yhteinen peli-ilta ja valitse mukaan hänen lempiherkkunsa.'],
      ['Pelipalvelun pieni saldo','Tarkista ensin, mitä alustaa ja aluetta hän käyttää.'],
      ['Uusi peli alelaarista tai käytettynä','Kysy kaverilta tai tarkista, ettei peli ole jo omassa hyllyssä.'],
      ['Pelilahjakortti','Valitse oikea palvelu ja anna saajan poimia seuraava peli itse.'],
      ['Pelihiiri tai ohjaimen lataustelakka','Käytännöllinen päivitys, kun tiedät hänen laitteensa.'],
      ['Kuulokkeet mikrofonilla','Tarkista, pelaako hän koneella vai konsolilla ja mikä liitäntä laitteeseen käy.'],
      ['Mekaaninen näppäimistö','Valitse näppäintuntuma ja koko saajan pöydän mukaan.'],
      ['Konsoli, VR-elämys tai pelituoli','Isompi lahja harrastajalle, jonka laitteista ja toiveista tiedät jo jotain.']
    ]},
    liikunta: {icon:'⚽', audience:'liikkujalle', items:[
      ['Reittikortti ja palautuskahvi','Suunnittele uusi kävely- tai pyöräilyreitti ja hoida eväät.'],
      ['Treenipyyhe tai juoksuvyö','Kevyt ja helppo ottaa käyttöön ilman kokotaulukkoa.'],
      ['Juomapullo tai treenisukat','Arjen varma varuste, jos tiedät lajin ja koon.'],
      ['Kokeilukerta padeliin tai kiipeilyyn','Yksi kerta uutta lajia ja yhteinen jälkipuinti.'],
      ['Lajiin sopiva palautusväline','Esimerkiksi rulla, hierontapallo tai laadukas treenikuminauha.'],
      ['Urheiluhieronta tai lajikokeilu','Anna palautumisaikaa tai uusi taito.'],
      ['Urheilukello tai laadukkaat kengät','Valitse vasta, kun laji, koko ja saajan toive ovat selvillä.'],
      ['Henkilökohtainen valmennus tai viikonloppukurssi','Aikaa treenata ja oppia ohjatusti omassa lajissa.']
    ]},
    kahvi: {icon:'☕', audience:'kahvin ja teen ystävälle', items:[
      ['Teepussit maisteluun','Valitse kolme erilaista makua ja kirjoita oma suosikkijärjestys.'],
      ['Pienpaahtimon kahvipussi','Kokeile paahtoa, jota lähikaupan hyllyltä ei löydy.'],
      ['Kahvila-aamiainen tai teetasting kotona','Pieni herkkuhetki kahdelle, ilman sen kummempaa ohjelmaa.'],
      ['Käsimylly tai kaunis teenhaudutin','Arkinen keittiöväline, joka pääsee heti käyttöön.'],
      ['Maidonvaahdotin ja kahvipavut','Valitse pavut saajan keittotavan mukaan. Jos et tiedä, kysy paahtimolta suositusta.'],
      ['Pienpaahtimon kahvitasting','Tilaa muutama erilainen paahto ja maistelkaa sokkona.'],
      ['Laadukas vedenkeitin tai kahvimylly','Harrastajalle, joka huomaa erot kuppiin asti.'],
      ['Kahvikurssi tai espresso-työpiste','Päivä baristan opissa tai kotiin kunnon kahvikone.']
    ]},
    vaatteet: {icon:'✳', audience:'tyyli-ihmiselle', items:[
      ['Kirpparilöytö hänen tyyliinsä','Etsi uniikki huivi, pinssi tai laadukas käytetty asuste.'],
      ['Hauskat sukat tai pipo','Valitse väri, jota hän oikeasti käyttää.'],
      ['Laadukas huivi tai vyö','Ajaton asuste toimii, kun tunnet hänen tyylinsä.'],
      ['Pehmeä merinopipo tai lompakko','Hyvä perusjuttu käyttöön eikä kaappiin.'],
      ['Villapaita tai laadukas yöasu','Valitse materiaali ja koko, jotka sopivat saajalle.'],
      ['Valitse itse -ostospäivä','Kutsu hänet lempiliikkeeseen ja tarjoa ostosbudjetti.'],
      ['Suomalaisen suunnittelijan laukku','Pieni mallisto tai käyttöön tehty nahka-asuste.'],
      ['Mittatilausvaate tai design-takki','Isompi yllätys, kun tiedät koon ja tyylin tarkasti.']
    ]},
    kauneus: {icon:'✿', audience:'kauneusjuttujen ystävälle', items:[
      ['Itse tehty hemmotteluilta','Kasvonaamio, lämmin juoma ja ilta ilman aikataulua.'],
      ['Käsivoide tai kasvonaamio','Valitse tuttu merkki tai hajusteeton vaihtoehto.'],
      ['Korealaisen kosmetiikan kasvonaamiot','Parin tuotteen testipaketti uudesta sarjasta.'],
      ['Tuoksukynttilä ja käsivoide','Pieni rentoutumishetki pakettiin.'],
      ['Suosikkituotteen täydennys','Osta sitä, mitä hän oikeasti käyttää — ei sokkona uutta rutiinia.'],
      ['Manikyyri tai kasvohoito','Varaa hoito paikkaan, josta hän jo pitää.'],
      ['Laadukas hiustenmuotoilija tai ihonhoitosetti','Valitse vain, jos tiedät, mitä hän kaipaa.'],
      ['Kylpyläpäivä tai kauneushoito kahdelle','Yhteinen vapaapäivä tekee lahjasta kokonaisen.']
    ]},
    lautapelit: {icon:'♟', audience:'peliporukan vetäjälle', items:[
      ['Itse tehty pelipäiväkutsu','Kirjoita päivämäärä, kokoa porukka ja lupaa tuoda naposteltavat.'],
      ['Korttipeli tai pieni seurapeli','Taskukokoinen peli sopii mökille ja reissuun.'],
      ['Käytetty lautapeli hyväkuntoisena','Tarkista, että kaikki osat ja säännöt löytyvät.'],
      ['Uusi peli peliporukan makuun','Yhteistyö, bluffaus vai nopea korttipeli? Valitse ryhmän mukaan.'],
      ['Lisäosa tuttuun suosikkiin','Tarkista ensin oikea versio ja se, että peruspeli löytyy.'],
      ['Pakohuone kahdelle tai porukalle','Yhteinen peli-ilta kodin ulkopuolella.'],
      ['Erikoispainos tai pelimatto','Päivitä peli, jota pöydässä jo pelataan.'],
      ['Pelipöytä tai peliviikonloppu','Kokoa porukka, mökki ja pitkä viikonloppu lautapelien ääreen.']
    ]},
    koti: {icon:'⌂', audience:'kodinlaittajalle', items:[
      ['Kirpparin pieni sisustuslöytö','Valitse esine, jolla on tarina eikä vain pölynhyllypaikka.'],
      ['Kiva keittiöpyyhe tai kynttilänjalka','Pieni väripilkku, jonka tyyli sopii kotiin.'],
      ['Kasvi tai persoonallinen muki','Valitse jotain, jolle löytyy käyttöä tai valoa.'],
      ['Keramiikkamuki paikalliselta tekijältä','Käsintehty käyttöesine tuntuu heti omalta.'],
      ['Laadukas viltti tai tarjoilulauta','Valitse väri ja koko kodin mukaan.'],
      ['Keramiikkapaja kahdelle','Tehkää omat mukit, kulhot tai vähän vino maljakko.'],
      ['Design-valaisin tai taideprintti','Valitse tila ja tyyli edellä, ei sokkona trendin perusteella.'],
      ['Taide-esine tai sisustussuunnittelijan tunti','Yhteinen valintahetki vähentää hutiostoksen riskiä.']
    ]},
    lemmikit: {icon:'🐾', audience:'lemmikki-ihmiselle', items:[
      ['Lemmikin suosikkiherkut','Tarkista ensin, mitä eläin saa syödä ja mistä se tykkää.'],
      ['Itse tehty lelu tai nimikyltti','Tee lahja lemmikille, mutta valitse turvalliset materiaalit.'],
      ['Koirametsä- tai kissakahvilaretki','Yhteinen hetki lemmikin ehdoilla.'],
      ['Muki tai avaimenperä lemmikin kuvalla','Valitse kuva, jossa lemmikin kasvot erottuvat hyvin myös pienessä koossa.'],
      ['Laadukas talutin tai aktivointilelu','Valitse eläimen koon ja tavan mukaan.'],
      ['Kuvaushetki lemmikistä','Varaa kuvaaja tai järjestä oma pieni potrettisessio.'],
      ['Lemmikin peti tai ulkoiluvaruste','Tarkista koko ja nykyinen varustus ennen hankintaa.'],
      ['Koirakoulutus tai viikonloppu lemmikin kanssa','Yhteistä tekemistä, josta sekä ihminen että eläin hyötyvät.']
    ]},
    elamykset: {icon:'✷', audience:'elämysten ystävälle', items:[
      ['Auringonlaskukävely ja eväät','Valitse paikka, johon ette ole vielä eksyneet.'],
      ['Museo- tai keikkalippu','Pieni irtiotto yhdessä — tarkista päivämäärä ennen ostoa.'],
      ['Karting tai minigolf','Helppo yhteinen elämys, johon ei tarvitse varautua viikkoa.'],
      ['Pakohuone tai brunssi kahdelle','Valitse tekeminen, josta saaja jo innostuu.'],
      ['Maalaus- tai kokkauskurssi','Uusi taito ja oma teos tai herkku mukaan.'],
      ['Teatteri-ilta','Varmista päivä ennen varausta. Jos kaksi lippua ylittää budjetin, katso paikallisen teatterin ohjelma.'],
      ['Lasinpuhalluskurssi kahdelle','Tarkista, että ilmoitettu hinta on kahdelle ja valmiit työt saa mukaan.'],
      ['Yö hotellissa omassa kaupungissa','Vertaa viikonlopun ja arkiyön hintaa. Sovi etukäteen, kuka hoitaa aamiaisen.']
    ]},
    kalastus: {icon:'🎣', audience:'kalastajalle', items:[
      ['Itse tehty viehepurkin etiketti','Koristele pieni rasia lempivieheille ja lisää mukaan eväät retkelle.'],
      ['Kalaretkieväät termariin','Kahvi, lämmin juoma ja jotain hyvää pitkälle päivälle vesillä.'],
      ['Viehe tai perukkeet tuttuun lajiin','Selvitä ensin, kalastaako hän jigillä, pilkillä vai heittovavalla.'],
      ['Fileointiveitsi tai vieherasia','Käyttökelpoinen lahja, kun tiedät mitä kalastaja jo omistaa.'],
      ['Lämpimät kalastussukat tai termospullo','Sopii vesille ja muillekin ulkoilureissuille.'],
      ['Kalastusliikkeen lahjakortti','Anna harrastajan valita juuri oikea viehe tai väline.'],
      ['Laadukas kalastusvaate','Esimerkiksi säänkestävä takki tai lämmin välikerros.'],
      ['Opastettu kalastusretki','Päivä vesillä oppaan kanssa tai uusi kalastuspaikka viikonlopuksi.']
    ]},
    askartelu: {icon:'✂', audience:'käsillä tekijälle', items:[
      ['Itse tehty aloituspakkaus','Pakkaa lankaa, paperia tai helmiä pieneen kokeilusettiin.'],
      ['Erikoiskynät tai paperipakka','Pieni laadukas lisä seuraavaan projektiin.'],
      ['Neulelanka tai maalaustarvikkeet','Valitse materiaali hänen keskeneräiseen tai seuraavaan työhönsä.'],
      ['Aloittelijan kirjonta- tai savisetti','Valmis kokeilupakkaus tekee aloittamisesta helppoa.'],
      ['Hyvät sakset tai sivellinsetti','Yksi laadukas työkalu kestää monta projektia.'],
      ['Keramiikka- tai kirjontakurssi','Kokeilkaa uutta tekniikkaa yhdessä.'],
      ['Kunnon ompelu- tai piirustustarvike','Päivitä väline, jonka hän jo tietää tarvitsevansa.'],
      ['Työpaja tai laadukas ompelukone','Iso harrastuslahja, kun tiedät mitä seuraava projekti vaatii.']
    ]}
  };
  const wildcard = [
    [
      ['Kolme muistoa kirjeessä','Kirjoita, mitä muistat ensitapaamisesta, hauskasta sattumasta tai kerrasta, jolloin hän auttoi.'],
      ['Yhteinen kävely ja termarikahvit','Valitse uusi lähireitti ja hoida eväät valmiiksi.'],
      ['Lempikarkki ja sisäpiirivitsi','Kirjoita pakkaukseen jotain, minkä vain te kaksi ymmärrätte.'],
      ['Kolme tuntia apua','Tarjoa apua yhdessä asiassa, jonka hän on maininnut. Sopikaa päivä saman tien.']
    ],
    [
      ['Kuva yhteisestä hetkestä','Tulosta kuva ja kirjoita taakse, miksi muistat sen.'],
      ['Yllätyspussi hänen lempijutuistaan','Kokoa pieni herkku, hauska löytö ja käsin kirjoitettu viesti.'],
      ['Aamiainen sinun tarjoamanasi','Sovi aamu ja kata pöytä kotona. Ota selvää, suosiko hän suolaista vai makeaa aamupalaa.'],
      ['Antikvariaattikierros ja kirja','Valitse pari liikettä ja anna saajan poimia kirja. Käykää sen jälkeen kahvilla, jos budjetista jää.']
    ],
    [
      ['Lahjakortti tarkalla ehdotuksella','Kirjoita mukaan mitä toivotte tekevänne sillä yhdessä.'],
      ['Yhteinen retki ja kunnon eväät','Valitse paikka, jossa kumpikaan ei ole vielä käynyt.'],
      ['Liput paikalliseen tapahtumaan','Katso keikat, näyttelyt tai pelit, joita hän voisi muutenkin mennä katsomaan.'],
      ['Yhteinen ilta kotona','Kysy hänen lempiruokansa, hanki ainekset ja hoida myös tiskit.']
    ],
    [
      ['Yllätyspäivä hänen lempijuttujensa ympärillä','Suunnittele päivä hänen kiinnostuksensa mukaan ja hoida järjestelyt.'],
      ['Kahden hengen miniloma','Yksi yö, rauhallinen aamu ja uusi paikka tutkittavaksi.'],
      ['Lahjakortti elämykseen','Valitse laji tai paikka, josta hän on jo puhunut. Tarkista, voiko aikaa vaihtaa.'],
      ['Lippu ja ruokailu samalle illalle','Sopikaa päivämäärä ensin. Varaa pöytä läheltä tapahtumapaikkaa niin, että ehditte syödä rauhassa.']
    ]
  ];
  // Each pair belongs to the same budget as the matching pair in the original catalog.
  const extraCatalog = {
    retkeily: [
      ['Kartta ja taukopaikat', 'Tulosta lähikohteen kartta. Merkitse lyhyt reitti, laavu ja kaksi mahdollista retkipäivää.', 'Kutsu tänään'],
      ['Rakkolaastarit retkireppuun', 'Valitse pieni pakkaus kantapäille ja varpaille. Tarkista lähimmän apteekin aukiolo.', 'Nouto, jos saatavilla'],
      ['Vedenpitävä karttatasku', 'Tarkista, että saajan paperikartta mahtuu taitettuna taskuun. Katso myymäläsaatavuus ennen lähtöä.', 'Nouto, jos saatavilla'],
      ['Kuivapussi vaihtovaatteille', 'Pieneen pussiin mahtuvat sukat ja kuiva paita. Valitse koko sen mukaan, tekeekö saaja päiväretkiä vai pidempiä reissuja.'],
      ['Retkikeittimen kattila', 'Selvitä mitä keitintä saaja käyttää ja mieti, kokkaako hän yleensä yhdelle vai kahdelle.'],
      ['Maastokartan ja kompassin harjoitusretki', 'Sopikaa päivä ja varatkaa budjetti karttaan, kompassiin ja eväisiin. Lähetä reittiehdotus tänään.', 'Kutsu tänään'],
      ['Vaellussauvat', 'Selvitä, mahtuvatko sauvat pakattuna hänen reppuunsa ja tarvitseeko hän talvelle leveämmät sommat.'],
      ['Yö varaustuvassa', 'Valitse reitti, joka sopii molemmille, ja tarkista varausehdot. Anna tänään kutsu ja kaksi mahdollista viikonloppua.', 'Kutsu tänään']
    ],
    kahvi: [
      ['Suodatinpaperit hänen keittimeensä', 'Tarkista suodattimen malli ja koko. Lisää mukaan kortti ja ehdotus siitä, milloin keitätte seuraavat kahvit.', 'Nouto, jos saatavilla'],
      ['Kahvi ja leipomon korvapuusti', 'Valitse tuore pulla ja hänen juomaansa kahvia. Jos leipomo on kiinni, tee kutsu yhteisille kahveille.', 'Nouto tai kutsu'],
      ['Kaksi pientä kahvipussia sokkomaisteluun', 'Pyydä kaksi erilaista paahtoa samalle keittotavalle. Merkitse pussit A:lla ja B:llä. Tarkista, saako ne noudettua tänään.', 'Nouto, jos saatavilla'],
      ['Termomuki työmatkalle', 'Mittaa, mahtuuko muki auton telineeseen tai keittimen alle. Tarkista, voiko kannen purkaa pesua varten.'],
      ['Pieni kahvivaaka', 'Varmista, että saajan pannu mahtuu vaa’alle. Jos vaaka tulee espressokoneelle, mittaa kupin ja suuttimen väli.'],
      ['Paahtimon sähköinen lahjakortti', 'Valitse paahtimo, jonka kahvia saa noudettua tai tilattua saajan kotiin. Varmista, että koodi toimitetaan sähköpostitse.', 'Sähköinen'],
      ['Säädettävä vedenkeitin teen ystävälle', 'Tarkista kannun tilavuus ja lämmön säätö. Sopii saajalle, joka vaihtaa usein eri teelaatujen välillä.'],
      ['Kahvin maistelukurssi kahdelle', 'Varmista, että kurssi sopii molempien tasolle. Lähetä tänään kutsu ja päätä ajankohta yhdessä.', 'Kutsu tänään']
    ],
    lautapelit: [
      ['Oma tietovisa peliporukalle', 'Kirjoita 10 kysymystä yhteisistä reissuista tai peleistä. Tee vastauslaput valmiiksi ja lähetä porukalle kutsu.', 'Itse tehty'],
      ['Noppasetti tai korttipakka', 'Tarkista, kaipaako porukka tavallisia noppia, roolipelin noppia vai isokokoisia pelikortteja. Katso myymäläsaldo.', 'Nouto, jos saatavilla'],
      ['Peli nimenomaan kahdelle', 'Etsi peli, jonka säännöt on tehty kahdelle. Tarkista erän kesto ja nouto ennen kuin lähdet kauppaan.', 'Nouto, jos saatavilla'],
      ['Korttisuojat suosikkipeliin', 'Selvitä kaikkien korttien koot ja määrät. Huomioi, etteivät suojatut kortit aina mahdu vanhaan lokeroon.'],
      ['Pelin osien järjestelijä', 'Valitse juuri hänen pelipainokseensa sopiva lokerikko. Mieti, nopeuttaako se peliin valmistautumista.'],
      ['Lautapelikahvilailta', 'Sopikaa pöytä, pelit ja tarjottavat. Anna tänään kutsu, jossa on paikka ja kaksi iltaehdotusta.', 'Kutsu tänään'],
      ['Kampanjapeli samalle porukalle', 'Tarkista, voiko porukka sitoutua useaan pelikertaan ja löytyykö samasta pelistä saajalle mieluisa kieli.'],
      ['Peliviikonloppu ja yhteinen mökkikassa', 'Kysy ensin porukan kiinnostus. Anna tänään oma osuutesi lahjaksi kutsukortissa ja jakakaa muut kulut etukäteen.', 'Kutsu tänään']
    ],
    elamykset: [
      ['Omatoiminen arkkitehtuurikävely', 'Valitse kolme kiinnostavaa rakennusta läheltä. Tee kartta ja lue etukäteen yksi tarina kustakin kohteesta.', 'Itse tehty'],
      ['Katuruokakierros yhdellä annoksella', 'Etsi kaksi kiinnostavaa paikkaa ja päätä, mistä jaatte yhden annoksen. Tarkista aukiolo ja ruokarajoitteet.', 'Kutsu tänään'],
      ['Uimahalli ja lämmin juoma', 'Katso aukiolo ja paljonko kaksi sisäänpääsyä maksaa. Anna kutsu tänään, jos yhteinen päivä on vielä avoin.', 'Kutsu tänään'],
      ['Kuvauskävely ja paperikuvat', 'Valitkaa teema ja kaksi reittiä. Lahjaan kuuluu muutaman onnistuneen kuvan tulostus.'],
      ['Katsomopaikka paikalliseen otteluun', 'Tarkista istumapaikka, kulkuyhteydet ja se, saako lipun sähköisenä. Varmista että peli-ilta sopii saajalle.', 'Sähköinen'],
      ['Kokeilutunti tanssikoulussa', 'Valitse alkeiskerta ja kysy, voiko osallistua ilman omaa paria. Anna tänään kutsu ja sopikaa päivä myöhemmin.', 'Kutsu tänään'],
      ['Opastettu ruokakierros', 'Tarkista kieli, ruokarajoitteet ja kuinka paljon ohjelmassa kävellään. Valitse aika vasta, kun se sopii saajalle.'],
      ['Päiväretki junalla uuteen kaupunkiin', 'Suunnittele meno, paluuaika ja yksi varsinainen kohde. Anna tänään kutsu, jossa on kaksi sopivaa päivää.', 'Kutsu tänään']
    ]
  };

  // The numbers below refer to positions in the original catalog, starting from zero.
  const quickCatalog = {
    retkeily: {0:'Itse tehty', 1:'Itse tehty', 2:'Nouto, jos saatavilla', 4:'Nouto, jos saatavilla'},
    ruoka: {0:'Itse tehty', 1:'Nouto, jos saatavilla', 2:'Nouto, jos saatavilla', 5:'Kutsu tänään', 7:'Sähköinen'},
    musiikki: {0:'Itse tehty', 1:'Nouto, jos saatavilla', 3:'Kutsu tänään', 5:'Sähköinen'},
    kirjat: {0:'Itse tehty', 1:'Itse tehty', 2:'Nouto, jos saatavilla', 3:'Sähköinen', 5:'Sähköinen', 6:'Sähköinen'},
    puutarha: {1:'Itse tehty', 2:'Nouto, jos saatavilla', 5:'Kutsu tänään', 7:'Kutsu tänään'},
    korut: {0:'Kutsu tänään', 2:'Nouto, jos saatavilla', 5:'Kutsu tänään'},
    pelaaminen: {0:'Itse tehty', 1:'Sähköinen', 3:'Sähköinen'},
    liikunta: {0:'Itse tehty', 2:'Nouto, jos saatavilla', 3:'Kutsu tänään', 7:'Kutsu tänään'},
    kahvi: {1:'Nouto, jos saatavilla', 2:'Kutsu tänään'},
    vaatteet: {1:'Nouto, jos saatavilla', 5:'Kutsu tänään'},
    kauneus: {0:'Itse tehty', 1:'Nouto, jos saatavilla', 5:'Sähköinen', 7:'Kutsu tänään'},
    lautapelit: {0:'Itse tehty', 1:'Nouto, jos saatavilla', 5:'Kutsu tänään'},
    koti: {1:'Nouto, jos saatavilla', 2:'Nouto, jos saatavilla', 5:'Kutsu tänään'},
    lemmikit: {0:'Nouto, jos saatavilla', 5:'Kutsu tänään', 7:'Kutsu tänään'},
    elamykset: {0:'Kutsu tänään', 1:'Sähköinen', 5:'Sähköinen', 7:'Kutsu tänään'},
    kalastus: {0:'Itse tehty', 1:'Itse tehty', 2:'Nouto, jos saatavilla', 5:'Sähköinen', 7:'Kutsu tänään'},
    askartelu: {0:'Itse tehty', 1:'Nouto, jos saatavilla', 3:'Nouto, jos saatavilla', 5:'Kutsu tänään', 7:'Kutsu tänään'}
  };
  const quickWildcard = [
    ['Itse tehty', 'Itse tehty', 'Nouto, jos saatavilla', 'Kutsu tänään'],
    ['Itse tehty', 'Nouto, jos saatavilla', 'Kutsu tänään', 'Kutsu tänään'],
    ['Sähköinen', 'Kutsu tänään', 'Sähköinen', 'Kutsu tänään'],
    ['Kutsu tänään', 'Kutsu tänään', 'Sähköinen', 'Kutsu tänään']
  ];
  const quickInstructions = {
    'Itse tehty': 'Kokoa lahja tänään siitä, mitä sinulla on valmiina.',
    'Kutsu tänään': 'Anna tänään kutsu ja ehdota kahta päivää, jolloin lahjan voi käyttää.',
    'Nouto, jos saatavilla': 'Tarkista myymäläsaldo ja aukiolo ennen lähtöä.',
    'Sähköinen': 'Valitse sähköinen toimitus ja tarkista, milloin koodi tai lippu saapuu.'
  };
  const form = document.querySelector('#gift-form');
  const results = document.querySelector('#tulokset');
  const grid = document.querySelector('#idea-results');
  const title = document.querySelector('#results-title');
  const kicker = document.querySelector('#results-kicker');
  const shuffleButton = document.querySelector('#shuffle-button');
  const todayFilter = document.querySelector('#today-filter');
  const todayNote = document.querySelector('#today-note');
  const moreButton = document.querySelector('#more-button');
  const allIdeasNote = document.querySelector('#all-ideas-note');
  const copyButton = document.querySelector('#copy-button');
  const status = document.querySelector('#result-status');
  const copyFallback = document.querySelector('#copy-fallback');
  const copyText = document.querySelector('#copy-text');
  const copyLabel = copyButton.textContent;
  const colors = ['card-coral', 'card-lilac', 'card-yellow'];
  let selection;
  let rotation = 0;
  let visibleCount = 3;
  let lastSelection = [];
  let ideaCount = 0;

  function makeIdea([title, text], priceIndex, icon, kind, mode, instruction = '') {
    const [low, high] = priceRanges[priceIndex];
    return {title, text: instruction ? text + ' ' + instruction : text, price: 'noin ' + low + '–' + high + ' €', icon, kind, mode};
  }

  function selectIdeas({interest, budget, today}, offset) {
    const tier = bands.indexOf(budget);
    const start = tier * 2;
    const extras = wildcard[tier].map((idea, index) => {
      const mode = quickWildcard[tier][index];
      return makeIdea(idea, start + index % 2, '✳', 'Yllätysidea', mode, today ? quickInstructions[mode] : '');
    });
    const orderedExtras = [...extras.slice(offset), ...extras.slice(0, offset)];

    if (interest === 'yllata') {
      return orderedExtras;
    }

    const group = catalog[interest];
    const originals = group.items.slice(start, start + 2).map((idea, index) => {
      const mode = quickCatalog[interest]?.[start + index];
      return makeIdea(idea, start + index, group.icon, 'Harrastukseen', mode, today ? quickInstructions[mode] : '');
    });
    const additions = (extraCatalog[interest] || []).slice(start, start + 2).map((idea, index) =>
      makeIdea(idea, start + index, group.icon, 'Harrastukseen', idea[2])
    );
    const targeted = today ? [...originals, ...additions].filter(idea => idea.mode) : [...originals, ...additions];
    return [
      ...targeted.slice(0, 2),
      orderedExtras[0],
      ...targeted.slice(2),
      ...orderedExtras.slice(1)
    ];
  }

  function selectionUrl() {
    const url = new URL(location.href);
    url.searchParams.set('aihe', selection.interest);
    url.searchParams.set('budjetti', String(selection.budget));
    url.searchParams.delete('tilanne');
    if (selection.today) url.searchParams.set('tanaan', '1');
    else url.searchParams.delete('tanaan');
    if (rotation) url.searchParams.set('vaihto', String(rotation));
    else url.searchParams.delete('vaihto');
    if (visibleCount > 3) url.searchParams.set('maara', String(visibleCount));
    else url.searchParams.delete('maara');
    return url;
  }

  function render() {
    const {interest, budget, today} = selection;
    const ideas = selectIdeas(selection, rotation);
    ideaCount = ideas.length;
    visibleCount = Math.min(visibleCount, ideaCount);
    lastSelection = ideas.slice(0, visibleCount);
    if (interest === 'yllata') title.textContent = visibleCount === 3 ? 'Kolme yllätysideaa' : 'Yllätysideat';
    else if (today && !ideas.some(idea => idea.kind === 'Harrastukseen')) title.textContent = 'Yleisiä lahjaideoita tänään';
    else title.textContent = 'Lahjaideoita ' + catalog[interest].audience;
    kicker.textContent = budgetLabels[budget] + (today ? ' · Tänään' : '');
    grid.innerHTML = lastSelection.map((idea, index) =>
      '<article class="result-card ' + colors[index % colors.length] + '">' +
        '<span class="result-index">' + (today ? idea.kind + ' · ' + idea.mode : idea.kind) + '</span>' +
        '<h4 tabindex="-1">' + idea.title + '</h4><p>' + idea.text + '</p>' +
        '<div class="result-bottom"><span>' + idea.price + '</span><span aria-hidden="true">' + idea.icon + '</span></div>' +
      '</article>'
    ).join('');
    shuffleButton.textContent = interest === 'yllata' ? 'Vaihda ehdotuksia' : 'Vaihda yllätysidea';
    shuffleButton.hidden = today;
    todayNote.hidden = !today;
    moreButton.hidden = visibleCount >= ideaCount;
    allIdeasNote.hidden = !moreButton.hidden;
    copyButton.textContent = copyLabel;
    copyFallback.hidden = true;
    status.textContent = '';
    results.hidden = false;
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = new FormData(form);
    selection = {interest: data.get('interest'), budget: Number(data.get('budget')), today: data.get('today') === '1'};
    rotation = 0;
    visibleCount = 3;
    render();
    const url = selectionUrl();
    url.hash = 'tulokset';
    history.replaceState(null, '', url);
    title.focus({preventScroll: true});
    results.scrollIntoView({block: 'start'});
  });

  shuffleButton.addEventListener('click', () => {
    const extraCount = wildcard[bands.indexOf(selection.budget)].length;
    rotation = (rotation + 1) % extraCount;
    render();
    history.replaceState(null, '', selectionUrl());
    status.textContent = 'Uusi yllätysidea: ' + lastSelection[2].title;
  });

  moreButton.addEventListener('click', () => {
    const previousCount = visibleCount;
    visibleCount = Math.min(visibleCount + 3, ideaCount);
    render();
    history.replaceState(null, '', selectionUrl());
    grid.querySelectorAll('h4')[previousCount]?.focus();
    status.textContent = 'Näytetään ' + visibleCount + ' ideaa. ' +
      (moreButton.hidden ? allIdeasNote.textContent : '');
  });

  copyButton.addEventListener('click', async () => {
    const url = selectionUrl();
    url.hash = 'tulokset';
    const lines = lastSelection.map((idea, index) =>
      (index + 1) + '. ' + idea.title + ' (' + idea.price + ')\n' + idea.text
    );
    const plain = lines.join('\n\n') + '\n\n' + url.href;
    try {
      await navigator.clipboard.writeText(plain);
      copyButton.textContent = 'Ideat ja linkki kopioitu';
      status.textContent = copyButton.textContent;
    } catch {
      copyText.value = plain;
      copyFallback.hidden = false;
      copyText.focus();
      copyText.select();
    }
  });

  const query = new URLSearchParams(location.search);
  const queryInterest = query.get('aihe');
  const interestOption = [...form.elements.interest].find(option => option.value === queryInterest);
  const queryBudget = Number(query.get('budjetti'));
  const budget = bands.includes(queryBudget) ? queryBudget : 35;
  todayFilter.checked = query.get('tanaan') === '1';
  form.elements.budget.value = String(budget);
  form.hidden = false;

  if (interestOption) {
    interestOption.checked = true;
    selection = {interest: queryInterest, budget, today: todayFilter.checked};
    const offset = Number(query.get('vaihto'));
    const extraCount = wildcard[bands.indexOf(budget)].length;
    rotation = !selection.today && Number.isInteger(offset) && offset >= 0 && offset < extraCount ? offset : 0;
    const requestedCount = Number(query.get('maara'));
    if (Number.isSafeInteger(requestedCount) && requestedCount > 3) visibleCount = requestedCount;
    render();
    if (location.hash === '#tulokset') requestAnimationFrame(() => results.scrollIntoView());
  }
  const month = new Intl.DateTimeFormat('fi-FI', {timeZone: 'Europe/Helsinki', month: 'numeric'}).format(new Date());
  const christmasSeason = Number(month) >= 11;
  document.querySelector('#holiday-guides').open = christmasSeason;
  const holidayShortcut = document.querySelector('#holiday-shortcut');
  if (holidayShortcut) holidayShortcut.hidden = !christmasSeason;
})();
