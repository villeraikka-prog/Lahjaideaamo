(() => {
  const priceRanges = [[0, 5], [7, 14], [16, 24], [25, 35], [38, 55], [58, 75], [80, 125], [130, 280]];
  const budgetLabels = {15: 'Alle 15 €', 35: '15–35 €', 75: '36–75 €', 150: 'Yli 75 €'};
  const bands = Object.keys(budgetLabels).map(Number);
  const catalog = {
    retkeily: {icon:'⛰', audience:'retkeilijälle', items:[
      ['Itse tehty retkieväsrasia','Pakkaa mukaan pari hyvää evästä ja käsin piirretty kartta teidän seuraavalle retkelle.', ["itse"], "Jätä väliin, jos et tunne saajan ruokarajoitteita."],
      ['Lämmin juoma ja uusi lähireitti','Termarikahvit, suklaapatukka ja valmiiksi valittu polku tekevät pienen retken.', ["elamys"], "Valitse toinen reitti, jos polku on jäinen tai liian pitkä."],
      ['Retkipyyhe tai istuinalusta','Kevyt pikkuvaruste löytää paikkansa repusta.', ["esine"], "Turha, jos repussa on jo kevyt istuinalusta ja pyyhe."],
      ['Kuksa ja makkaratikku','Pakkaa mukaan kaakaota ja kutsu hänet nuotiolle. Tarkista, löytyykö häneltä jo kuksa.', ["esine"], "Jätä väliin, jos saaja ei käy nuotiopaikoilla tai omistaa kuksan."],
      ['Hyvä otsalamppu','Valitse ladattava malli, jossa valo riittää myös pimeälle polulle.', ["esine"], "Selvitä, käyttääkö saaja mieluummin akkua vai vaihtoparistoja."],
      ['Riippumatto päiväretkille','Pakkaa mukaan kevyt malli, joka kulkee helposti repussa.', ["esine"], "Tarkista kiinnitysliinat ja se, saako riippumaton pystyttää tutulla retkipaikalla."],
      ['Päiväreppu tunnetulta merkiltä','Noin sadalla eurolla löytyy jo retkikäyttöön tehtyjä, mukavia malleja.', ["esine"], "Älä osta sovittamatta, jos et tiedä selän pituutta tai sopivaa kokoa."],
      ['Kahden hengen teltta tai laadukas makuupussi','Yhteiseen reissuun tai vuosien käyttöön tarkoitettu varuste on isompi panostus.', ["esine"], "Sopikaa ensin painorajasta, vuodenajasta ja siitä, tarvitseeko saaja teltan vai pussin."]
    ]},
    ruoka: {icon:'🍋', audience:'ruoan ystävälle', items:[
      ['Kolme itse tehtyä mausteseosta','Sekoita pieniin purkkeihin hänen lempparimaut ja lisää omat nimet tarroihin.', ["itse"], "Merkitse kaikki ainekset. Jätä seos väliin, jos et tunne allergioita."],
      ['Leipomon aamupala kahdelle','Hae tuoreet pullat, hyvä kahvi ja syy pitää hidas aamu.', ["syotava"], "Tarkista, ehtiikö saaja syödä tuoreet leivonnaiset saman päivän aikana."],
      ['Chiliöljy tai erikoismauste','Pieni purkki voi muuttaa arkiruoan ihan uudeksi jutuksi.', ["syotava"], "Valitse miedompi maku, jos et tiedä, kuinka tulisesta saaja pitää."],
      ['Lähituottajan herkkukassi','Valitse jotain makeaa, suolaista ja sellaista, mitä hän ei ole vielä maistanut.', ["syotava"], "Katso allergeenit ja se, pitääkö jotain säilyttää kylmässä."],
      ['Kokkauskirja ja hyvä raaka-aine','Poimi kirja hänen lempikeittiöstään ja lisää mukaan yksi reseptin erikoisjuttu.', ["esine"], "Tarkista, ettei kirja ole jo hyllyssä ja että reseptit sopivat saajan ruokavalioon."],
      ['Yhteinen kokkausilta','Osta raaka-aineet kunnolliseen menuun ja lupaa hoitaa tiskit.', ["elamys"], "Sopikaa päivä ja raaka-aineet ennen kuin ostat pilaantuvia ruokia."],
      ['Kokkauskurssi tai maisteluilta','Esimerkiksi pastan, suklaan tai viinin ympärille rakennettu elämys.', ["elamys"], "Tarkista kurssin taso, mahdolliset erityisruokavaliot ja peruutusehdot."],
      ['Illallinen huippuravintolassa','Valitse paikka, josta hän on puhunut — tai anna lahjakortti valittavaksi.', ["elamys"], "Jätä kiinteä pöytävaraus väliin, ellet tiedä saajan aikataulua."]
    ]},
    musiikki: {icon:'♫', audience:'musiikki-ihmiselle', items:[
      ['Oma soittolista ja keikkamuisto','Kokoa biisejä yhteisistä hetkistä ja kirjoita mukaan pieni tarina.', ["itse"], "Käytä palvelua, josta saaja voi kuunnella listan omalla laitteellaan."],
      ['Käytetty levy yllätyksenä','Etsi hyväkuntoinen löytö tutulta artistilta tai genrestä.', ["esine"], "Tarkista levysoitin tai CD-soitin sekä levyn kunto."],
      ['Keikkajuliste tai levypussi','Pieni pala musiikkia kotiin tai levyhyllylle.', ["esine"], "Selvitä julisteen koko tai levyn formaatti, jotta lahja pääsee käyttöön."],
      ['Vinyylikaupan oma kierros','Lähde mukaan ja anna hänen valita yksi levy itse.', ["elamys"], "Varmista, että liikkeessä myydään saajan kuuntelemaa musiikkia."],
      ['Puhdistussetti vinyyleille','Hyödyllinen päivitys levyharrastajalle, jolla on jo soitin.', ["esine"], "Turha ilman levysoitinta tai jos levyjen hoitoon on jo oma setti."],
      ['Keikkalippu','Katso saajan suosikkiartistit ja tarkista, pääseekö hän lähtemään kyseisenä iltana.', ["elamys"], "Tarkista myös tapahtuman ikäraja, paikka ja kotiinpaluu."],
      ['Laadukkaat kuulokkeet','Valitse käyttötavan mukaan: työmatkalle, kotikuunteluun tai treeniin.', ["esine"], "Älä osta sokkona, jos kuulokkeiden istuvuus tai liitäntä on tärkeä."],
      ['Levysoitin tai festaripäivä','Kun musiikki on iso osa arkea, yhteinen festaripäivä tai hyvä soitin jää mieleen.', ["esine","elamys"], "Selvitä soittimen vaatimat laitteet tai kysy suoraan, sopiiko festaripäivä."]
    ]},
    kirjat: {icon:'▤', audience:'lukijalle', items:[
      ['Käytetty kirja omistuskirjoituksella','Valitse oma suosikki ja kerro, miksi haluat antaa juuri sen eteenpäin.', ["esine"], "Kirjoita viesti irtokorttiin, jos haluat säilyttää vaihtomahdollisuuden."],
      ['Itse tehty lukulista ja kirjanmerkki','Kolme kirjaa, yksi hyvä kahvilavinkki ja pahvista leikattu kirjanmerkki.', ["itse"], "Valitse vinkit sen mukaan, mitä saaja lukee juuri nyt."],
      ['Uutuuskirja tutusta genrestä','Valitse kirjailija, jota hän ei ole vielä kokeillut.', ["esine"], "Vältä pitkän sarjan keskimmäistä osaa, ellet tunne saajan lukujärjestystä."],
      ['Kirjakaupan lahjakortti ja täsmävinkki','Kirjoita korttiin, minkä hyllyn ääreen kannattaa suunnata.', ["kortti"], "Tarkista, onko saajalla pääsy liikkeeseen tai sen verkkokauppaan."],
      ['Kaunis lukulamppu','Pieni pöytä- tai kirjanlukuvalo helpottaa iltalukemista.', ["esine"], "Tarkista, tarvitseeko saaja nipistimellä kiinnitettävän vai pöydällä seisovan lampun."],
      ['Kirjailijatapahtuma kahdelle','Liput keskusteluun tai kirjallisuusfestareille tuovat lukemiseen uuden sävyn.', ["elamys"], "Tarkista tapahtuman kieli ja pääseekö paikan päälle helposti."],
      ['Äänikirja- tai e-kirjalaitteen lahjakortti','Sopii lukijalle, joka kuuntelee tai lukee paljon puhelimella tai lukulaitteella.', ["kortti"], "Tarkista laite, tiliehdot ja se, voiko nykyinen tilaaja käyttää korttia."],
      ['Lukuloma tai kirjallisuusviikonloppu','Yöpyminen, kirjakauppa ja aikaa lukea — siinäpä kokonainen lahja.', ["elamys"], "Sovi päivistä ennen varausta, jos saajan työvuorot tai perheen menot vaihtelevat."]
    ]},
    puutarha: {icon:'✿', audience:'puutarhurille', items:[
      ['Siemenkirje seuraavaa kautta varten','Valitse pari erikoista lajiketta ja lisää mukaan hassut kasvatusnimet.', ["itse"], "Varmista, että lajike ehtii kasvaa saajan ilmastossa ja mahtuu hänen tilaansa."],
      ['Pistokas kivassa purkissa','Ota kasvi omasta viherkokoelmasta ja kirjoita mukaan sen kasvutarina.', ["esine"], "Tarkista kasvin valontarve ja sopivuus kotiin, jossa on lemmikkejä."],
      ['Puutarhakäsineet tai siemenet','Pieni hyödyke, jolle löytyy käyttöä seuraavassa kylvössä.', ["esine"], "Käsineissä koko merkitsee. Siemenissä ratkaisevat valo ja kasvutila."],
      ['Maalaamaton saviruukku ja värit','Järjestä yhteinen ruukun tuunaushetki.', ["elamys"], "Sopikaa, kuka hoitaa tarvikkeet ja missä maalataan sotkematta."],
      ['Hyvät oksasakset','Valitse harrastuskäyttöön sopiva, kestävä perusmalli.', ["esine"], "Tarkista, millaisia oksia saaja leikkaa ja kummalla kädellä."],
      ['Puutarhamyymälän valintakierros','Anna hänen valita oma kasvi ja tarjoa kahvit päälle.', ["elamys"], "Sopikaa etukäteen, kuinka iso ja painava kasvi pääsee kotiin."],
      ['Laadukas istutuslaatikko','Parvekkeelle tai kasvimaalle sopiva, kestävä laatikko tekee tilaa uudelle kasvulle.', ["esine"], "Mittaa tila ja tarkista parvekkeen vedenpoisto ennen hankintaa."],
      ['Puutarhakurssi tai kasvihuonepäivä','Päivä taimistossa, kurssilla tai kasvitieteellisessä puutarhassa.', ["elamys"], "Vertaa sisältöä saajan kokemukseen, jotta kurssi tuo jotain uutta."]
    ]},
    korut: {icon:'✧', audience:'korujen ja kivien ystävälle', items:[
      ['Itse tehty kivien löytöretki','Pakkaa mukaan termari ja etsi yhdessä kiinnostavia kiviä rantapolulta.', ["elamys"], "Tarkista kulkureitti ja jätä kivet paikoilleen, jos niiden kerääminen on kielletty."],
      ['Kaunis mineraali tai korurasia','Pieni löytö kokoelmaan tai korut siististi talteen.', ["esine"], "Turha lisä, jos saaja säilyttää kokoelmansa jo omassa järjestelmässään."],
      ['Kivinäyte tai siro koru','Valitse materiaali, jota hän keräilee tai käyttää mielellään.', ["esine"], "Tarkista keräilijän toivelista tai korun materiaalit ja mitat."],
      ['Paikallisen tekijän korvakorut','Noin 30 eurolla löytyy jo monenlaisia käsintehtyjä koruja.', ["esine"], "Varmista, onko saajalla reiät korvissa ja mitä metalleja hän voi käyttää."],
      ['Matkakorurasia ja kaulakoru','Pieneen rasiaan mahtuvat korut reissulla. Valitse koru saajan suosimassa sävyssä.', ["esine"], "Vältä arvailua, jos saaja käyttää aina samaa metallia tai kaulakorun pituutta."],
      ['Kivien tunnistus- tai korupaja','Yhteinen kurssi, josta lähtee kotiin myös oma luomus.', ["elamys"], "Tarkista alaikäraja ja materiaalit ennen varaamista."],
      ['Hopeakoru paikalliselta tekijältä','Valitse hänen tyyliinsä sopiva muoto ja tutustu korun materiaaliin.', ["esine"], "Varmista ketjun pituus ja palautusoikeus, jos et voi sovittaa korua."],
      ['Jalokivi tai uniikki tilaustyö','Kysy tekijältä aitoustiedot ja valitse kivi tai koru, jolla on oma tarina.', ["esine"], "Sopikaa muodosta ja materiaalista ennen tilausta, sillä tilaustyötä voi olla hankala vaihtaa."]
    ]},
    pelaaminen: {icon:'⌘', audience:'pelaajalle', items:[
      ['Peliaiheinen tarra tai itse tehty lahjakortti','Lupaa yhteinen peli-ilta ja valitse mukaan hänen lempiherkkunsa.', ["itse"], "Varmista, että teillä on sama peli ja mahdollisuus pelata yhdessä."],
      ['Pelipalvelun pieni saldo','Tarkista ensin, mitä alustaa ja aluetta hän käyttää.', ["kortti"], "Varmista aluekoodi ja tilityyppi, etenkin jos kortti on alaikäiselle."],
      ['Uusi peli alelaarista tai käytettynä','Kysy kaverilta tai tarkista, ettei peli ole jo omassa hyllyssä.', ["esine"], "Tarkista konsoliversio, levyasema ja ikäraja."],
      ['Pelilahjakortti','Valitse oikea palvelu ja anna saajan poimia seuraava peli itse.', ["kortti"], "Jätä väliin, jos saajan kauppaa tai tiliin liitettyä maata ei voi varmistaa."],
      ['Pelihiiri tai ohjaimen lataustelakka','Käytännöllinen päivitys, kun tiedät hänen laitteensa.', ["esine"], "Tarkista ohjaimen tai käyttöjärjestelmän tarkka malli."],
      ['Kuulokkeet mikrofonilla','Tarkista, pelaako hän koneella vai konsolilla ja mikä liitäntä laitteeseen käy.', ["esine"], "Selvitä liitäntä ja tarvitseeko saaja langattoman mallin."],
      ['Mekaaninen näppäimistö','Valitse näppäintuntuma ja koko saajan pöydän mukaan.', ["esine"], "Tarkista suomalainen näppäinasettelu, kytkimet ja haluttu koko."],
      ['Konsoli, VR-elämys tai pelituoli','Isompi lahja harrastajalle, jonka laitteista ja toiveista tiedät jo jotain.', ["esine","elamys"], "Sopikaa tarkasta laitteesta tai elämyksestä jo ennen ostopäätöstä."]
    ]},
    liikunta: {icon:'⚽', audience:'liikkujalle', items:[
      ['Reittikortti ja palautuskahvi','Suunnittele uusi kävely- tai pyöräilyreitti ja hoida eväät.', ["itse"], "Suunnittele reitti saajan vauhdin ja senhetkisen jaksamisen mukaan."],
      ['Treenipyyhe tai juoksuvyö','Kevyt ja helppo ottaa käyttöön ilman kokotaulukkoa.', ["esine"], "Juoksuvyöhön pitää mahtua saajan puhelin ilman että vyö hölskyy."],
      ['Juomapullo tai treenisukat','Arjen varma varuste, jos tiedät lajin ja koon.', ["esine"], "Jos sukkakoko on epäselvä, valitse pullo ja tarkista sen korkki."],
      ['Kokeilukerta padeliin tai kiipeilyyn','Yksi kerta uutta lajia ja yhteinen jälkipuinti.', ["elamys"], "Tarkista, tarvitsetteko vuokravälineitä, parin tai alkeisopastuksen."],
      ['Lajiin sopiva palautusväline','Esimerkiksi rulla, hierontapallo tai laadukas treenikuminauha.', ["esine"], "Valitse vain väline, jonka käytöstä saaja on itse kiinnostunut."],
      ['Urheiluhieronta tai lajikokeilu','Anna palautumisaikaa tai uusi taito.', ["elamys"], "Älä varaa hierontaa tai muuta hoitoa, jos et tiedä, haluaako saaja sellaista."],
      ['Urheilukello tai laadukkaat kengät','Valitse vasta, kun laji, koko ja saajan toive ovat selvillä.', ["esine"], "Anna saajan sovittaa kengät tai valita kellon tarvitsemat ominaisuudet."],
      ['Henkilökohtainen valmennus tai viikonloppukurssi','Aikaa treenata ja oppia ohjatusti omassa lajissa.', ["elamys"], "Selvitä, haluaako saaja ohjausta ja pääseekö hän mukaan kurssin aikoihin."]
    ]},
    kahvi: {icon:'☕', audience:'kahvin ja teen ystävälle', items:[
      ['Teepussit maisteluun','Valitse kolme erilaista makua ja kirjoita oma suosikkijärjestys.', ["syotava"], "Tarkista, toivooko saaja kofeiinitonta tai maustamatonta teetä."],
      ['Pienpaahtimon kahvipussi','Kokeile paahtoa, jota lähikaupan hyllyltä ei löydy.', ["syotava"], "Jos saajalla ei ole myllyä, pyydä jauhatus hänen keittotavalleen."],
      ['Kahvila-aamiainen tai teetasting kotona','Pieni herkkuhetki kahdelle, ilman sen kummempaa ohjelmaa.', ["elamys"], "Tarkista aukiolo ja huomioi sekä kahvi- että teevaihtoehdot."],
      ['Käsimylly tai kaunis teenhaudutin','Arkinen keittiöväline, joka pääsee heti käyttöön.', ["esine"], "Varmista, tarvitseeko saaja suodatin- vai espressojauhatusta tai millaista teetä hän hauduttaa."],
      ['Maidonvaahdotin ja kahvipavut','Valitse pavut saajan keittotavan mukaan. Jos et tiedä, kysy paahtimolta suositusta.', ["esine"], "Tarkista, saako vaahdottimen osat puhtaaksi ja toimiiko se saajan käyttämällä maidolla."],
      ['Pienpaahtimon kahvitasting','Tilaa muutama erilainen paahto ja maistelkaa sokkona.', ["syotava"], "Vertaa pusseissa samaa jauhatusastetta, jotta paahtojen vertailu onnistuu."],
      ['Laadukas vedenkeitin tai kahvimylly','Harrastajalle, joka huomaa erot kuppiin asti.', ["esine"], "Kysy ensin, mikä nykyisessä vedenkeittimessä tai myllyssä oikeasti harmittaa."],
      ['Kahvikurssi tai espresso-työpiste','Päivä baristan opissa tai kotiin kunnon kahvikone.', ["esine","elamys"], "Älä osta kahvikonetta sopimatta pöytätilasta, puhdistuksesta ja muista tarvikkeista."]
    ]},
    vaatteet: {icon:'✳', audience:'tyyli-ihmiselle', items:[
      ['Kirpparilöytö hänen tyyliinsä','Etsi uniikki huivi, pinssi tai laadukas käytetty asuste.', ["esine"], "Tarkista käytetyn asusteen kunto ja materiaalit, jos saajalla on herkkyyksiä."],
      ['Hauskat sukat tai pipo','Valitse väri, jota hän oikeasti käyttää.', ["esine"], "Tarkista sukkakoko tai valitse joustava pipo, jonka väri on saajalle tuttu."],
      ['Laadukas huivi tai vyö','Ajaton asuste toimii, kun tunnet hänen tyylinsä.', ["esine"], "Vyössä mitta ratkaisee. Valitse huivi, jos sopiva pituus jää arvailuksi."],
      ['Pehmeä merinopipo tai lompakko','Hyvä perusjuttu käyttöön eikä kaappiin.', ["esine"], "Katso, saako lompakkoon saajan käyttämät kortit tai mahtuuko pipo kypärän alle."],
      ['Villapaita tai laadukas yöasu','Valitse materiaali ja koko, jotka sopivat saajalle.', ["esine"], "Jätä väliin, jos et tunne kokoa tai sitä, miltä materiaali tuntuu saajan iholla."],
      ['Valitse itse -ostospäivä','Kutsu hänet lempiliikkeeseen ja tarjoa ostosbudjetti.', ["elamys"], "Varmista, että saaja haluaa viettää aikaa liikkeissä ja sijainti käy hänelle."],
      ['Suomalaisen suunnittelijan laukku','Pieni mallisto tai käyttöön tehty nahka-asuste.', ["esine"], "Kysy ensin, mitä laukkuun pitäisi mahtua ja miten sitä kannetaan."],
      ['Mittatilausvaate tai design-takki','Isompi yllätys, kun tiedät koon ja tyylin tarkasti.', ["esine"], "Mittatilaus vaatii saajan osallistumisen. Sovi sovituksesta ennen maksamista."]
    ]},
    kauneus: {icon:'✿', audience:'kauneusjuttujen ystävälle', items:[
      ['Itse tehty hemmotteluilta','Kasvonaamio, lämmin juoma ja ilta ilman aikataulua.', ["itse"], "Käytä vain tuotteita, joita saaja haluaa ja tietää sietävänsä."],
      ['Käsivoide tai kasvonaamio','Valitse tuttu merkki tai hajusteeton vaihtoehto.', ["esine"], "Jos iho tai hajusteherkkyys mietityttää, valitse saajan tuttu tuote."],
      ['Korealaisen kosmetiikan kasvonaamiot','Parin tuotteen testipaketti uudesta sarjasta.', ["esine"], "Jätä kokeilupakkaus väliin, jos saaja välttää uusia ihonhoitotuotteita."],
      ['Tuoksukynttilä ja käsivoide','Pieni rentoutumishetki pakettiin.', ["esine"], "Vältä voimakkaita tuoksuja kodissa, jossa niitä ei muuten käytetä."],
      ['Suosikkituotteen täydennys','Osta sitä, mitä hän oikeasti käyttää — ei sokkona uutta rutiinia.', ["esine"], "Varmista, että kyseessä on sama tuote ja muunnos kuin saajalla ennestään."],
      ['Manikyyri tai kasvohoito','Varaa hoito paikkaan, josta hän jo pitää.', ["elamys"], "Tarkista, että saaja toivoo juuri tätä hoitoa ja voi valita ajan."],
      ['Laadukas hiustenmuotoilija tai ihonhoitosetti','Valitse vain, jos tiedät, mitä hän kaipaa.', ["esine"], "Älä osta uutta laitetta tai kokonaista sarjaa arvaamalla."],
      ['Kylpyläpäivä tai kauneushoito kahdelle','Yhteinen vapaapäivä tekee lahjasta kokonaisen.', ["elamys"], "Varmista ennen varausta, että saaja viihtyy kylpylässä ja haluaa juuri tämän seuran."]
    ]},
    lautapelit: {icon:'♟', audience:'peliporukan vetäjälle', items:[
      ['Itse tehty pelipäiväkutsu','Kirjoita päivämäärä, kokoa porukka ja lupaa tuoda naposteltavat.', ["itse"], "Tarkista, että kutsutuille löytyy yhteinen päivä ja sopiva peli."],
      ['Korttipeli tai pieni seurapeli','Taskukokoinen peli sopii mökille ja reissuun.', ["esine"], "Valitse vasta, kun tiedät tyypillisen pelaajamäärän ja pelikielen."],
      ['Käytetty lautapeli hyväkuntoisena','Tarkista, että kaikki osat ja säännöt löytyvät.', ["esine"], "Puuttuva osa voi estää pelaamisen. Tarkista myös pelin painos."],
      ['Uusi peli peliporukan makuun','Yhteistyö, bluffaus vai nopea korttipeli? Valitse ryhmän mukaan.', ["esine"], "Vältä pitkää peliä, jos peliporukka ehtii yleensä pelata vain hetken."],
      ['Lisäosa tuttuun suosikkiin','Tarkista ensin oikea versio ja se, että peruspeli löytyy.', ["esine"], "Eri laitosten osat eivät aina sovi yhteen. Varmista painos ennen ostoa."],
      ['Pakohuone kahdelle tai porukalle','Yhteinen peli-ilta kodin ulkopuolella.', ["elamys"], "Tarkista pelaajamäärä, kieli ja se, sopiiko huone koko porukalle."],
      ['Erikoispainos tai pelimatto','Päivitä peli, jota pöydässä jo pelataan.', ["esine"], "Älä osta keräilypainosta, jos saaja haluaa vain pelata omalla tutulla versiollaan."],
      ['Pelipöytä tai peliviikonloppu','Kokoa porukka, mökki ja pitkä viikonloppu lautapelien ääreen.', ["esine","elamys"], "Tarkista porukan ajat tai pöydän mitat ennen isoa varausta tai tilausta."]
    ]},
    koti: {icon:'⌂', audience:'kodinlaittajalle', items:[
      ['Kirpparin pieni sisustuslöytö','Valitse esine, jolla on tarina eikä vain pölynhyllypaikka.', ["esine"], "Jätä tilaa vievä koriste kauppaan, jos et tiedä, mihin se mahtuisi."],
      ['Kiva keittiöpyyhe tai kynttilänjalka','Pieni väripilkku, jonka tyyli sopii kotiin.', ["esine"], "Varmista, että kynttilänjalka käy saajan käyttämiin kynttilöihin tai valitse käytännöllinen pyyhe."],
      ['Kasvi tai persoonallinen muki','Valitse jotain, jolle löytyy käyttöä tai valoa.', ["esine"], "Kasvin kohdalla tarkista valo ja sopivuus lemmikkikotiin."],
      ['Keramiikkamuki paikalliselta tekijältä','Käsintehty käyttöesine tuntuu heti omalta.', ["esine"], "Tarkista tilavuus sekä se, voiko mukin pestä koneessa."],
      ['Laadukas viltti tai tarjoilulauta','Valitse väri ja koko kodin mukaan.', ["esine"], "Varmista mitat. Suuri lauta tai viltti voi olla hankala säilyttää."],
      ['Keramiikkapaja kahdelle','Tehkää omat mukit, kulhot tai vähän vino maljakko.', ["elamys"], "Tarkista, sisältyvätkö poltto, lasitus ja valmiin työn nouto hintaan."],
      ['Design-valaisin tai taideprintti','Valitse tila ja tyyli edellä, ei sokkona trendin perusteella.', ["esine"], "Älä arvaa ripustuspaikkaa, kiinnitystä tai valaisimen liitäntää."],
      ['Taide-esine tai sisustussuunnittelijan tunti','Yhteinen valintahetki vähentää hutiostoksen riskiä.', ["esine","elamys"], "Sopikaa tyylistä ja siitä, haluaako saaja käyttää aikaa yhteiseen valintaan."]
    ]},
    lemmikit: {icon:'🐾', audience:'lemmikki-ihmiselle', items:[
      ['Lemmikin suosikkiherkut','Tarkista ensin, mitä eläin saa syödä ja mistä se tykkää.', ["syotava"], "Kysy omistajalta ensin eläimen ruokavaliosta ja sopivista herkuista."],
      ['Itse tehty lelu tai nimikyltti','Tee lahja lemmikille, mutta valitse turvalliset materiaalit.', ["itse"], "Jätä eläimen lelu tekemättä, jos et osaa arvioida irtoavien osien turvallisuutta."],
      ['Koirametsä- tai kissakahvilaretki','Yhteinen hetki lemmikin ehdoilla.', ["elamys"], "Tarkista paikan säännöt. Kaikki eläimet eivät viihdy uusissa ympäristöissä."],
      ['Muki tai avaimenperä lemmikin kuvalla','Valitse kuva, jossa lemmikin kasvot erottuvat hyvin myös pienessä koossa.', ["esine"], "Varmista, että kuva kestää rajauksen ja tilaustyö ehtii perille."],
      ['Laadukas talutin tai aktivointilelu','Valitse eläimen koon ja tavan mukaan.', ["esine"], "Kysy omistajalta mitat ja lemmikin leikkitapa ennen ostoa."],
      ['Kuvaushetki lemmikistä','Varaa kuvaaja tai järjestä oma pieni potrettisessio.', ["elamys"], "Valitse tuttu paikka ja anna omistajan päättää, milloin eläin jaksaa kuvauksen."],
      ['Lemmikin peti tai ulkoiluvaruste','Tarkista koko ja nykyinen varustus ennen hankintaa.', ["esine"], "Älä hanki petiä tai valjaita arvaamalla mittoja."],
      ['Koirakoulutus tai viikonloppu lemmikin kanssa','Yhteistä tekemistä, josta sekä ihminen että eläin hyötyvät.', ["elamys"], "Varmista koulutustapa tai majoituksen lemmikkiehdot ennen varausta."]
    ]},
    elamykset: {icon:'✷', audience:'elämysten ystävälle', items:[
      ['Auringonlaskukävely ja eväät','Valitse paikka, johon ette ole vielä eksyneet.', ["elamys"], "Tarkista sää, kulkuyhteydet ja se, jaksaako saaja ehdotetun reitin."],
      ['Museo- tai keikkalippu','Pieni irtiotto yhdessä — tarkista päivämäärä ennen ostoa.', ["elamys"], "Varmista esteettömyys, tapahtumapäivä ja lipun kelpoisuus ennen maksua."],
      ['Karting tai minigolf','Helppo yhteinen elämys, johon ei tarvitse varautua viikkoa.', ["elamys"], "Tarkista mahdollinen pituus- tai ikäraja ja saajan halu osallistua."],
      ['Pakohuone tai brunssi kahdelle','Valitse tekeminen, josta saaja jo innostuu.', ["elamys"], "Valitse vaihtoehto porukan koon tai ruokarajoitteiden mukaan."],
      ['Maalaus- tai kokkauskurssi','Uusi taito ja oma teos tai herkku mukaan.', ["elamys"], "Tarkista kurssin taso ja pitääkö materiaaleista maksaa erikseen."],
      ['Teatteri-ilta','Varmista päivä ennen varausta. Jos kaksi lippua ylittää budjetin, katso paikallisen teatterin ohjelma.', ["elamys"], "Valitse paikka ja aika, joihin saaja pääsee ilman hankalaa kotimatkaa."],
      ['Lasinpuhalluskurssi kahdelle','Tarkista, että ilmoitettu hinta on kahdelle ja valmiit työt saa mukaan.', ["elamys"], "Tarkista ikäraja ja sovi erikseen, milloin työt voi hakea."],
      ['Yö hotellissa omassa kaupungissa','Vertaa viikonlopun ja arkiyön hintaa. Sovi etukäteen, kuka hoitaa aamiaisen.', ["elamys"], "Kysy sopivat päivät ennen kuin teet varauksen, jota ei voi perua."]
    ]},
    kalastus: {icon:'🎣', audience:'kalastajalle', items:[
      ['Itse tehty viehepurkin etiketti','Koristele pieni rasia lempivieheille ja lisää mukaan eväät retkelle.', ["itse"], "Varmista, mihin rasiaan etiketti tulee ja kestääkö se kastumisen."],
      ['Kalaretkieväät termariin','Kahvi, lämmin juoma ja jotain hyvää pitkälle päivälle vesillä.', ["syotava"], "Valitse eväät, jotka säilyvät saajan retken olosuhteissa."],
      ['Viehe tai perukkeet tuttuun lajiin','Selvitä ensin, kalastaako hän jigillä, pilkillä vai heittovavalla.', ["esine"], "Älä arvaa viehettä, jos et tiedä saaliskalaa ja käytettyä välinettä."],
      ['Fileointiveitsi tai vieherasia','Käyttökelpoinen lahja, kun tiedät mitä kalastaja jo omistaa.', ["esine"], "Tarkista, onko nykyisessä veitsessä tai vieherasiassa oikeasti vaihtotarvetta."],
      ['Lämpimät kalastussukat tai termospullo','Sopii vesille ja muillekin ulkoilureissuille.', ["esine"], "Tarkista saappaisiin sopiva sukkapaksuus tai repun tilavuus."],
      ['Kalastusliikkeen lahjakortti','Anna harrastajan valita juuri oikea viehe tai väline.', ["kortti"], "Valitse liike, josta saa tarvikkeita juuri saajan kalastustapaan."],
      ['Laadukas kalastusvaate','Esimerkiksi säänkestävä takki tai lämmin välikerros.', ["esine"], "Sopikaa mitat ja kerrospukeutuminen ennen takin hankintaa."],
      ['Opastettu kalastusretki','Päivä vesillä oppaan kanssa tai uusi kalastuspaikka viikonlopuksi.', ["elamys"], "Kysy oppaalta varusteista, alueen luvista ja sään varalta sovituista ehdoista."]
    ]},
    askartelu: {icon:'✂', audience:'käsillä tekijälle', items:[
      ['Itse tehty aloituspakkaus','Pakkaa lankaa, paperia tai helmiä pieneen kokeilusettiin.', ["itse"], "Valitse yksi pieni projekti ja pakkaa juuri siihen sopivat materiaalit."],
      ['Erikoiskynät tai paperipakka','Pieni laadukas lisä seuraavaan projektiin.', ["esine"], "Kysy mihin pintaan kynät tulevat tai mitä paperikokoa tarvitaan."],
      ['Neulelanka tai maalaustarvikkeet','Valitse materiaali hänen keskeneräiseen tai seuraavaan työhönsä.', ["esine"], "Varmista langan vahvuus ja värjäyserä tai maalin yhteensopivuus."],
      ['Aloittelijan kirjonta- tai savisetti','Valmis kokeilupakkaus tekee aloittamisesta helppoa.', ["esine"], "Tarkista, että paketti sisältää tarvittavat välineet ja ymmärrettävät ohjeet."],
      ['Hyvät sakset tai sivellinsetti','Yksi laadukas työkalu kestää monta projektia.', ["esine"], "Älä arvaa saksien kätisyyttä tai siveltimen tyyppiä."],
      ['Keramiikka- tai kirjontakurssi','Kokeilkaa uutta tekniikkaa yhdessä.', ["elamys"], "Tarkista kurssin lähtötaso ja sisältyvätkö materiaalit hintaan."],
      ['Kunnon ompelu- tai piirustustarvike','Päivitä väline, jonka hän jo tietää tarvitsevansa.', ["esine"], "Kysy mallitoive, jos saaja käyttää jo tietyn sarjan työkaluja."],
      ['Työpaja tai laadukas ompelukone','Iso harrastuslahja, kun tiedät mitä seuraava projekti vaatii.', ["esine","elamys"], "Ompelukoneen ominaisuudet tai työpajan tekniikka kannattaa valita yhdessä."]
    ]}
  };
  const wildcard = [
    [
      ['Kolme muistoa kirjeessä','Kirjoita, mitä muistat ensitapaamisesta, hauskasta sattumasta tai kerrasta, jolloin hän auttoi.', ["itse"], "Pidä viesti lyhyenä ja valitse muisto, jonka saaja itsekin jakaisi mielellään."],
      ['Yhteinen kävely ja termarikahvit','Valitse uusi lähireitti ja hoida eväät valmiiksi.', ["elamys"], "Sovi kävelyn pituus saajan mukaan ja tarjoa tarvittaessa esteetön reitti."],
      ['Lempikarkki ja sisäpiirivitsi','Kirjoita pakkaukseen jotain, minkä vain te kaksi ymmärrätte.', ["syotava"], "Tarkista ruokarajoitteet ja vältä vitsiä, jota saajan pitäisi selittää muille."],
      ['Kolme tuntia apua','Tarjoa apua yhdessä asiassa, jonka hän on maininnut. Sopikaa päivä saman tien.', ["aineeton"], "Tarjoa yksi selkeä palvelus, jonka osaat ja ehdit oikeasti tehdä."]
    ],
    [
      ['Kuva yhteisestä hetkestä','Tulosta kuva ja kirjoita taakse, miksi muistat sen.', ["itse"], "Valitse kuva, jonka saaja laittaisi itse esille tai säilyttäisi mielellään."],
      ['Yllätyspussi hänen lempijutuistaan','Kokoa pieni herkku, hauska löytö ja käsin kirjoitettu viesti.', ["syotava"], "Jätä tuntemattomat maut ja allergeenit pois."],
      ['Aamiainen sinun tarjoamanasi','Sovi aamu ja kata pöytä kotona. Ota selvää, suosiko hän suolaista vai makeaa aamupalaa.', ["elamys"], "Anna saajan valita päivä, jos aamut ovat tavallisesti kiireisiä."],
      ['Antikvariaattikierros ja kirja','Valitse pari liikettä ja anna saajan poimia kirja. Käykää sen jälkeen kahvilla, jos budjetista jää.', ["elamys"], "Tarkista, että saaja lukee mielellään paperikirjoja ja pääsee liikkeisiin."]
    ],
    [
      ['Lahjakortti tarkalla ehdotuksella','Kirjoita mukaan mitä toivotte tekevänne sillä yhdessä.', ["kortti"], "Valitse helposti käytettävä kortti ja tarkista voimassaoloaika."],
      ['Yhteinen retki ja kunnon eväät','Valitse paikka, jossa kumpikaan ei ole vielä käynyt.', ["elamys"], "Suunnittele reitti saajan vauhdilla ja tee varasuunnitelma huonolle säälle."],
      ['Liput paikalliseen tapahtumaan','Katso keikat, näyttelyt tai pelit, joita hän voisi muutenkin mennä katsomaan.', ["elamys"], "Jätä kiinteä lippu väliin, jos päivä tai kulkuyhteys jää arvailuksi."],
      ['Yhteinen ilta kotona','Kysy hänen lempiruokansa, hanki ainekset ja hoida myös tiskit.', ["elamys"], "Sopikaa vierailupaikasta ja päivästä ennen kuin lupaat illan."]
    ],
    [
      ['Yllätyspäivä hänen lempijuttujensa ympärillä','Suunnittele päivä hänen kiinnostuksensa mukaan ja hoida järjestelyt.', ["elamys"], "Sovi ainakin päivämäärä etukäteen, vaikka ohjelma jäisi yllätykseksi."],
      ['Kahden hengen miniloma','Yksi yö, rauhallinen aamu ja uusi paikka tutkittavaksi.', ["elamys"], "Kysy saajan päivät ja huomioi matkakulut ennen varausta."],
      ['Lahjakortti elämykseen','Valitse laji tai paikka, josta hän on jo puhunut. Tarkista, voiko aikaa vaihtaa.', ["kortti"], "Tarkista, kattaako kortti koko elämyksen ja voiko sen käyttää lähellä saajaa."],
      ['Lippu ja ruokailu samalle illalle','Sopikaa päivämäärä ensin. Varaa pöytä läheltä tapahtumapaikkaa niin, että ehditte syödä rauhassa.', ["elamys"], "Laske liput, ruokailu ja matkat samaan budjettiin ennen varaamista."]
    ]
  ];
  // Extra ideas use the budget slots of the original catalog. A category can fill only the slots it needs.
  const extraCatalog = {
    retkeily: [
      ['Kartta ja taukopaikat', 'Tulosta lähikohteen kartta. Merkitse lyhyt reitti, laavu ja kaksi mahdollista retkipäivää.', ["itse"], "Anna vain sellainen reitti, jonka kunto ja vuodenaika sopivat saajalle.", 'Kutsu tänään'],
      ['Rakkolaastarit retkireppuun', 'Valitse pieni pakkaus kantapäille ja varpaille. Tarkista lähimmän apteekin aukiolo.', ["esine"], "Jätä väliin, jos saajalla on jo toimiva ensiapupakkaus vaihtotarvikkeineen.", 'Nouto, jos saatavilla'],
      ['Vedenpitävä karttatasku', 'Tarkista, että saajan paperikartta mahtuu taitettuna taskuun. Katso myymäläsaatavuus ennen lähtöä.', ["esine"], "Varmista sulkimen tiiviys ja kartan koko ennen ostoa.", 'Nouto, jos saatavilla'],
      ['Kuivapussi vaihtovaatteille', 'Pieneen pussiin mahtuvat sukat ja kuiva paita. Valitse koko sen mukaan, tekeekö saaja päiväretkiä vai pidempiä reissuja.', ["esine"], "Iso pussi on hankala käyttää pienessä repussa. Tarkista tilavuus."],
      ['Retkikeittimen kattila', 'Selvitä mitä keitintä saaja käyttää ja mieti, kokkaako hän yleensä yhdelle vai kahdelle.', ["esine"], "Vertaile kattilan kokoa ja kiinnitystä juuri saajan keittimeen."],
      ['Maastokartan ja kompassin harjoitusretki', 'Sopikaa päivä ja varatkaa budjetti karttaan, kompassiin ja eväisiin. Lähetä reittiehdotus tänään.', ["elamys"], "Valitse harjoitteluun turvallinen kohde, josta pääsee helposti takaisin.", 'Kutsu tänään'],
      ['Vaellussauvat', 'Selvitä, mahtuvatko sauvat pakattuna hänen reppuunsa ja tarvitseeko hän talvelle leveämmät sommat.', ["esine"], "Jätä väliin, jos et tiedä saajan pituutta tai kiinnitystapaa reppuun."],
      ['Yö varaustuvassa', 'Valitse reitti, joka sopii molemmille, ja tarkista varausehdot. Anna tänään kutsu ja kaksi mahdollista viikonloppua.', ["elamys"], "Tarkista vuodenajan varusteet ja tuvan majoitusehdot ennen varausta.", 'Kutsu tänään']
    ],
    liikunta: {
      4: ['Suosikkijoukkueen retropaita', 'Valitse jalkapallofanille paita kaudelta, jonka hän muistaa. Vanha vieraspaita voi osua paremmin kuin tämän kauden pelipaita.', ["esine"], 'Tarkista kokotaulukko, toimitusaika ja kokonaishinta Suomeen ennen tilaamista.', undefined, {
        label: 'Katso retropaidat FansJerseyHubista (mainoslinkki)',
        url: 'https://www.awin1.com/cread.php?awinmid=126139&awinaffid=3170904&clickref=lahjavalitsin&ued=https%3A%2F%2Ffansjerseyhub1.com%2Fcollections%2Fretro-jerseys'
      }]
    },
    kahvi: [
      ['Suodatinpaperit hänen keittimeensä', 'Tarkista suodattimen malli ja koko. Lisää mukaan kortti ja ehdotus siitä, milloin keitätte seuraavat kahvit.', ["esine"], "Jos et tiedä keittimen mallia, älä arvaa paperin muotoa.", 'Nouto, jos saatavilla'],
      ['Kahvi ja leipomon korvapuusti', 'Valitse tuore pulla ja hänen juomaansa kahvia. Jos leipomo on kiinni, tee kutsu yhteisille kahveille.', ["syotava"], "Tarkista allergiat ja se, ehtiikö saaja syödä pullan tuoreena.", 'Nouto tai kutsu'],
      ['Kaksi pientä kahvipussia sokkomaisteluun', 'Pyydä kaksi erilaista paahtoa samalle keittotavalle. Merkitse pussit A:lla ja B:llä. Tarkista, saako ne noudettua tänään.', ["syotava"], "Varmista, että molemmat pussit sopivat samaan keittimeen.", 'Nouto, jos saatavilla'],
      ['Termomuki työmatkalle', 'Mittaa, mahtuuko muki auton telineeseen tai keittimen alle. Tarkista, voiko kannen purkaa pesua varten.', ["esine"], "Jätä iso muki kauppaan, jos se ei mahdu saajan mukitelineeseen."],
      ['Pieni kahvivaaka', 'Varmista, että saajan pannu mahtuu vaa’alle. Jos vaaka tulee espressokoneelle, mittaa kupin ja suuttimen väli.', ["esine"], "Tarkista lisäksi, kuinka nopeasti vaaka reagoi pieniin määriin."],
      ['Paahtimon sähköinen lahjakortti', 'Valitse paahtimo, jonka kahvia saa noudettua tai tilattua saajan kotiin. Varmista, että koodi toimitetaan sähköpostitse.', ["kortti"], "Jätä väliin, jos tilauksen toimituskulut söisivät ison osan lahjakortista.", 'Sähköinen'],
      ['Säädettävä vedenkeitin teen ystävälle', 'Tarkista kannun tilavuus ja lämmön säätö. Sopii saajalle, joka vaihtaa usein eri teelaatujen välillä.', ["esine"], "Tarkista, voiko saaja valita tarvitsemansa lämpötilat suoraan kannusta."],
      ['Kahvin maistelukurssi kahdelle', 'Varmista, että kurssi sopii molempien tasolle. Lähetä tänään kutsu ja päätä ajankohta yhdessä.', ["elamys"], "Tarkista paikka, kurssin kieli ja osallistujille sopiva aika.", 'Kutsu tänään']
    ],
    lautapelit: [
      ['Oma tietovisa peliporukalle', 'Kirjoita 10 kysymystä yhteisistä reissuista tai peleistä. Tee vastauslaput valmiiksi ja lähetä porukalle kutsu.', ["itse"], "Sovi porukka etukäteen ja jätä pois kysymykset, joiden vastaus nolaisi jotakuta.", 'Itse tehty'],
      ['Noppasetti tai korttipakka', 'Tarkista, kaipaako porukka tavallisia noppia, roolipelin noppia vai isokokoisia pelikortteja. Katso myymäläsaldo.', ["esine"], "Osta erikoisnopat vasta, kun tiedät, mihin peliin ne tulevat.", 'Nouto, jos saatavilla'],
      ['Peli nimenomaan kahdelle', 'Etsi peli, jonka säännöt on tehty kahdelle. Tarkista erän kesto ja nouto ennen kuin lähdet kauppaan.', ["esine"], "Toimii, jos saajalla on pelikaveri. Isommalle porukalle valitse eri peli.", 'Nouto, jos saatavilla'],
      ['Korttisuojat suosikkipeliin', 'Selvitä kaikkien korttien koot ja määrät. Huomioi, etteivät suojatut kortit aina mahdu vanhaan lokeroon.', ["esine"], "Tarkista suojan paksuus ja mahtuuko suojattu pakka takaisin laatikkoon."],
      ['Pelin osien järjestelijä', 'Valitse juuri hänen pelipainokseensa sopiva lokerikko. Mieti, nopeuttaako se peliin valmistautumista.', ["esine"], "Eri painoksissa voi olla eri määrä osia. Tarkista painos."],
      ['Lautapelikahvilailta', 'Sopikaa pöytä, pelit ja tarjottavat. Anna tänään kutsu, jossa on paikka ja kaksi iltaehdotusta.', ["elamys"], "Jätä tämä valitsematta, jos porukka haluaa mieluummin pelata kotona.", 'Kutsu tänään'],
      ['Kampanjapeli samalle porukalle', 'Tarkista, voiko porukka sitoutua useaan pelikertaan ja löytyykö samasta pelistä saajalle mieluisa kieli.', ["esine"], "Jos ryhmä kokoontuu harvoin vaihtuvalla kokoonpanolla, valitse yksittäisissä illoissa toimiva peli."],
      ['Peliviikonloppu ja yhteinen mökkikassa', 'Kysy ensin porukan kiinnostus. Anna tänään oma osuutesi lahjaksi kutsukortissa ja jakakaa muut kulut etukäteen.', ["elamys"], "Sovi osallistujat ja enimmäiskulut ennen sitovaa mökkivarausta.", 'Kutsu tänään']
    ],
    elamykset: [
      ['Omatoiminen arkkitehtuurikävely', 'Valitse kolme kiinnostavaa rakennusta läheltä. Tee kartta ja lue etukäteen yksi tarina kustakin kohteesta.', ["elamys"], "Lyhennä kierrosta, jos reitillä on portaita tai pitkiä välimatkoja.", 'Itse tehty'],
      ['Katuruokakierros yhdellä annoksella', 'Etsi kaksi kiinnostavaa paikkaa ja päätä, mistä jaatte yhden annoksen. Tarkista aukiolo ja ruokarajoitteet.', ["elamys"], "Tarkista, löytyykö molemmille sopivaa ruokaa ja kelpaako paikka huonolla säällä.", 'Kutsu tänään'],
      ['Uimahalli ja lämmin juoma', 'Katso aukiolo ja paljonko kaksi sisäänpääsyä maksaa. Anna kutsu tänään, jos yhteinen päivä on vielä avoin.', ["elamys"], "Valitse rauhallisempi ajankohta, jos ruuhka haittaa saajaa.", 'Kutsu tänään'],
      ['Kuvauskävely ja paperikuvat', 'Valitkaa teema ja kaksi reittiä. Lahjaan kuuluu muutaman onnistuneen kuvan tulostus.', ["elamys"], "Kysy haluaako saaja kuvata, tulla kuvatuksi vai molempia."],
      ['Katsomopaikka paikalliseen otteluun', 'Tarkista istumapaikka, kulkuyhteydet ja se, saako lipun sähköisenä. Varmista että peli-ilta sopii saajalle.', ["elamys"], "Tarkista katsomon näkyvyys ja istumapaikkojen sijainti.", 'Sähköinen'],
      ['Kokeilutunti tanssikoulussa', 'Valitse alkeiskerta ja kysy, voiko osallistua ilman omaa paria. Anna tänään kutsu ja sopikaa päivä myöhemmin.', ["elamys"], "Jätä varaus tekemättä, jos kurssi vaatii oman parin eikä teitä ole kahta.", 'Kutsu tänään'],
      ['Opastettu ruokakierros', 'Tarkista kieli, ruokarajoitteet ja kuinka paljon ohjelmassa kävellään. Valitse aika vasta, kun se sopii saajalle.', ["elamys"], "Tarkista jo etukäteen, mitä maistiaisia voi vaihtaa ruokarajoitteiden vuoksi."],
      ['Päiväretki junalla uuteen kaupunkiin', 'Suunnittele meno, paluuaika ja yksi varsinainen kohde. Anna tänään kutsu, jossa on kaksi sopivaa päivää.', ["elamys"], "Varaa paluumatkalle joustoa ja varmista, että lahjaan sisältyvät molemmat matkat.", 'Kutsu tänään']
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
  const typeLabels = {
    esine: 'Tavara', elamys: 'Elämys', syotava: 'Syötävä tai juotava',
    aineeton: 'Aikaa tai apua', itse: 'Itse tehty', kortti: 'Lahjakortti'
  };
  const interestGuides = {
    retkeily: ['retkeilijalle/', 'Lahja retkeilijälle'],
    ruoka: ['kokkaajalle/', 'Lahja kotikokille'],
    musiikki: ['musiikinystavalle/', 'Lahja musiikinystävälle'],
    kirjat: ['lukijalle/', 'Lahja lukijalle'],
    puutarha: ['puutarhurille/', 'Lahja puutarhurille'],
    pelaaminen: ['lahja-pelaajalle/', 'Lahja videopelaajalle'],
    liikunta: ['lahja-urheilijalle/', 'Lahja urheilijalle'],
    kahvi: ['lahja-kahvin-ystavalle/', 'Lahja kahvin ystävälle'],
    lautapelit: ['lahja-lautapelaajalle/', 'Lahja lautapelaajalle'],
    koti: ['tupaantuliaislahja/', 'Tupaantuliaislahja'],
    lemmikit: ['lahja-koiranomistajalle/', 'Lahja koiranomistajalle'],
    elamykset: ['aineeton-lahja/', 'Aineettomat lahjat'],
    kalastus: ['lahja-kalastajalle/', 'Lahja kalastajalle'],
    askartelu: ['lahja-kasityoharrastajalle/', 'Lahja käsityöharrastajalle']
  };
  const form = document.querySelector('#gift-form');
  const finderLayout = document.querySelector('#finder-layout');
  const finderGuide = document.querySelector('#finder-guide');
  const results = document.querySelector('#tulokset');
  const grid = document.querySelector('#idea-results');
  const title = document.querySelector('#results-title');
  const kicker = document.querySelector('#results-kicker');
  const shuffleButton = document.querySelector('#shuffle-button');
  const todayFilter = document.querySelector('#today-filter');
  const typeFilter = document.querySelector('#gift-type');
  const todayNote = document.querySelector('#today-note');
  const priceNote = document.querySelector('#price-note');
  const emptyNote = document.querySelector('#result-empty');
  const clearType = document.querySelector('#clear-type');
  const moreButton = document.querySelector('#more-button');
  const allIdeasNote = document.querySelector('#all-ideas-note');
  const copyButton = document.querySelector('#copy-button');
  const status = document.querySelector('#result-status');
  const copyFallback = document.querySelector('#copy-fallback');
  const copyText = document.querySelector('#copy-text');
  const copyLabel = copyButton.textContent;
  const favorites = document.querySelector('#suosikit');
  const favoritesJump = document.querySelector('#favorites-jump');
  const favoritesTitle = document.querySelector('#favorites-title');
  const favoritesNote = document.querySelector('#favorites-note');
  const favoritesList = document.querySelector('#favorites-list');
  const favoritesStatus = document.querySelector('#favorites-status');
  const copyFavorites = document.querySelector('#copy-favorites');
  const favoritesFallback = document.querySelector('#favorites-fallback');
  const favoritesLink = document.querySelector('#favorites-link');
  const storageKey = 'lahjaideaamo.suosikit.v1';
  const query = new URLSearchParams(location.search);
  let selection;
  let rotation = 0;
  let visibleCount = 3;
  let lastSelection = [];
  let ideaCount = 0;

  function makeIdea([title, text, types, note, , link], id, priceIndex, icon, kind, mode) {
    const [low, high] = priceRanges[priceIndex];
    return {id, title, text, types, note, price: 'noin ' + low + '–' + high + ' €', tier: Math.floor(priceIndex / 2), icon, kind, mode, link};
  }

  // Idea IDs are shared in links. Keep each existing entry in the same slot.
  const generalIdeas = wildcard.map((group, tier) =>
    group.map((idea, index) => makeIdea(
      idea, 'yleinen-' + tier + '-' + index, tier * 2 + index % 2,
      '✳', 'Yllätysidea', quickWildcard[tier][index]
    ))
  );
  const themedIdeas = Object.fromEntries(Object.entries(catalog).map(([interest, group]) => [
    interest,
    [
      ...group.items.map((idea, index) => makeIdea(
        idea, interest + '-' + index, index, group.icon, 'Harrastukseen', quickCatalog[interest]?.[index]
      )),
      ...Object.entries(extraCatalog[interest] || {}).map(([slot, idea]) => makeIdea(
        idea, interest + '-lisa-' + slot, Number(slot), group.icon, 'Harrastukseen', idea[4]
      ))
    ]
  ]));
  const ideasById = new Map([...generalIdeas.flat(), ...Object.values(themedIdeas).flat()].map(idea => [idea.id, idea]));
  const validIds = ids => [...new Set(ids.filter(id => ideasById.has(id)))];
  const sharedIds = validIds((query.get('ideat') || '').split(','));
  let savedIds = [];
  let canStore = true;
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(stored)) savedIds = validIds(stored);
  } catch {
    canStore = false;
  }

  function selectIdeas({interest, budget, today, type}, offset) {
    const tier = bands.indexOf(budget);
    const matches = idea => (!today || Boolean(idea.mode)) && (!type || idea.types.includes(type));
    const general = generalIdeas[tier].filter(matches);
    const ordered = [...general.slice(offset), ...general.slice(0, offset)];
    if (interest === 'yllata' && !type) return ordered;

    const groups = interest === 'yllata' ? Object.values(themedIdeas) : [themedIdeas[interest]];
    const targeted = groups.flat().filter(idea => idea.tier === tier && matches(idea));

    return [...targeted.slice(0, 2), ...ordered.slice(0, 1), ...targeted.slice(2), ...ordered.slice(1)];
  }

  function selectionUrl() {
    const url = new URL(location.href);
    url.searchParams.set('aihe', selection.interest);
    url.searchParams.set('budjetti', String(selection.budget));
    url.searchParams.delete('tilanne');
    if (selection.type) url.searchParams.set('tyyppi', selection.type);
    else url.searchParams.delete('tyyppi');
    if (selection.today) url.searchParams.set('tanaan', '1');
    else url.searchParams.delete('tanaan');
    if (rotation) url.searchParams.set('vaihto', String(rotation));
    else url.searchParams.delete('vaihto');
    if (visibleCount > 3) url.searchParams.set('maara', String(visibleCount));
    else url.searchParams.delete('maara');
    return url;
  }

  function saveButton(idea) {
    const saved = savedIds.includes(idea.id);
    return '<button class="save-idea" type="button" data-idea="' + idea.id +
      '" aria-pressed="' + saved + '" aria-label="Suosikki: ' + idea.title.replaceAll('"', '&quot;') +
      '">' + (saved ? 'Tallennettu' : 'Tallenna') + '</button>';
  }

  function shoppingLink(idea) {
    if (!idea.link) return '';
    return '<p class="shopping-option"><a href="' + idea.link.url.replaceAll('&', '&amp;') +
      '" rel="sponsored">' + idea.link.label + '</a></p>';
  }

  function renderFavorites() {
    const ids = sharedIds.length ? sharedIds : savedIds;
    favorites.hidden = ids.length === 0;
    favoritesJump.hidden = favorites.hidden;
    favoritesTitle.textContent = sharedIds.length ? 'Jaettu lahjalista' : 'Suosikit';
    favoritesJump.textContent = favoritesTitle.textContent + ' (' + ids.length + ')';
    favoritesNote.textContent = sharedIds.length
      ? 'Voit tallentaa listalta omat suosikkisi.'
      : canStore ? 'Suosikkisi tallentuvat tähän selaimeen.' : 'Suosikit säilyvät, kunnes suljet tai lataat sivun uudelleen.';
    favoritesList.innerHTML = ids.map(id => {
      const idea = ideasById.get(id);
      return '<li><div><strong>' + idea.title + '</strong><span>' + idea.price + '</span>' +
        '<p>' + idea.text + ' ' + idea.note + '</p>' + shoppingLink(idea) + '</div>' + saveButton(idea) + '</li>';
    }).join('');
    if (sharedIds.length) {
      const ownUrl = new URL(location.href);
      ownUrl.searchParams.delete('ideat');
      ownUrl.hash = savedIds.length ? 'suosikit' : 'valitsin';
      const ownLink = document.createElement('a');
      ownLink.href = ownUrl.href;
      ownLink.textContent = 'Omiin suosikkeihin';
      favoritesNote.append(' ', ownLink);
    }
    copyFavorites.textContent = 'Kopioi listan linkki';
    favoritesFallback.hidden = true;
  }

  function toggleSaved(event) {
    const button = event.target.closest('button[data-idea]');
    if (!button) return;
    const idea = ideasById.get(button.dataset.idea);
    const saved = !savedIds.includes(idea.id);
    savedIds = saved ? [...savedIds, idea.id] : savedIds.filter(id => id !== idea.id);
    try {
      localStorage.setItem(storageKey, JSON.stringify(savedIds));
      canStore = true;
    } catch {
      canStore = false;
    }
    for (const cardButton of grid.querySelectorAll('button[data-idea="' + idea.id + '"]')) {
      cardButton.setAttribute('aria-pressed', String(saved));
      cardButton.textContent = saved ? 'Tallennettu' : 'Tallenna';
    }
    const listPosition = [...favoritesList.querySelectorAll('button')].indexOf(button);
    renderFavorites();
    if (listPosition !== -1) {
      const buttons = favoritesList.querySelectorAll('button');
      const focusTarget = buttons[Math.min(listPosition, buttons.length - 1)] || typeFilter;
      focusTarget.focus();
    }
    favoritesStatus.textContent = idea.title + (saved ? ' tallennettu suosikkeihin.' : ' poistettu suosikeista.');
  }

  function render() {
    const {interest, budget, today, type} = selection;
    const ideas = selectIdeas(selection, rotation);
    ideaCount = ideas.length;
    visibleCount = Math.min(visibleCount, ideaCount);
    lastSelection = ideas.slice(0, visibleCount);
    if (!ideaCount) title.textContent = 'Tällä rajauksella ei löytynyt ideoita';
    else if (interest === 'yllata') title.textContent = type ? 'Lahjaideoita eri harrastuksiin' : 'Lahjaideoita alkuun';
    else if (!ideas.some(idea => idea.kind === 'Harrastukseen')) title.textContent = 'Muita lahjaideoita';
    else title.textContent = 'Lahjaideoita ' + catalog[interest].audience;
    kicker.textContent = [budgetLabels[budget], typeLabels[type], today && 'Tänään'].filter(Boolean).join(' · ');
    const guide = interestGuides[interest];
    finderGuide.hidden = !guide;
    if (guide) {
      finderGuide.setAttribute('href', guide[0]);
      finderGuide.textContent = guide[1] + ' →';
    }
    grid.innerHTML = lastSelection.map(idea => {
      const instruction = quickInstructions[idea.mode];
      const text = today && instruction ? idea.text + ' ' + instruction : idea.text;
      const label = today ? idea.mode : interest !== 'yllata' && idea.kind === 'Yllätysidea' ? idea.kind : '';
      return '<article class="result-card">' +
        '<span class="result-icon" aria-hidden="true">' + idea.icon + '</span>' +
        '<div class="result-copy">' + (label ? '<p class="result-label">' + label + '</p>' : '') +
          '<h4 tabindex="-1">' + idea.title + '</h4><p>' + text + '</p>' +
          '<p class="idea-check"><strong>Hyvä tietää</strong> ' + idea.note + '</p>' + shoppingLink(idea) +
        '</div>' +
        '<div class="result-bottom"><span>' + idea.price + '</span>' + saveButton(idea) + '</div>' +
      '</article>';
    }).join('');
    shuffleButton.textContent = interest === 'yllata' ? 'Vaihda ehdotuksia' : 'Vaihda yllätysidea';
    shuffleButton.hidden = today || Boolean(type);
    clearType.hidden = !type;
    emptyNote.hidden = Boolean(ideaCount);
    todayNote.hidden = !today || !ideaCount;
    priceNote.hidden = !ideaCount;
    moreButton.hidden = visibleCount >= ideaCount;
    allIdeasNote.hidden = !ideaCount || !moreButton.hidden;
    copyButton.hidden = !ideaCount;
    copyButton.textContent = copyLabel;
    copyFallback.hidden = true;
    status.textContent = '';
  }

  function updateFilters() {
    const data = new FormData(form);
    selection = {
      interest: data.get('interest'), budget: Number(data.get('budget')),
      type: data.get('type'), today: data.get('today') === '1'
    };
    rotation = 0;
    visibleCount = 3;
    render();
    const url = selectionUrl();
    url.hash = 'tulokset';
    history.replaceState(null, '', url);
    status.textContent = ideaCount ? title.textContent + '. Näytetään ' + visibleCount + ' ideaa.' : title.textContent + '.';
  }

  form.addEventListener('submit', event => event.preventDefault());
  form.addEventListener('change', updateFilters);

  clearType.addEventListener('click', () => {
    typeFilter.value = '';
    updateFilters();
    title.focus({preventScroll: true});
  });

  shuffleButton.addEventListener('click', () => {
    const extraCount = generalIdeas[bands.indexOf(selection.budget)].length;
    rotation = (rotation + 1) % extraCount;
    render();
    history.replaceState(null, '', selectionUrl());
    const surprise = lastSelection.find(idea => idea.kind === 'Yllätysidea');
    status.textContent = 'Uusi yllätysidea: ' + surprise.title;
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

  async function copyContent(text, button, label, liveStatus, fallback, field) {
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = label;
      liveStatus.textContent = label;
    } catch {
      field.value = text;
      fallback.hidden = false;
      field.focus();
      field.select();
    }
  }

  copyButton.addEventListener('click', () => {
    const url = selectionUrl();
    url.searchParams.delete('ideat');
    url.hash = 'tulokset';
    const lines = lastSelection.map((idea, index) => {
      const instruction = selection.today ? quickInstructions[idea.mode] : '';
      return (index + 1) + '. ' + idea.title + ' (' + idea.price + ')\n' +
        [idea.text, instruction, idea.note].filter(Boolean).join(' ');
    });
    copyContent(lines.join('\n\n') + '\n\n' + url.href, copyButton, 'Ideat ja linkki kopioitu', status, copyFallback, copyText);
  });

  grid.addEventListener('click', toggleSaved);
  favoritesList.addEventListener('click', toggleSaved);
  copyFavorites.addEventListener('click', () => {
    const url = new URL(location.pathname, location.origin);
    url.searchParams.set('ideat', (sharedIds.length ? sharedIds : savedIds).join(','));
    url.hash = 'suosikit';
    copyContent(url.href, copyFavorites, 'Listan linkki kopioitu', favoritesStatus, favoritesFallback, favoritesLink);
  });
  renderFavorites();

  const queryInterest = query.get('aihe');
  const interest = Object.hasOwn(catalog, queryInterest) ? queryInterest : 'yllata';
  const queryBudget = Number(query.get('budjetti'));
  const budget = bands.includes(queryBudget) ? queryBudget : 35;
  const queryType = query.get('tyyppi');
  typeFilter.value = Object.hasOwn(typeLabels, queryType) ? queryType : '';
  todayFilter.checked = query.get('tanaan') === '1';
  form.elements.interest.value = interest;
  form.elements.budget.value = String(budget);

  selection = {interest, budget, today: todayFilter.checked, type: typeFilter.value};
  const offset = Number(query.get('vaihto'));
  const extraCount = generalIdeas[bands.indexOf(budget)].length;
  rotation = !selection.today && !selection.type && Number.isInteger(offset) && offset >= 0 && offset < extraCount ? offset : 0;
  const requestedCount = Number(query.get('maara'));
  if (Number.isSafeInteger(requestedCount) && requestedCount > 3) visibleCount = requestedCount;
  render();
  finderLayout.hidden = false;
  if (location.hash === '#tulokset') requestAnimationFrame(() => results.scrollIntoView());
  if (location.hash === '#valitsin') requestAnimationFrame(() => finderLayout.closest('section').scrollIntoView());
  if (!favorites.hidden && location.hash === '#suosikit') requestAnimationFrame(() => favorites.scrollIntoView());

  const month = new Intl.DateTimeFormat('fi-FI', {timeZone: 'Europe/Helsinki', month: 'numeric'}).format(new Date());
  const christmasSeason = Number(month) >= 11;
  document.querySelector('#holiday-guides').open = christmasSeason;
  const holidayShortcut = document.querySelector('#holiday-shortcut');
  if (holidayShortcut) holidayShortcut.hidden = !christmasSeason;
})();
