(() => {
  const priceRanges = [[0, 5], [7, 14], [16, 24], [25, 35], [38, 55], [58, 75], [76, 125], [126, 150], [151, 280], [281, 650]];
  const budgetLabels = {15: 'Alle 15 €', 35: '15–35 €', 50: 'Alle 50 €', 75: '35,01–75 €', 150: '75,01–150 €', 300: 'Yli 150 €'};
  const maxBudgetLabels = Object.fromEntries([...Object.keys(budgetLabels), 20, 100].map(budget => [budget, 'Enintään ' + budget + ' €']));
  const budgetTiers = {15: 0, 35: 1, 75: 2, 150: 3, 300: 4};
  // Existing shared searches keep their original price bands. Campaign tags
  // alone must not opt a new visitor out of the maximum-budget experience.
  function budgetModeForUrl(params) {
    const explicit = params.get('budjettimalli');
    if (explicit === 'max' || explicit === 'band') return explicit;
    return ['saaja', 'aihe', 'budjetti', 'tanaan', 'tyyppi', 'vaihto', 'maara', 'ideat', 'tilanne', 'lahjatyyppi', 'kierros']
      .some(key => params.has(key)) ? 'band' : 'max';
  }
  function budgetLabel({budget, budgetMode}) {
    return (budgetMode === 'max' ? maxBudgetLabels : budgetLabels)[budget];
  }
  function matchesBudget(idea, {budget, budgetMode = 'band'}) {
    if (budgetMode !== 'max') return budget === 50 ? idea.maxPrice < 50 : idea.tier === budgetTiers[budget];
    return Object.hasOwn(maxBudgetLabels, budget) && Number.isFinite(idea.budgetCeiling) &&
      idea.budgetCeiling >= 0 && idea.budgetCeiling <= budget;
  }
  const budgetGuides = {
    50: ['joululahja-alle-50-euroa/#alle-50', 'Lisää lahjaideoita alle 50 eurolla'],
    300: ['lahja-kahdelle/#yli-150', 'Lahja kahdelle yli 150 eurolla']
  };
  const priceFormat = new Intl.NumberFormat('fi-FI', {minimumFractionDigits: 2, maximumFractionDigits: 2});
  const catalog = {
    retkeily: {audience:'retkeilijälle', items:[
      ['Retkieväiden sokkomaistelu', 'Pakkaa eväsrasiaan kolmea kuivattua hedelmää. Tunnistatteko ne silmät kiinni? Suosikkia lähtee seuraavalle retkelle kokonainen pussillinen.', ["itse"], 'Valitse eväitä, jotka kestävät repussa retken ajan.'],
      ['Lähiretki ja termarikahvit', 'Merkitse karttaan polku, jota ette ole vielä kulkeneet. Ota kiikarit mukaan ja pysähtykää rantaan kahville.', ["elamys"], 'Talvella lyhytkin lenkki voi olla liukas ja hidas.'],
      ['Retkipyyhe tai istuinalusta', 'Jos retkikaverisi pulahtaa joka järveen, ohut pyyhe kulkee repussa. Pitkistä evästauoista nauttivalle valitsisin taittuvan istuinalustan.', ["esine"], 'Kurkaa ensin, löytyykö sama varuste jo repusta.'],
      ['Kuksa ja makkaratikku', 'Puukuppi ja kokoon taittuva tikku sopivat tutulle nuotiokaverille. Ehdota kortissa retkipäivää.', ["esine"], 'Kuksa pestään käsin ja kuivataan ilmavasti.'],
      ['Nitecore NU21 pimeälle polulle', 'Otsalamppu jättää kädet vapaiksi teltan pystytykseen. Se on mukava antaa iltaretken alussa, kun ensimmäiset tähdet jo näkyvät.', ["esine"], 'Tuotehinta 39,95 €. Tarkista saatavuus ja toimitusaika.', undefined, {label: 'Katso Akkukaupasta', sponsored: true, checked: true, url: 'https://deals.akkukauppa.com/c?c=4055&m=12&a=525413&r=valitsin-nu21&u=%2Fnitecore-nu21-ladattava-otsavalaisin-360lm.html'}, [39.95, 39.95]],
      ['Riippumatto päiväretkelle', 'Maton voi ripustaa taukopaikalle, kun mukana on leveät, puuta säästävät liinat.', ["esine"], 'Tarkista retkikohteen ohjeet ja liinojen mukanaolo.'],
      ['Fjällräven Skule 28 -päiväreppu', 'Pakkaa vihreään reppuun ensimmäisen retken eväät ja kartta. Pyydä saajaa valitsemaan reitti ja lupaa kantaa kahvit.', ["esine"], 'Hyvät olkaimet tuntuvat vasta, kun repussa on painoa. Käykää mieluiten sovittamassa.'],
      ['Kesäteltta tai kesämakuupussi', 'Kysy, haluaako saaja yöpyä kesällä teltassa vai kaipaako hän kevyempää makuupussia.', ["esine"], 'Tarkista makuupussin mukavuuslämpötila tai teltan pakkauspaino.']
    ]},
    ruoka: {audience:'ruoan ystävälle', items:[
      ['Kolme mausteseosta omissa purkeissa', 'Tee purkilliset esimerkiksi tacoille, uunijuureksille ja popcornille.', ["itse"], 'Kirjoita seokset ja mahdolliset allergeenit purkkien kylkiin.'],
      ['Aamupala leipomosta kahdelle', 'Hae tuoretta leipää, kaksi pullaa ja jotain hyvää leivän päälle.', ["syotava"], 'Anna leipomukset samana aamuna tai poimi pakastettava vaihtoehto.'],
      ['Chiliöljy tai erikoismauste', 'Rapearakenteinen chiliöljy sopii nuudeleille. Savustettu paprika tuo vaihtelua uuniperunoihin.', ["syotava"], 'Tulisuuden lisäksi ainesosilla on väliä. Chiliöljyssä voi olla seesamia tai pähkinää.'],
      ['Lähituottajan herkkukassi', 'Poimi samalta torilta jotain suolaista, makeaa ja yksi uusi maku.', ["syotava"], 'Kylmät tuotteet kannattaa antaa suoraan jääkaappiin.'],
      ['Keittokirja ja mauste ensimmäiseen reseptiin', 'Etsi saajan lempikeittiöstä kirja ja sujauta mukaan esimerkiksi sumakkipussi tai purkki misoa.', ["esine"], 'Ruokavalio ratkaisee, montako reseptiä kirjasta päätyy kokeiluun.'],
      ['Kokkausilta kotona', 'Kutsu ystävä tekemään tuorepastaa. Hanki ainekset etukäteen ja lupaa hoitaa tiskit. Se viimeinen kohta kannattaa kirjoittaa korttiinkin.', ["elamys"], 'Kysy ruokavalio ennen kauppareissua.'],
      ['Maisteluilta', 'Suklaata, juustoa vai kahvia? Valitse maistelu, jossa pääsee vertaamaan saman herkun eri laatuja. Tarkista, onko hinta yhdelle vai kahdelle.', ["elamys"], 'Vertaa, maksetaanko hinta yhdestä osallistujasta vai kahdesta.'],
      ['Illallinen ravintolassa', 'Valitse ravintola, jonka ruokalistasta saaja on jo puhunut. Lahjakortilla päivän voi sopia myöhemmin.', ["elamys"], 'Selvitä, kattaako summa ruoan lisäksi juomat tai mahdollisen maistelumenun.']
    ]},
    musiikki: {audience:'musiikin ystävälle', items:[
      ['Soittolista yhteisistä muistoista', 'Kokoa biisit yhteisiltä reissuilta ja kirjoita parin kappaleen kohdalle, mistä ne muistuttavat.', ["itse"], 'Jaa lista palvelussa, jota saaja käyttää.'],
      ['Käytetty levy', 'Etsi levykaupasta tutun artistin albumi, jota saajalla ei vielä ole.', ["esine"], 'Levysoittimen haltija voi haluta vinyylin. Tarkista formaatti ja levyn kunto.'],
      ['Keikkajuliste tai levypussi', 'Vanhan keikan juliste voi muistuttaa hyvästä illasta. Levypussille on käyttöä, jos levyjä tulee osteltua.', ["esine"], 'Mittaa juliste ennen kehyksen hankintaa.'],
      ['Kierros levykaupassa', 'Vie saaja levykauppaan ja tarjoa yksi levy hänen omalla valinnallaan.', ["elamys"], 'Tarkista, painottuuko liike esimerkiksi jazziin vai raskaampaan musiikkiin.'],
      ['Vinyylien puhdistussetti', 'Jos levyt keräävät pölyä, hiilikuituharja ja levyille tarkoitettu liina ovat hyvä alku.', ["esine"], 'Pelkkä harja riittää, jos saajalla on pesuvälineet jo kotona.'],
      ['Lippu suosikkiartistin keikalle', 'Piilota kuoreen kolme biisivihjettä ja sen illan päivämäärä, jolloin suosikki nousee lavalle.', ["elamys"], 'Nuoren kanssa katso keikan ikäraja ja sopikaa, kuka hakee kotiin.'],
      ['Kuulokkeet matkoille tai kotiin', 'Bussissa vastamelusta voi olla iloa. Kotisohvalla tärkeämpää on, että lempilevyn jaksaa kuunnella alusta loppuun kuulokkeet päässä.', ["esine"], 'Pyydä saajaa sovittamaan, jos malli painaa silmälaseja.'],
      ['Käytetty levysoitin tai festaripäivä', 'Katsokaa yhdessä käytetty soitin tai valitkaa festaripäivä, jolloin suosikkiartisti esiintyy.', ["esine","elamys"], 'Levysoitin voi tarvita erillisen vahvistimen tai kaiuttimet.']
    ]},
    kirjat: {audience:'lukijalle', items:[
      ['Kirja omalla omistuksella', 'Anna oma suosikkisi tai hyväkuntoinen löytö ja kirjoita mukaan, miksi ajattelit juuri saajaa.', ["esine"], 'Laita viesti irtokorttiin, jos vaihtaminen voi tulla kyseeseen.'],
      ['Kolme lukuvinkkiä ja oma kirjanmerkki', 'Leikkaa kartongista kirjanmerkki. Kirjoita toiselle puolelle kolme kirjavinkkiä ja toiselle, miksi ajattelit juuri häntä niitä lukiessasi.', ["itse"], 'Romaaneja kannattaa ehdottaa sen perusteella, mitä saaja lukee nyt.'],
      ['Uusi kirja saajan lempilajista', 'Etsi esimerkiksi dekkarien ystävälle uuden sarjan ensimmäinen osa.', ["esine"], 'Kirjasarjan jatko-osa sopii vain, jos aiemmat osat on luettu.'],
      ['Kirjakaupan lahjakortti', 'Kun lukijalla on aina kirja kesken etkä tiedä, mitkä hän on jo lukenut, anna hänen valita seuraava itse. Kirjoita korttiin yksi oma lukuvinkkisi.', ["kortti"], 'Saajan pitää päästä liikkeeseen tai voida käyttää korttia verkossa.'],
      ["Lukuvalo kirjan kummallekin sivulle", "Toinen haluaa nukkua ja toisella on enää yksi luku jäljellä. Kiinnitä valo kirjaan ja taivuta kumpikin lamppu oman sivunsa päälle.", ["esine"], "Kaksi erikseen suunnattavaa valoa. Mukana on kolme AAA-paristoa.", undefined, {
        label: "Katso lukuvalo – SmartaSaker", shop: "SmartaSaker", sponsored: true, checked: true, matchType: 'exact', checkedOn: '31.12.2026',
        url: "https://on.smartasaker.fi/t/t?a=1954033026&as=2135692721&t=2&tk=1&cupa_sku=13851&fid=2770&epi=lahjavalitsin&epi2=kirjat-4&url=https%3A%2F%2Fwww.smartasaker.fi%2Ffi%2Flukuvalo-kahdella-valaisimella"
      }, undefined, {price: 27.25, checked: '31.12.2026'}],
      ['Kirjailijailta kahdelle', 'Poimi kirjafestareilta haastattelu tai keskustelu, jonka aihe kiinnostaa teitä molempia.', ["elamys"], 'Osa tapahtumista vaatii ennakkoilmoittautumisen myös maksuttomiin tilaisuuksiin.'],
      ['Lahjakortti ääni- tai e-kirjoihin', 'Käytä saajan tuttua palvelua, jos hänellä on jo lukulaitteella oma kirjasto.', ["kortti"], 'Osa koodeista käy vain uusille tilaajille.'],
      ['Viikonloppu lukemiseen', 'Varaa yö rauhallisesta majapaikasta. Pakatkaa mukaan se paksu kirja, jonka aloittamiseen ei ole muka koskaan aikaa.', ["elamys"], 'Kysy vapaat päivät ennen sitovaa varausta.']
    ]},
    puutarha: {audience:'puutarhurille', items:[
      ['Siemenkirje ensi kevääksi', 'Jos sinulla on siemeniä kotona, jaa pari lajiketta pieniin paperipusseihin. Kirjoita päälle lajike ja kylvöaika.', ["itse"], 'Parvekkeelle sopivat eri kasvit kuin isolle kasvimaalle.'],
      ['Pistokas omasta kasvista', 'Juurruta pistokas valmiiksi ja laita purkkiin nimilappu sekä lyhyt kasteluohje.', ["esine"], 'Selvitä, sopiiko kasvi kotiin, jossa on kissa tai koira.'],
      ['Puutarhakäsineet tai siemenpussi', 'Liukaspintaisiin varsiin kannattaa valita pitävä hanska. Siemenet ovat helpompi ostos, jos koko on epäselvä.', ["esine"], 'Valitse siemenet kasvupaikan valon ja tilan mukaan.'],
      ['Saviruukun maalaus yhdessä', 'Kirjoita korttiin kutsu ruukkumaalausiltaan. Hanki kaksi ruukkua ja maalit ennen sovittua iltaa.', ["elamys"], 'Valitse ulkoruukkuun säänkestävä maali.'],
      ['Oksasakset', 'Valitse sakset niiden oksien mukaan, joita saaja yleensä leikkaa.', ["esine"], 'Kokeilkaa kahvan kokoa ja selvittäkää kätisyys.'],
      ['Kierros taimistolla', 'Käykää valitsemassa taimi yhdessä ja pysähtykää paluumatkalla kahville.', ["elamys"], 'Kasvin on mahduttava sekä kuljetukseen että saajan pihaan tai parvekkeelle.'],
      ['Istutuslaatikko', 'Mittaa parveke ennen ostoksia. Kapeassakin laatikossa kasvaa kesän mittaan monta nipullista basilikaa ja persiljaa.', ["esine"], 'Mittaa paikka ja selvitä, mihin kasteluvesi valuu.'],
      ['Puutarhakurssi tai käynti kasvihuoneella', 'Valitse aihe, jota saaja ei vielä tunne, tai käykää tutustumassa kasvihuoneiden kasveihin.', ["elamys"], 'Katso kurssin lähtötaso ennen ilmoittautumista.']
    ]},
    korut: {audience:'korujen ja kivien ystävälle', items:[
      ['Kiviretki rantaan', 'Menkää termarin kanssa etsimään rannan kiinnostavimmat kivet ja kuvatkaa löydöt.', ["elamys"], 'Suojelualueilla kiviä ei pidä ottaa mukaan.'],
      ['Mineraali tai pieni korurasia', 'Uusi kivinäyte sopii keräilijälle. Korurasian lokeroihin saa pienet sormukset erilleen.', ["esine"], 'Kysy, millaisia kiviä kokoelmasta vielä puuttuu.'],
      ['Kivinäyte tai pieni koru', 'Valitse näyte saajan lempimineraalista tai koru, jonka sävy sopii hänen käyttämiinsä koruihin.', ["esine"], 'Korussa metallilla ja mitalla on usein enemmän väliä kuin kiven värillä.'],
      ['Korvakorut paikalliselta tekijältä', 'Pyöreät ruskeat nappikorvakorut mahtuvat kortin sisään. Tee korttiin kaksi pientä reikää ja kiinnitä korut vierekkäin.', ["esine"], 'Tarkista korvareiät ja mahdollinen nikkeliallergia.'],
      ['Korurasia ja kaulakoru', 'Pieni matkarasia pitää ketjun erillään muista koruista. Lisää ketju saajan tavallisimmin käyttämässä metallissa.', ["esine"], 'Mittaa tutun kaulakorun pituus, jos vain voit.'],
      ['Kivien tunnistusta tai korupaja', 'Kurssilla voi oppia tunnistamaan omia löytöjä. Korupajasta voi puolestaan saada mukaan itse tehdyn korun.', ["elamys"], 'Katso materiaalimaksut ja ikäraja.'],
      ['Hopeakoru paikalliselta tekijältä', 'Katso tekijän mallistosta muoto, jota saaja voisi käyttää arkenakin.', ["esine"], 'Tarkista palautusehdot ja ketjun pituus.'],
      ['Tilauksesta tehty pieni hopeakoru', 'Kysy paikalliselta tekijältä, saisiko saajan suosikkimuodosta esimerkiksi pienen riipuksen.', ["esine"], 'Pyydä hinta materiaaleineen etukäteen. Tilauksesta tehtyä korua voi olla vaikea vaihtaa.']
    ]},
    pelaaminen: {audience:'pelaajalle', items:[
      ['Kutsu kaksinpeliin', 'Varaa ilta yhteiselle pelille ja tartu toiseen ohjaimeen. Saaja valitsee kentän, sinä tuot naposteltavat.', ["itse"], 'Valitse peli, jota voitte jo pelata samoilla laitteilla.'],
      ['Pieni pelisaldo', 'Anna pieni summa peliin, jonka hän avaa aina ensimmäisenä. Kysy pelaajalta kaupan nimi ennen kuin haet koodin.', ["kortti"], 'Koodin alueen on vastattava pelitilin maata.'],
      ['Peli alennuksesta omalle konsolille', 'Kysy pelikaverilta, mikä peli on jäänyt ostamatta. Jos ostat pelin levyllä, tarkista konsolin malli ja varmista, että siinä on levyasema.', ["esine"], 'Levy ei käy konsoliin, jossa ei ole levyasemaa. Tarkista myös ikäraja.'],
      ['Pelilahjakortti', 'Onko toivelistalla peli, jonka julkaisua hän laskee päivissä? Anna osa hinnasta sen pelikaupan lahjakortilla, josta hän aikoo ostaa pelin.', ["kortti"], 'Pyydä kaupan nimi ja pelitilin maa. Pelkkä konsolin nimi ei aina riitä.'],
      ['Langaton Logitech G305 -pelihiiri', 'Jos vanha hiiri tekee yhdestä klikkauksesta kaksi, vaihdolle on hyvä syy. Vertaa valkoisen G305:n kokoa pelaajan nykyiseen hiireen.', ["esine"], 'Kysy, käyttääkö hän mieluummin johdollista vai langatonta hiirtä.'],
      ['Mikilliset pelikuulokkeet', 'Kysy, tarvitseeko saaja kuulokkeet etäpeleihin vai haluaako hän vain kuulla äänen tarkemmin.', ["esine"], 'Kaikki langattomat mallit eivät kytkeydy kaikkiin konsoleihin.'],
      ['Mekaaninen näppäimistö', 'Mieti, käyttääkö saaja numeronäppäimistöä ja tykkääkö hän hiljaisista vai naksuvista näppäimistä.', ["esine"], 'Tarkista pohjoismainen näppäinasettelu.'],
      ['Ensimmäinen kierros VR-pelihallissa', 'Anna kokeiluvuoro ja lupaa lähteä mukaan. Saaja päättää, ratkotaanko arvoitusta vai kisataanko kierrosajasta.', ["elamys"], 'Kysy pelihallista ikäraja ja kahden pelaajan hinta.']
    ]},
    liikunta: {audience:'liikkujalle', items:[
      ['Uusi lenkkireitti ja kahvit', 'Merkitse karttaan lenkki ja paikka, jossa tarjoat kahvit sen päätteeksi.', ["itse"], 'Pidä reitti sen mittaisena, että saaja lähtee mielellään mukaan.'],
      ['Treenipyyhe tai juoksuvyö', 'Pieni nopeasti kuivuva pyyhe kulkee salikassissa. Juoksuvyö vapauttaa kädet puhelimesta.', ["esine"], 'Puhelimen pitää mahtua vyöhön kuorineen.'],
      ['Juomapullo tai treenisukat', 'Valitse pullo, jonka saaja saa auki yhdellä kädellä, tai sukat hänen lajiinsa.', ["esine"], 'Sukkien ulkonäkö on sivuseikka, jos ne hiertävät kengässä.'],
      ['Kiipeily- tai padelkokeilu', 'Kutsu saaja kokeilemaan lajia, josta olette joskus puhuneet.', ["elamys"], 'Ottakaa selvää vuokravälineistä ja siitä, tarvitaanko opastusta tai lisää pelaajia.'],
      ['Hierontapallo tai treenikuminauha', 'Valitse väline sen mukaan, käyttääkö saaja mieluummin rullaa, palloa vai vastuskuminauhaa.', ["esine"], 'Kysy ensin, mitä hän ylipäänsä haluaisi käyttää.'],
      ['Urheiluhieronta tai lajikokeilu', 'Hoito sopii sille, joka käy hieronnassa muutenkin. Lajikokeilu on parempi yhteiseen tekemiseen.', ["elamys"], 'Anna saajan päättää hoidon ajankohta ja laji.'],
      ['Urheilukello tai treenikengät', 'Kysykää, puuttuuko kellosta jokin tietty ominaisuus vai onko isoin tarve uusille kengille.', ["esine"], 'Kenkiä kannattaa sovittaa treenisukilla.'],
      ['Valmennuskerta tai viikonloppukurssi', 'Tunnilla voi kysyä yhdestä asiasta, johon oma harjoittelu on jumittanut.', ["elamys"], 'Sopikaa kouluttajan tyyli ja ajankohta saajan kanssa.']
    ]},
    kahvi: {audience:'kahvin ja teen ystävälle', items:[
      ['Teemaistelu kotona', 'Valitse yhtä mustaa ja yhtä vihreää teetä sekä rooibosta. Kirjoita purkkien kylkeen haudutusajat ja sopikaa maisteluilta.', ["syotava"], 'Kysy, haluaako saaja kofeiinitonta.'],
      ['Kahvipussi pienpaahtimosta', 'Kerro paahtimolla, miten saaja keittää kahvinsa ja juoko hän sen mustana vai maidolla.', ["syotava"], 'Ilman myllyä pavut kannattaa pyytää valmiiksi jauhettuina.'],
      ['Aamiaisretki lempikahvilaan', 'Jos viikon paras hetki on pitkä aamiainen, sovi aamu valmiiksi ja tarjoa kahvi tai tee sekä saajan lempileivonnainen.', ["elamys"], 'Varmista kahvilan aukiolo, jos lupaat tietyn aamun.'],
      ['Käsimylly tai teenhaudutin', 'Käsimyllystä on iloa sille, joka ostaa kokonaisia papuja. Irtoteen ystävälle valitse väljä haudutin, jossa lehdet pääsevät avautumaan.', ["esine"], 'Espressolle tarvitaan hienompaan jauhatukseen yltävä mylly.'],
      ['Maidonvaahdotin ja kahvipavut', 'Pakkaa vaahdotin ja pussillinen papuja samaan pakettiin. Kirjoita korttiin, miten teet hänen lempikahvinsa.', ["esine"], 'Katso, toimiiko vaahdotin hänen käyttämällään maidolla tai kaurajuomalla.'],
      ['Kahviraati kavereille', 'Kutsu kaverit kahville ja kata pöytään useampi paahto numeroiduissa kannuissa. Kerätkää äänet ennen kuin paljastat, mitä kukin joi.', ["syotava"], 'Jauhata pussit samalle karkeudelle, jos käytätte samaa keitintä.'],
      ['Vedenkeitin tai kahvimylly', 'Lämpötilasäädöstä on iloa erilaisia teelaatuja juovalle. Myllyssä tärkeämpää on tasainen jauhatus.', ["esine"], 'Kysy, mitä nykyisestä laitteesta puuttuu.'],
      ['Kahvikurssi tai osuus espressokoneeseen', 'Valitse kurssi, jossa pääsee säätämään espressoa ja vaahdottamaan maitoa, tai kootkaa porukalla saajan toivoma kone.', ["elamys"], 'Espressokone tarvitsee pöytätilaa, huoltoa ja usein erillisen myllyn.']
    ]},
    vaatteet: {audience:'vaatteista pitävälle', items:[
      ['Kirppariasuste', 'Huivi, metallinen pinssi tai hyväkuntoinen nahkavyö löytyy usein käytettynä.', ["esine"], 'Tarkista solki, tahrat ja kuidut ennen ostoa.'],
      ['Kuviolliset sukat tai pipo', 'Poimi jokin väri, jota saaja käyttää takissa tai kengissäkin.', ["esine"], 'Sukissa koko on tärkeämpi kuin kuvio.'],
      ['Huivi tai vyö', 'Villahuivi sopii talvitakin pariksi. Vyön voi valita saajan käyttämien kenkien sävyssä.', ["esine"], 'Jos vyön mitta ei ole tiedossa, huivin valitseminen on helpompaa.'],
      ['Merinopipo tai pieni lompakko', 'Pehmeä pipo on hyvä ulkoilijalle. Pieni lompakko sopii, jos saaja kantaa lähinnä kortteja.', ["esine"], 'Tarkista, mahtuuko pipo kypärän alle tai kortit lompakkoon.'],
      ['Villapaita tai yöasu', 'Kurkkaa saajan vaatteista koko ja tunnustele, millaisia materiaaleja hän käyttää.', ["esine"], 'Villa voi tuntua herkällä iholla kutittavalta.'],
      ['Ostoskierros yhdessä', 'Anna saajalle budjetti, käykää yhdessä liikkeessä ja pysähtykää välissä kahville.', ["elamys"], 'Anna saajan valita liikkeet ja päivä.'],
      ['Finlaysonin Pupu ja kettu -kangaskassi', 'Pakkaa mustavalkoiseen kassiin kutsu kirppiskierrokselle. Ystäväsi saa päättää ensimmäisen pysähdyksen, sinä tarjoat pullakahvit.', ["esine"], 'Kassin voi antaa lahjapaperin sijaan.'],
      ['Laadukas käytetty takki', 'Etsikää yhdessä hyväkuntoinen takki, jollaisesta saaja on puhunut. Varatkaa palautukselle tai sovittamiselle aikaa.', ["esine"], 'Tarkista vuori, vetoketju ja mitat ennen ostoa.']
    ]},
    kauneus: {audience:'kauneudesta kiinnostuneelle', items:[
      ['Oma ilta ilman menoja', 'Anna kutsu kotikylpylään. Laita lempimusiikki soimaan, hauduta teetä ja tarjoa jalkakylpy. Sinä hoidat loppusiivouksen.', ["itse"], 'Uutta tuotetta ei tarvitse kokeilla, jos iho reagoi helposti.'],
      ['Käsivoide tai kasvonaamio', 'Monelle paras käsivoide on se, jonka tuoksun ja tuntuman hän tuntee jo.', ["esine"], 'Hajusteeton vaihtoehto on hyvä, jos tuoksumieltymys on epäselvä.'],
      ['Korealaisen kosmetiikan kasvonaamiot', 'Valitse pari erilaista naamiota sille, joka mielellään kokeilee uusia ihonhoitotuotteita.', ["esine"], 'Herkälle iholle sopii paremmin jo käytössä oleva tuote.'],
      ['Kynttilä ja käsivoide', 'Yhdistä mietotuoksuinen kynttilä ja saajan suosikkivoide.', ["esine"], 'Jos saaja ei käytä tuoksuja kotona, ota tuoksuton kynttilä.'],
      ['Varapakkaus suosikkituotetta', 'Katso kylpyhuoneen hyllyltä, mikä purkki loppuu aina ensimmäisenä.', ["esine"], 'Saman sarjan lähes samanlaiset pakkaukset voivat sisältää eri tuotteita.'],
      ['Lahjakortti kasvohoitoon', 'Etsi hoitola, johon saajan on helppo päästä. Jos ilta-ajat ovat hänelle tärkeitä, tarkista ne jo ennen ostoa.', ["elamys"], 'Hoitolan pitää tarjota kortilla myös saajalle sopivia aikoja.'],
      ['Toivottu hiustenmuotoilija', 'Kuumailmaharja vai kiharrin? Pyydä saajaa näyttämään, millä hän tekisi mieluiten arkikampauksensa. Tarkista myös harjan tai kihartimen paksuus.', ["esine"], 'Tarkista toivottu laite ja muotoilutapa ennen ostoa.'],
      ['Kylpyläpäivä tai hoito kahdelle', 'Yhdistä hoito ja rauhallinen lounas tai varaa pelkkä kylpyläkäynti.', ["elamys"], 'Selvitä, sisältyykö kylpylän pääsymaksu hoidon hintaan.']
    ]},
    lautapelit: {audience:'lautapelaajalle', items:[
      ['Kutsu pelipäivään', 'Pyydä porukka koolle ja lupaa hoitaa pöytä, naposteltavat ja ensimmäinen peli.', ["itse"], 'Kysy osallistujilta pari sopivaa päivää ennen kutsun kirjoittamista.'],
      ['Pieni kortti- tai seurapeli', 'Matkalle sopii peli, joka mahtuu taskuun ja jonka säännöt voi kertoa ääneen minuutissa.', ["esine"], 'Katso pelaajien määrä ja korttien kieli.'],
      ['Käytetty lautapeli', 'Kysy myyjältä, ovatko säännöt ja kaikki nappulat mukana.', ["esine"], 'Varaosat voivat olla hankalia löytää, jos peliä ei enää valmisteta.'],
      ['Bluffipeli pokerinaamalle', 'Jos porukassa on joku, joka väittää kirkkain silmin ihan mitä vain, anna peli, jossa siitä saa pisteitä.', ["esine"], 'Valitse peli tavallisen peli-illan väkimäärän mukaan.'],
      ['Lisäosa peliin, jota pelataan usein', 'Valitse lisäosa sen perusteella, haluaako porukka lisää pelaajia, uusia tehtäviä vai vaihtelua vanhoihin sääntöihin.', ["esine"], 'Lisäosa ja peruspeli pitää olla samaa versiota.'],
      ['Pakohuone porukalle', 'Anna porukalle arvoituskutsu ja valitse huone, joka sopii ensikertalaisillekin.', ["elamys"], 'Tarkista vähimmäispelaajamäärä ja huoneen kieli.'],
      ['Pelimatto korttipöytään', 'Kokeile nostaa kortti sileältä ruokapöydältä. Pehmeällä matolla kynnen saa sen alle paljon helpommin.', ["esine"], 'Mittaa pelipöytä ennen maton ostamista.'],
      ['Lautapeliviikonloppu ja osuus majoitukseen', 'Tarjoa saajalle hänen osuutensa mökistä tai hotellista ja valitse mukaan yksi peli, jota ette ole vielä pelanneet.', ["elamys"], 'Majoitus kannattaa varata vasta, kun porukan aikataulu on selvillä.']
    ]},
    koti: {audience:'kotiin', items:[
      ['Sisustuslöytö kirpparilta', 'Etsi esimerkiksi pieni vaasi tai kulho, joka sopii saajan kotiin.', ["esine"], 'Vältä isoa koristetta, jolle ei ole tiedossa paikkaa.'],
      ['Keittiöpyyhe tai kynttilänjalka', 'Katso saajan astioista tai tekstiileistä väri, joka toistuu kodissa.', ["esine"], 'Kynttilänjalan aukko ja saajan kynttilät eivät aina ole samaa kokoa.'],
      ['Viherkasvi tai muki', 'Kasvifani voi ilahtua pienestä taimesta. Mukin on hyvä tuntua mukavalta kädessä.', ["esine"], 'Lemmikkikotiin kasvi pitää valita eri perustein kuin kasvitonta kotia sisustavalle.'],
      ['Paikallisen keraamikon muki', 'Poimi muki, josta saaja voisi juoda aamukahvinsa joka päivä.', ["esine"], 'Katso tilavuus ja konepesunkesto, jos muki tulee kovaan käyttöön.'],
      ['Viltti tai tarjoilulauta', 'Viltti sopii sohvalle. Tarjoilulautaa tulee käytettyä, jos saaja kattaa usein naposteltavaa.', ["esine"], 'Suuri lauta tarvitsee kaapissa enemmän tilaa kuin kuvista arvaa.'],
      ['Keramiikkapaja kahdelle', 'Varatkaa yhteinen paja ja tehkää kumpikin oma muki tai maljakko.', ["elamys"], 'Kysy, kuuluvatko lasitus ja poltto hintaan ja milloin työt saa kotiin.'],
      ['Pieni valaisin tai taidevedos', 'Valitkaa yhdessä paikka valaisimelle tai seinä vedokselle.', ["esine"], 'Tarkista ripustustapa ja valaisimen liitäntä ennen ostoa.'],
      ['Taide-esine tai sisustusneuvonta', 'Valitkaa yhdessä tekijä tai suunnittelija, jonka työstä saaja pitää.', ["esine","elamys"], 'Kysy ensin, kaipaisiko hän taidetta vai apua jonkin tietyn huoneen kanssa.']
    ]},
    lemmikit: {audience:'lemmikinomistajalle', items:[
      ['Koiran lempiherkku', 'Kysy omistajalta, minkä pussin rapina saa koiran juoksemaan keittiöön. Kirjoita koiran nimi pakettiin ja anna se omistajan avattavaksi.', ["syotava"], 'Uusi maku ei ole hyvä yllätys, jos eläin noudattaa erityisruokavaliota.'],
      ['Oma nimikyltti lemmikille', 'Kirjoita lemmikin nimi puulevylle maalikynällä. Piirrä viereen tuttu tuntomerkki, vaikka se toinen korva, joka aina lerpattaa.', ["itse"], 'Ripusta kyltti lemmikin ulottumattomiin.'],
      ['Koirametsä tai käynti kissakahvilassa', 'Varaa metsävuoro koiralle, joka nauttii vapaana juoksemisesta, tai vie kissafani kahville.', ["elamys"], 'Kissakahvilaan ei yleensä viedä omaa lemmikkiä. Katso paikan säännöt.'],
      ['Muki tai avaimenperä lemmikin kuvalla', 'Jos saaja näyttää mielellään kuvia lemmikistään, poimi hänen suosikkiotoksensa. Lähikuva, jossa silmät erottuvat, toimii myös pienessä avaimenperässä.', ["esine"], 'Pienessä tuotteessa kaukaa otettu kuva jää helposti epäselväksi.'],
      ['Talutin tai aktivointilelu', 'Taluttimen pitää istua omistajan käteen. Aktivointilelu valitaan eläimen koon ja leikkitavan mukaan.', ["esine"], 'Kysy omistajalta, minkälaisia välineitä he käyttävät jo.'],
      ['Kuvaushetki lemmikille', 'Missä lemmikki unohtaa kameran? Ehdota kuvaajalle tuttua puistoa tai kotisohvaa ja varaa lempilelu mukaan.', ["elamys"], 'Pitäkää taukoja ja antakaa omistajan päättää, milloin kuvaus lopetetaan.'],
      ['Peti tai ulkoiluvaruste lemmikille', 'Tarkkaile, nukkuuko eläin kerällä vai pitkällään. Se auttaa pedin valinnassa.', ["esine"], 'Valjaat on syytä sovittaa ja mitata eläimen päällä.'],
      ['Yö Naantalissa lemmikin kanssa', 'Anna ystävälle ja hänen lemmikilleen yhteinen yö Naantalin Kylpylässä. Kysy lemmikkihuonetta jo varatessa. Lahjakortilla maksettaessa lemmikkimaksu veloitetaan erikseen.', ["elamys"], 'Kysy huoneen lemmikkiehdoista ennen varausta.']
    ]},
    elamykset: {audience:'elämysten ystävälle', items:[
      ['Auringonlasku ja retkieväät', 'Etsi länteen avautuva paikka ja vie termari mukaan. Reittiin ei tarvitse kulua koko iltaa.', ["elamys"], 'Katso, pääseekö pimeällä takaisin turvallisesti.'],
      ['Lippu yhteen tarkoin valittuun näyttelyyn', 'Poimi näyttely, josta hän on puhunut, ja sujauta kuoreen kuva yhdestä teoksesta. Saako vihjeestä selvää ennen kuin kuori aukeaa?', ["elamys"], 'Katso näyttelyn viimeinen päivä, jotta käynnille jää aikaa.'],
      ['Minigolfkierros ja revanssi', 'Haasta kaveri minigolfiin. Piirrä korttiin tulostaulu ja jätä viimeiselle väylälle tilaa selityksille.', ["elamys"], 'Katso kierroksen hinta molemmille ja radan aukiolo.'],
      ['Sunnuntaibrunssi kahdelle', 'Anna sunnuntaiaamu, jolloin kumpikaan ei keitä kahvia. Valitse paikka, jonka aamiaiselle hän on halunnut mennä.', ["elamys"], 'Katso kahden brunssin hinta ennen kuin lupaat tarjota molemmat.'],
      ['Tuorepastakurssi', 'Pastasta innostuneelle yksi ilta taikinan ja kaulimen ääressä. Pyydä jälkikäteen kutsu ensimmäiselle koti-illalliselle.', ["elamys"], 'Katso, kuuluvatko raaka-aineet kurssimaksuun.'],
      ['Ilta teatterissa', 'Tutki lähiteatterin ohjelmaa ja poimi näytelmä saajan maun mukaan.', ["elamys"], 'Varmista päivä ja paluukyyti ennen ostamista.'],
      ['Lasinpuhalluskokeilu kahdelle', 'Minkä värisen lasiesineen tekisitte yhdessä? Lahjaan kuuluu yksi yhteinen työ. Sopikaa pajan kanssa, milloin sen voi noutaa.', ["elamys"], 'Tarkista paikkojen määrä, ikäraja ja valmiiden töiden nouto.'],
      ['Hotelliyö omassa kaupungissa', 'Yhdenkin yön voi käyttää niin, että kävelette illalliselle ja nukutte aamulla pitkään.', ["elamys"], 'Kysy sopiva yö ja tarkista, kuuluuko aamiainen hintaan.']
    ]},
    kalastus: {audience:'kalastajalle', items:[
      ['Oman järven kalabingo', 'Piirrä korttiin kuusi tuttua kalaa ja jätä viereen tila päivälle ja saalispaikalle. Ensimmäinen rasti haetaan yhteiseltä reissulta.', ["itse"], 'Suojaa kortti vedeltä pienellä suljettavalla pussilla.'],
      ['Eväät kalaretkelle', 'Pakkaa kaksi sämpylää, termarillinen kuumaa ja pussillinen hänen lempikarkkejaan. Ensimmäiset eväät saa syödä jo ennen ensimmäistä heittoa.', ["syotava"], 'Valitse mukaan sellaista syötävää, joka säilyy retken ajan.'],
      ['Varaviehe sen kadonneen tilalle', 'Kysy kalakaverilta, mikä uistin jäi viimeksi pohjaan. Samanvärinen ja samanpainoinen korvaaja on pieni lahja, jonka tarinan saaja tuntee.', ["esine"], 'Jos nimi on unohtunut, näytä liikkeessä kuvaa tutusta uistimesta.'],
      ['Oma rasia mökkirannan uistimille', 'Kun lusikat ja lipat ovat samassa taskussa, ensimmäinen vartti menee koukkujen irrotteluun. Pieni lokerikko kulkee rantaan vavan mukana.', ["esine"], 'Mittaa pisin uistin: sen pitäisi mahtua lokeroon koukkuineen.'],
      ['Kelluva haavi rantakalastukseen', 'Kun ahven käy pinnassa, lyhyestä haavista saa otteen yhdellä kädellä. Kumihavas säästää hermoja, jos viehe tarttuu verkkoon.', ["esine"], 'Kokeile kahvan pituutta sen mukaan, haavitaanko laiturilta vai rannasta.'],
      ['Kalastuskaupan lahjakortti', 'Valitse liike, josta saaja yleensä ostaa välineensä tai jossa on hänen lajinsa tarvikkeita.', ["kortti"], 'Selvitä, saako kortin käytettyä myös verkkokaupassa.'],
      ['Säänkestävä kalastustakki tai välikerros', 'Tuulta pitävä takki sopii veneeseen. Lämmin välikerros on parempi, jos päällivaatteet ovat jo kunnossa.', ["esine"], 'Sovittakaa tarvittaessa takkia niiden kerrosten päälle, joita saaja käyttää vesillä.'],
      ['Paikka opastetulla kalastusretkellä', 'Etsi ryhmäretki oppaalta, joka tuntee sen lajin tai veden, jota saaja haluaa kokeilla.', ["elamys"], 'Pyydä erittely yhden hengen hinnasta, luvista, välineistä ja sääperuutuksesta.']
    ]},
    askartelu: {audience:'käsityöharrastajalle', items:[
      ['Pieni korttipaja kotipöydälle', 'Leikkaa kartongista erivärisiä korttipohjia. Lisää mukaan pari kirjekuorta ja oma mallikortti, johon olet kirjoittanut saajalle terveiset.', ["itse"], 'Katso ohjeesta välineet, joita saajalla ei välttämättä ole.'],
      ['Erikoiskynät tai paperia', 'Jos luonnoskirja kulkee mukana kaikkialle, täydennä sitä paperilla tai kynällä, joka sopii saajan omaan piirrostapaan.', ["esine"], 'Kysy, piirtääkö hän esimerkiksi musteella, värikynillä vai tusseilla.'],
      ['Neulelankaa tai maalitarvikkeita', 'Ota malliksi saajan tuttu lanka tai maalimerkki, jos hankinta täydentää kesken olevaa työtä.', ["esine"], 'Langassa myös värjäyserä voi ratkaista, osuuko sävy kohdalleen.'],
      ['Kirjonta- tai savipaketti', 'Valitse yksi valmis ohje, josta saa lyhyessä ajassa käyttöön kirjanmerkin, pienen kuvan tai kulhon.', ["esine"], 'Tarkista, että pakkauksessa on neula, työkalut tai muut ohjeessa vaaditut välineet.'],
      ['Sakset tai siveltimiä', 'Kangassaksia arvostaa ompelija. Vesiväreille ja öljyväreille taas kannattaa valita eri siveltimet.', ["esine"], 'Tarkista saksien kätisyys tai siveltimen käyttötarkoitus.'],
      ['Keramiikka- tai kirjontakurssi', 'Valitkaa erikoistekniikka, jota kumpikaan ei ole kokeillut tai jonka perusteet saaja haluaa oppia.', ["elamys"], 'Erittele osallistumismaksu ja mahdolliset materiaalit.'],
      ['Uusi väline ompeluun tai piirtämiseen', 'Kysy, kaipaako saaja esimerkiksi leikkuualustaa, valopöytää tai tuttua välinekokoaan.', ["esine"], 'Jos saajalla on valmis työkalusarja, selvitä yhteensopivuus.'],
      ['Käsityöpaja tai osuus ompelukoneeseen', 'Valitse paja, jossa saaja pääsee kokeilemaan uutta tekniikkaa, tai osallistukaa porukalla toivotun ompelukoneen hankintaan.', ["elamys"], 'Tarkista, kuuluvatko pajan materiaalit hintaan.']
    ]}
  };
  const wildcard = [
    [
      ['Kirje kolmesta yhteisestä muistosta', 'Missä tapasitte? Mikä teitä vieläkin naurattaa? Milloin hän auttoi sinua? Kirjoita jokaisesta muistosta muutama rivi.', ["itse"], 'Yksi tarkka muisto kertoo usein enemmän kuin pitkä lista kiitoksia.'],
      ['Kävely ja termarikahvit', 'Valitse reitti, jolta löytyy paikka istua, ja pakkaa eväät molemmille.', ["elamys"], 'Tasainen reitti käy paremmin, jos kävely on saajalle raskasta.'],
      ['Lempikarkki ja oma vitsi', 'Teippaa karkkipussiin lappu, jossa sanot jotain, minkä vain te kaksi ymmärrätte.', ["syotava"], 'Valitse tuttu herkku, jos saajalla on ruokarajoitteita.'],
      ['Kolme tuntia apua', 'Tarjoudu esimerkiksi kokoamaan hylly tai auttamaan pihatöissä. Ehdota kalenterista aikaa valmiiksi.', ["aineeton"], 'Lupaa työ, jonka osaat ja ehdit tehdä.'],
      ['Kolmen rastin kotiaarrejahti', 'Piilota ensimmäinen vihje sukkalaatikkoon ja johdata etsijä kahden muun rastin kautta lempiherkun luo.', ["itse"], 'Sovita vihjeet osallistujan ikään ja jätä vaaralliset piilot pois.'],
      ['Peli-ilta kirjaston pelillä', 'Valitse kirjastosta peli, jota kumpikaan ei ole kokeillut. Opettele säännöt etukäteen, niin pääsette suoraan asiaan.', ["elamys"], 'Katso ensin pelaajamäärä ja saatavuus, sillä kaikkialla ei ole lautapelejä.'],
      ['Yhteinen valokuva-arkiston ilta', 'Kerää valmiiksi vanhat kuvat ja poimikaa yhdessä ne, joita ette halua hukata.', ["aineeton"], 'Sopikaa, mitä saa kopioida tai jakaa eteenpäin.'],
      ['Oman keittiön pikkuleipäpurkki', 'Leivo pellillinen saajan lempikeksejä. Sido purkin kylkeen resepti ja merkitse mukaan leivontapäivä.', ["syotava","itse"], 'Merkitse ainekset, jos saajan täytyy välttää tiettyjä ruokia.']
    ],
    [
      ['Paperikuva yhteisestä hetkestä', 'Tulosta kuva ja kirjoita kääntöpuolelle, missä se otettiin ja mitä siitä päivästä muistat.', ["itse"], 'Valitse kuva, jonka saaja itsekin haluaisi pitää.'],
      ['Pussi saajan lempiherkkuja', 'Mitä hän hamstraa leffailtaan? Sujauta pussiin vanha suosikki, jotain uutta maistettavaa ja ehdotus seuraavaksi elokuvaksi.', ["syotava"], 'Älä arvaa allergeeneja, jos et tunne saajan ruokavaliota.'],
      ['Aamupala valmiina pöydässä', 'Anna hänen nukkua pitkään. Nosta pöytään tuoreet sämpylät ja lempilehti. Keitä kahvi vasta, kun makuuhuoneesta kuuluu elonmerkkejä.', ["elamys"], 'Anna saajan päättää aamu, jos hänen kalenterinsa on täynnä.'],
      ['Antikvariaattikierros ja kirjalöytö', 'Käykää parissa antikvariaatissa ja maksa kirja, jonka saaja löytää.', ["elamys"], 'Valitse liikkeet, joihin pääsee helposti ja joissa on saajalle tuttua lukukieltä.'],
      ['Sushi Go! -korttipeli', 'Valitse yksi kortti ja anna loput vieruskaverille. Ehtiikö toinen napata viimeisen vanukkaan? Pöytään mahtuu 2–5 pelaajaa.', ["esine"], 'Tarkista korttien kieli ja erän pituus.'],
      ['Omatoiminen saunakierros', 'Valitse yleinen sauna, jossa ette ole käyneet, ja tarjoa jälkikäteen lämmin juoma.', ["elamys"], 'Katso, maksetaanko hinta yhdeltä vai kahdelta ja pitääkö vuoro varata.'],
      ['Oma pieni reseptivihko', 'Hanki vihko ja täytä ensimmäinen aukeama kahdella ruoalla, joita olette syöneet yhdessä.', ["esine","itse"], 'Jätä loput sivut tyhjiksi saajan omille resepteille.'],
      ['Lähileipomon lahjakortti', 'Sopii saajalle, joka pysähtyy leipomossa muutenkin. Kirjoita korttiin oma pullavinkkisi.', ["kortti"], 'Tarkista, tarjoaako leipomo sähköistä korttia ja kuinka kauan se on voimassa.']
    ],
    [
      ['Harrastusliikkeen lahjakortti ja herkku', 'Anna 40 euron kortti liikkeeseen, jossa saaja oikeasti käy. Käytä enintään yhdeksän euroa hänen lempiherkkuunsa.', ["kortti"], 'Suosi sähköistä lahjakorttia ja hae herkku samalla kauppareissulla. Tarkista, käykö kortti verkkokaupassa.', undefined, undefined, [40, 49]],
      ['Retki paikkaan, jossa ette ole käyneet', 'Valitse reitti, järjestä kyyti ja tuo eväät. Saaja saa vain tulla mukaan.', ["elamys"], 'Jos sää vaihtuu, sopikaa myös sisätiloissa onnistuva varasuunnitelma.'],
      ['Liput paikalliseen tapahtumaan', 'Onko hän lähettänyt sinulle linkin keikkaan tai puhunut tulevasta paikallispelistä? Siinä on lahjatoive valmiina.', ["elamys"], 'Jos kalenteri on vielä auki, sopikaa päivä yhdessä.'],
      ['Ramenilta kahdelle kotona', 'Keitä liemi valmiiksi ja nosta pöytään nuudelit, rapea tofu tai kana ja kulhollinen kasviksia. Kootkaa annokset yhdessä ja jätä tiskit itsellesi.', ["elamys"], 'Hae ainekset ruokakaupasta ja anna kortissa menu ja kaksi iltaehdotusta.', undefined, undefined, [36, 46]],
      ['Astian maalaus kahdelle', 'Valitkaa kumpikin valmis astia ja maalatkaa kuviot studiolla.', ["elamys"], 'Erittele kahden astiat, maalausaika ja poltto ennen varausta.'],
      ['Kuva-albumi yhdestä reissusta', 'Tulosta matkan parhaat kuvat. Kirjoita ensimmäisen viereen, minne teidän piti mennä, ja seuraavan viereen, mihin lopulta päädyitte.', ["esine", "itse"], 'Jos lahja tarvitaan tänään, selvitä tulostuspaikka tai käytä valmista albumia ja irtokuvia.'],
      ['Juustotiskin maistelulauta', 'Pyydä juustotiskiltä kolme erilaista juustoa ja ota mukaan yksi hyvä hillo.', ["syotava"], 'Kysy makumieltymykset ja pidä kylmäketju kunnossa.'],
      ['Lahja vaatehuollosta', 'Tarjoudu viemään lempivaate korjattavaksi tai kengät suutarille.', ["aineeton"], 'Sovi omistajan kanssa, mitä saa muuttaa, ja kysy hinta etukäteen.']
    ],
    [
      ['Päivä, jonka ohjelma on yllätys', 'Rakenna päivä kahden saajalle mieluisan asian ympärille ja jätä väliin tyhjää aikaa.', ["elamys"], 'Varmista päivä etukäteen, vaikka paikat jäisivät yllätykseksi.'],
      ['Miniloma kahdelle', 'Valitse kaupunki, jonka läpi yleensä vain ajatte. Vietä siellä saajan kanssa yksi yö ja etsi aamulla kaikessa rauhassa hyvä aamiaispaikka.', ["elamys"], 'Laske yhteen majoitus, matkat ja mahdollinen aamiainen.'],
      ['Lahjakortti elämykseen', 'Minkä jutun hän on aina halunnut kokeilla? Kirjoita se korttiin ja ehdota kahta päivää, jolloin pääsisit mukaan.', ["kortti"], 'Katso, kattaako summa koko kokeilun vai jääkö saajalle maksettavaa.'],
      ['Liput ja illallinen samana iltana', 'Varaa pöytä kävelymatkan päästä keikkapaikasta. Jätä sen verran aikaa, että ehditte syödä jälkiruoankin.', ["elamys"], 'Laske molemmat liput, ruokailu ja matkat samaan budjettiin.'],
      ['Museokortti lahjaksi', 'Sopii sille, joka jää näyttelyissä lukemaan kaikki seinätekstit. Voitte sopia heti ensimmäisen museokäynnin.', ["kortti"], 'Jos kortti on jo käytössä, lahjakortilla voi jatkaa voimassaoloa.'],
      ['Ohjattu melontaretki kahdelle', 'Valitkaa tyyni järvi tai helppo saaristoreitti, joka sopii myös aloittelijalle.', ["elamys"], 'Varmista, kattaako ilmoitettu hinta kaksi paikkaa ja varusteet.'],
      ['Kunnostettu levysoitin yhteislahjaksi', 'Etsikää käytetty soitin liikkeestä, joka on tarkistanut sen toiminnan. Lisää mukaan yksi hyvä levy.', ["esine"], 'Tarkista, onko saajalla sopiva vahvistin ja kaiuttimet.'],
      ['Käsityöpaja kahdelle', 'Jos kumpikaan ei ole koskaan istunut dreijan ääressä, kokeilkaa keramiikkapajaa yhdessä. Ensimmäiset kulhot tunnistaa ainakin omikseen.', ["elamys"], 'Laske hintaan kaksi osallistumismaksua ja materiaalit.']
    ],
    [
      ['Kaksi Museokorttia ja yhteinen avajaisreissu', 'Anna kummallekin oma kortti ja valitse ensimmäiseksi kohteeksi näyttely, josta he ovat puhuneet.', ["kortti","elamys"], 'Kortit ovat henkilökohtaisia. Matkat ja ruokailu tulevat päälle.'],
      ['Kuumailmapallolento yhteislahjaksi', 'Sopii sille, joka on jo joskus sanonut haluavansa nähdä maiseman ylhäältä. Kerätkää porukalla yksi lentolippu.', ["elamys"], 'Varmista lähtöpaikka, rajoitukset, kortin voimassaolo ja mahdollisuus siirtää säästä peruuntunut lento.'],
      ['Kuvauspäivä koko perheelle', 'Varatkaa kuvaaja paikkaan, jossa perhe muutenkin viettää aikaa, vaikka omalle mökille tai lähirannalle.', ["elamys"], 'Sopikaa, montako viimeisteltyä kuvaa pakettiin kuuluu ja saako niistä teettää vedoksia.'],
      ['Pieni lomamökki porukalle', 'Mieti, ketkä saaja haluaisi mukaan, ja anna hänelle pari viikonloppua, joista valita.', ["elamys"], 'Tarkista vuodepaikat ja saapumisohjeet. Sovi, mitä mökkivuokraan kuuluu.'],
      ['Oma pakohuonevuoro ja pizzat', 'Varaa pakohuone omalle porukalle ja tilaa pelin jälkeen pizzat. Syödessä ehtii puida, miten se yksi avain jäi kaikilta huomaamatta.', ["elamys"], 'Tarkista ikäsuositus, pelaajamäärä ja kattaako budjetti koko porukan ruoat.'],
      ['Kaksi yötä toivekaupungissa', 'Sopikaa päivät yhdessä. Kirjoita korttiin vain yksi vihje kaupungista ja anna saajan arvata, minne olette lähdössä.', ["elamys"], 'Tarkista majoituksen ehdot. Jos annat lahjakortin, tarkista sen voimassaolo.'],
      ['Julistevedos taiteilijalta, jonka töistä saaja pitää', 'Valitse vedos siitä aiheesta, johon hän pysähtyy aina näyttelyssä. Kokoa porukka mukaan, jos kehyskin kuuluu lahjaan.', ["esine"], 'Pyydä tekijältä vedoksen koko ja ota selvää kehystämisen hinnasta etukäteen.'],
      ['Festivaaliviikonloppu kahdelle', 'Poimi festariohjelmasta teidän yhteinen suosikkinne. Varaa ensin yösija, josta pääsette keikan jälkeen takaisin vaikka kävellen. Liput ostat erikseen.', ["elamys"], 'Varmista päivät ja lipputyyppi ennen ostoa. Tarkista myös ikäraja.']
    ]
  ];
  const comparedCatalog = {
    liikunta: {
      boulderointi: [4, ['Boulderointikokeilu kahdelle', 'Kumpi keksii reitin ylös ensin? Kokeilkaa matalaa kiipeilyseinää ilman köysiä. Vuokrakengät kuuluvat hintaan.', ["elamys"], 'Kalasataman kahden aikuisen sisäänpääsymaksu 36 €. Vuokrakengät valitaan erikseen. Katso oman salin hinnasto ja perehdytys.', 'Kutsu tänään', undefined, [36, 36]]]
    },
    elamykset: {
      filmikuvausretki: [4, ["Filmikuvausretki Kodak FunSaverilla", "Anna 27 ruudun kertakäyttökamera ja kolme tehtävää. Etsikää kotikulmilta hauskin kyltti, hienoin varjo ja paikka, jota kumpikaan ei ole ennen huomannut.", ["esine", "elamys"], "Hinta koskee kameraa. Filmin kehitys ja skannaus hankitaan erikseen.", undefined, {
        label: "Katso Kodak FunSaver – Proshop", shop: "Proshop", sponsored: true, checked: true, matchType: 'exact', checkedOn: '31.12.2026',
        url: "https://track.adtraction.com/t/t?a=1875158455&as=2135692721&t=2&tk=1&cupa_sku=3237782&fid=2143&epi=lahjavalitsin&epi2=elamykset-filmikuvausretki&url=https%3A%2F%2Fwww.proshop.fi%2FKamerat%2FKODAK-Fun-Saver-Otuc-27E-Disposable-Single-Use-Camera%2F3237782"
      }, undefined, {price: 22.55, checked: '31.12.2026'}]]
    },
    kahvi: {
      mutteripannu: [4, ["Bialettin mutteripannu ja hidas aamu", "Lupaa tulla lauantaiaamuna keittämään ensimmäinen pannullinen. Kolmen kupin Moka Expressillä syntyy kolme pientä mokkakahvia. Tarkista, ettei saajalla ole induktioliettä.", ["esine"], "Tavallinen alumiininen Moka Express ei toimi sellaisenaan induktioliedellä.", undefined, {
        label: "Katso Bialetti Moka Express – Proshop", shop: "Proshop", sponsored: true, checked: true, matchType: 'exact', checkedOn: '31.12.2026',
        url: "https://track.adtraction.com/t/t?a=1875158455&as=2135692721&t=2&tk=1&cupa_sku=2773886&fid=2143&epi=lahjavalitsin&epi2=kahvi-mutteripannu&url=https%3A%2F%2Fwww.proshop.fi%2FKahvi-ja-Espresso%2FBialetti-Moka-Express-3-kupillista%2F2773886"
      }, undefined, {price: 29.08, checked: '31.12.2026'}]]
    },
    askartelu: {
      jaateloauto: [4, ["Kassakaappi, jonka koodilukko rakennetaan itse", "Anna Ugearsin puinen rakennussarja ja suljettu kirjekuori. Saaja saa avata kuoren vasta, kun kassakaapin lukko toimii. Sujauta sisään vaikka lupaus illallisesta.", ["esine"], "Koottava pienoismalli, jossa on toimiva numerolukko. Hinta koskee rakennussarjaa.", undefined, {
        label: "Katso kassakaappi – Coolstuff", shop: "Coolstuff", sponsored: true, checked: true, matchType: 'exact', checkedOn: '31.12.2026',
        url: "https://go.coolstuff.fi/t/t?a=1487385377&as=2135692721&t=2&tk=1&cupa_sku=15035&fid=413&epi=lahjavalitsin&epi2=askartelu-jaateloauto&url=https%3A%2F%2Fwww.coolstuff.fi%2Flelut-pelit%2Fpalapelit%2F3d-palapeli-kassakaappi-pid-15035"
      }, undefined, {price: 69.95, checked: '31.12.2026'}]]
    }
  };
  const giftAdditions = {
    pelaaminen: {
      'dualsense': [4, ["Lataustelakka kahdelle PS5-ohjaimelle", "Jos kakkosohjain on aina tyhjä, jätä molemmat pelin jälkeen Sonyn lataustelakkaan. Ensi kerralla pääsette suoraan uusintaotteluun.", ["esine"], "Telakka on tarkoitettu DualSense-ohjaimille. Ohjaimet eivät kuulu hintaan.", undefined, {
        label: "Katso lataustelakka – CS Megastore", shop: "CS Megastore", sponsored: true, checked: true, matchType: 'exact', checkedOn: '31.12.2026',
        url: "https://go.csmegastore.fi/t/t?a=1811255740&as=2135692721&t=2&tk=1&cupa_sku=7234546&fid=1684&epi=lahjavalitsin&epi2=pelaaminen-dualsense&url=https%3A%2F%2Fwww.csmegastore.fi%2Fi%2F7234546%2Fsony-dualsense-latausasema-latausasema-verkkovirtasovitin-2-l%25c3%25a4ht%25c3%25b6liitint%25c3%25a4-sony-dualsense-playstation-5"
      }, undefined, {price: 30.43, checked: '31.12.2026'}]]
    },
    kalastus: {
      'rantavirveli': [4, ["IFISH X-Wand ensimmäisiin heittoihin","Kuuden jalan avokelasetti sopii nuorelle, joka haluaa harjoitella virvelöintiä rannalta. Antakaa setin mukana yhteinen ilta vesillä.",["esine"],"Tarkista, että vavan pituus sopii käyttäjän käteen.",null,undefined,[50,65]]],
      'ahven': [2, ["Rapalan ahvenvieheet","Mökkilaiturin ahvenenpyytäjälle paketti Rapalan vieheitä ja kutsu aamukalaan. Korttiin riittää yksi kysymys: kumman vuoro on keittää kahvit?",["esine"],"Vavan kyljessä lukee, minkä painoisia vieheitä sillä voi heittää.",null,undefined]],
      'junior': [3, ["Abu Garcia Abumatic Junior","Umpikelalla pääsee harjoittelemaan heittoa rannalta. Siima on paketissa valmiina. Laita mukaan viehe ja lähde näyttämään ensimmäinen solmu.",["esine"],"Julassa setti 24,99 €. Tarkista saatavuus.",null,undefined,[24.99,24.99]]],
      'valoa': [4, ["Nitecore NU21 aamukalaan","Kaveri voi solmia uuden vieheen molemmin käsin, vaikka ensimmäiset heitot osuisivat hämärään.",["esine"],"Akkukaupan tuotehinta 39,95 €.",null,{"sponsored":true,"checked":true,"url":"https://deals.akkukauppa.com/c?c=4055&m=12&a=525413&r=valitsin-nu21&u=%2Fnitecore-nu21-ladattava-otsavalaisin-360lm.html","label":"Katso Akkukaupasta"},[39.95,39.95]]],
      'jigi': [4, ["Opastettu jigireissu Joensuussa","Kalastajan elämyskortilla saaja voi vaihtaa tutun mökkilaiturin ohjattuun kalastuskertaan. Kysy, houkuttaako jigaus vai madepilkki.",["kortti","elamys"],"Yhden retken kortti alkaen 45 €. Tarkista lähdöt ja lapsen osallistumisehdot.","Kutsu tänään",undefined,[45]]],
      'hyrrakela': [6, ["Abu Garcia MAX X -hyrräkelasetti","Saajalle, joka osaa jo heittää ja haluaisi kokeilla hyrräkelaa. Ensimmäisellä retkellä on hauska opetella jarrun säätö yhdessä.",["esine"],"Tarkista kelauskäsi ja saajan tavallisimmat viehepainot.",null,undefined,[119,135]]],
      'perhokurssi': [9, ["Oma perhokurssi Siikakoskella","Kootkaa korkeintaan neljän hengen porukka ja lähtekää Kotkaan opettelemaan perhon heittoa. Välineet kuuluvat päivään.",["elamys","kortti"],"Kymi Fishingin ryhmäkortti 650 €. Varmista lasten kanssa sopiva päivä oppaalta.","Kutsu tänään",undefined,[650,650]]],
      'kalakaiku': [8, ["Heitettävä kaikuluotain mökkirantaan","Laitteella pääsee tutkimaan, missä mökkijärven matalikko päättyy ja syvänne alkaa. Vesille ei tarvita omaa venettä.",["esine"],"Valitse rannalta käytettävä malli ja tarkista puhelimen yhteensopivuus."]],
      'onkisetti': [1, ["Kolmen metrin Jasu-onkisetti","Anna lahjaksi oma onki ja sopikaa, kuka vie ensimmäiselle laiturireissulle. Lyhyt teleskooppivapa kulkee mukana mökillekin.",["esine"],"Tarkista lähimyymälän hinta ja noutosaldo.",null,undefined]]
    },
    retkeily: {
      'makuupussi': [8, ["Warmpeace Viking 600 -untuvamakuupussi","Jos vanhassa pussissa tuli kylmä jo elokuussa, katsokaa yhdessä, sopivatko 170 cm:n mallin pituus ja mukavuuslämpötila seuraavalle reissulle.",["esine"],"Katso pussin mukavuuslämpötila sen mukaan, kuinka kylminä öinä saaja telttailee."]]
    },
    ruoka: {
      'atlas': [6, ['Marcato Atlas 150 -pastakone', 'Kääntäkää kampea vuorotellen ja levittäkää ensimmäiset tagliatellet keittiöpyyhkeelle. Anna mukaan oma kutsu pastaillalliselle.', ['esine'], 'Kiinnitin tarvitsee pöydänreunan. Tarkista teräksisen 150 mm mallin tuotehinta.', undefined, undefined]],
      'leivontapaja': [8, ["Kakkukoulu omalle porukalle","Varatkaa leipurilta tunti pursotuksiin, täyttämiseen ja koristeluun. Päivän lopuksi pöydässä odottaa teidän oma kakku.",["elamys"],"Sopikaa osallistujien iät ja se, kuka tuo raaka-aineet.","Kutsu tänään"]],
      'yleiskone': [9, ["Yleiskone pullaperjantaihin","Jos taikinaa tehdään joka viikko, järjestäkää porukalla kone ja varatkaa ensimmäiselle korvapuustierälle yhteinen iltapäivä.",["esine"],"Kysy keittiön tila ja anna saajan valita väri."]]
    },
    musiikki: {
      'otamatone': [4, ["Korg monotron Delay -taskusyntikka", "Liu’uta sormea kosketinnauhalla ja käännä kaikua isommalle. Kumpi saa syntikan kuulostamaan ensin siltä, että avaruusalus nousee ilmaan?", ["esine"], "Soittimessa on oma kaiutin ja kuulokeliitäntä. Sävelkorkeutta ohjataan sormella portaattomasti.", undefined, {
        label: "Katso Korgin syntikka – CS Megastore", shop: "CS Megastore", sponsored: true, checked: true, matchType: 'exact', checkedOn: '31.12.2026',
        url: "https://go.csmegastore.fi/t/t?a=1811255740&as=2135692721&t=2&tk=1&cupa_sku=26285857&fid=1684&epi=lahjavalitsin&epi2=musiikki-otamatone&url=https%3A%2F%2Fwww.csmegastore.fi%2Fi%2F26285857%2Fkorg-monotron-delay-analoginen-nauhasyntetisaattori-viiveell%25c3%25a4"
      }, undefined, {price: 50.29, checked: '31.12.2026'}]],
      'soitin': [8, ["Ensimmäinen sähkökitara ja pieni vahvistin","Käykää kokeilemassa paria kitaraa ja pientä vahvistinta yhdessä. Kitaran kaulasta huomaa nopeasti, mikä tuntuu omassa kädessä hyvältä.",["esine"],"Katso, mitä soitinpaketti sisältää. Lapselle kannattaa sovittaa kokoa."]]
    },
    kirjat: {
      'muumiperhe': [2, ["Kolme Muumi-romaania samoissa kansissa", "Muumiperheen tarinassa ovat mukana Taikatalvi, Muumipappa ja meri sekä Muumilaakson marraskuu. Ensimmäisen luvun voitte lukea yhdessä.", ["esine"], "Kirjan tuotehinta oli 12 €. Tarkista tarjolla olevan kirjan kunto ja hinta.", null, {"label": "Katso Antikvaarista", "url": "https://c.trackmytarget.com/?a=xhqz1l&i=ig5rnu&ref1=fi-muumiperhe&r=https%3A%2F%2Fwww.antikvaari.fi%2Fteos%2Fmuumiperheen-tarina%2F62a31dd3eaa1ec176c388778", "sponsored": true}, [12, 12]]],
      'taikatalvi': [1, ["Taikatalvi omistuskortilla", "Tove Janssonin talvinen Muumilaakso sopii myös ääneen luettavaksi. Kirjoita irralliseen korttiin, missä kohtaa sinua itseäsi vähän jännitti.", ["esine"], "Kirjan tuotehinta oli 8 €. Käytettyjen kirjojen hinta ja kunto vaihtelevat.", null, {"label": "Katso Antikvaarista", "url": "https://c.trackmytarget.com/?a=xhqz1l&i=ig5rnu&ref1=fi-taikatalvi&r=https%3A%2F%2Fwww.antikvaari.fi%2Fteos%2Ftaikatalvi%2F62a311dfeaa1ec176c37899a", "sponsored": true}, [8, 8]]],
      'lukulaite': [8, ["Lukulaite matkoille","Sadoille kirjoille riittää yksi tasku. Lataa ensimmäiseksi teos, jota saaja on jo odottanut.",["esine"],"Varmista oman kirjakaupan tai kirjastopalvelun tuki."]],
      'sarja': [8, ["Kokonainen sarjakuvasarja omaan hyllyyn","Etsi saajan suosikkisarjan peräkkäiset albumit samassa koossa. Ensimmäisen väliin voi sujauttaa omistuksen.",["esine"],"Pyydä kuva hyllystä, jotta mukana ei tule tuplia."]],
      'kirjamessut': [8, ["Kirjamessureissu yöjunalla tai hotelliyöllä","Rakenna matka yhden kirjailijatapaamisen ympärille ja jätä iltapäivä antikvariaattien pöydille.",["elamys"],"Sovi matkapäivät ja varaa koko porukan liput.","Kutsu tänään"]],
      'kuvakirjat': [6, ["Kuvakirjahylly kummilapselle","Poimi kuusi erilaista kuvakirjaa ja kirjoita jokaiseen, kenen kanssa sitä on tarkoitus lukea. Yksi voi olla sinun lapsuutesi suosikki.",["esine"],"Tarkista perheen kirjahylly ja lukukieli."]]
    },
    puutarha: {
      'kasvatussetti': [3, ['Helsienen osterivinokkaat kahdelle', 'Anna toinen kasvatuslaatikko lahjaksi ja pidä toinen itse. Kun sienet ilmestyvät, vertailkaa satoa ja paistakaa ne yhdessä.', ['esine'], 'Just Growkit -tuplapakkauksen tuotehinta on 29 €.', undefined, undefined, [29, 29]]],
      'kasvikaappi': [8, ["Kasvivalolla varustettu sisäpuutarha","Laita ensimmäiseen kylvöön basilikaa, minttua ja yksi saajan valitsema yllätysyrtti. Talvellakin pääsee poimimaan lehtiä pöytään.",["esine"],"Varmista laitteen leveys ja täyttöpakettien hinta."]],
      'omenapuu': [8, ["Oma omenapuu istutettuna","Anna kortissa lupaus kevään istutustalkoista. Valitkaa lajike taimistolla ja hoitakaa istutus yhdessä. Sopikaa jo nyt, kumpi saa ensimmäisen omenan.",["esine"],"Varmista lupa, kasvuvyöhyke ja pölyttäjä ennen varausta.","Kutsu tänään"]],
      'kasvihuone': [9, ["Pieni kasvihuone tomaateille","Sopii porukan lahjaksi, kun saaja on jo kasvattanut taimet ikkunalla ja haaveilee omasta tomaattihuoneesta.",["esine"],"Mitat, paikka ja kokoamisapu kannattaa sopia etukäteen."]],
      'mansikka': [4, ["Mansikkamaa parvekelaatikkoon","Valitse kuukausimansikan taimia, multa ja riittävän syvä laatikko. Jätä nimikyltti saajan kirjoitettavaksi.",["esine"],"Parvekkeen valoisin paikka on paras ensimmäiselle sadolle."]]
    },
    korut: {
      'sydan': [6, ['Kalevalan Talon sydän -riipus', 'Pieni sydän liikkuu suuremman sisällä. Pronssi on kaunis valinta sille, joka käyttää jo lämpimänsävyisiä koruja.', ['esine'], 'Säädettävä ketju. Tarkista pituus ja kysy etukäteen, pitääkö saaja pronssista.', undefined, undefined]],
      'kivihionta': [8, ["Kivihiontapäivä kahdelle","Ottakaa omat rantakivet mukaan ja kysykää pajalta, mitkä voi hioa kiiltäviksi riipuksiksi.",["elamys"],"Varmista välineet, ikäraja ja riipuslenkkien hinta.","Kutsu tänään"]],
      'kaiverrus': [8, ["Kultariipus omalla kaiverruksella","Pieni kirjain, päivämäärä tai tuttu sana tekee arkikorusta muistoesineen. Sovittakaa ketjun pituus ennen tilausta.",["esine"],"Lapsen korun voi hankkia myös myöhemmäksi muistoksi."]],
      'rumpu': [8, ["Kivirumpu omille löydöille","Hiokaa kesän kivisaalis sileäksi erä kerrallaan. Ensimmäiseen erään voi pakata valmiiksi muutaman akaatin.",["esine"],"Varaa paikka, jossa viikkoja käyvä rumpu ei häiritse."]]
    },
    liikunta: {
      'pyora': [8, ["Ensimmäinen oma potkupyörä","Puinen leg&go Balance Bike 3in1 muuntuu kasvun mukana. Sopii yhteislahjaksi pienelle, joka haluaa liikkua omin jaloin.",["esine"],"Tarkista satulan korkeus. Pyörän tuotehinta oli 236 €.",null,undefined,[236,236]]],
      'kausikortti': [8, ["Kausikortti lempijoukkueen katsomoon","Valitkaa kotihallista paikka, johon on mukava palata. Ensimmäiseen peliin voitte lähteä yhdessä.",["elamys"],"Tarkista katsomolohko ja lasten hinnat.","Kutsu tänään"]],
      'lumilauta': [9, ["Lumilauta ensimmäiselle omalle kaudelle","Vuokralaudalla jo laskevalle oma lauta ja siteet ovat iso juttu. Varaa sovitus yhdessä saajan kanssa.",["esine"],"Ota monot mukaan siteiden tarkistusta varten."]],
      'valmennus': [8, ["Kolme tuntia oman lajin valmentajan kanssa","Sovi yhdestä haaveesta: ensimmäinen tennissyöttö, uintikäännös tai sulkapallon rysty. Ottakaa tunnit eri viikoille.",["elamys"],"Pyydä hinta koko sarjalle kenttämaksuineen.","Kutsu tänään"]]
    },
    kahvi: {
      'astiasto': [8, ["Teekannu ja käsintehdyt kupit","Käykää valitsemassa keraamikolta kattaus yhteisiin teehetkiin. Ensimmäiseksi kannulliseksi voi keittää myös marjahaudukkeen.",["esine"],"Kokeilkaa kaatonokkaa ja kahvaa ennen valintaa."]],
      'iltapaivatee': [8, ["Iltapäivätee ja hotelliyö","Sopikaa juhlapäivän alkuun pieniä leivoksia ja pitkä teehetki. Yöksi voi jäädä vaikka oman kaupungin keskustaan.",["elamys"],"Kysy teetarjoilun ja huoneen yhteishinta. Lapselle voi pyytää kaakaon.","Kutsu tänään"]],
      'kuppipaja': [8, ["Omat teemukit savipajassa","Varaa oma ohjattu aika pienelle seurueelle. Tehkää jokaiselle muki, josta näkee jo hyllyssä, kenen se on.",["elamys"],"Pyydä tarjous savineen, lasituksineen ja polttoineen.","Kutsu tänään"]],
      'teesalonki': [6, ["Iltapäivätee ja pieni juhlakakku","Varaa pöytä kahdelle ja kerro etukäteen päivänsankarista. Valitkaa kakkuvitriinistä toinen toisellenne palat.",["elamys"],"Tarkista lasten juomavaihtoehdot ja tarjoilun koko.","Kutsu tänään"]],
      'rooibos': [1, ["Rooibos ja itse leivotut pikkuleivät","Laita pieneen rasiaan keksejä ja hedelmäistä rooibosta. Kirjoita mukaan kutsu iltapäivän omiin teekutsuihin.",["syotava"],"Rooibos on luontaisesti kofeiiniton. Voit antaa kutsun jo tänään ja leipoa vasta ennen teekutsuja.","Kutsu tänään"]],
      'teekutsut': [2, ["Teekutsut pehmoille ja kavereille","Kattakaa pienet kupit, hedelmähauduke ja hillovoileivät. Lapsi saa tehdä menun ja jakaa kutsut.",["elamys","syotava"],"Anna juoman jäähtyä ennen tarjoilua.","Kutsu tänään"]],
      'kaakaobaari': [4, ["Kaakaobaari omaan keittiöön","Kokoa pellille tummaa ja valkoista suklaata, kermavaahtoa ja pieniä vaahtokarkkeja. Kukin sekoittaa oman kuppinsa.",["syotava"],"Sovi kaakaoilta kortilla ja kysy ruokarajoitteet ennen suklaan ostoa.","Kutsu tänään"]],
      'keramiikka': [7, ["Käsin maalatut teekupit kahdelle","Varatkaa kaksi paikkaa keramiikkamaalaamosta ja maalatkaa kupit toisillenne. Anna mukaan ensimmäiset haudukkeet.",["elamys"],"Varmista polton hinta ja noutoaika.","Kutsu tänään"]]
    },
    vaatteet: {
      'ompelukone': [8, ["Ensimmäinen ompelukone vaatteiden tekijälle","Anna mukaan kangas, josta ommellaan saajan itsensä piirtämä hame tai huppari. Ensimmäiseen iltaan kannattaa varata opastaja.",["esine"],"Kokeilkaa nopeudensäätöä ennen ostoa."]],
      'lenkkarit': [8, ["Tennarit juuri siinä värissä","Katso, mitkä tennarit hän on kuluttanut puhki. Vanhasta parista näet koon ja mallin. Minkä värin hän valitsisi seuraavaksi?",["esine"],"Tarkista vaihto-oikeus myös tarjouspareille."]],
      'farkkupaja': [8, ["Oma takki tekstiilitaiteilijan kanssa","Viekää farkkutakki pajalle ja suunnitelkaa selkään kuvio, joka brodeerataan tai maalataan kankaaseen.",["elamys"],"Pyydä hinta työn koon mukaan. Sopikaa voiko takin tuoda itse.","Kutsu tänään"]],
      'painopaja': [4, ["Paina kuva omaan paitaan","Valitse yksivärinen paita, kangasvärit ja suosikkiaihe. Leikatkaa sapluuna yhdessä ja painakaa kuva rinnukseen.",["itse","esine"],"Pese paita ensin ja kiinnitä väri ohjeen mukaan.","Itse tehty"]],
      'usva': [7, ["Globe Hopen Usva-olkalaukku","Musta olkalaukku kulkee mukana sekä kaupungilla että junassa. Valitse se saajalle, joka ottaa mukaansa muutakin kuin puhelimen.",["esine"],"Tarkista mitat ja hihnan pituus.",null,undefined,[139,150]]]
    },
    kauneus: {
      'naamio': [3, ["Biodancen neljän kasvonaamion pakkaus", "Sopii aikuiselle, joka käyttää jo kangasnaamioita ja haluaa kokeilla Biodancen hydrogeelinaamiota.", ["esine"], "Tarkista ainesosat, jos saajan iho reagoi hajusteisiin tai kosmetiikkaan.", null, {"label": "Katso Naturellelta", "url": "https://c.trackmytarget.com/?a=mribw2&i=ig5rnu&ref1=fi-biodance&r=https%3A%2F%2Fnaturelle.fi%2Fproducts%2Fbiodance-bio-collagen-real-deep-mask-4-pack", "sponsored": true}, undefined, {price: 19.90, checked: '3.12.2026'}]],
      'spa': [8, ["Kylpyläyö ja aikaa altailla","Varatkaa yö kahdelle Runnin kylpylässä ja jättäkää ilta vapaaksi. Tarkista altaiden aukioloajat ja mitä huonehintaan kuuluu.",["elamys"],"Tarkista altaiden käyttöajat ja mitä huonehintaan sisältyy.","Kutsu tänään"]],
      'kampaus': [8, ["Juhlakampaukset omalle porukalle","Varaa juhlapäivän aamuksi kampaaja kotiin tai ajat vierekkäin liikkeestä. Saaja voi tuoda kuvan toivekampauksestaan.",["elamys"],"Sovi etukäteen osallistujat ja mahdolliset hiuskoristeet.","Kutsu tänään"]],
      'maskipaja': [8, ["Teatterimaskin työpaja","Miltä näyttäisi oma satuhahmo näyttämöllä? Varatkaa maskeeraaja tekemään ja opettamaan hahmolook seurueelle.",["elamys"],"Kysy ikäsuositus ja kerro ihoherkkyyksistä varausta tehdessä.","Kutsu tänään"]],
      'letit': [4, ["Letitysilta ja uudet hiusnauhat","Opetelkaa tekemään kalanruoto ja kruunuletti. Pakkaa mukaan hiusnauhoja lempiväreissä ja leveä harja.",["esine"],"Sopii saajalle, joka itse tykkää laittaa hiuksia."]],
      'varit': [6, ["Kasvomaalaaja juhliin","Pyydä tekijää opettamaan päivänsankarille yksi kuvio, jonka hän saa itse maalata.",["elamys"],"Varmista kesto, matkakulut ja osallistujien määrä.","Kutsu tänään"]]
    },
    lautapelit: {
      'kissaflipperi': [3, ["KLASK kahdelle", "Ohjaa nappulaa magneetilla pelilaudan alta ja yritä saada pallo vastustajan maaliin. Ensimmäinen erä on yleensä harjoitusta. Häviäjän mielestä toinenkin.", ["esine"], "Peli on kahdelle. Tarkista pakkauksen sääntökieli ennen tilaamista.", undefined, {
        label: "Katso KLASK – Proshop", shop: "Proshop", sponsored: true, checked: true, matchType: 'exact', checkedOn: '31.12.2026',
        url: "https://track.adtraction.com/t/t?a=1875158455&as=2135692721&t=2&tk=1&cupa_sku=2803312&fid=2143&epi=lahjavalitsin&epi2=lautapelit-kissaflipperi&url=https%3A%2F%2Fwww.proshop.fi%2FLautapelit%2FCompeto-KLASK-lautapeli-PohjoismaaENG%2F2803312"
      }, undefined, {price: 41.89, checked: '31.12.2026'}]],
      'miniatyyrit': [8, ["Miniatyyripelin kahden armeijan aloituslaatikko","Avatkaa laatikko yhdessä ja jakakaa joukot. Kun viimeinen hahmo on koottu, ensimmäinen vastustaja istuu jo pöydän toisella puolella.",["esine"],"Kysy mitä peliä ja painosta saajan porukka pelaa."]],
      'pelipoyta': [9, ["Pöytälevy keskeneräiselle kampanjalle","Irrallinen pelitaso reunuksineen tekee ruokapöydästä pelipöydän. Se sopii etenkin porukalle, jonka peli jatkuu seuraavana iltana.",["esine"],"Mittaa pöytä sekä säilytyspaikka."]],
      'pelitapahtuma': [8, ["Peliviikonloppu tapahtumassa","Hanki tapahtumaliput ja yöpymispaikka kahdelle. Valitkaa ohjelmasta yksi ohjattu peli etukäteen.",["elamys"],"Tarkista perheohjelma, pelien kieli ja ilmoittautuminen.","Kutsu tänään"]]
    },
    koti: {
      'krysanteemi': [4, ["LEGO-krysanteemi ikkunalaudalle", "Jos viherkasvien kastelu tahtoo unohtua, rakentakaa yhdessä oranssi krysanteemi. Kukka, nuput ja ruukku syntyvät kaikki palikoista.", ["esine"], "LEGO Botanicals 10368 on suunnattu aikuisille.", undefined, {
        label: "Katso LEGO-krysanteemi – CS Megastore", shop: "CS Megastore", sponsored: true, checked: true, matchType: 'exact', checkedOn: '31.12.2026',
        url: "https://go.csmegastore.fi/t/t?a=1811255740&as=2135692721&t=2&tk=1&cupa_sku=21061007&fid=1684&epi=lahjavalitsin&epi2=koti-krysanteemi&url=https%3A%2F%2Fwww.csmegastore.fi%2Fi%2F21061007%2Flego-botanicals-10368-krysanteemi"
      }, undefined, {price: 21.45, checked: '31.12.2026'}]],
      'lukusoppi': [8, ["Riipputuoli omaan lukusoppeen","Pehmeään riipputuoliin mahtuvat lukija, kirja ja viltti. Jalustallinen malli sopii myös kotiin, jossa kattoon ei voi porata.",["esine"],"Mittaa jalustan vaatima lattiatila ja tarkista painoraja."]],
      'tahtitaivas': [8, ["Kotiplanetaario pimeisiin iltoihin","Pimentäkää huone ja etsikää katosta yhdessä Otava. Vaihdettavilla tähtikiekoilla näytös vaihtuu illasta toiseen.",["esine"],"Valitse optinen tähtiprojektori ja tarkista huoneen heijastusetäisyys."]],
      'kaiutin': [8, ["Langaton kaiutin lempimusiikille","Jos soittolistat soivat aina puhelimesta, kokeilkaa valittua kaiutinta saajan omalla suosikkikappaleella.",["esine"],"Tarkista liitännät ja äänenvoimakkuuden säätö."]]
    },
    lemmikit: {
      'muotokuva': [8, ["Lemmikin muotokuva kotona","Arka kissa saa jäädä omalle sohvalleen, kun kuvaaja tulee kotiin. Valitkaa yhteiseen seinäkuvaan juuri se tuttu ilme.",["elamys"],"Kysy toimitettavien kuvien määrä ja mahdolliset matkakulut.","Kutsu tänään",undefined]],
      'harrastus': [8, ["Ensimmäinen agilitykausi koiran kanssa","Varaa alkeisryhmä kaksikolle, joka jo nauttii yhdessä temppuilusta. Palkkapussin taskuun voi piilottaa ensimmäisen treenikutsun.",["elamys"],"Varmista koiran soveltuvuus sekä ohjaajan ikäraja.","Kutsu tänään"]],
      'kiipeilypuu': [8, ["Kissan kiipeilypuu ikkunapaikalle","Valitkaa tukeva korkea puu, josta kissa näkee pihalle. Ylätason koko on tärkeä etenkin isolle kissalle.",["esine"],"Kysy lattiatila ja kiinnityslupa kodin aikuiselta."]]
    },
    askartelu: {
      'sakura': [5, ["Pieni musiikkisalonki kirjahyllyyn", "Siirrä kahta kirjaa vähän erilleen, niin väliin mahtuu kokonainen huone pianoineen. European Melodyn 278 osassa riittää näperreltävää useaksi illaksi.", ["esine"], "Ohjeet ovat englanniksi. Kokoamiseen tarvitaan liimaa ja valoa varten kaksi AA-paristoa.", undefined, {
        label: "Katso pienoishuone – Partyking", shop: "Partyking", sponsored: true, checked: true, matchType: 'exact', checkedOn: '31.12.2026',
        url: "https://ion.partyking.fi/t/t?a=1954025330&as=2135692721&t=2&tk=1&cupa_sku=117051-1&fid=2751&epi=lahjavalitsin&epi2=askartelu-sakura&url=https%3A%2F%2Fwww.partyking.fi%2Fdiy-book-nook-european-melody-soittorasiakirja-117051.html"
      }, undefined, {price: 69.9, checked: '31.12.2026'}]],
      'clover': [2, ["Cloverin avattavat silmukkamerkit", "Kolmen koon merkeillä neuloja merkitsee kerroksen alun tai hihan kavennukset. Suljettava merkki käy myös virkkaukseen.", ["esine"], "Valitse setti, jos saaja tekee töitä usealla langanpaksuudella.", null, {"label": "Katso Amazon.de-kaupasta", "url": "https://www.amazon.de/gp/product/B01N32JYNT?tag=villeraikka-21&creatorsDisableRedirect=true", "sponsored": true}]],
      'kudonta': [8, ["Pöytäkangaspuut ja ensimmäinen loimi","Saaja pääsee tekemään oman huivin väri väriltä. Anna mukaan ensimmäisen työn langat ja ilta alkuun pääsemiseen.",["esine"],"Valitse leveys tekijän ja pöydän mukaan."]],
      'animaatio': [8, ["Stop motion -studio omille hahmoille","Kokoa kuvausteline, kaksi säädettävää valoa ja muovailuvärit. Ensimmäinen elokuva voi olla yhden minuutin takaa-ajo keittiönpöydällä.",["esine"],"Tarkista kuvaussovelluksen ja laitteen yhteensopivuus."]]
    }
  };
  const premiumCatalog = {
    askartelu: [
      [8, ["LEGO Italian Riviera rakennusprojektiksi", "Aloitetaanko jäätelökaupasta vai kylän portaista? Italian Rivieran 3 251 palikasta riittää kahdelle tekemistä useaksi illaksi.", ["esine"], "LEGO Ideas 21359 on suunnattu aikuisille.", undefined, {
        label: "Katso LEGO Italian Riviera – Proshop", shop: "Proshop", sponsored: true, checked: true, matchType: 'exact', checkedOn: '31.12.2026',
        url: "https://track.adtraction.com/t/t?a=1875158455&as=2135692721&t=2&tk=1&cupa_sku=3340406&fid=2143&epi=lahjavalitsin&epi2=askartelu-premium-0&url=https%3A%2F%2Fwww.proshop.fi%2FLEGO%2FLEGO-Ideas-21359-Italian-Riviera%2F3340406"
      }, undefined, {price: 239.99, checked: '31.12.2026'}]],
      [8, ['Bambu Lab A1 mini 3D-tulostin', 'Hyvä yhteislahja pienoismallien tai omien pelinappuloiden tekijälle, joka on jo kiinnostunut 3D-suunnittelusta.', ["esine"], 'Varaa filamentille oma budjetti ja varmista, että tulostimelle on sopiva, tuuletettava tila.']],
      [9, ['Oma keramiikkavuoro kaveriporukalle', 'Varatkaa ohjaaja ja työpaja, jolla voi tehdä omat aamukahvimukit tai kokeilla dreijaa.', ["elamys"], 'Kysy ryhmähinta, poltot ja valmiiden töiden nouto.', 'Kutsu tänään']]
    ],
    pelaaminen: [
      [9, ['Nintendo Switch 2 ja Mario Kart World', 'Pelikonsoli ja ajopeli toimivat yhteislahjana, jos saaja on nimenomaan toivonut Switch 2:ta. Laittakaa korttiin kutsu ensimmäiseen kisaan.', ["esine"], 'Tarkista, montako ohjainta kotona jo on ja millä ohjaimilla valittu peli toimii.']],
      [8, ['Ajosimulaattorin ratti ja polkimet', 'Valitse saajan ajopeliin sopiva setti, jos hän ajaa jo mielellään kierroksia pelkällä ohjaimella.', ["esine"], 'Tarkista konsoli- tai PC-yhteensopivuus sekä ratin kiinnitys pöytään.', undefined, undefined]],
      [8, ['Pelihalli tunniksi omalle porukalle', 'Varatkaa retropelipaikka tai ajosimulaattorit ja sopikaa lyhyt turnaus, jossa kaikkien ei tarvitse tuntea samoja pelejä.', ["elamys"], 'Pyydä hinta koko porukalle ja tarkista, montako pelipaikkaa varaukseen kuuluu.', 'Kutsu tänään']]
    ],
    koti: [
      [8, ["Samsung HW-B450F -soundbar", "Jos leffailta katkeaa vähän väliä kysymykseen ”mitä se sanoi?”, anna äänipalkki ja lupa valita ensimmäinen elokuva.", ["esine"], "Samsung HW-B450F/EN. Tarkista television ääniliitäntä ja varaa erilliselle bassokaiuttimelle tilaa.", undefined, {
        label: "Katso Samsungin soundbar – CS Megastore", shop: "CS Megastore", sponsored: true, checked: true, matchType: 'exact', checkedOn: '31.12.2026',
        url: "https://go.csmegastore.fi/t/t?a=1811255740&as=2135692721&t=2&tk=1&cupa_sku=24544223&fid=1684&epi=lahjavalitsin&epi2=koti-premium-0&url=https%3A%2F%2Fwww.csmegastore.fi%2Fi%2F24544223%2Fsamsung-hw-b450f-en-soundbar-2-1-kanavainen-bluetooth-musta"
      }, undefined, {price: 164.1, checked: '31.12.2026'}]],
      [9, ["Anker Nebula Capsule 3 -projektori", "Tehkää mökin vaaleasta seinästä elokuvakangas ja antakaa ensi-iltaan kaksi käsin kirjoitettua lippua. Pienen projektorin saa mukaan myös seuraavalle reissulle.", ["esine"], "Full HD -projektori sopii parhaiten huoneeseen, jonka saa pimeäksi.", undefined, {
        label: "Katso Nebula Capsule 3 – Proshop", shop: "Proshop", sponsored: true, checked: true, matchType: 'exact', checkedOn: '31.12.2026',
        url: "https://track.adtraction.com/t/t?a=1875158455&as=2135692721&t=2&tk=1&cupa_sku=3240906&fid=2143&epi=lahjavalitsin&epi2=koti-premium-1&url=https%3A%2F%2Fwww.proshop.fi%2FProjektori%2FAnker-Projektori-Capsule-3-1920-x-1080-200-ANSI-lumens%2F3240906"
      }, undefined, {price: 599, checked: '31.12.2026'}]]
    ],
    elamykset: [
      [9, ['Kaksi yötä hotellissa ja liput iltaohjelmaan', 'Yhdistä majoitus keikkaan tai esitykseen, jonka saaja todella haluaa nähdä. Jätä seuraava aamu vapaaksi.', ["elamys"], 'Varmista ohjelman päivä ja hotellin peruutusehdot ennen ostoa.', 'Kutsu tänään']],
      [8, ['Koiravaljakkoajelu kahdelle', 'Valitse opastettu talviretki, jos saajat ovat jo menossa alueelle, jossa valjakkoajeluja järjestetään.', ["elamys"], 'Tarkista hinta molemmille, sään vaikutus ja mitä ulkovaatteita saa lainaan.', 'Kutsu tänään']],
      [8, ['Maistelumenu kahdelle', 'Varaa kahdelle pöytä paikasta, jonka ruokalistaa hän on selaillut jo monta kertaa. Tällä kertaa listaa ei tarvitse vain katsella.', ["elamys"], 'Sovi ravintolan kanssa ruokavaliot ja kerro saajille, kuuluvatko juomat lahjaan.', 'Kutsu tänään']]
    ],
    ruoka: [
      [9, ['Pizzauuni ja ensimmäinen pizzailta', 'Sopii saajalle, joka kokeilee jo taikinareseptejä ja jolla on paikka ulkokäyttöiselle uunille.', ["esine"], 'Tarkista polttoaine, pizzalapio ja säilytystila.']],
      [8, ['Pastakurssi kahdelle', 'Valitse kurssi, jossa molemmat pääsevät tekemään taikinan ja muotoilemaan pastan. Anna kortin mukana ehdotus kahdesta päivästä.', ["elamys"], 'Varmista, kuuluuko hintaan ruokailu ja saako allergiat huomioitua.', 'Kutsu tänään']],
      [8, ['Illallinen keittiön tiskillä kahdelle', 'Valitse pieni ravintola, jossa voi seurata, mitä keittiössä tapahtuu. Sopii sille, joka kyselee kotonakin, miten annos tehtiin.', ["elamys"], 'Kysy kahden menun hinta ja mahdolliset lisät.', 'Kutsu tänään']]
    ],
    musiikki: [
      [9, ['Keikkareissu ja oma huone yöksi', 'Hanki liput keikalle, josta saaja on puhunut, ja majoitus kävelymatkan päästä.', ["elamys"], 'Tarkista esteettömyys, ikäraja ja hotellin peruutusehdot.', 'Kutsu tänään']],
      [8, ['Ensimmäinen äänityspäivä studiossa', 'Maksa harrastajamuusikolle sovittu studiotunti tai lyhyt sessio, jossa hän saa taltioida oman kappaleensa.', ["elamys"], 'Sovi, sisältyvätkö hintaan äänittäjä ja käyttövalmis äänitiedosto.', 'Kutsu tänään']]
    ],
    retkeily: [
      [8, ['Opastettu yöretki ja lämmin aamiainen', 'Valitse sopivan helppo reitti, jolla joku muu huolehtii suunnistamisesta ja leiripaikasta.', ["elamys"], 'Tarkista, kuuluuko hintaan makuupussi, ruoka ja kyyti lähtöpaikalle.', 'Kutsu tänään']],
      [9, ['Abisko Lite 2 -teltta kahdelle', 'Jos hän on tähän asti lainannut telttaa, kysy ensin, onko tämä se malli, josta hän haaveilee. Yllätykseksi voi jäädä se, minne lähdette yöksi.', ["esine"], 'Kysy mieluummin malli tai käyttötapa etukäteen. Tarkista paino, sisämitat ja palautusehdot.']]
    ],
    kalastus: [
      [9, ['Opastettu kalastuspäivä veneellä', 'Kysy, haluaako saaja opetella uutta tekniikkaa vai päästä tutulle järvelle paikallisen oppaan kanssa.', ["elamys"], 'Varmista vene, turvavarusteet, luvat ja mahdollisuus vaihtaa päivää.', 'Kutsu tänään']]
    ]
  };
  // Extra ideas use the budget slots of the original catalog. A category can fill only the slots it needs.
  const extraCatalog = {
    retkeily: [
      ['Oma aarrekartta', 'Piirrä lähimetsän karttaan kolme rastia. Kirjoita jokaiseen vihje, jonka avulla saaja löytää seuraavan. Viimeisellä odottaa kirje sinulta.', ["itse"], 'Reitin pitää sopia sen kauden oloihin, jolloin olette menossa.', 'Kutsu tänään'],
      ['Rakkolaastarit retkireppuun', 'Kokoa pieni laastaripussi varpaille ja kantapäille, jos saaja tekee pitkiä päiväretkiä.', ["esine"], 'Varmista, onko repussa jo ensiapupussi vaihtolaastareineen.', 'Nouto, jos saatavilla'],
      ['Vedenpitävä karttatasku', 'Paperikartan voi taittaa taskuun niin, että päivän reitti näkyy molemmin puolin.', ["esine"], 'Mittaa kartta taitettuna ja tarkista sulkimen tiiviys.', 'Nouto, jos saatavilla'],
      ['Kuivapussi vaihtovaatteille', 'Päiväretkelle riittää tilaa kuiville sukille ja paidalle. Pidemmälle reissulle voi valita suuremman pussin.', ["esine"], 'Liian iso pussi vie pienessä repussa turhaan tilaa.'],
      ['Kattila retkikeittimeen', 'Kun saaja kokkaa usein kahdelle, hieman leveämpi kattila voi olla kätevä.', ["esine"], 'Kattilan on istuttava tukevasti juuri hänen keittimeensä.'],
      ['Kompassiretki kartan kanssa', 'Merkitse tutulle polulle kolme rastia ja anna saajalle kartta ja kompassi. Viimeisellä rastilla odottavat eväät.', ["elamys"], 'Harjoitelkaa reitillä, jolta on helppo palata lähtöpaikalle.', 'Kutsu tänään'],
      ['Vaellussauvat', 'Kokoon taittuvat sauvat on helpompi kiinnittää reppuun silloin, kun kädet tarvitaan muuhun.', ["esine"], 'Tarkista säädetty pituus ja sommat, jos saaja retkeilee lumessa.'],
      ['Yö varaustuvassa', 'Valitse tupa, johon pääsette kohtuullisen matkan päästä, ja ehdota kortissa kahta viikonloppua.', ["elamys"], 'Selvitä varauskäytäntö ja mitä omia yöpymistarvikkeita tuvassa tarvitaan.', 'Kutsu tänään']
    ],
    liikunta: {
      4: ['Suosikkijoukkueen retropaita', 'Etsi paita kaudelta, josta saaja puhuu vieläkin. Vanha vieraspaita voi olla parempi löytö kuin uusin kotipaita.', ["esine"], 'Vertaa kokotaulukkoa saajan käyttämään paitaan ja tarkista paidan tuotehinta.', undefined, {
        label: 'Katso FansJerseyHubista',
        url: 'https://www.awin1.com/cread.php?awinmid=126139&awinaffid=3170904&clickref=lahjavalitsin&ued=https%3A%2F%2Ffansjerseyhub1.com%2Fcollections%2Fretro-jerseys',
        sponsored: true
      }],
      0: ['Frisbeegolf lainakiekoilla', 'Lainaa pari kiekkoa ja kutsu hänet lähiradalle. Ensimmäisestä puuosumasta saa valita evästaukopaikan.', ["elamys"], 'Aloittakaa lyhyiltä väyliltä, joilta kiekko löytyy helposti.', 'Kutsu tänään'],
      3: ['Sulkapallovuoro kahdelle', 'Varaa tunti ja tuo pari palloa mukana. Loppuun voi jättää vartin vapaata läpsyttelyä.', ["elamys"], 'Laske vuoron lisäksi vuokramailat, jos omia ei ole.', 'Kutsu tänään'],
      5: ['Starttipaikka kisaan ja omat huoltojoukot', 'Maksa ilmoittautuminen saajan toivomaan juoksu- tai pyöräilytapahtumaan. Tee kannustuskyltti ja hoida eväät maalissa.', ["elamys"], 'Sopikaa matka ja päivä ennen maksua. Laske mukaan mahdolliset matkat ja maksullinen ajanotto.', 'Kutsu tänään'],
      7: ['Melonnan alkeiskurssi', 'Valitse rauhallisella vedellä järjestettävä kurssi ja ehdota kahta sopivaa päivää.', ["elamys"], 'Katso uimataitovaatimus ja varmista, että liivit ja muut varusteet saa paikan päältä.', 'Kutsu tänään']
    },
    kahvi: [
      ['Suodatinpaperit tuttuun keittimeen', 'Jos paperit loppuvat aina kesken, osta oikea koko ja lisää korttiin kutsu kahville.', ["esine"], 'Keittimen mukaan tarvitaan joko litteäpohjainen tai kartiomainen suodatin.', 'Nouto, jos saatavilla'],
      ['Kahvi ja korvapuusti leipomosta', 'Hae tuore pulla ja juuri sellaista kahvia, jota saaja yleensä tilaa.', ["syotava"], 'Anna lahja silloin, kun pulla on tuore. Huomioi ruokarajoitteet.', 'Nouto tai kutsu'],
      ['Kaksi kahvia sokkomaisteluun', 'Pyydä paahtimolta kahta erilaista kahvia. Merkitse kupit kirjaimilla A ja B ja arvatkaa, kumpi on kumpaa.', ["syotava"], 'Tilaa sama jauhatus molempiin, jos kahvi keitetään samalla tavalla.', 'Nouto, jos saatavilla'],
      ['Termomuki työmatkalle', 'Valitse muki, josta voi juoda yhdellä kädellä ja jonka kannen saa purettua pesua varten.', ["esine"], 'Mittaa mukiteline tai keittimen alla oleva tila ennen ostoa.'],
      ['Sorso Smart Mini -kahvivaaka', 'Hän tietää, monellako grammalla papuja aamukahvi onnistuu. Sinun tarvitsee tietää vain, mahtuvatko vaaka ja kuppi päällekkäin espressokoneen alle.', ["esine"], 'Espressokoneen alle on mahduttava sekä vaa\'an että kupin.'],
      ['Paahtimon sähköinen lahjakortti', 'Valitse paahtimo, jolta saaja voi noutaa tai tilata tuttuun keittimeensä sopivaa kahvia.', ["kortti"], 'Valitse kortin arvo saajan toiveen mukaan.', 'Sähköinen'],
      ['Lämpötilasäädettävä teekeitin', 'Eri teelaadut hautuvat eri lämpötiloissa. Valitse kannu, johon saa asetettua myös matalamman lämpötilan.', ["esine"], 'Varmista, että keittimen säätö kattaa saajan tavallisimmat teet.'],
      ['Kahvikurssi kahdelle', 'Varatkaa maisteluun kaksi paikkaa ja verratkaa, mitä kumpikin tunnistaa kupeista.', ["elamys"], 'Katso, onko ryhmä tarkoitettu aloittelijoille vai pidempään harrastaneille.', 'Kutsu tänään']
    ],
    lautapelit: [
      ['Oma tietovisa peliporukalle', 'Montako junaa missasitte mökkireissulla? Kuka voitti viimeksi yhdellä pisteellä? Kirjoita kymmenen kysymystä, joihin juuri tämä porukka osaa vastata.', ["itse"], 'Jätä pois jutut, jotka nolaisivat jonkun porukassa.', 'Itse tehty'],
      ['Noppia tai uusi korttipakka', 'Roolipelaajalle voi hakea erikoisnopat. Mökkipeliin usein riittää kunnon pelikorttipakka.', ["esine"], 'Tarkista nopan tyyppi, sillä kaikki pelit eivät käytä kuusisivuista.', 'Nouto, jos saatavilla'],
      ['Kaksintaistelu vartissa', 'Valitse nimenomaan kahdelle tehty peli, jossa ehtii ottaa heti revanssin. Kirjoita korttiin: häviäjä keittää kahvit.', ["esine"], 'Katso peliaika laatikon kyljestä.', 'Nouto, jos saatavilla'],
      ['Korttisuojat suosikkipeliin', 'Katso korttien mitat ja määrät pelilaatikosta tai valmistajan ohjeesta.', ["esine"], 'Suojatut kortit eivät aina mahdu vanhaan säilytyslokeroon.'],
      ['Lokerikko pelin osille', 'Valitse lokerikko, jolla saaja voi nostaa pelimerkit laatikosta suoraan pöytään.', ["esine"], 'Eri painoksissa laatikon mitat ja osien määrä voivat poiketa.'],
      ['Ilta lautapelikahvilassa', 'Tarjoa pöytä, juomat ja ensimmäinen erä. Kysy, minkä pelin saaja haluaa avata ensin.', ["elamys"], 'Varmista, tarvitaanko pöytävaraus ja veloitetaanko peliajasta.', 'Kutsu tänään'],
      ['Kampanjapeli tutulle porukalle', 'Pitkä tarina saa jatkua peli-illasta toiseen, jos sama porukka pääsee paikalle.', ["esine"], 'Vaihtuvalla kokoonpanolla kannattaa valita yhden illan pelejä.'],
      ['Lautapeliviikonloppu mökillä', 'Maksa lahjaksi saajan osuus mökkivuokrasta ja lupaa hoitaa ensimmäisen illan pelit ja ruoat.', ["elamys"], 'Sopikaa porukan koko ja jaettavat kulut ennen varausta.', 'Kutsu tänään']
    ],
    elamykset: [
      ['Kävely kolmen rakennuksen kautta', 'Valitse läheltä kolme taloa, joista tiedät tai löydät kiinnostavan tarinan. Merkitse reitti karttaan.', ["elamys"], 'Jätä kierrokselle mahdollisuus istua tai siirtyä sisälle huonolla säällä.', 'Itse tehty'],
      ['Pieni katuruokakierros', 'Valitse kaksi paikkaa, joissa voitte jakaa annoksen ja jatkaa sitten matkaa.', ["elamys"], 'Katso ruokarajoitteet ja viikon aukioloajat etukäteen.', 'Kutsu tänään'],
      ['Uimaan ja kaakaolle', 'Pakkaa laukkuun kaksi pyyhettä ja tarjoa uimahallireissun jälkeen kaakaot. Saaja päättää, lasketaanko mäkeä vai polskitaanko rauhassa.', ["elamys"], 'Laske mukaan molempien pääsyliput.', 'Kutsu tänään'],
      ['Kuvauskävely ja omat paperikuvat', 'Valitkaa reitti ja aihe, esimerkiksi pihan ovet tai kevään ensimmäiset värit. Tulosta parhaat otokset.', ["elamys"], 'Kysy, haluaako saaja olla enemmän kameran takana vai edessä.'],
      ['Lippu paikallisotteluun', 'Etsi ottelu, josta saisitte hyvät paikat vierekkäin. Tarkista pääseekö kotiin vielä pelin jälkeen.', ["elamys"], 'Katso katsomokartasta, etteivät kaiteet tai tolpat jää eteen.', 'Sähköinen'],
      ['Tanssikoulun kokeilutunti', 'Aloittakaa alkeistunnista ja antakaa saajan valita, houkutteleeko salsa vai joku muu laji.', ["elamys"], 'Osa tunneista vaatii oman parin, osa ei.', 'Kutsu tänään'],
      ['Opastettu ruokakierros', 'Valitse kierros, jonka pysähdyksissä pääsee maistamaan ruokia, joita saaja ei tunne ennestään.', ["elamys"], 'Kysy, kuinka pitkä matka kävellään ja voiko maistiaisia vaihtaa.'],
      ['Junaretki uuteen kaupunkiin', 'Valitse junaradan varrelta kaupunki, jonka läpi yleensä vain ajatte. Anna kortissa menopaluu ja ensimmäinen pysähdyspaikka asemalta.', ["elamys"], 'Katso viimeinen paluujuna ennen lähtöä.', 'Kutsu tänään']
    ],
    ruoka: {
      1: ['Dumpling-ilta kotona', 'Hanki valmiit taikinalevyt ja tee yksi hyvä täyte. Paistakaa nyytit yhdessä ja syökää ensimmäinen pannullinen heti hellan ääressä.', ["syotava"], 'Katso täytteen ja dippikastikkeen allergeenit.', 'Itse tehty'],
      3: ['Oliiviöljyjen maisteluilta', 'Tuo kaksi erilaista oliiviöljyä ja tuore leipä. Kaada öljyt pikkulautasille ja kastakaa leipää kumpaankin. Kumman valitsisitte kotiin?', ["syotava"], 'Saman tuoreusluokan ja eri lajikkeiden vertailu on kiinnostavinta.', 'Nouto, jos saatavilla'],
      6: ['Ravintolalounas kahdelle', 'Yllätyslounas voi olla helpompi sovittaa kalenteriin kuin pitkä illallinen.', ["elamys"], 'Laske kahden ruoka ja juomat ennen kuin valitset paikan.', 'Kutsu tänään'],
      4: ['Juustolautanen pienjuustolasta', 'Pyydä juustotiskiltä kolme erilaista juustoa ja valitse mukaan hillo tai rapeaa leipää. Järjestä maistelu yhdessä, jos saaja pitää yllätysmauista.', ["syotava"], 'Kysy ruokavaliot ja pakkaa kylmää tarvitsevat juustot kylmälaukkuun.', 'Nouto, jos saatavilla']
    },
    musiikki: {
      0: ['Pikkuvihko keikkakuvista', 'Taita paperista pieni kiertuevihko. Liimaa mukaan kuvat kolmelta yhteiseltä keikalta ja kirjoita viereen, mikä biisi soi päässä kotimatkalla.', ["itse"], 'Kirjoita kuvien viereen myös päivät ja paikat, jos muistat ne.', 'Itse tehty'],
      3: ['Paita lempibändin kiertueelta', 'Muistaako hän vielä ensimmäisen keikkansa biisijärjestyksenkin? Etsi bändin kaupasta paita juuri siltä kiertueelta.', ["esine"], 'Mallien koot vaihtelevat. Vertaa mittoja saajan tuttuun paitaan.', 'Nouto, jos saatavilla'],
      4: ['Ensimmäinen laulutunti', 'Jos ystävä on haaveillut laulutunneista, anna hänelle kaksi 45 minuutin tuntia. Opetuspaikan hän sopii opettajan kanssa.', ["elamys"], 'Varaa alkeiskerta opettajalle, joka ottaa myös kertakävijöitä.', 'Kutsu tänään'],
      6: ['Oma kappale äänitysstudiossa', 'Tarjoa studiotunti saajalle, jolla on valmis kappale tai halu äänittää oma versio suosikistaan.', ["elamys"], 'Kysy, sisältyykö tuntiin äänittäjä ja saako valmiin tiedoston mukaan.', 'Kutsu tänään']
    },
    kirjat: {
      0: ['Kirjanvaihtoilta', 'Sopikaa, että kumpikin löytää hyllystään yhden kirjan toiselle. Kertokaa samalla, miksi valitsitte sen.', ["aineeton"], 'Valitse kirja, jonka uskallat luovuttaa myös pitkäksi aikaa.', 'Kutsu tänään'],
      2: ['Kirjallinen yllätyspaketti', 'Kääri kaksi käytettyä kirjaa erikseen ja kirjoita kumpaankin kolme vihjettä. Anna saajan päättää, kumman hän avaa ensin.', ["esine"], 'Vältä tuplat pyytämällä kuva hyllystä tai valitsemalla tuntemattomampi teos.', 'Nouto, jos saatavilla'],
      4: ['Kuvitettu painos suosikkikirjasta', 'Etsi siitä puhki luetusta lempikirjasta kuvitettu painos. Kirjoita väliin lappu sivulle, jonka haluaisit nähdä ensimmäisenä kuvana.', ["esine"], 'Tarkista, onko kuvitettu painos eri kielellä kuin saajan oma kappale.', 'Nouto, jos saatavilla'],
      5: ['Kirjansidontapaja', 'Kokeilkaa, miten paperiarkit muuttuvat omaksi muistikirjaksi.', ["elamys"], 'Kysy, sisältyvätkö paperi ja muut materiaalit hintaan.', 'Kutsu tänään'],
      6: ['Kirjoituskurssi omalle tarinalle', 'Tarjoa viikonlopun kurssi tai osuus siitä saajalle, joka on puhunut novellin tai muistelman kirjoittamisesta.', ["elamys"], 'Selvitä ryhmän taso, kurssin työmäärä ja se, saako omasta tekstistä palautetta.', 'Kutsu tänään']
    },
    puutarha: {
      0: ['Kasteluapu lomalle', 'Tarjoudu käymään kasvien luona, kun saaja on reissussa. Myös parvekkeen ruukut voi ottaa mukaan sopimukseen.', ["aineeton"], 'Pyydä kasteluohjeet ja sovi avaimista ennen lähtöä.', 'Kutsu tänään'],
      3: ['Kimppu itse poimittuna', 'Etsi kukkapelto, jossa saa kerätä kukat itse. Tarjoa kimppu ja lähde mukaan.', ["elamys"], 'Kukkapellot ovat auki kausittain. Kysy myös, maksetaanko varresta vai kimpusta.', 'Kutsu tänään'],
      4: ['Kukkasidontapaja', 'Varaa paikka työpajaan, jossa saaja tekee kauden kukista oman kimpun tai kranssin kotiin.', ["elamys"], 'Tarkista, sisältyvätkö kukat, välineet ja ohjaus samaan hintaan.', 'Kutsu tänään'],
      6: ['Lahjakortti taimistoon', 'Saaja voi käyttää kortin keväällä sellaiseen taimeen, jonka kasvuolot hän tuntee.', ["kortti"], 'Kortin olisi hyvä olla voimassa kasvukauden alkuun asti.', 'Sähköinen']
    },
    korut: {
      1: ['Itse ommeltu korurulla', 'Ompele ketjuille ja korvakoruille omat taskut kangaspalaan. Lisää reunaan nauha, jolla rullan saa solmittua kiinni matkaa varten.', ["itse"], 'Tee kiinnitys pehmeästä materiaalista, joka ei naarmuta metallia.', 'Itse tehty'],
      3: ['Lasiriipus paikalliselta tekijältä', 'Etsi lasiriipus hänen lempivärissään. Nosta sitä ikkunaa vasten: läpikuultava lasi näyttää valossa ihan erilaiselta kuin pöydällä.', ["esine"], 'Kevyt koru on mukavampi, jos ketju on ohut.', 'Nouto, jos saatavilla'],
      4: ['Lempikorun kunnostus', 'Tarjoa vanhalle korulle uusi lukko, lyhennys tai puhdistus kultasepällä.', ["aineeton"], 'Kysy omistajan lupa ennen kuin viet arvokkaan korun liikkeeseen.', 'Kutsu tänään'],
      6: ['Hopeasormus omasta luonnoksesta', 'Tarjoa kultasepän ohjaama työpaja, jossa saaja tekee ja viimeistelee oman hopeasormuksensa.', ["elamys"], 'Kysy, kuuluuko hopea hintaan ja kenelle työpaja on tarkoitettu.', 'Kutsu tänään']
    },
    pelaaminen: {
      0: ['Kotiturnaus suosikkipelissä', 'Piirrä ottelukaavio ja leikkaa kartongista kiertopokaali. Pelatkaa lyhyet erät, jotta kaikki pääsevät ohjaimiin. Mestari saa nimensä pokaaliin.', ["itse","elamys"], 'Sopikaa lyhyet erät, niin seuraavan vuoro tulee pian.', 'Itse tehty'],
      2: ['Sohvapeli kahdelle', 'Valitse peli, jossa selvitätte kentän samalla sohvalla. Peli-ilta alkaa siitä, että ojennat saajalle ykkösohjaimen.', ["esine"], 'Etsi pelin tiedoista paikallinen kaksinpeli. Pelkkä verkkomoninpeli ei riitä.', 'Sähköinen'],
      4: ["Super Mario Party Jamboree Switchille", "Kutsu porukka koolle ja varaa kaikille oma ohjain. Jamboreessa minipelien mestari ei välttämättä ole se, jolla on lopussa eniten tähtiä.", ["esine"], "Nintendo Switchin peliversio. Osa minipeleistä vaatii Joy-Con-liikeohjaimet.", undefined, {
        label: "Katso Super Mario Party Jamboree – CS Megastore", shop: "CS Megastore", sponsored: true, checked: true, matchType: 'exact', checkedOn: '31.12.2026',
        url: "https://go.csmegastore.fi/t/t?a=1811255740&as=2135692721&t=2&tk=1&cupa_sku=21032177&fid=1684&epi=lahjavalitsin&epi2=pelaaminen-lisa-4&url=https%3A%2F%2Fwww.csmegastore.fi%2Fi%2F21032177%2Fnintendo-super-mario-party-jamboree-peli-nintendo-switch-uk4"
      }, undefined, {price: 53.7, checked: '31.12.2026'}],
      5: ['Ilta pelihallissa', 'Anna ilta pelihallissa ja haastakaa toisenne kolmessa pelissä. Tasapeli ratkaistaan flipperillä.', ["elamys"], 'Katso, ostetaanko hallissa peliaikaa vai maksetaanko kierroksista erikseen.', 'Kutsu tänään'],
      7: ['Osuus toivottuun pelikonsoliin', 'Kootkaa kimppalahja konsoliin, josta saaja on jo puhunut. Merkitkää korttiin summa ja antakaa hänen valita malli.', ["esine"], 'Tarkista ennen ostamista, haluaako saaja levyaseman ja mitä pelejä hän aikoo pelata.']
    },
    vaatteet: {
      0: ['Lempivaatteelle huoltoilta', 'Anna hänen valita vaate, joka jää aina kaappiin puuttuvan napin tai nukan takia. Lupaa laittaa se taas käyttökuntoon.', ["aineeton"], 'Noudata pesuohjetta ja kysy lupa ennen käsittelyä.', 'Kutsu tänään'],
      3: ['Itse kirjailtu kangaskassi', 'Kirjaile kassiin jotain, mistä tunnistaisit ystäväsi kaukaa. Vaikka se keltainen polkupyörä, jolla hän ajaa joka paikkaan.', ["itse"], 'Pese ja silitä kassi ennen kirjontaa, jos kangas kutistuu pesussa.', 'Itse tehty'],
      5: ['Lempikengät takaisin käyttöön', 'Tarjoa kuluneen parin huolto suutarilla, kun omistaja kertoo, mikä kengissä haittaa.', ["aineeton"], 'Pyydä arvio työn hinnasta ennen korjauksen tilaamista.', 'Kutsu tänään'],
      6: ['Vintage-aarre hänen valitsemaltaan vuosikymmeneltä', 'Anna budjetti yhteen löytöön ja kiertäkää yhdessä liikkeet, joista saaja on puhunut.', ["elamys","esine"], 'Kysy, haluaako hän metsästää esimerkiksi nahkatakkia, juhlamekkoa vai bändipaitaa.', 'Kutsu tänään']
    },
    kauneus: {
      1: ['Yksi väri seuraavaan juhlaan', 'Valitse kynsilakka saajan lempivärissä ja kirjoita korttiin, missä juhlassa sitä olisi hauska käyttää.', ["esine"], 'Tarkista, käyttääkö saaja tavallista lakkaa vai geelilakkaa.', 'Nouto, jos saatavilla'],
      2: ['Neljä YSL:n minituoksua', 'Rasiassa on neljä 7,5 ml:n pulloa. Anna tuoksujen ystävän kokeilla yhtä kerrallaan ja arvaa, mikä niistä pääsee ensimmäisenä iltamenoihin.', ["esine"], 'Jätä tuoksulahja väliin, jos voimakkaat hajut aiheuttavat saajalle oireita.', 'Nouto, jos saatavilla'],
      4: ['Lahjakortti saajan omalle parturille', 'Jos saaja käy aina samalla tekijällä, kortti tuttuun paikkaan on helppo ottaa käyttöön.', ["elamys","kortti"], 'Varmista kortin voimassaoloaika ja sopiva summa tavalliselle käynnille.', 'Sähköinen'],
      6: ['Oman tuoksun suunnittelupaja', 'Varaa tuoksuista innostuneelle paikka pajaan, jossa hän sekoittaa ja pullottaa oman tuoksunsa.', ["elamys"], 'Varmista, sisältyvätkö ohjaus ja kotiin vietävä pullo hintaan.', 'Kutsu tänään']
    },
    koti: {
      1: ['Pieni taidevedos kotiseudulta', 'Tuttu rantamaisema tai koulumatkan varrella ollut talo voi herättää kokonaisen ryöpyn muistoja. Etsi paikallisen taiteilijan kortti ja kehystä se.', ["esine"], 'Poimi tavalliseen kehyskokoon sopiva vedos, jos annat mukaan kehyksen.', 'Nouto, jos saatavilla'],
      2: ['Kehystetty kuva saajan lempipaikasta', 'Tulosta oma kuva tutulta mökiltä, kotikadulta tai yhteiseltä reissulta. Lisää yksinkertainen kehys.', ["esine"], 'Vertaa kuvan mittasuhdetta kehykseen, ettei reunoilta leikkaannu tärkeää.', 'Nouto, jos saatavilla'],
      4: ['Kukkia kolmelle viikolle', 'Sovi, että viet saajalle pienen sesonkikimpun kolmena peräkkäisenä viikkona.', ["esine"], 'Varmista, sopivatko leikkokukat kotiin, jossa on eläimiä tai hajusteherkkä asukas.', 'Nouto, jos saatavilla'],
      5: ['Astian maalaus keramiikkastudiolla', 'Valitkaa valmiiksi muotoiltu kippo tai lautanen ja maalatkaa siihen oma kuvio.', ["elamys"], 'Kysy, laskutetaanko astia ja maalausaika erikseen.', 'Kutsu tänään'],
      6: ['Käsintehty tarjoiluvati juustoillalle', 'Valitse paikallisen keraamikon vati ja anna se ensimmäisellä kerralla täynnä saajan lempijuustoja.', ["esine","syotava"], 'Tarkista, että lasite soveltuu ruoalle ja vati mahtuu saajan kaappiin.']
    },
    lemmikit: {
      0: ['Yksi sovittu koiranulkoilutus', 'Tarjoudu hoitamaan tuttu iltalenkki ja sovi aika sekä reitti omistajan kanssa.', ["aineeton"], 'Sopii vain koiralle, jonka kanssa saat kuljettua turvallisesti.', 'Kutsu tänään'],
      3: ['Nuuskumatto', 'Jos koira etsii mielellään nameja, se voi saada matosta tekemistä sadekelin päiviksi.', ["esine"], 'Kysy omistajalta, käyttääkö koira mattoa rauhassa vai repiikö se kankaan palasiksi.', 'Nouto, jos saatavilla'],
      5: ['Piirretty lemmikkimuotokuva', 'Tilaa kuva, johon tekijä saa malliksi omistajan suosikkiotoksen.', ["esine"], 'Tarkista toimitusaika ja sovi, kuuluuko hintaan kehys.'],
      6: ['Kuvausretki lemmikin kanssa', 'Varaa eläimiin tottunut kuvaaja ja antakaa omistajan valita paikka, jossa lemmikki viihtyy.', ["elamys"], 'Kysy, montako viimeisteltyä kuvaa hintaan sisältyy.', 'Kutsu tänään']
    },
    kalastus: {
      0: ['Mökkijärven saalispäiväkirja', 'Piirrä vihkon alkuun mökkiranta ja merkitse ensimmäinen ottipaikka. Jättäkää seuraavalle sivulle tilaa myös sille isolle, joka pääsi karkuun.', ["itse"], 'Ohutkin vihko säilyy reissussa, kun sen pakkaa kuivapussiin.', 'Itse tehty'],
      3: ['Polarisoivat lasit vesille', 'Lasit vähentävät veden pinnan häikäisyä. Sopii esimerkiksi rannalta heittävälle kalastajalle.', ["esine"], 'Polarisaatio ja UV-suoja ovat eri ominaisuuksia. Tarkista molemmat.', 'Nouto, jos saatavilla'],
      4: ['Kelan huolto lahjaksi', 'Jos tuttu kela rahisee mutta on muuten rakas, tarjoa sille huolto ennen mökkikautta.', ["kortti"], 'Lähetä huoltoon kelan malli ja pyydä hinta ennen tilausta.', 'Kutsu tänään'],
      6: ['Oma vaappu alusta asti', 'Anna paikka vaappupajaan. Mitä kirjavampi kylki, sitä helpompi oma luomus on tunnistaa vieherasiasta.', ["elamys"], 'Kysy, ehtiikö valmiin vaapun ottaa samana päivänä mukaan.', 'Kutsu tänään']
    },
    askartelu: {
      0: ['Vapaa iltapäivä kesken olevalle työlle', 'Tarjoudu hoitamaan iltaruoka tai kauppareissu, jotta saaja saa viimeistellä oman projektinsa rauhassa.', ["aineeton"], 'Sopikaa aika, jolloin saaja haluaa oikeasti tehdä käsitöitä.', 'Kutsu tänään'],
      2: ['Tarvikkeet näkyvään paikkaukseen', 'Pakkaa paikkauslankaa, neula ja tilkku, jolla voi peittää reiän tarkoituksella näkyvästi.', ["esine"], 'Valitse langan paksuus vaatteen materiaalin mukaan.', 'Nouto, jos saatavilla'],
      4: ['Linopainannan aloituspakkaus', 'Paketilla voi painaa ensimmäiset kortit tai pienet vedokset omasta kuviosta.', ["esine"], 'Katso, ovatko laatta, väri, tela ja työkalut kaikki mukana.', 'Nouto, jos saatavilla'],
      6: ['Lasinpuhalluskokeilu', 'Lahja sille, joka jäisi lasipajan ikkunaan koko päiväksi. Tällä kertaa hän pääsee itse mukaan tekemään lasiesinettä.', ["elamys"], 'Tarkista, mitä osallistuja pääsee tekemään itse ja milloin työ on noudettavissa.', 'Kutsu tänään']
    }
  };

  // The numbers below refer to positions in the original catalog, starting from zero.
  const quickCatalog = {
    retkeily: {0:'Itse tehty', 1:'Itse tehty', 2:'Nouto, jos saatavilla', 4:'Nouto, jos saatavilla'},
    ruoka: {0:'Itse tehty', 1:'Nouto, jos saatavilla', 2:'Nouto, jos saatavilla', 5:'Kutsu tänään', 7:'Sähköinen'},
    musiikki: {0:'Itse tehty', 1:'Nouto, jos saatavilla', 3:'Kutsu tänään', 5:'Sähköinen'},
    kirjat: {0:'Itse tehty', 1:'Itse tehty', 2:'Nouto, jos saatavilla', 3:'Sähköinen', 5:'Sähköinen', 6:'Sähköinen'},
    puutarha: {0:'Itse tehty', 1:'Itse tehty', 3:'Kutsu tänään', 2:'Nouto, jos saatavilla', 5:'Kutsu tänään', 7:'Kutsu tänään'},
    korut: {0:'Kutsu tänään', 2:'Nouto, jos saatavilla', 5:'Kutsu tänään'},
    pelaaminen: {0:'Itse tehty', 1:'Sähköinen', 3:'Sähköinen'},
    liikunta: {0:'Itse tehty', 2:'Nouto, jos saatavilla', 3:'Kutsu tänään', 7:'Kutsu tänään'},
    kahvi: {1:'Nouto, jos saatavilla', 2:'Kutsu tänään'},
    vaatteet: {1:'Nouto, jos saatavilla', 5:'Kutsu tänään'},
    kauneus: {0:'Itse tehty', 1:'Nouto, jos saatavilla', 5:'Sähköinen', 7:'Kutsu tänään'},
    lautapelit: {0:'Itse tehty', 1:'Nouto, jos saatavilla', 5:'Kutsu tänään'},
    koti: {1:'Nouto, jos saatavilla', 2:'Nouto, jos saatavilla', 5:'Kutsu tänään'},
    lemmikit: {0:'Nouto, jos saatavilla', 1:'Itse tehty', 5:'Kutsu tänään', 7:'Kutsu tänään'},
    elamykset: {0:'Kutsu tänään', 1:'Sähköinen', 5:'Sähköinen', 7:'Kutsu tänään'},
    kalastus: {0:'Itse tehty', 1:'Itse tehty', 2:'Nouto, jos saatavilla', 5:'Sähköinen', 7:'Kutsu tänään'},
    askartelu: {0:'Itse tehty', 1:'Nouto, jos saatavilla', 3:'Nouto, jos saatavilla', 5:'Kutsu tänään', 7:'Kutsu tänään'}
  };
  const quickWildcard = [
    ['Itse tehty', 'Itse tehty', 'Nouto, jos saatavilla', 'Kutsu tänään', 'Itse tehty', 'Kutsu tänään', 'Kutsu tänään', 'Itse tehty'],
    ['Itse tehty', 'Nouto, jos saatavilla', 'Kutsu tänään', 'Kutsu tänään', 'Nouto, jos saatavilla', 'Kutsu tänään', 'Nouto, jos saatavilla', 'Sähköinen'],
    ['Sähköinen', 'Kutsu tänään', 'Sähköinen', 'Kutsu tänään', 'Kutsu tänään', 'Nouto, jos saatavilla', 'Nouto, jos saatavilla', 'Kutsu tänään'],
    ['Kutsu tänään', 'Kutsu tänään', 'Sähköinen', 'Kutsu tänään', 'Sähköinen', 'Kutsu tänään', 'Nouto, jos saatavilla', 'Kutsu tänään'],
    ['Sähköinen', 'Kutsu tänään', 'Kutsu tänään', 'Kutsu tänään', 'Kutsu tänään', 'Kutsu tänään', '', 'Kutsu tänään']
  ];
  const ideaLabels = {
    esine: 'Tavaraidea', syotava: 'Herkkuidea', itse: 'Tee itse', elamys: 'Elämysidea',
    kortti: 'Lahjakortti-idea', aineeton: 'Aikaa tai apua'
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
  const recipientLabels = {
    kumppani: 'kumppanille', ystava: 'ystävälle', vanhempi: 'vanhemmalle',
    lapsi: 'lapselle', teini: 'teinille', tyokaveri: 'työkaverille'
  };
  // Curated picks by recipient. Each line is one price band, from lowest to highest.
  const recipientPicks = {
    kumppani: `
      yleinen-0-0 yleinen-0-1 ruoka-lisa-1 musiikki-0 korut-0 kauneus-0 lemmikit-lisa-0 elamykset-0 retkeily-1
      yleinen-1-2 yleinen-1-0 elamykset-3 koti-lisa-2 korut-lisa-3 lautapelit-lisa-2 retkeily-3 ruoka-lisa-3 pelaaminen-lisa-2
      yleinen-2-4 yleinen-2-5 yleinen-2-3 musiikki-5 koti-lisa-4 kirjat-lisa-4 vaatteet-lisa-5 retkeily-5 elamykset-5 pelaaminen-lisa-4 elamykset-filmikuvausretki kahvi-mutteripannu askartelu-jaateloauto
      yleinen-3-1 yleinen-3-5 yleinen-3-3 ruoka-7 kauneus-7 korut-6 elamykset-7 retkeily-lisa-7 yleinen-3-4
      yleinen-4-5 yleinen-4-7 yleinen-4-0 yleinen-4-1 elamykset-premium-2 askartelu-premium-0 koti-premium-0 koti-premium-1
    `,
    ystava: `
      yleinen-0-5 yleinen-0-7 retkeily-1 retkeily-lisa-0 ruoka-lisa-1 kirjat-lisa-0 liikunta-lisa-0 musiikki-lisa-0 lautapelit-lisa-0 lemmikit-lisa-0 kalastus-lisa-0
      yleinen-1-4 yleinen-1-7 retkeily-2 retkeily-lisa-2 retkeily-lisa-3 ruoka-lisa-3 musiikki-3 elamykset-2 liikunta-lisa-3 askartelu-lisa-2 pelaaminen-lisa-2 kahvi-lisa-2 vaatteet-lisa-3
      yleinen-2-1 yleinen-2-4 yleinen-2-6 retkeily-5 retkeily-lisa-5 musiikki-lisa-4 kirjat-lisa-5 lemmikit-lisa-5 pelaaminen-lisa-5 kahvi-5 kalastus-lisa-4 askartelu-lisa-4 pelaaminen-lisa-4 elamykset-filmikuvausretki kahvi-mutteripannu askartelu-jaateloauto
      yleinen-3-7 yleinen-3-5 yleinen-3-4 yleinen-3-2 ruoka-6 retkeily-lisa-7 elamykset-lisa-7 liikunta-lisa-7 lautapelit-lisa-7 kalastus-7
      yleinen-4-4 yleinen-4-7 yleinen-4-1 yleinen-4-6 askartelu-premium-2 pelaaminen-premium-2 koti-premium-0 koti-premium-1
    `,
    vanhempi: `
      yleinen-0-6 yleinen-0-3 kahvi-1 puutarha-lisa-0 ruoka-0 kirjat-0 retkeily-lisa-0 musiikki-0 kalastus-lisa-0 lemmikit-lisa-0
      yleinen-1-6 yleinen-1-0 yleinen-1-7 koti-lisa-2 ruoka-3 puutarha-lisa-3 kirjat-3 kahvi-lisa-2 retkeily-2 kalastus-lisa-3
      yleinen-2-5 yleinen-2-3 yleinen-2-6 yleinen-2-7 koti-lisa-4 puutarha-5 kirjat-4 kahvi-5 elamykset-5 kalastus-lisa-4 retkeily-lisa-4 elamykset-filmikuvausretki kahvi-mutteripannu askartelu-jaateloauto
      yleinen-3-4 yleinen-3-6 yleinen-3-1 ruoka-lisa-6 puutarha-lisa-6 elamykset-lisa-7 askartelu-7 kalastus-7 retkeily-6
      yleinen-4-0 yleinen-4-2 yleinen-4-5 yleinen-4-6 elamykset-premium-2 kalastus-premium-0 koti-premium-0 koti-premium-1
    `,
    lapsi: `
      yleinen-0-4 yleinen-0-5 askartelu-1 lautapelit-1 lautapelit-lisa-0 korut-0 pelaaminen-lisa-0 retkeily-lisa-0 ruoka-lisa-1
      yleinen-1-4 kirjat-2 askartelu-3 puutarha-3 elamykset-lisa-2 elamykset-lisa-3 pelaaminen-2 lautapelit-2 retkeily-2 liikunta-2
      yleinen-2-4 kirjat-lisa-4 koti-lisa-5 pelaaminen-lisa-5 elamykset-lisa-4 retkeily-lisa-5 yleinen-2-1 lemmikit-lisa-5 pelaaminen-lisa-4
      yleinen-3-0 yleinen-3-3 yleinen-3-2 elamykset-lisa-7 elamykset-7 retkeily-6 retkeily-7 lautapelit-lisa-7
      pelaaminen-premium-0 pelaaminen-premium-2 yleinen-4-3 yleinen-4-2
    `,
    teini: `
      pelaaminen-pelit liikunta-goal-suomi askartelu-astro kirjat-hevoshullu
      pelaaminen-lisa-0 pelaaminen-1 musiikki-lisa-0 askartelu-1 yleinen-0-5 liikunta-lisa-0 lautapelit-1 retkeily-lisa-0 korut-1
      musiikki-lisa-3 pelaaminen-lisa-2 pelaaminen-3 liikunta-lisa-3 elamykset-lisa-2 askartelu-3 retkeily-lisa-3 kirjat-3 korut-lisa-3
      pelaaminen-lisa-4 pelaaminen-lisa-5 musiikki-5 musiikki-lisa-4 liikunta-lisa-4 koti-lisa-5 kirjat-lisa-4 askartelu-lisa-4 retkeily-lisa-5 yleinen-2-2 elamykset-filmikuvausretki askartelu-jaateloauto
      yleinen-3-3 yleinen-3-2 musiikki-6 pelaaminen-6 retkeily-6 elamykset-lisa-7 lautapelit-lisa-6 yleinen-3-7
      pelaaminen-premium-0 pelaaminen-premium-1 pelaaminen-premium-2 elamykset-premium-1 yleinen-4-4 yleinen-4-7
    `,
    tyokaveri: `
      yleinen-0-7 kahvi-1 kahvi-lisa-1 ruoka-0 yleinen-0-2 puutarha-0 askartelu-1 retkeily-lisa-1
      yleinen-1-7 ruoka-3 kahvi-lisa-2 kahvi-lisa-3 koti-3 retkeily-2 puutarha-2 kirjat-3 yleinen-1-4
      yleinen-2-0 yleinen-2-6 kahvi-lisa-5 kahvi-5 ruoka-4 elamykset-5 kirjat-5 askartelu-5 puutarha-5 kahvi-mutteripannu
      yleinen-3-4 yleinen-3-2 ruoka-lisa-6 puutarha-lisa-6 kahvi-lisa-7 yleinen-3-7 elamykset-lisa-6
      yleinen-4-0 yleinen-4-6 elamykset-premium-2 askartelu-premium-2
    `
  };
  function makeIdea([title, text, types, note, , link, priceRange, quote], id, priceIndex, mode) {
    // A one-value range is a published starting price.
    const [low, high = low] = priceRange ?? priceRanges[priceIndex];
    const maxPrice = quote?.price ?? high;
    // A whole-gift estimate uses its upper end. A starting price or a priced
    // component alone cannot establish what the complete gift costs.
    const budgetCeiling = Number.isFinite(quote?.price) && quote.price >= 0 ? quote.price
      : priceRange?.length !== 1 && Number.isFinite(low) && Number.isFinite(high) && low >= 0 && high >= low ? high : null;
    const price = quote
      ? priceFormat.format(quote.price) + ' €'
      : low === high ? (priceRange?.length === 1 ? 'alkaen ' : '') + priceFormat.format(low) + ' €' : 'noin ' + low + '–' + high + ' €';
    // Explicit product prices determine the budget band, not the item's old slot.
    const tier = priceRange || quote
      ? maxPrice < 15 ? 0 : maxPrice <= 35 ? 1 : maxPrice <= 75 ? 2 : maxPrice <= 150 ? 3 : 4
      : Math.floor(priceIndex / 2);
    const priceNote = quote?.checked ? note + ' Tuotehinta tarkistettu ' + quote.checked + '.' : note;
    return {id, title, text, types, note: priceNote, price, maxPrice, budgetCeiling, quote, tier, mode, link};
  }

  // Idea IDs are shared in links. Keep each existing entry in the same slot.
  const generalIdeas = wildcard.map((group, tier) =>
    group.map((idea, index) => makeIdea(
      idea, 'yleinen-' + tier + '-' + index, tier * 2 + index % 2,
      quickWildcard[tier][index]
    ))
  );
  const shopOffers = typeof document === 'undefined' ? require('./trade-gifts.js') :
    typeof tradeGiftOffers === 'undefined' ? [] : tradeGiftOffers;
  function shopIdea(offer) {
    const {key, theme, title, text, note, href, price, shop} = offer;
    const slot = price < 15 ? 0 : price <= 35 ? 2 : price <= 75 ? 4 : price <= 150 ? 6 : 8;
    const link = {label: 'Katso kaupassa: ' + shop, url: href, sponsored: true, checked: true, shop};
    const type = offer.type || (key === 'fillari' ? 'aineeton' : 'esine');
    const idea = makeIdea([title, text, [type], note, null, link, offer.fromPrice ? [price] : [price, price]], theme + '-' + key, slot);
    if (offer.unavailableSince) {
      idea.unavailableSince = offer.unavailableSince;
      idea.note = 'Tuote oli loppu ' + offer.unavailableSince + '.';
      idea.price = '';
    }
    return idea;
  }
  const themedIdeas = Object.fromEntries(Object.entries(catalog).map(([interest, group]) => [
    interest,
    [
      ...group.items.map((idea, index) => makeIdea(
        idea, interest + '-' + index, index, quickCatalog[interest]?.[index]
      )),
      ...Object.entries({...comparedCatalog[interest], ...giftAdditions[interest]}).map(([slug, [slot, idea]]) => makeIdea(
        idea, interest + '-' + slug, slot, idea[4]
      )),
      ...shopOffers.filter(offer => offer.theme === interest).map(shopIdea),
      ...Object.entries(extraCatalog[interest] || {}).map(([slot, idea]) => makeIdea(
        idea, interest + '-lisa-' + slot, Number(slot), idea[4]
      )),
      ...(premiumCatalog[interest] || []).map(([slot, idea], index) => makeIdea(
        idea, interest + '-premium-' + index, slot, idea[4]
      ))
    ]
  ]));
  const ideasById = new Map([...generalIdeas.flat(), ...Object.values(themedIdeas).flat()].map(idea => [idea.id, idea]));
  // Enrich ideas in place so saved/shared IDs remain valid. An unlinked placeholder
  // may become another suitable gift; an existing affiliate link never changes.
  const affiliateAdditions = typeof document === 'undefined' ? require('./idea-affiliate-links.js') :
    typeof ideaAffiliateLinks === 'undefined' ? {} : ideaAffiliateLinks || {};
  const isHttpsUrl = value => {
    try { return typeof value === 'string' && new URL(value).protocol === 'https:'; }
    catch { return false; }
  };
  // Source photos from the linked experience pages. Use only for complete, verified gifts.
  const experiencePhotos = {
    'yleinen-1-5': ['/palvelu-yleinen-1-5-26.webp', 'Sipoonjoen perinnesaunan sisäänkäynti'],
    'yleinen-3-5': ['/palvelu-yleinen-3-5-26.webp', 'Kanootti ilta-auringossa'],
    'yleinen-4-1': ['/palvelu-yleinen-4-1-26.webp', 'Kuumailmapalloja lähtöpaikalla'],
    'yleinen-4-2': ['/palvelu-yleinen-4-2-26.webp', 'Muotokuva tiiliseinän vieressä'],
    'yleinen-4-3': ['/palvelu-yleinen-4-3-26.webp', 'Minivilla Peikonpesä iltavalaistuksessa'],
    'musiikki-lisa-4': ['/palvelu-musiikki-lisa-4-26.webp', 'Mikrofoni esiintymislavalla'],
    'korut-kivihionta': ['/palvelu-korut-kivihionta-26.webp', 'Kivien hiontaa työpajassa'],
    'liikunta-3': ['/palvelu-liikunta-3-26.webp', 'Kiipeilijä sisäseinällä'],
    'liikunta-5': ['/palvelu-liikunta-5-26.webp', 'Urheiluhieronta hoitopöydällä'],
    'liikunta-7': ['/palvelu-liikunta-7-26.webp', 'Ohjattu harjoitus kuntosalilla'],
    'liikunta-boulderointi': ['/palvelu-liikunta-boulderointi-26.webp', 'Kiipeilijä boulderointiseinällä'],
    'kahvi-teesalonki': ['/palvelu-kahvi-teesalonki-26.webp', 'Teesalongin pöytiä ja tuoleja'],
    'kauneus-spa': ['/palvelu-kauneus-spa-26.webp', 'Spa Hotel Runnin hotellihuone'],
    'lemmikit-5': ['/palvelu-lemmikit-5-26.webp', 'Valkoinen koira valokuvaajan ottamassa muotokuvassa'],
    'elamykset-6': ['/palvelu-elamykset-6-26.webp', 'Kuuman lasin muotoilua'],
    'kalastus-premium-0': ['/palvelu-kalastus-premium-0-26.webp', 'Kalastusta veneestä'],
    'askartelu-5': ['/palvelu-askartelu-5-26.webp', 'Keramiikkapajan työpöytä'],
    'askartelu-lisa-6': ['/palvelu-askartelu-lisa-6-26.webp', 'Lasiesineen valmistusta Bianco Blussa']
  };
  const cardOptions = new Map();
  for (const [id, offer] of Object.entries(affiliateAdditions)) {
    let idea = ideasById.get(id);
    const theme = id.split('-')[0];
    const addToFinder = offer?.addToFinder === true;
    if (addToFinder ? idea || !Object.hasOwn(themedIdeas, theme) || !/^[a-z0-9]+(?:-[a-z0-9]+)+$/.test(id) : !idea || idea.link) continue;
    // Retain the selected sum and saved IDs when a card has no Finnish affiliate route.
    const directCard = addToFinder && offer.network === 'Direct' && offer.sponsored === false &&
      offer.sourceUrl === offer.url && (offer.cardId === 'musiikki-thomann'
        ? offer.url === 'https://www.thomann.fi/basket_coupon.html'
        : ['vaatteet-spreadshirt', 'musiikki-kiertue', 'lemmikit-spreadshirt'].includes(offer.cardId) &&
          offer.url === 'https://www.spreadshirt.fi/suunnittele/lahjat/lahjakortteja');
    if (!offer || (!directCard && offer.sponsored !== true) || offer.checked !== true ||
      !['exact', 'category', 'supplies', 'service'].includes(offer.matchType) ||
      typeof offer.label !== 'string' || !offer.label.trim()) continue;
    try { if (new URL(offer.url).protocol !== 'https:') continue; } catch { continue; }
    const replacesPlaceholder = offer.replacesPlaceholder === true || addToFinder;
    const validTypes = Array.isArray(offer.typesOverride) && offer.typesOverride.length > 0 &&
      offer.typesOverride.every(type => typeof type === 'string' && Object.hasOwn(typeLabels, type));
    const validRecipients = Array.isArray(offer.recipients) && offer.recipients.length > 0 &&
      offer.recipients.every(recipient => typeof recipient === 'string' && Object.hasOwn(recipientLabels, recipient));
    const textOnly = addToFinder && offer.image === null;
    const validImage = textOnly || (typeof offer.image === 'string' &&
      (isHttpsUrl(offer.image) || /^\/(?!\/)/.test(offer.image)));
    // A replacement is atomic: partial or malformed data must not attach an adult
    // product to an old child's activity, price, image or delivery promise.
    if (replacesPlaceholder && (
      !(offer.matchType === 'exact' || (offer.matchType === 'service' && offer.priceScope === 'whole-gift')) ||
      !validTypes || !validRecipients ||
      !['titleOverride', 'textOverride', 'noteOverride'].every(field => typeof offer[field] === 'string' && offer[field].trim()) ||
      !Number.isFinite(offer.price) || offer.price <= 0 || typeof offer.checkedOn !== 'string' || !offer.checkedOn.trim() ||
      !isHttpsUrl(offer.sourceUrl) || !validImage ||
      (offer.minAge != null && (!Number.isFinite(offer.minAge) || offer.minAge < 0)) ||
      (offer.preferredRecipients !== undefined && (!Array.isArray(offer.preferredRecipients) ||
        offer.preferredRecipients.some(recipient => !offer.recipients.includes(recipient)))) ||
      (offer.alsoIn !== undefined && (!addToFinder || !Array.isArray(offer.alsoIn) ||
        offer.alsoIn.some(interest => interest === theme || !Object.hasOwn(themedIdeas, interest))))
    )) continue;
    if (addToFinder) idea = makeIdea([offer.titleOverride, offer.textOverride, offer.typesOverride, offer.noteOverride], id, 0);
    idea.link = {url: offer.url, label: offer.label, sponsored: offer.sponsored, checked: true,
      shop: offer.shop, matchType: offer.matchType, checkedOn: offer.checkedOn};
    // Only show a reviewed detail on the offer it belongs to. Never infer a venue
    // from the merchant's address, the place of manufacture or internal notes.
    if (typeof offer.finderDetail === 'string' && /^[\p{L}0-9 ,·×-]{1,48}$/u.test(offer.finderDetail)) {
      idea.finderDetail = offer.finderDetail;
    }
    // Takeads may correctly attribute the visit but drop the product on redirect.
    if (offer.landingScope === 'merchant-home' && offer.network === 'Takeads') {
      const tracker = new URL(offer.url);
      const target = tracker.searchParams.get('url');
      if (tracker.origin === 'https://tatrck.com' && isHttpsUrl(target) &&
          (offer.sourceUrl ? target === offer.sourceUrl : offer.sourceSKU && target.includes(offer.sourceSKU))) {
        idea.link.productPage = target;
      }
    }
    // Keep catalogue links reusable in guides. Attribute only the finder placement here.
    if (!idea.link.url.includes('&epi=') && /^https:\/\/[^/]+\/t\/t\?a=\d+&as=2135692721&/.test(idea.link.url)) {
      const tag = '&epi=lahjavalitsin&epi2=' + encodeURIComponent(id);
      idea.link.url = idea.link.url.includes('&url=')
        ? idea.link.url.replace('&url=', tag + '&url=') : idea.link.url + tag;
    }
    // Keep the stable ID while describing the actual linked gift, including a
    // complete replacement of an unlinked placeholder's former concept.
    for (const field of ['title', 'text', 'note']) {
      const correction = offer[field + 'Override'];
      if (typeof correction === 'string' && correction.trim()) idea[field] = correction;
    }
    // Historical enrichment can price a documented bundle from a selection
    // page. New replacements pass the stricter whole-gift check above.
    const wholeGift = offer.matchType === 'exact' || offer.priceScope === 'whole-gift';
    // Whole replacement services, as well as products, need their actual type.
    // Selection/material links and invalid metadata keep the original types.
    if ((offer.matchType === 'exact' || replacesPlaceholder) && validTypes) {
      idea.types = [...new Set(offer.typesOverride)];
    }
    if (Number.isFinite(offer.minAge) && offer.minAge > 0) idea.minAge = offer.minAge;
    if (replacesPlaceholder) {
      // The old activity's child/adult picks must not describe a different gift.
      idea.recipients = [...new Set(offer.recipients)];
      idea.preferredRecipients = Array.isArray(offer.preferredRecipients)
        ? [...new Set(offer.preferredRecipients.filter(recipient => idea.recipients.includes(recipient)))] : [];
      if (offer.minAge == null || offer.minAge === 0) delete idea.minAge;
      if (typeof offer.giftFamily === 'string' && offer.giftFamily.trim()) idea.giftFamily = offer.giftFamily.trim();
    }
    // A verified postal product cannot inherit the generic idea's same-day
    // pickup or electronic-delivery flag.
    if (offer.unavailableSince) idea.unavailableSince = offer.unavailableSince;
    if (offer.orderUntil && Date.now() >= Date.parse(offer.orderUntil)) {
      idea.unavailableSince = new Date(offer.orderUntil).toLocaleDateString('fi-FI', {timeZone: 'Europe/Helsinki'});
      idea.link = undefined;
      idea.note = 'Tämä tarjous ei ole enää mukana lahjavalitsimessa.';
    }
    if (replacesPlaceholder || offer.modeOverride === 'Sähköinen') {
      idea.mode = undefined;
      const delivery = offer.deliveryEvidence;
      if (offer.matchType === 'service' && offer.modeOverride === 'Sähköinen' &&
        delivery && typeof delivery === 'object' && !Array.isArray(delivery) &&
        isHttpsUrl(delivery.sourceUrl) && typeof delivery.checkedOn === 'string' && delivery.checkedOn.trim()) {
        idea.mode = 'Sähköinen';
        if (delivery.sourceUrl === 'https://www.elamyslahjat.fi/elahja/') idea.deliveryLabel = 'eLahja sähköpostiin maksun jälkeen';
        if (offer.shop === 'Offerilla' && delivery.sourceUrl.startsWith('https://offerilla.com/tuote/')) idea.deliveryLabel = 'Lahjakortti sähköpostiin';
      }
    } else if (offer.modeOverride === null) idea.mode = undefined;
    // Only a verified whole gift can replace the original price estimate. A
    // materials/category link or a service component does not price the gift.
    if (wholeGift && Number.isFinite(offer.price) && offer.price > 0 && offer.checkedOn) {
      if (idea.quote?.checked) {
        const oldCheck = ' Tuotehinta tarkistettu ' + idea.quote.checked + '.';
        if (idea.note.endsWith(oldCheck)) idea.note = idea.note.slice(0, -oldCheck.length);
      }
      // A time-limited discount must not leave the item in a cheaper band.
      const currentPrice = offer.regularPrice > offer.price && Date.parse(offer.saleEnds) <= Date.now()
        ? offer.regularPrice : offer.price;
      idea.quote = {price: currentPrice, checked: offer.checkedOn};
      idea.maxPrice = currentPrice;
      idea.budgetCeiling = offer.priceFrom === true ? null : currentPrice;
      idea.price = (offer.priceFrom === true ? 'alkaen ' : '') + priceFormat.format(currentPrice) + ' €';
      idea.tier = currentPrice < 15 ? 0 : currentPrice <= 35 ? 1 : currentPrice <= 75 ? 2 : currentPrice <= 150 ? 3 : 4;
      idea.note += (offer.matchType === 'service' ? ' Palvelun hinta tarkistettu ' : ' Tuotehinta tarkistettu ') + offer.checkedOn + '.';
    }
    // A verified component price is labelled separately; it never becomes the
    // price quote or numeric budget for the complete, self-assembled gift.
    if (['supplies', 'service'].includes(offer.matchType) && offer.priceScope === 'component' &&
      Number.isFinite(offer.price) && offer.price > 0 && offer.checkedOn &&
      typeof offer.componentLabel === 'string' && offer.componentLabel.trim() &&
      typeof offer.remainingPartsLabel === 'string' && offer.remainingPartsLabel.trim()) {
      idea.price = offer.componentLabel.trim() + ' ' + priceFormat.format(offer.price) + ' € + ' + offer.remainingPartsLabel.trim();
      idea.link.priceScope = 'component';
      idea.budgetCeiling = null;
    }
    const wholeServiceImage = offer.matchType === 'service' && offer.priceScope === 'whole-gift' &&
      typeof offer.checkedOn === 'string' && offer.checkedOn.trim();
    if ((offer.matchType === 'exact' || wholeServiceImage) && typeof offer.image === 'string' &&
      (/^https:\/\//.test(offer.image) || /^\/(?!\/)/.test(offer.image))) {
      idea.image = offer.image;
      if (typeof offer.imageAlt === 'string') idea.imageAlt = offer.imageAlt;
      if (typeof offer.imageCaption === 'string' && offer.imageCaption.trim().length <= 120) {
        idea.imageCaption = offer.imageCaption.trim();
      }
    }
    if (wholeServiceImage && offer.shop === 'Elämyslahjat' && !idea.image && experiencePhotos[id]) {
      [idea.image, idea.imageAlt] = experiencePhotos[id];
      idea.imageCaption = 'Palvelun kuva';
    }
    if (addToFinder) {
      if (offer.shop === 'Elämyslahjat' && offer.operator && idea.mode === 'Sähköinen') {
        idea.operator = offer.operator;
      }
      if (offer.cardId && idea.mode === 'Sähköinen') {
        idea.cardId = offer.cardId;
        if (isHttpsUrl(offer.sampleHref)) idea.sampleHref = offer.sampleHref;
        idea.deliveryLabel = offer.deliveryLabel;
        if (!cardOptions.has(offer.cardId)) cardOptions.set(offer.cardId, []);
        cardOptions.get(offer.cardId).push(idea);
      }
      if (textOnly) idea.textOnly = true;
      ideasById.set(id, idea);
      for (const interest of new Set([theme, ...(offer.alsoIn || [])])) themedIdeas[interest].push(idea);
    }
  }
  // Some older activity listings predate the operator field. The third slot
  // can use the same ticket seller only for three different providers.
  for (const [id, operator] of Object.entries({
    'pelaaminen-lisa-5': 'Ikuri Arcade', 'pelaaminen-nerf': 'ASA Extreme Areena',
    'pelaaminen-tilan-mysteeri': 'Olipa kerran elämystila', 'liikunta-7': 'JohannasFit',
    'liikunta-boulderointi': 'Rocklands', 'liikunta-verkot': 'Seikkailupuisto Huippu',
    'kahvi-7': 'SK InnovaConsult', 'korut-lasihelmet': 'Flame Glass Studios Oy',
    'korut-kivihionta': 'Ylamaa Mystique', 'korut-lisa-6': 'SÖLV',
    'retkeily-nuuksio': 'Wild Frame Adventures Oy', 'retkeily-luontopako': 'Nature Escape',
    'retkeily-karhukoju': 'Martinselkosen Matkailu', 'ruoka-7': 'Caverna',
    'puutarha-kukkaseppele': 'Uniikki Kustom', 'askartelu-5': 'Sael Studios'
  })) {
    const item = ideasById.get(id);
    if (item?.link?.shop === 'Elämyslahjat' && item.mode) item.operator ??= operator;
  }
  // Keep old saved gifts identifiable when the replacement is a different product.
  for (const [oldId, newId] of [['retkeily-lisa-3', 'retkeily-leiparauta'], ['retkeily-lisa-4', 'retkeily-trangia']]) {
    const previous = ideasById.get(oldId);
    if (previous && ideasById.get(newId)?.link?.checked) previous.unavailableSince = '17.12.2026';
  }
  // The old product remains identifiable in saved lists and specialist guides.
  for (const [oldId, newId] of [
    ['retkeily-lisa-2', 'retkeily-tulukset'],
    ['puutarha-4', 'puutarha-bonsai'],
    ['puutarha-lisa-6', 'puutarha-tonttu'],
    ['liikunta-1', 'liikunta-koydenveto'],
    ['kauneus-1', 'kauneus-viileys'],
    ['kahvi-lisa-3', 'kahvi-kuviot']
  ]) {
    const previous = ideasById.get(oldId);
    if (previous && ideasById.get(newId)?.link?.checked) previous.unavailableSince = '20.12.2026';
  }
  // Keep the original titles on saved cards when a new gift takes their place.
  for (const [oldId, newId] of [
    ['kalastus-3', 'kalastus-keittokirja'],
    ['askartelu-clover', 'askartelu-hedelmasaippua'],
    ['kauneus-lisa-4', 'kauneus-senvana'],
    ['liikunta-lisa-4', 'liikunta-stiga'],
    ['pelaaminen-1', 'pelaaminen-iq'],
    ['liikunta-lisa-0', 'liikunta-keilarata'],
    ['liikunta-4', 'liikunta-molkky']
  ]) {
    const previous = ideasById.get(oldId);
    if (previous && ideasById.get(newId)?.link?.checked) previous.unavailableSince = '21.12.2026';
  }
  // Retire only once the checked replacement is loaded. Keep saved IDs intact.
  for (const [oldId, newId] of [
    ['kirjat-lisa-5', 'kirjat-koiramerkit'],
    ['musiikki-2', 'musiikki-bowie'],
    ['vaatteet-2', 'musiikki-bowie']
  ]) {
    const previous = ideasById.get(oldId);
    if (previous && ideasById.get(newId)?.link?.checked) previous.unavailableSince = '26.12.2026';
  }
  // Existing named café gift, available as an electronic voucher, fits both food searches.
  const cafeGift = ideasById.get('elamykset-lisa-1');
  if (cafeGift?.link) for (const interest of ['kahvi', 'ruoka']) themedIdeas[interest].push(cafeGift);

  // Preserve shared lists without exposing retired tracking links to visitors.
  const retiredGifts = [5, 10, 15, 20, 30, 40, 50, 75, 100, 150, 200].map(value => ({
    id: 'musiikki-emp-' + value, title: value === 200 ? 'Oman bändin kiertuevaatteet' : 'Lahjakortti bändipaitaa varten',
    price: priceFormat.format(value) + ' €', types: ['kortti'], unavailableSince: '20.12.2026',
    text: 'EMP:n lahjakortti lempibändin fanille. Kirjoita korttiin, missä kuulitte bändin ensimmäisen kerran yhdessä.',
    image: '/tuote-musiikki-emp.webp', imageAlt: 'EMP:n punainen lahjakortti', imageCaption: 'Lahjakortti'
  }));
  const platter = ideasById.get('koti-lisa-6');
  if (platter && ideasById.has('koti-juustolauta')) {
    platter.title = 'Mateus Bubbles -vati juustoillalle';
    platter.text = 'Täytä harmaa, ovaali tarjoiluvati saajan lempijuustoilla.';
    platter.unavailableSince = '20.12.2026';
  }

  // The build only needs the final titles, including curated replacements.
  if (typeof document === 'undefined' && typeof module !== 'undefined') {
    module.exports = Object.fromEntries([...ideasById.values(), ...retiredGifts].map(idea => [idea.id, idea.title]));
    return;
  }

  const form = document.querySelector('#gift-form');
  const finderSection = document.querySelector('#valitsin');
  const finderGuide = document.querySelector('#finder-guide');
  const results = document.querySelector('#tulokset');
  const hero = document.querySelector('.home-hero');
  const shelf = document.querySelector('#home-shelf');
  const shortcuts = document.querySelector('#ideapolut');
  let shelfBelowResults = false;

  // Move the existing shelf so its category, page and handlers survive a search.
  function placeShelf(afterSearch) {
    if (afterSearch === shelfBelowResults) return;
    shelfBelowResults = afterSearch;
    hero.dataset.search = String(afterSearch);
    if (afterSearch) results.after(shelf, shortcuts);
    else hero.append(shelf, shortcuts);
    document.querySelector('#home-shelf-title').textContent = afterSearch ? 'Selaa myös muita ideoita' : 'Lahjahylly';
    document.querySelector('#home-shelf-note').hidden = !afterSearch;
  }
  const grid = document.querySelector('#idea-results');
  const title = document.querySelector('#results-title');
  const kicker = document.querySelector('#results-kicker');
  const shuffleButton = document.querySelector('#shuffle-button');
  const todayFilter = document.querySelector('#today-filter');
  const typeFilter = document.querySelector('#gift-type');
  const extraFilters = document.querySelector('.finder-options');
  const todayNote = document.querySelector('#today-note');
  const priceNote = document.querySelector('#price-note');
  const recoveryActions = document.querySelector('#recovery-actions');
  const emptyNote = document.querySelector('#result-empty');
  let recoveryOptions = [];
  const moreButton = document.querySelector('#more-button');
  const browseTools = document.querySelector('#browse-tools');
  const collapseResults = document.querySelector('#collapse-results');
  const clearFilters = document.querySelector('#clear-filters');
  const allIdeasNote = document.querySelector('#all-ideas-note');
  const copyButton = document.querySelector('#copy-button');
  const status = document.querySelector('#result-status');
  const copyFallback = document.querySelector('#copy-fallback');
  const copyText = document.querySelector('#copy-text');
  const copyLabel = copyButton.textContent;
  const favorites = document.querySelector('#suosikit');
  const favoritesJump = document.querySelector('#favorites-jump');
  const navFavorites = document.querySelector('#nav-favorites');
  const favoritesTitle = document.querySelector('#favorites-title');
  const railFavorites = document.querySelector('#rail-favorites');
  const railCount = document.querySelector('#rail-count');
  let favoritesOpened = location.hash === '#suosikit';
  const favoritesNote = document.querySelector('#favorites-note');
  const favoritesList = document.querySelector('#favorites-list');
  const favoritesStatus = document.querySelector('#favorites-status');
  const saveFeedback = document.querySelector('#save-feedback');
  let saveFeedbackTimer;
  const copyFavorites = document.querySelector('#copy-favorites');
  const favoritesFallback = document.querySelector('#favorites-fallback');
  const favoritesLink = document.querySelector('#favorites-link');
  const storageKey = 'lahjaideaamo.suosikit.v1';
  const sharedFavorites = window.LahjaFavorites;
  const categoryLimit = 3;
  const starterGiftIds = ['musiikki-4', 'elamykset-5', 'vaatteet-lisa-3', 'kahvi-lisa-0'];
  const query = new URLSearchParams(location.search);
  let renderedSearch = location.search;
  let selection;
  let rotation = 0;
  let shuffleCount = 0;
  let expandedCount = 0;
  let lastSelection = [];
  let ideaCount = 0;

  const recipientIdeas = Object.fromEntries(Object.entries(recipientPicks).map(([recipient, picks]) => [
    recipient, [
      ...picks.trim().split(/\s+/).map(id => ideasById.get(id)).filter(idea => idea && !idea.recipients),
      ...[...ideasById.values()].filter(idea => idea.preferredRecipients?.includes(recipient))
    ]
  ]));
  // Guide-only gifts are available to saved/shared lists without changing the
  // finder's eligibility, curated pools or existing stable product IDs.
  const favoriteIdeasById = new Map(ideasById);
  for (const idea of retiredGifts) favoriteIdeasById.set(idea.id, idea);
  for (const idea of window.GUIDE_FAVORITE_IDEAS || []) {
    if (/^guide-[a-z0-9-]+$/.test(idea.id) && !favoriteIdeasById.has(idea.id)) favoriteIdeasById.set(idea.id, idea);
  }
  const validIds = ids => [...new Set(ids.filter(id => favoriteIdeasById.has(id)))];
  let sharedIds = validIds((query.get('ideat') || '').split(','));
  let savedIds = [];
  let canStore = true;
  const pendingFavoriteChanges = new Map();
  function readStoredFavorites() {
    if (sharedFavorites) return validIds(sharedFavorites.get().ids);
    const stored = JSON.parse(localStorage.getItem(storageKey));
    return Array.isArray(stored) ? validIds(stored) : [];
  }
  function applyFavoriteChanges(ids) {
    const next = new Set(ids);
    for (const [id, saved] of pendingFavoriteChanges) {
      if (saved) next.add(id);
      else next.delete(id);
    }
    return [...next];
  }
  try {
    savedIds = readStoredFavorites();
    if (sharedFavorites) canStore = sharedFavorites.get().canStore;
  } catch {
    canStore = false;
  }

  function rotateIdeas(ideas, offset) {
    const start = ideas.length ? offset % ideas.length : 0;
    return [...ideas.slice(start), ...ideas.slice(0, start)];
  }

  const merchantName = name => {
    const key = String(name || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .toLowerCase().replace(/^www\./, '').replace(/\.(?:fi|com|de|eu|net|co\.uk)\/?$/, '').replace(/[^a-z0-9]/g, '');
    return key === 'havuwatches' ? 'havu' : key;
  };
  function merchantDomain(link) {
    try {
      let destination = new URL(link.url);
      // Older Circlewise/Awin links and newer Adtraction/TradeTracker links
      // can reach the same shop through different tracking domains.
      for (let depth = 0; depth < 3; depth++) {
        const target = ['url', 'u', 'ued', 'r'].map(key => destination.searchParams.get(key))
          .find(value => /^https?:\/\//i.test(value || ''));
        if (!target) break;
        destination = new URL(target);
      }
      const host = destination.hostname.toLowerCase();
      // An opaque network URL is not evidence that two ideas share a shop.
      if (/(^|\.)(?:adt\d+\.com|adtraction\.com|tradetracker\.net|trackmytarget\.com|awin1\.com|tidd\.ly)$/.test(host)) return '';
      return host.replace(/^(?:www\d*|affiliates?|deals|partner|in|on|to|at|id|do|dot|pin)\./, '');
    } catch { return ''; }
  }
  const merchantNamesByDomain = new Map();
  for (const idea of ideasById.values()) {
    const domain = idea.link?.shop && merchantDomain(idea.link);
    if (domain) merchantNamesByDomain.set(domain, merchantName(idea.link.shop));
  }
  const merchantKeys = new WeakMap();
  function merchantKey(idea) {
    const link = idea.link;
    if (!link) return '';
    if (!merchantKeys.has(link)) {
      const domain = merchantDomain(link);
      merchantKeys.set(link, merchantName(link.shop) || merchantNamesByDomain.get(domain) || merchantName(domain));
    }
    return merchantKeys.get(link);
  }

  // A recipient's shortlist gives relevant ideas priority. The selected hobby supplies the full pool.
  const relatedInterests = {
    kalastus: ['retkeily'], retkeily: ['kalastus', 'liikunta'], ruoka: ['kahvi', 'puutarha'],
    musiikki: ['elamykset'], kirjat: ['askartelu'], puutarha: ['askartelu', 'ruoka'],
    korut: ['askartelu', 'vaatteet'], pelaaminen: ['lautapelit', 'koti'],
    liikunta: ['retkeily', 'elamykset'], kahvi: ['ruoka'], vaatteet: ['korut', 'askartelu'],
    kauneus: ['vaatteet', 'korut'], lautapelit: ['pelaaminen'], koti: ['askartelu', 'ruoka'],
    lemmikit: ['retkeily'], elamykset: ['musiikki', 'liikunta'], askartelu: ['korut', 'koti']
  };
  const adultPicks = new Set(['liikunta-suppilauta', 'kahvi-espressobaari', 'vaatteet-saunatakki', 'lemmikit-kissapuu', 'korut-korpikello', 'kalastus-pilkkiteltta', 'liikunta-brunssi', 'lautapelit-horror', 'lautapelit-pullo', 'pelaaminen-sonic', 'koti-kukka', 'askartelu-premium-0', 'koti-krysanteemi', 'kauneus-naamio']);
  const childPicks = new Set(['lautapelit-piirrajaarvaa', 'askartelu-vesimaalaus', 'liikunta-puistokiekko', 'pelaaminen-minecraftjuliste', 'kalastus-itaranta', 'elamykset-aarteenetsinta', 'musiikki-mikrofoni', 'pelaaminen-aksolotli', 'retkeily-kaleidoskooppi', 'askartelu-brio', 'askartelu-jungle', 'elamykset-taika', 'kirjat-aku', 'askartelu-safari', 'liikunta-pyora', 'kalastus-junior', 'kalastus-onkisetti', 'kahvi-rooibos', 'kahvi-teekutsut', 'kahvi-kaakaobaari', 'kahvi-keramiikka']);
  const olderPicks = new Set(['korut-rumpu', 'retkeily-lintukiikarit', 'korut-sormus', 'kauneus-peilipoyta', 'ruoka-farkkuessu', 'lautapelit-koronapeli', 'elamykset-retkihuopa', 'vaatteet-mangapinssit', 'puutarha-pontto', 'koti-durin', 'pelaaminen-zelda', 'korut-roihu', 'vaatteet-visarusetti', 'askartelu-aalto', 'retkeily-nokipannu', 'kahvi-siirapit', 'ruoka-pizza', 'ruoka-fondue', 'koti-episodi', 'liikunta-fillari', 'musiikki-soundi', 'puutarha-4', 'askartelu-premium-1',
    'kirjat-7', 'vaatteet-lisa-5', 'kahvi-mutteripannu', 'kahvi-lisa-4', 'kahvi-6',
    'kahvi-lisa-6', 'askartelu-jaateloauto', 'askartelu-sakura', 'koti-premium-0', 'koti-premium-1',
    'kauneus-6', 'kauneus-5', 'kauneus-lisa-3', 'ruoka-premium-0', 'ruoka-premium-2']);
  const forChildren = new Set(['lautapelit-piirrajaarvaa', 'askartelu-vesimaalaus', 'elamykset-aarteenetsinta', 'musiikki-mikrofoni', 'retkeily-kaleidoskooppi', 'askartelu-brio', 'askartelu-jungle', 'elamykset-taika', 'liikunta-pyora', 'kirjat-kuvakirjat', 'kahvi-teekutsut']);
  const forYoungAnglers = new Set(['kalastus-junior']);
  const unsuitableForChildren = new Set([
    'kahvi-mutteripannu', 'kahvi-2', 'kahvi-4', 'kahvi-6', 'kahvi-keramiikka', 'kahvi-lisa-4', 'kahvi-lisa-6',
    'kahvi-lisa-2', 'kahvi-lisa-3', 'kahvi-lisa-5', 'kahvi-lisa-7', 'kahvi-7', 'kahvi-iltapaivatee', 'kahvi-5',
    'askartelu-clover', 'askartelu-lisa-2', 'lautapelit-miniatyyrit', 'koti-1', 'retkeily-2', 'kahvi-1']);
  // Keep similar gifts available further down the list.
  const giftFamilies = new Map([
    ['pelaaminen-0', 'peli-ilta'], ['pelaaminen-lisa-0', 'peli-ilta'],
    ['pelaaminen-minecraftjuliste', 'minecraft'], ['pelaaminen-minecraft-vihko', 'minecraft'],
    ['kalastus-ahven', 'vieheet'], ['kalastus-2', 'vieheet'],
    ['kalastus-5', 'kalastusreppu'], ['kalastus-rantavirveli', 'kalastusreppu'],
    ['pelaaminen-1', 'pelisaldo'], ['pelaaminen-3', 'pelisaldo'],
    ['lautapelit-7', 'peliviikonloppu'], ['lautapelit-lisa-7', 'peliviikonloppu'],
    ['kahvi-7', 'baristakurssi'], ['kahvi-lisa-7', 'baristakurssi']
  ]);
  for (const idea of ideasById.values()) if (idea.recipients) {
    giftFamilies.delete(idea.id);
    if (idea.giftFamily) giftFamilies.set(idea.id, idea.giftFamily);
  }
  // These themes sometimes describe the same activity in different gift categories.
  const repeatedActivities = [/maistelu/i, /lahjakortti/i, /kuvausretki|filmikuvaus/i, /peli-ilta/i];
  function orderSurprises(ideas, mainIdeas) {
    const familiar = repeatedActivities.filter(pattern => mainIdeas.some(idea => pattern.test(idea.title)));
    const similar = idea => familiar.some(pattern => pattern.test(idea.title));
    return [...ideas.filter(idea => !similar(idea)), ...ideas.filter(similar)];
  }

  // The promise is the gift. Keep original shop data for provenance, but don't
  // use a pen, snacks or a repair kit as the action for a personal invitation.
  const invitationIds = new Set([
    'yleinen-0-0', 'yleinen-0-1', 'yleinen-0-4', 'yleinen-0-5',
    'yleinen-1-2', 'yleinen-2-1', 'retkeily-lisa-0', 'musiikki-lisa-0',
    'kirjat-1', 'puutarha-0', 'puutarha-omenapuu', 'pelaaminen-0',
    'pelaaminen-lisa-0', 'liikunta-0', 'vaatteet-lisa-0', 'kauneus-0',
    'lautapelit-0', 'lautapelit-lisa-0', 'elamykset-0', 'kalastus-0',
    'kalastus-lisa-0'
  ]);
  function ownInvitation(idea) {
    return idea?.link?.matchType === 'supplies' && invitationIds.has(idea.id);
  }

  // Deduplicate what opens, without modifying any issued tracking URL.
  // An invitation now opens its own editor, even if it used to suggest supplies.
  function giftTarget(idea) {
    if (ownInvitation(idea)) return '';
    const url = finderDestination(idea);
    if (!url) return '';
    const {searchParams: params} = new URL(url);
    const redirect = params.get('r');
    return params.get('url') || params.get('ued') || params.get('u') ||
      (redirect?.startsWith('https://') ? redirect : url);
  }

  // A shared supplies/category destination does not make two gift ideas identical.
  // Preserve the established product deduplication without hiding ideas we enrich.
  // A programme's landing page stays the same across finder placements.
  const finderDestination = idea => idea.link?.url?.replace(/&epi=lahjavalitsin&epi2=[^&#]+$/, '');
  const originalDestination = idea => idea.link?.matchType ? undefined : finderDestination(idea);
  const isChildPick = idea => idea.recipients
    ? idea.preferredRecipients.includes('lapsi') : childPicks.has(idea.id);

  // Keep the normal gift selection stable. Offer these smaller packages
  // for same-day delivery or an explicit gift card / experience search.
  const instantPicks = new Set([
    'pelaaminen-flipperi', 'elamykset-virtuaalilento', 'liikunta-pikkugolf',
    'kirjat-lukuretki', 'retkeily-katrilli'
  ]);

  // The ten-euro activity cards have one use each. Only show them in
  // their own topic, with no second version of the same store credit.
  const smallActivities = new Set([
    'koti-iltasatu', 'koti-limubaari', 'askartelu-apila', 'askartelu-vahapaja',
    'lautapelit-puistopakka', 'kalastus-varasaalis', 'puutarha-versokisa',
    'lemmikit-tassupyyhe', 'ruoka-suklaaraati', 'retkeily-kaakaoretki'
  ]);

  // One subscription and one saved gift ID. Only surface it outside Books
  // if there is a specific reading suggestion for the search.
  function readingTip(interest, recipient) {
    const child = recipient === 'lapsi';
    switch (interest) {
      case 'kalastus': return child
        ? 'Lukekaa Paten kalastuskirja ja sopikaa oma onkiretki. Norjaan asti ei tarvitse lähteä.'
        : 'Jyri Kuusisalon Ahvenen viemää vie kalaan kaikkina vuodenaikoina. Kirjoita korttiin seuraavan yhteisen reissun lähtöpaikka.';
      case 'puutarha': return child
        ? 'Valitkaa Lavatarhuri-kirjasta yksi kasvi ja kylväkää se yhdessä. Kuka muistaa kastella?'
        : 'Mitä parvekkeella voisi kasvattaa ensi kesänä? Valitkaa Lavatarhuri-kirjasta yksi syötävä kokeilu.';
      case 'lautapelit': return 'Haasta hänet shakkiin. Mika Karttusen oppaasta Shakki, matti! voi opetella avauksen, jota vastustaja ei osaa odottaa.';
      case 'lemmikit': return child
        ? 'Lukekaa yhdessä Kaverimme koira ja laskekaa seuraavalla kävelyllä, montako rotua tunnistatte.'
        : 'Miksi yksi koira säikkyy ääniä ja toinen ei? Vinkkaa koiraihmiselle Katriina Tiiran kirjaa Koirien käyttäytyminen ja persoonallisuus.';
      case 'retkeily': return child
        ? 'Lukekaa Seikkailijan retkikirjaa. Lapsi pakkaa repun. Aikuinen saa tarkistaa eväät.'
        : 'Jouni Laaksosen Päiväretkeilijän Suomi – Ahvenanmaalta Nurmekseen esittelee sata retkeä. Hän valitsee kohteen, sinä teet eväät.';
      case 'askartelu': return child
        ? 'Taitelkaa paperista pingviini ja rapu. Origami for Little Hands on englanniksi, mutta kuvat näyttävät taitokset.'
        : 'Leikatkaa vanhoista lehdistä paperineliöitä ja kokeilkaa taittelua. Origami 101 opastaa kuvien avulla englanniksi.';
      case 'koti': return child
        ? 'Lukekaa Isä, rakennetaan maja! ja tehkää olohuoneeseen oma maja. Sohvatyynyt saavat kerrankin jäädä lattialle.'
        : 'Siirtäkää nojatuoli ikkunan viereen ja kokeilkaa, syntyisikö siihen lukunurkka. Lisää ideoita löytyy Frida Ramstedtin kirjasta Tyylikäs koti.';
      case 'ruoka': return child ? 'Leipokaa Ison pahan suden suklaaruudut. Ohje löytyy Mikki Hiiren keittokirjasta. Aikuinen hoitaa uunin.' : '';
      case 'kirjat': return child ? 'Paten kalastuskirjassa isä ja Pate lähtevät Norjaan. Kuunnelkaa yhdessä, miten hyvin reissu menee putkeen.' : '';
      default: return '';
    }
  }

  function ideaPools({interest, budget, budgetMode = 'band', today, type, recipient}) {
    // Only one version of a personalised gift, even when expanding all results.
    const softToy = ideasById.get('koti-felix');
    const preferFox = softToy && matchesBudget(softToy, {budget, budgetMode});
    // Only recommend store credit for a matching Today or gift-card search.
    // Max and “Alle 50 €” have different boundaries. For an open-ended
    // band use the first eligible value instead of inflating the gift.
    const smallBudget = budget === 15 || (budgetMode === 'max' && budget === 20);
    // Same-day and gift card searches under a maximum include lower-priced
    // activity cards. Denominations still obey the actual selected price range.
    const includeSmallCards = smallBudget || (budgetMode === 'max' && (type === 'kortti' || today));
    const chosenCards = new Set();
    if (today || type === 'kortti') for (const [id, choices] of cardOptions) {
      if (smallActivities.has(id) && (!includeSmallCards || interest === 'yllata' ||
          (!recipient && choices[0].recipients.length === 1))) continue;
      if (!(interest === 'yllata' && type === 'kortti') && !id.startsWith(interest + '-') && !themedIdeas[interest]?.includes(choices[0])) continue;
      const eligible = choices.filter(item => (!recipient || item.recipients.includes(recipient)) &&
        matchesBudget(item, {budget, budgetMode}));
      chosenCards.add(budgetMode === 'band' && budget === 300 ? eligible[0] : eligible.at(-1));
    }
    // Different denominations of the same online dog school are one gift.
    const dogSchool = ['lemmikit-koirakoulu', 'lemmikit-taitoa-tassuihin']
      .map(id => ideasById.get(id)).find(idea => idea && matchesBudget(idea, {budget, budgetMode}));
    // Keep a single package for each activity, even under Show more.
    const largerPackages = new Set(['korut-savikaksikko', 'kahvi-retkikunta', 'korut-korupaja-duo',
      'korut-korukolmikko', 'korut-liekkipari', 'puutarha-maljakko', 'ruoka-pimeassa']
      .filter(id => {
        const item = ideasById.get(id);
        return item && !item.unavailableSince && (!type || item.types.includes(type)) &&
          (!recipient || item.recipients.includes(recipient)) && matchesBudget(item, {budget, budgetMode});
      }));
    const coffeeValue = [100, 50, 20].find(price => {
      const card = ideasById.get(price === 20 ? 'kahvi-sahkoinen-kahvikortti' : 'kahvi-kaveri-' + price);
      return card && matchesBudget(card, {budget, budgetMode});
    });
    const bookSearch = interest === 'kirjat' || (interest === 'yllata' && (!today || type === 'kortti'));
    const showReadingTip = today && smallBudget &&
      Boolean(readingTip(interest, recipient));
    const matches = idea =>
      (today || type || !instantPicks.has(idea.id)) &&
      (idea.id !== 'kirjat-lukuretki' || bookSearch || showReadingTip) &&
      (idea.id !== 'liikunta-pikkugolf' || recipient === 'lapsi') &&
      (idea.id !== 'retkeily-katrilli' || recipient === 'lapsi') &&
      (idea.id !== 'puutarha-bloom' || !largerPackages.has('puutarha-maljakko')) &&
      (idea.id !== 'ruoka-pimeaturku' || !largerPackages.has('ruoka-pimeassa')) &&
      (idea.id !== 'korut-savikoru' || !largerPackages.has('korut-savikaksikko')) &&
      (idea.id !== 'kahvi-luoto' || !largerPackages.has('kahvi-retkikunta')) &&
      (idea.id !== 'korut-liekki' || !largerPackages.has('korut-liekkipari')) &&
      (idea.id !== 'korut-korupaja' || !largerPackages.has('korut-korupaja-duo')) &&
      (!largerPackages.has('korut-korukolmikko') || (idea.id !== 'korut-korupaja' && idea.id !== 'korut-korupaja-duo')) &&
      (idea.id !== 'lemmikit-koirakoulu' && idea.id !== 'lemmikit-taitoa-tassuihin' || idea === dogSchool) &&
      (idea.giftFamily !== 'coffee-merchant-gift-card' || idea.budgetCeiling === coffeeValue) &&
      (idea.id !== 'kauneus-kasvomaalaus' || recipient !== 'kumppani') &&
      (idea.id !== 'retkeily-lisa-1' || !recipient || recipient === 'lapsi') &&
      (!idea.cardId || chosenCards.has(idea)) &&
      (idea.giftFamily !== 'named-soft-toy' || (recipient === 'lapsi' && idea.id === (preferFox ? 'koti-felix' : 'koti-fuzzy'))) &&
      (idea.giftFamily !== 'route-memory' || idea.id === (recipient === 'kumppani' ? 'liikunta-reittipalapeli' : 'liikunta-reittijuliste')) &&
      !idea.unavailableSince && matchesBudget(idea, {budget, budgetMode}) &&
      (!today || Boolean(idea.mode)) && (!type || idea.types.includes(type)) &&
      (recipient !== 'lapsi' || (!(idea.minAge >= 12) && !unsuitableForChildren.has(idea.id))) &&
      (recipient !== 'teini' || !(idea.minAge >= 18)) &&
      (idea.recipients ? (!recipient || idea.recipients.includes(recipient)) : (
        (!(recipient === 'lapsi' || recipient === 'teini') || !adultPicks.has(idea.id)) &&
        (recipient !== 'lapsi' || !olderPicks.has(idea.id)) &&
        (!recipient || recipient === 'lapsi' || !forChildren.has(idea.id)) &&
        (!recipient || recipient === 'lapsi' || recipient === 'teini' || !forYoungAnglers.has(idea.id))));
    const picks = recipientIdeas[recipient] || [];
    // A curated recipient match takes precedence over having a shop link.
    const rank = idea => (recipient === 'lapsi' && isChildPick(idea) ? 12 : 0)
      + (picks.includes(idea) ? 6 : 0) + (idea.link ? 2 : 0) + (idea.quote ? 1 : 0);
    const ranked = ideas => {
      const results = ideas.filter(matches).sort((a, b) => rank(b) - rank(a));
      // Choose the larger package only when it survived the same filters.
      const ids = new Set(results.map(item => item.id));
      return results.filter(item =>
        (item.id !== 'korut-kivisetti' || !ids.has('korut-rumpu')) &&
        (item.id !== 'kahvi-paahtimot' || !ids.has('kahvi-lisa-5')) &&
        (item.id !== 'pelaaminen-flipperi' || !ids.has('pelaaminen-lisa-5')) &&
        (item.id !== 'elamykset-virtuaalilento' || !ids.has('elamykset-lisa-4')) &&
        (item.id !== 'kirjat-lukuretki' || !ids.has('kirjat-nextory')));
    };
    // These items are invitations to an activity. Only extend the capped
    // Experiences search when a tangible gift is specifically requested.
    const activityItems = budgetMode === 'max' && type === 'esine' && interest === 'elamykset'
      ? ['liikunta-siirrettava-frisbeekori', 'liikunta-molkky', 'kirjat-pakohuonekirja'].map(id => ideasById.get(id)).filter(Boolean)
      : [];
    const theme = activityItems.length ? [...new Set([...themedIdeas[interest], ...activityItems])] : themedIdeas[interest];
    if (theme) {
      const rankedTheme = ranked(theme);
      // Prefer a concrete activity within this band. Keep a reading tip
      // when removing it would leave fewer than three choices.
      const project = rankedTheme.find(item => smallActivities.has(item.cardId));
      if (project) {
        const removeIfSpare = id => {
          const index = rankedTheme.findIndex(item => item.id === id);
          if (index >= 0 && rankedTheme.length > categoryLimit) rankedTheme.splice(index, 1);
        };
        if (interest === 'kalastus') removeIfSpare('kalastus-1'); // another packed lunch
        removeIfSpare('kirjat-lukuretki');
      }
      // The smallest coffee/tea budget otherwise leads with two ways to prepare tea.
      if (interest === 'kahvi' && budget === 15) {
        const cocoa = rankedTheme.findIndex(idea => idea.id === 'kahvi-kaakaotikut');
        if (cocoa > 0) rankedTheme.unshift(...rankedTheme.splice(cocoa, 1));
      }
      const byGift = variedFirst(rankedTheme, idea => giftFamilies.get(idea.id) || idea.id);
      let targeted = curatedFirst(diverseFirst(variedFirst(byGift, idea => idea.types[0]), categoryLimit, idea => idea.types[0]), idea => idea.types[0], categoryLimit, recipient);
      if (project && budgetMode === 'band' && targeted[0]?.id === 'kirjat-lukuretki') {
        targeted = [project, ...targeted.filter(item => item !== project)];
      }
      const destinations = new Set(targeted.map(originalDestination).filter(Boolean));
      const adjacent = ranked([...new Set(relatedInterests[interest].flatMap(key => themedIdeas[key]))])
        .filter(idea => !(project && idea.id === 'kirjat-lukuretki') &&
          !targeted.includes(idea) && !destinations.has(originalDestination(idea)));
      if (budgetMode === 'max') {
        targeted = preferWholeGiftTies(targeted, recipient);
        return {targeted, other: orderSurprises(adjacent, targeted.slice(0, categoryLimit))};
      }
      const prior = curationFallbacks.get(targeted);
      if (prior) {
        // Keep every formerly selectable surprise in its original rotation.
        // Dropping a third main-card shop must not admit a weaker fourth card.
        const priorMain = prior.slice(0, categoryLimit);
        const priorChoices = surpriseChoices(orderSurprises(adjacent, priorMain), priorMain);
        const retained = surpriseChoices(priorChoices, targeted.slice(0, categoryLimit));
        if (retained.length === priorChoices.length && retained.every((idea, index) => idea === priorChoices[index])) {
          return {targeted, other: priorChoices};
        }
        targeted = prior;
      }
      return {targeted, other: orderSurprises(adjacent, targeted.slice(0, categoryLimit))};
    }
    const all = Object.values(themedIdeas).flat();
    const personal = [...new Set([...picks, ...all.filter(idea => recipient === 'lapsi' && isChildPick(idea))])];
    const candidates = ranked([...new Set([...personal, ...all, ...generalIdeas.flat()])]);
    const destinations = new Set();
    const other = candidates.filter(idea => {
      const destination = idea.cardId ? 'card:' + merchantKey(idea) : originalDestination(idea);
      if (!destination) return true;
      if (destinations.has(destination)) return false;
      destinations.add(destination);
      return true;
    });
    return {targeted: [], other};
  }

  function variedFirst(ordered, groupBy, limit = categoryLimit) {
    const groups = new Set();
    const first = [];
    for (const idea of ordered) {
      const group = groupBy(idea);
      if (groups.has(group)) continue;
      first.push(idea);
      groups.add(group);
      if (first.length === limit) break;
    }
    return [...first, ...ordered.filter(idea => !first.includes(idea))];
  }

  // Change ordering only: strict filters, counts and every matching idea survive.
  // Show different gift concepts first, and as many different shops as those
  // concepts allow. A second shop's lure is still the same kind of gift.
  function diverseFirst(ordered, limit, groupBy) {
    const remaining = [...ordered];
    const first = [];
    const merchants = new Set(), groups = new Set(), families = new Set();
    const details = new Map(ordered.map(idea => [idea, {
      family: giftFamilies.get(idea.id) || idea.id, shop: merchantKey(idea), group: groupBy(idea)
    }]));
    const familyOf = idea => details.get(idea).family;
    const allFamilies = new Set(ordered.map(familyOf));
    const familyTarget = Math.min(limit, allFamilies.size);
    const needsPlanning = allFamilies.size < ordered.length;
    // A small matching check prevents an early choice from using the only
    // concept that another shop can offer. At most four cards are selected.
    function achievableShops(candidate, shopsByFamily, availableShops) {
      const nextFamilies = new Set([...families, familyOf(candidate)]);
      const nextMerchants = new Set(merchants);
      const candidateShop = details.get(candidate).shop;
      if (candidateShop) nextMerchants.add(candidateShop);
      const slots = Math.min(limit, ordered.length) - first.length - 1;
      const neededFamilies = familyTarget - nextFamilies.size;
      if (neededFamilies > slots) return -1;
      const remainingFamilyCount = shopsByFamily.size - [...nextFamilies].filter(family => shopsByFamily.has(family)).length;
      if (remainingFamilyCount < neededFamilies) return -1;
      const newShopCount = availableShops.size - [...nextMerchants].filter(shop => availableShops.has(shop)).length;
      const assigned = new Map();
      function assign(family, visited) {
        for (const shop of shopsByFamily.get(family)) {
          if (nextMerchants.has(shop) || visited.has(shop)) continue;
          visited.add(shop);
          if (!assigned.has(shop) || assign(assigned.get(shop), visited)) {
            assigned.set(shop, family);
            return true;
          }
        }
        return false;
      }
      let matched = 0;
      const matchingLimit = Math.min(neededFamilies, newShopCount);
      for (const family of shopsByFamily.keys()) {
        if (matched === matchingLimit) break;
        if (nextFamilies.has(family)) continue;
        if (assign(family, new Set())) matched++;
      }
      return nextMerchants.size + Math.min(newShopCount, slots, matched + slots - neededFamilies);
    }
    while (remaining.length && first.length < limit) {
      // Reuse this graph for every candidate in the current slot. Selecting a
      // candidate excludes its whole family and shop, so no rescan is needed.
      const shopsByFamily = new Map(), availableShops = new Set();
      if (needsPlanning) for (const idea of remaining) {
        const {family, shop} = details.get(idea);
        if (!shopsByFamily.has(family)) shopsByFamily.set(family, new Set());
        if (shop) {
          shopsByFamily.get(family).add(shop);
          availableShops.add(shop);
        }
      }
      const score = idea => {
        const {shop: merchant, group} = details.get(idea);
        const merchantRank = merchant ? (merchants.has(merchant) ? 2 : 0) : 1;
        const achievable = needsPlanning ? achievableShops(idea, shopsByFamily, availableShops) : 0;
        if (achievable < 0) return Infinity;
        return -achievable * 16 + (families.has(familyOf(idea)) ? 8 : 0) + merchantRank * 2
          + (groups.has(group) ? 1 : 0);
      };
      let best = 0;
      let bestScore = score(remaining[best]);
      for (let index = 1; index < remaining.length; index++) {
        const candidateScore = score(remaining[index]);
        if (candidateScore < bestScore) {
          best = index;
          bestScore = candidateScore;
        }
      }
      const [idea] = remaining.splice(best, 1);
      first.push(idea);
      const {shop: merchant, group} = details.get(idea);
      if (merchant) merchants.add(merchant);
      groups.add(group);
      families.add(familyOf(idea));
    }
    return [...first, ...remaining];
  }

  const giftQuality = typeof window !== 'undefined' ? window.GIFT_QUALITY_MAP || {} : {};
  const hasGiftQuality = Object.keys(giftQuality).length > 0;
  const curationCache = new Map();
  const curationFallbacks = new WeakMap();
  // Editorial scores describe the whole gift, including personal/DIY ideas.
  // They never change eligibility, prices, links, IDs or the set behind Show more.
  function curatedFirst(ordered, groupBy, visibleCount = categoryLimit, recipient = '') {
    if (ordered.length < categoryLimit || !hasGiftQuality) return ordered;
    const cacheKey = recipient + ':' + visibleCount + ':' + ordered.map(idea => idea.id + '/' + groupBy(idea)).join('|');
    if (curationCache.has(cacheKey)) return curationCache.get(cacheKey);
    const details = ordered.map((idea, index) => {
      const review = giftQuality[idea.id];
      const score = Number.isInteger(review?.score) && review.score >= 1 && review.score <= 5 ? review.score : 3;
      const personal = recipientIdeas[recipient]?.includes(idea) || (recipient === 'lapsi' && isChildPick(idea));
      const recipientRank = (recipientIdeas[recipient]?.includes(idea) ? 6 : 0)
        + (recipient === 'lapsi' && isChildPick(idea) ? 12 : 0);
      // A context-dependent gift has its context when explicitly curated for
      // this recipient. Routine 1–2-point gifts do not receive this preference.
      return {idea, index, score, recipientRank, preference: score === 3 && personal ? 4 : Math.min(4, score),
        family: review?.family || giftFamilies.get(idea.id) || idea.id,
        concept: review?.concept || giftFamilies.get(idea.id) || idea.id,
        legacy: giftFamilies.get(idea.id) || idea.id, shop: merchantKey(idea), group: groupBy(idea)};
    });
    const axes = ['family', 'concept', 'legacy', 'shop', 'group'];
    const diversity = items => axes.map(key => new Set(items.map(item => item[key]).filter(Boolean)).size);
    const baseline = details.slice(0, categoryLimit);
    const floors = diversity(baseline);
    const visibleFloors = diversity(details.slice(0, visibleCount));
    const minScore = Math.min(...baseline.map(item => item.score));
    const totalScore = baseline.reduce((sum, item) => sum + item.score, 0);
    const metrics = items => {
      const counts = diversity(items);
      return {counts, weak: items.filter(item => item.score <= 2).length,
        min: Math.min(...items.map(item => item.score)), preference: Math.min(...items.map(item => item.preference)),
        sum: items.reduce((sum, item) => sum + item.score, 0)};
    };
    // Prefer no weak gift, then three strong gifts, then more distinct choices.
    // Treat 4 and 5 alike for tie-breaking so rotating equally good gifts works.
    const value = m => [-m.weak, m.preference, m.counts[0], m.counts[3], m.counts[1], m.counts[4]];
    const better = (a, b) => {
      for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return a[i] > b[i];
      return false;
    };
    let best = baseline;
    let bestMetrics = metrics(best);
    let bestValue = value(bestMetrics);
    let fourth = details[categoryLimit];
    const availableDiversity = diversity(details);
    const upper = [0, [...details].sort((a, b) => b.preference - a.preference)[2].preference,
      ...[0, 3, 1, 4].map(axis => Math.min(categoryLimit, availableDiversity[axis]))];
    // An optimistic bound rules out whole branches before allocating sets.
    // Adding more cards cannot reduce a partial weak count or raise its minimum.
    const canBeat = (weak, minimum) => better([-weak, Math.min(upper[1], minimum), ...upper.slice(2)], bestValue);
    // Only three principal cards are planned. An optional fourth must preserve
    // the existing visible shop/topic diversity; there is no four-card search.
    function fourthFor(items, requiredFloors = visibleFloors, minimumFourth = null) {
      if (visibleCount <= categoryLimit || details.length <= categoryLimit) return null;
      const options = details.filter(candidate => !items.includes(candidate) &&
        (!minimumFourth || (candidate.score >= minimumFourth.score && candidate.preference >= minimumFourth.preference &&
          candidate.recipientRank >= minimumFourth.recipientRank)) && diversity([...items, candidate])
        .every((count, axis) => count >= requiredFloors[axis]));
      return options.find(candidate => candidate.score >= 4) || options.find(candidate => candidate.score >= 3) || options[0];
    }
    const candidates = details.filter(item => item.score >= minScore);
    search: for (let a = 0; a < candidates.length - 2 && better(upper, bestValue); a++) {
      const x = candidates[a], xWeak = Number(x.score <= 2);
      if (!canBeat(xWeak, x.preference)) continue;
      for (let b = a + 1; b < candidates.length - 1; b++) {
        const y = candidates[b], pairWeak = xWeak + Number(y.score <= 2), pairMin = Math.min(x.preference, y.preference);
        if (!canBeat(pairWeak, pairMin)) continue;
        for (let c = b + 1; c < candidates.length; c++) {
          const z = candidates[c];
          if (x.score + y.score + z.score < totalScore || !canBeat(pairWeak + Number(z.score <= 2), Math.min(pairMin, z.preference))) continue;
          const items = [x, y, z], m = metrics(items), nextValue = value(m);
          if (m.min < minScore || m.weak > bestMetrics.weak || !better(nextValue, bestValue) ||
            !m.counts.every((count, axis) => count >= floors[axis])) continue;
          const extra = fourthFor(items);
          if (visibleCount > categoryLimit && details.length > categoryLimit && !extra) continue;
          best = items; bestMetrics = m; bestValue = nextValue; fourth = extra;
          if (!better(upper, bestValue)) break search;
        }
      }
    }
    if (visibleCount > categoryLimit) fourth = fourthFor(best) || fourth;
    let beforeShopTradeoff;
    // A third shop must not force a routine gift or a repeated gift family.
    // First keep the established winner, then allow three shops to become two
    // only when quality or gift variety improves without losing its other merits.
    if (bestMetrics.counts[3] === 3 && (bestMetrics.weak > 0 || bestMetrics.preference < upper[1] ||
      bestMetrics.counts[0] < upper[2])) {
      const protectedMetrics = bestMetrics;
      const protectedBest = best;
      const protectedRanks = best.map(item => item.recipientRank).sort((a, b) => b - a);
      const protectedFourth = fourth;
      const protectedVisible = visibleCount > categoryLimit && fourth ? diversity([...best, fourth]) : visibleFloors;
      const relaxedFloors = protectedMetrics.counts.map((count, axis) => axis === 3 ? 2 : count);
      const alternatives = details.filter(item => item.score >= protectedMetrics.min && item.preference >= protectedMetrics.preference);
      relaxed: for (let a = 0; a < alternatives.length - 2 && better(upper, bestValue); a++) {
        const x = alternatives[a], xWeak = Number(x.score <= 2);
        if (!canBeat(xWeak, x.preference)) continue;
        for (let b = a + 1; b < alternatives.length - 1; b++) {
          const y = alternatives[b], pairWeak = xWeak + Number(y.score <= 2), pairMin = Math.min(x.preference, y.preference);
          if (!canBeat(pairWeak, pairMin)) continue;
          for (let c = b + 1; c < alternatives.length; c++) {
            const z = alternatives[c];
            if (x.score + y.score + z.score < protectedMetrics.sum ||
              !canBeat(pairWeak + Number(z.score <= 2), Math.min(pairMin, z.preference))) continue;
            const items = [x, y, z], m = metrics(items), nextValue = value(m);
            if (m.weak > protectedMetrics.weak || !better(nextValue, bestValue) ||
              !m.counts.every((count, axis) => count >= relaxedFloors[axis]) ||
              items.map(item => item.recipientRank).sort((a, b) => b - a).some((rank, index) => rank < protectedRanks[index])) continue;
            const extra = fourthFor(items, protectedVisible, protectedFourth);
            if (visibleCount > categoryLimit && details.length > categoryLimit && !extra) continue;
            best = items; bestMetrics = m; bestValue = nextValue; fourth = extra;
            beforeShopTradeoff = protectedBest;
            if (!better(upper, bestValue)) break relaxed;
          }
        }
      }
    }
    best = [...best].sort((a, b) => b.preference - a.preference || a.index - b.index);
    const first = [...best.map(item => item.idea)];
    if (visibleCount > categoryLimit && fourth) first.push(fourth.idea);
    const picked = new Set(first);
    const result = [...first, ...ordered.filter(idea => !picked.has(idea))];
    if (beforeShopTradeoff && visibleCount === categoryLimit) {
      const priorFirst = [...beforeShopTradeoff].sort((a, b) => b.preference - a.preference || a.index - b.index).map(item => item.idea);
      const priorPicked = new Set(priorFirst);
      curationFallbacks.set(result, [...priorFirst, ...ordered.filter(idea => !priorPicked.has(idea))]);
    }
    // Bound memory during long browsing sessions; repeated filter counts reuse work.
    if (curationCache.size >= 48) curationCache.delete(curationCache.keys().next().value);
    curationCache.set(cacheKey, result);
    return result;
  }

  // Broader maximum budgets must not inherit a compulsory low-cost DIY card
  // merely to fill a third gift type. In an otherwise equal choice, prefer a
  // concrete whole gift while retaining editorial quality, recipient fit and
  // the visible shop/gift variety. Every displaced idea stays under Show more.
  function preferWholeGiftTies(ordered, recipient, visibleCount = categoryLimit, groupBy) {
    if (!hasGiftQuality || ordered.length <= visibleCount) return ordered;
    const concrete = idea => Number.isFinite(idea.budgetCeiling) && idea.link?.priceScope !== 'component' &&
      Boolean(idea.quote || (idea.link?.checked && !idea.link.matchType && !/^(?:noin|alkaen) /.test(idea.price)));
    const score = idea => giftQuality[idea.id]?.score || 3;
    const recipientRank = idea => (recipientIdeas[recipient]?.includes(idea) ? 6 : 0)
      + (recipient === 'lapsi' && isChildPick(idea) ? 12 : 0);
    const diversity = items => {
      const keys = [idea => giftQuality[idea.id]?.family || giftFamilies.get(idea.id) || idea.id,
        idea => giftQuality[idea.id]?.concept || giftFamilies.get(idea.id) || idea.id,
        idea => giftFamilies.get(idea.id) || idea.id, merchantKey];
      if (groupBy) keys.push(groupBy);
      return keys.map(key => new Set(items.map(key).filter(Boolean)).size);
    };
    const result = [...ordered];
    for (let index = 0; index < visibleCount; index++) {
      const current = result[index];
      if (concrete(current)) continue;
      const floors = [categoryLimit, visibleCount].map(count => diversity(result.slice(0, count)));
      const replacement = result.findIndex((candidate, candidateIndex) => {
        if (candidateIndex < visibleCount || !concrete(candidate) || score(candidate) < score(current) ||
          recipientRank(candidate) < recipientRank(current)) return false;
        const proposed = result.slice(0, visibleCount);
        proposed[index] = candidate;
        return [categoryLimit, visibleCount].every((count, visibleIndex) => diversity(proposed.slice(0, count))
          .every((value, axis) => value >= floors[visibleIndex][axis]));
      });
      if (replacement >= 0) [result[index], result[replacement]] = [result[replacement], result[index]];
    }
    return result;
  }

  function discoveryOrder(pool, offset, recipient = '', budgetMode = 'band') {
    const topic = idea => idea.id.split('-')[0];
    const ordered = curatedFirst(diverseFirst(variedFirst(rotateIdeas(pool, offset), topic, categoryLimit + 1), categoryLimit + 1, topic), topic, categoryLimit + 1, recipient);
    return budgetMode === 'max' ? preferWholeGiftTies(ordered, recipient, categoryLimit + 1, topic) : ordered;
  }

  // Keep the closest price first. Prefer different gifts within the same
  // price range, then relax the presentation preferences before losing results.
  const overlappingIdeas = new Map([
    ['musiikki-valco', 'musiikki-6'], ['koti-auringonlasku', 'koti-tahtitaivas'],
    ['lautapelit-7', 'lautapelit-lisa-7'], ['kalastus-2', 'kalastus-ahven'],
    ['lemmikit-kiipeilypuu', 'lemmikit-kissapuu'], ['liikunta-3', 'liikunta-boulderointi'],
    ['ruoka-lisa-4', 'yleinen-2-6'], ['kauneus-6', 'kauneus-kampaus'],
    ['kahvi-5', 'kahvi-lisa-2'], ['kalastus-rantavirveli', 'kalastus-5']
  ]);
  const conceptKey = idea => {
    const id = overlappingIdeas.get(idea.id) || idea.id;
    return giftQuality[id]?.concept || id;
  };
  // Choices for different people in the same hobby, in editorial order.
  const giftShortlists = {
    retkeily: {
      kumppani: 'retkeily-leiparauta retkeily-3 retkeily-saimaa retkeily-1 koti-muurla-emalimuki',
      ystava: 'retkeily-atreenalin retkeily-4 retkeily-retki liikunta-taskukiekko kahvi-lemmel',
      vanhempi: 'retkeily-3 retkeily-retki retkeily-4 retkeily-2 kahvi-lemmel',
      lapsi: 'retkeily-koydet liikunta-siirrettava-frisbeekori retkeily-luontoleikki retkeily-lisa-1 retkeily-lasten-retkiopas retkeily-kaleidoskooppi',
      teini: 'retkeily-4 liikunta-siirrettava-frisbeekori retkeily-saimaa liikunta-taskukiekko koti-muurla-emalimuki',
      tyokaveri: 'retkeily-retki retkeily-3 retkeily-atreenalin kahvi-lemmel koti-muurla-emalimuki',
    },
    ruoka: {
      kumppani: 'ruoka-4 ruoka-fondue ruoka-aeronamnam ruoka-lisa-1 kahvi-churrot',
      ystava: 'ruoka-fondue ruoka-prinsessalakritsi ruoka-farkkuessu ruoka-beethoven ruoka-2 ruoka-sushi',
      vanhempi: 'ruoka-kastehelmi ruoka-vohvelit ruoka-kakkuvuoka ruoka-muumitalo ruoka-myy',
      lapsi: 'ruoka-hattarakone ruoka-muumitalo kahvi-kaakaotikut ruoka-suomimuotti',
      teini: 'ruoka-2 ruoka-hattarakone ruoka-fondue ruoka-sushi kahvi-kaakaotikut',
      tyokaveri: 'ruoka-farkkuessu ruoka-beethoven ruoka-kastehelmi ruoka-myy ruoka-2',
    },
    musiikki: {
      kumppani: 'musiikki-3 musiikki-4 musiikki-lisa-3 musiikki-5 musiikki-1',
      ystava: 'musiikki-4 musiikki-bowie musiikki-3 musiikki-lisa-3 musiikki-5 musiikki-1',
      vanhempi: 'musiikki-0 musiikki-3 musiikki-4 musiikki-bowie musiikki-1',
      lapsi: 'musiikki-lisa-3 musiikki-0 musiikki-yksisarvisrasia musiikki-mikrofoni musiikki-5 musiikki-biisivihko',
      teini: 'musiikki-3 musiikki-4 musiikki-0 musiikki-biisivihko musiikki-1',
      tyokaveri: 'musiikki-lisa-3 musiikki-4 musiikki-0 musiikki-5',
    },
    kirjat: {
      kumppani: 'kirjat-2 kirjat-kirjavalo kirjat-nextory kirjat-kuvamerkki kirjat-muumiperhe kirjat-taikatalvi',
      ystava: 'kirjat-kirjavalo kirjat-lisa-2 kirjat-2 kirjat-6 kirjat-taikakauppa kirjat-lisa-0',
      vanhempi: 'kirjat-isakirja kirjat-nextory kirjat-2 kirjat-kirjavalo kirjat-6 kirjat-muumiperhe kirjat-kuvamerkki',
      lapsi: 'kirjat-3 kirjat-aku kirjat-muumiperhe kirjat-lisa-6 kirjat-taikatalvi',
      teini: 'kirjat-aku kirjat-2 kirjat-taikakauppa kirjat-pakohuonekirja kirjat-6',
      tyokaveri: 'kirjat-koiramerkit kirjat-lisa-2 kirjat-aku kirjat-nextory kirjat-2 kirjat-lisa-0 kirjat-muumiperhe kirjat-pakohuonekirja',
    },
    puutarha: {
      kumppani: 'puutarha-kukkaseppele puutarha-3 puutarha-2 puutarha-bonsai puutarha-lemmikinkylvo',
      ystava: 'puutarha-2 puutarha-kukkaseppele puutarha-lihansyoja puutarha-lisa-0 puutarha-1',
      vanhempi: 'puutarha-kotipuutarha puutarha-2 puutarha-kasvatussetti puutarha-lisa-4 puutarha-0',
      lapsi: 'puutarha-avaruus puutarha-lihansyoja puutarha-lisa-3',
      teini: 'puutarha-lihansyoja puutarha-avaruus puutarha-5 puutarha-lisa-0 puutarha-bonsai',
      tyokaveri: 'puutarha-kasvatussetti puutarha-kotipuutarha puutarha-2 puutarha-bonsai puutarha-1',
    },
    korut: {
      kumppani: 'korut-lisa-3 korut-7 korut-roihu korut-3 korut-0',
      ystava: 'korut-korupaja korut-1 korut-lisa-4 korut-3',
      vanhempi: 'korut-7 korut-roihu korut-korupaja korut-lisa-1 korut-3',
      lapsi: 'korut-perhoskaulakoru korut-2 vaatteet-peppi-rannekorut',
      teini: 'korut-roihu korut-perhoskaulakoru korut-korupaja korut-0 korut-3',
      tyokaveri: 'korut-1 korut-korupaja korut-roihu korut-lisa-4 korut-lisa-1',
    },
    pelaaminen: {
      kumppani: 'pelaaminen-7 pelaaminen-lisa-5 pelaaminen-laser pelaaminen-lisa-2 pelaaminen-zelda',
      ystava: 'pelaaminen-7 pelaaminen-lisa-5 pelaaminen-4 pelaaminen-bario pelaaminen-snes-muki',
      vanhempi: 'pelaaminen-pelit pelaaminen-lisa-5 pelaaminen-4 pelaaminen-snes-muki pelaaminen-lisa-2',
      lapsi: 'pelaaminen-aksolotli pelaaminen-yoshi-pehmo pelaaminen-laser pelaaminen-minecraft-vihko pelaaminen-minecraftjuliste',
      teini: 'pelaaminen-4 pelaaminen-7 pelaaminen-aksolotli pelaaminen-zelda pelaaminen-minecraft-vihko',
      tyokaveri: 'pelaaminen-zelda pelaaminen-pelit pelaaminen-lisa-5 pelaaminen-7 pelaaminen-snes-muki pelaaminen-bario',
    },
    liikunta: {
      kumppani: 'liikunta-tanssipari liikunta-3 liikunta-verkot liikunta-keilarata liikunta-taskukiekko',
      ystava: 'liikunta-3 liikunta-boulderointi liikunta-siirrettava-frisbeekori liikunta-reaktion liikunta-taskukiekko',
      vanhempi: 'liikunta-molkky liikunta-reittijuliste liikunta-keilarata liikunta-koydenveto',
      lapsi: 'liikunta-siirrettava-frisbeekori liikunta-goal-suomi liikunta-lastenmaa',
      teini: 'liikunta-goal-suomi pelaaminen-laser liikunta-boulderointi liikunta-heittopeli liikunta-taskukiekko',
      tyokaveri: 'koti-cornhole liikunta-molkky liikunta-lisa-3 liikunta-taskukiekko liikunta-keilarata',
    },
    kahvi: {
      kumppani: 'kahvi-mutteripannu kahvi-keramiikka kahvi-2 kahvi-churrot kahvi-kuviot',
      ystava: 'kahvi-keramiikka kahvi-2 kahvi-lisa-2 kahvi-arvostelu kahvi-3',
      vanhempi: 'kahvi-2 kahvi-mutteripannu kahvi-lisa-4 elamykset-lisa-1 kahvi-lisa-1',
      lapsi: 'kahvi-leikkikahvila kahvi-teekutsut kahvi-piirrosmuki kahvi-kaakaotikut kahvi-rooibos',
      teini: 'kahvi-lisa-2 kahvi-kaakaotikut kahvi-kuviot kahvi-lisa-1',
      tyokaveri: 'kahvi-arvostelu kahvi-lisa-2 kahvi-lemmel kahvi-1 kahvi-lisa-1',
    },
    vaatteet: {
      kumppani: 'vaatteet-5 vaatteet-4 vaatteet-lisa-6 vaatteet-6 vaatteet-1',
      ystava: 'vaatteet-farkkupaja vaatteet-0 vaatteet-lisa-3 vaatteet-6 vaatteet-korttitasku',
      vanhempi: 'vaatteet-0 vaatteet-3 vaatteet-4 vaatteet-1 vaatteet-haukku',
      lapsi: 'vaatteet-lisa-3 vaatteet-yksisarviscollege vaatteet-1 vaatteet-peppi-rannekorut',
      teini: 'vaatteet-korttitasku vaatteet-3 vaatteet-lisa-3 vaatteet-6 vaatteet-1',
      tyokaveri: 'vaatteet-3 vaatteet-0 vaatteet-lisa-3 vaatteet-1 vaatteet-6',
    },
    kauneus: {
      kumppani: 'kauneus-senvana kauneus-malin-goetz-discovery kauneus-baiobay kauneus-naamio',
      ystava: 'kauneus-malin-goetz-discovery kauneus-3 kauneus-baiobay kauneus-naamio kauneus-banila',
      vanhempi: 'kauneus-rovaniemi kauneus-3 kauneus-baiobay kauneus-viileys',
      lapsi: 'kauneus-2 askartelu-hedelmasaippua',
      teini: 'kauneus-luomivaripuikot kauneus-maskipaja kauneus-depend-crystal-nail-art',
      tyokaveri: 'kauneus-3',
    },
    lautapelit: {
      kumppani: 'lautapelit-lisa-2 lautapelit-vaajasalo lautapelit-lisa-3 lautapelit-1 kirjat-pakohuonekirja',
      ystava: 'lautapelit-vaajasalo lautapelit-kirje lautapelit-pelipoyta lautapelit-3 lautapelit-2',
      vanhempi: 'lautapelit-6 lautapelit-pelipoyta lautapelit-muumikimble lautapelit-kuvamuisti lautapelit-kuvapakka',
      lapsi: 'lautapelit-lisa-5 lautapelit-muumikimble kalastus-ensipeli lautapelit-kuvamuisti lautapelit-piirrajaarvaa lautapelit-1',
      teini: 'lautapelit-lisa-3 lautapelit-karkkiruletti lautapelit-kissaflipperi lautapelit-chocobo pelaaminen-iq lautapelit-1',
      tyokaveri: 'lautapelit-pelipoyta lautapelit-kirje lautapelit-lisa-2 lautapelit-3',
    },
    koti: {
      kumppani: 'koti-juustolauta koti-fungo koti-3 koti-kuvamagneetit koti-lisa-1',
      ystava: 'koti-krysanteemi koti-7 koti-durin koti-0 koti-muurla-emalimuki',
      vanhempi: 'koti-4 koti-3 ruoka-vohvelit koti-muurla-emalimuki koti-kuvamagneetit',
      lapsi: 'koti-felix koti-tahtitaivas koti-2 koti-aurinkokuntatarrat',
      teini: 'koti-tahtitaivas koti-auringonlasku koti-0 koti-aurinkokuntatarrat',
      tyokaveri: 'koti-7 koti-3 koti-fungo koti-muurla-emalimuki koti-lisa-1',
    },
    lemmikit: {
      kumppani: 'lemmikit-muotokuva lemmikit-lisa-6 lemmikit-koirakoulu lemmikit-3 lemmikit-lisa-0',
      ystava: 'lemmikit-lisa-6 lemmikit-2 lemmikit-4 lemmikit-pekonifrisbee lemmikit-3',
      vanhempi: 'lemmikit-koirakoulu lemmikit-2 lemmikit-3 lemmikit-lisa-3 lemmikit-lisa-0',
      lapsi: 'lemmikit-3 lemmikit-1 lemmikit-kissanminttukuplat',
      teini: 'lemmikit-2 lemmikit-muotokuva lemmikit-4 lemmikit-3 lemmikit-lisa-0',
      tyokaveri: 'lemmikit-taitoa-tassuihin lemmikit-4 lemmikit-3 lemmikit-lisa-0 lemmikit-lisa-3 lemmikit-pekonifrisbee',
    },
    elamykset: {
      kumppani: 'elamykset-retkihuopa elamykset-5 elamykset-filmikuvausretki elamykset-2 elamykset-lisa-1',
      ystava: 'elamykset-retkihuopa elamykset-filmikuvausretki elamykset-5 elamykset-4 liikunta-reaktion liikunta-keilarata',
      vanhempi: 'elamykset-lisa-3 elamykset-retkihuopa elamykset-5 elamykset-lisa-0 elamykset-ilmailumuseo',
      lapsi: 'elamykset-lisa-4 elamykset-taika elamykset-lastenlauantai elamykset-lisa-0 elamykset-ilmailumuseo',
      teini: 'elamykset-4 elamykset-lisa-4 liikunta-reaktion elamykset-2',
      tyokaveri: 'elamykset-5 elamykset-lisa-3 elamykset-retkihuopa liikunta-keilarata elamykset-lisa-1',
    },
    kalastus: {
      kumppani: 'kalastus-lisa-4 kalastus-5 kalastus-4 kalastus-lisa-3 kalastus-lisa-0',
      ystava: 'kalastus-valoa kalastus-ahven kalastus-lisa-4 kalastus-lisa-3 kalastus-keittokirja',
      vanhempi: 'kalastus-4 kalastus-5 kalastus-ahven kalastus-keittokirja kalastus-lisa-0',
      lapsi: 'kalastus-ensipeli kalastus-lisa-0 kalastus-0 kalastus-1',
      teini: 'kalastus-rantavirveli kalastus-junior kalastus-ahven kalastus-lisa-3 kalastus-lisa-0',
      tyokaveri: 'kalastus-onkisetti kalastus-lisa-4 kalastus-valoa kalastus-lisa-3 kalastus-keittokirja',
    },
    askartelu: {
      kumppani: 'askartelu-omakuva askartelu-premium-2 askartelu-paintparty askartelu-aalto askartelu-1',
      ystava: 'askartelu-paintparty askartelu-jaateloauto askartelu-hedelmasaippua askartelu-lisa-0',
      vanhempi: 'askartelu-omakuva askartelu-premium-2 askartelu-revontulet askartelu-4 ruoka-muumitalo',
      lapsi: 'askartelu-astro askartelu-jungle askartelu-mysteerikemia askartelu-glow-kristallit askartelu-yksisarviskiteet',
      teini: 'askartelu-jaateloauto askartelu-6 askartelu-3 askartelu-aalto askartelu-1',
      tyokaveri: 'askartelu-paintparty askartelu-revontulet askartelu-premium-2 askartelu-2 askartelu-lisa-0',
    },
  };

  // The shortlists only reorder already eligible results. A shop card, age,
  // family, individual gift type or the delivery promise can never bypass the
  // ordinary filters. Old price-band URLs retain their original selection.
  function recipientOpening(ordered, {recipient, interest, budget, budgetMode, today, type}) {
    if (budgetMode !== 'max' || today || (type && type !== 'esine') || !recipient || interest === 'yllata') return ordered;
    const ids = giftShortlists[interest]?.[recipient]?.split(' ') || [];
    const choices = new Map(ordered.map(idea => [idea.id, idea]));
    const opening = [];
    const shops = new Set();
    const ceiling = Math.min(budget, ordered[0]?.budgetCeiling || budget);
    const floor = ceiling * (budget <= 55 ? .30 : .57);
    for (const id of ids) {
      const idea = choices.get(id);
      if (!idea || idea.budgetCeiling < floor || !idea.link) continue;
      const shop = merchantKey(idea);
      if (shops.has(shop)) continue;
      opening.push(idea);
      shops.add(shop);
      if (opening.length === 3) break;
    }
    const rest = ordered.filter(idea => !opening.includes(idea));
    // A horse magazine is a specialist interest even among young readers.
    const general = rest.filter(x => x.id !== 'kirjat-hevoshullu');
    const specialist = rest.filter(x => x.id === 'kirjat-hevoshullu');
    const curated = [...opening, ...general, ...specialist];
    // The physical-item filter promises descending price order. Within
    // equally priced items the recipient still decides which appears first.
    return type === 'esine' ? curated.sort((a, b) => b.budgetCeiling - a.budgetCeiling) : curated;
  }

  function openingIdeas(ordered, limit, today, preferElectronic = true, discovery = false, allowOperators = false) {
    const ready = idea => idea.mode === 'Sähköinen' && idea.quote;
    const pool = today && preferElectronic
      ? [...ordered.filter(ready), ...ordered.filter(i => !ready(i))] : ordered;
    const first = [];
    const families = new Set(), images = new Set(), targets = new Set(), topics = new Set();
    const shops = new Map();
    // Last resort for an exact Today band: three independently run
    // experiences can share a ticket seller. Never displace a different shop.
    const lastPass = today && allowOperators ? 4 : 3;
    for (let pass = 0; pass <= lastPass && first.length < limit; pass++) {
      for (const idea of pool) {
        if (first.length === limit) break;
        if (first.includes(idea)) continue;
        const shop = merchantKey(idea);
        const count = shops.get(shop) || 0;
        // With a price cap, a third distinct activity on the same ticket
        // platform beats a much cheaper filler. A third escape room isn't
        // an alternative to an activity from a different family.
        const distinctActivity = !preferElectronic && shop === 'elamyslahjat' && count === 2 &&
          first.every(x => giftQuality[x.id]?.family !== giftQuality[idea.id]?.family) &&
          !pool.some(x => merchantKey(x) !== shop && x.budgetCeiling >= idea.budgetCeiling * .77 &&
            first.filter(y => giftQuality[y.id]?.family === giftQuality[x.id]?.family).length < 2);
        if (shop && count >= 2 && !distinctActivity && (today || pass < 3)) {
          if (pass !== 4 || !idea.operator || new Set([...first, idea].map(x => x.operator).filter(Boolean)).size !== 3) continue;
        }
        // In capped searches a band shirt, a magazine and studio gear
        // are different gifts even when paid for with store credit.
        const family = (!preferElectronic && idea.cardId) || giftQuality[idea.id]?.family || giftFamilies.get(idea.id) || idea.id;
        const image = cardMedia(idea, false).source;
        const topic = idea.id.split('-')[0];
        const target = giftTarget(idea);
        if (first.some(item => conceptKey(item) === conceptKey(idea)) || (target && targets.has(target))) continue;
        if (pass < 3 && families.has(family)) {
          // A second distinct workshop is preferable to a very cheap filler.
          if (preferElectronic || first.filter(x => giftQuality[x.id]?.family === family).length >= 2 ||
              pool.some(x => !first.includes(x) && x.budgetCeiling >= idea.budgetCeiling * .75 &&
                !families.has(giftQuality[x.id]?.family || giftFamilies.get(x.id) || x.id) &&
                !images.has(cardMedia(x, false).source) && (shops.get(merchantKey(x)) || 0) < 2)) continue;
        }
        if (image && images.has(image)) continue;
        if (!pass && discovery && topics.has(topic)) continue;
        first.push(idea);
        families.add(family);
        images.add(image);
        topics.add(topic);
        targets.add(target);
        shops.set(shop, count + 1);
      }
    }
    return preferElectronic ? first : first.sort((a,b) => pool.indexOf(a) - pool.indexOf(b));
  }

  function surpriseChoices(ideas, mainIdeas, today = false) {
    const score = idea => giftQuality[idea.id]?.score || 3;
    const family = idea => giftQuality[idea.id]?.family || giftFamilies.get(idea.id) || idea.id;
    const families = new Set(mainIdeas.map(family));
    const merchants = mainIdeas.map(merchantKey).filter(Boolean);
    const targets = new Set(mainIdeas.map(giftTarget).filter(Boolean));
    const candidates = ideas.filter(idea => score(idea) >= 3 && !families.has(family(idea)) &&
      !mainIdeas.some(item => conceptKey(item) === conceptKey(idea)) && !targets.has(giftTarget(idea)) &&
      (!today || !merchantKey(idea) || merchants.filter(shop => shop === merchantKey(idea)).length < 2));
    const stronger = candidates.filter(idea => score(idea) >= 4);
    const eligible = stronger.length ? stronger : candidates;
    const differentShops = eligible.filter(idea => merchantKey(idea) && !merchants.includes(merchantKey(idea)));
    if (differentShops.length) return differentShops;
    const unlinked = eligible.filter(idea => !merchantKey(idea));
    return unlinked.length ? unlinked : eligible;
  }

  function matchingCount(filters) {
    const pools = ideaPools(filters);
    return filters.interest === 'yllata' ? pools.other.length : pools.targeted.length;
  }

  // Offer changes with their real result counts. The active search stays strict until accepted.
  function nearbyOptions(filters, count) {
    if (count >= categoryLimit) return [];
    const options = [];
    const add = (changes, label) => {
      const next = {...filters, ...changes};
      const nextCount = matchingCount(next);
      if (nextCount <= count) return false;
      options.push({filters: next, label, count: nextCount});
      return true;
    };
    if (filters.type) add({type: ''}, 'Kaikki lahjatyypit');
    if (filters.today) add({today: false}, 'Myös myöhemmin annettavat');
    if (filters.budgetMode === 'max') {
      if (!options.length && filters.type && filters.today) add({type: '', today: false}, 'Kaikki lahjatyypit ja toimitusajat');
      if (!options.length && filters.interest !== 'yllata') {
        add({interest: 'yllata'}, 'Kaikki kiinnostukset · ' + budgetLabel(filters));
      }
      // The visitor's maximum stays in force in every suggested recovery.
      return options;
    }
    const budgets = Object.keys(budgetLabels).map(Number)
      .filter(budget => budget !== filters.budget)
      .sort((a, b) => Math.abs(a - filters.budget) - Math.abs(b - filters.budget));
    for (const budget of budgets) {
      if (add({budget}, 'Budjetti ' + budgetLabels[budget])) break;
    }
    if (!options.length && filters.type && filters.today) {
      add({type: '', today: false}, 'Kaikki lahjatyypit ja toimitusajat');
    }
    // Verified prices can leave a narrow type/time combination with no larger
    // pool in its old band. Offer the combined change explicitly, never apply it.
    if (!options.length && (filters.type || filters.today)) {
      for (const budget of budgets) {
        const label = ['Budjetti ' + budgetLabels[budget], filters.type && 'kaikki lahjatyypit',
          filters.today && 'myös myöhemmin annettavat'].filter(Boolean).join(' · ');
        if (add({budget, type: '', today: false}, label)) break;
      }
    }
    return options;
  }

  function selectionUrl() {
    const url = new URL(location.href);
    url.searchParams.set('aihe', selection.interest);
    url.searchParams.set('budjetti', String(selection.budget));
    if (selection.budgetMode === 'max') url.searchParams.set('budjettimalli', 'max');
    else url.searchParams.delete('budjettimalli');
    url.searchParams.delete('tilanne');
    if (selection.recipient) url.searchParams.set('saaja', selection.recipient);
    else url.searchParams.delete('saaja');
    if (selection.type) url.searchParams.set('tyyppi', selection.type);
    else url.searchParams.delete('tyyppi');
    if (selection.today) url.searchParams.set('tanaan', '1');
    else url.searchParams.delete('tanaan');
    url.searchParams.set('vaihto', String(rotation));
    if (expandedCount) url.searchParams.set('maara', String(lastSelection.length));
    else url.searchParams.delete('maara');
    return url;
  }

  function saveLabel(saved) {
    return saved ? 'Tallennettu' : 'Tallenna';
  }

  function saveButton(idea, inList = false) {
    const saved = savedIds.includes(idea.id);
    return '<button class="save-idea" type="button" data-idea="' + idea.id +
      '" aria-pressed="' + saved + '" aria-label="' + (inList && saved ? 'Poista suosikeista' : saveLabel(saved)) + ' – ' + idea.title.replaceAll('"', '&quot;') +
      '">' + saveLabel(saved) + '</button>';
  }

  function affiliateReferrerPolicy(url) {
    // Takeads uses the origin Referer to verify the approved traffic source.
    try { return new URL(url).hostname === 'tatrck.com' ? ' referrerpolicy="origin"' : ''; }
    catch { return ''; }
  }

  function ideaLink(idea) {
    if (idea.unavailableSince) return '';
    if (!idea.link) return '';
    const action = productAction(idea);
    const rel = action.sponsored ? ' rel="sponsored" aria-label="' + action.label + ' (mainoslinkki)"' : '';
    if (ownInvitation(idea)) {
      return '<p class="shopping-option own-invitation"><a href="' + action.url + '">' + action.label +
        '</a><small>Valmis teksti ja pohja</small></p>';
    }
    const button = '<p class="shopping-option"><a href="' + action.url.replaceAll('&', '&amp;') +
      '"' + rel + affiliateReferrerPolicy(action.url) + '>' + action.label + '<span aria-hidden="true"> ↗</span></a>' +
      (action.sponsored ? '<small>Mainoslinkki</small>' : '') + '</p>';
    if (!idea.link.productPage) return button;
    return button + '<small class="shop-home"><a href="' + idea.link.url.replaceAll('&', '&amp;') +
      '" rel="sponsored" referrerpolicy="origin">' + idea.link.shop + ' – etusivu (mainoslinkki)</a></small>';
  }

  const removedFavorite = document.querySelector('#removed-favorite');
  const restoreFavorite = document.querySelector('#restore-favorite');
  let removedId = null;
  function dismissRemoval() {
    removedId = null;
    removedFavorite.hidden = true;
  }

  function renderFavorites() {
    if (removedId && (sharedIds.length || savedIds.includes(removedId))) dismissRemoval();
    const ids = sharedIds.length ? sharedIds : savedIds;
    favorites.hidden = !ids.length && !favoritesOpened && location.hash !== '#suosikit';
    favoritesJump.hidden = navFavorites.hidden = !ids.length;
    railFavorites.hidden = false;
    railCount.textContent = String(ids.length);
    railFavorites.querySelector('.favorites-label').textContent = sharedIds.length ? 'Jaettu lista' : 'Suosikit';
    copyFavorites.hidden = !ids.length;
    document.querySelector('#favorites-card').hidden = !canStore || !savedIds.length || sharedIds.length > 0;
    document.querySelector('#favorites-disclosure').hidden = !ids.some(id => commercial(favoriteIdeasById.get(id)));
    navFavorites.textContent = (sharedIds.length ? 'Jaettu lista' : 'Suosikit') + ' (' + ids.length + ')';
    favoritesTitle.textContent = sharedIds.length ? 'Jaettu lahjalista' : 'Suosikit';
    favoritesJump.textContent = favoritesTitle.textContent + ' (' + ids.length + ')';
    if (ids.length) favoritesTitle.textContent = favoritesJump.textContent;
    favoritesNote.textContent = sharedIds.length
      ? 'Tämä linkki näyttää jakajan valitsemat ideat. Tallenna haluamasi omaan listaasi.'
      : canStore ? 'Suosikit säilyvät tässä selaimessa. Linkillä voit jakaa listan tai avata sen toisella laitteella.' : 'Suosikit säilyvät, kunnes suljet tai lataat sivun uudelleen.';
    favoritesList.innerHTML = ids.map(id => {
      const idea = favoriteIdeasById.get(id);
      return '<li data-idea-id="' + idea.id + '">' + cardMedia(idea, false).html + '<div class="saved-copy"><strong>' + idea.title + '</strong><span>' + idea.price + '</span>' +
        '<p>' + idea.text + '</p>' +
        (idea.unavailableSince ? '<p class="saved-catalog-status">Ei enää lahjavalitsimen valikoimassa</p>' : '') +
        ideaLink(idea) + '</div>' + saveButton(idea, true) + '</li>';
    }).join('');
    if (!ids.length) favoritesNote.textContent = 'Lista on vielä tyhjä. Paina lahjaidean Tallenna-painiketta, niin löydät sen täältä.';
    if (sharedIds.length) {
      const ownUrl = new URL(location.href);
      ownUrl.searchParams.delete('ideat');
      ownUrl.hash = savedIds.length ? 'suosikit' : 'valitsin';
      const ownLink = document.createElement('a');
      ownLink.href = ownUrl.href;
      ownLink.textContent = 'Omiin suosikkeihin';
      favoritesNote.append(' ', ownLink);
    }
    window.LahjaComparison?.update(ids.map(id => favoriteIdeasById.get(id)), {cardMedia, ideaLink, ideaKind, typeLabels, ownInvitation});
    copyFavorites.textContent = 'Kopioi linkki';
    favoritesFallback.hidden = true;
    window.LahjaEvents?.observe();
  }

  function refreshFavoriteViews(focusFrom = document.activeElement) {
    for (const cardButton of grid.querySelectorAll('button[data-idea]')) {
      const idea = ideasById.get(cardButton.dataset.idea);
      const saved = savedIds.includes(idea.id);
      cardButton.setAttribute('aria-pressed', String(saved));
      cardButton.textContent = saveLabel(saved);
      cardButton.setAttribute('aria-label', cardButton.textContent + ' – ' + idea.title);
    }
    const listPosition = [...favoritesList.querySelectorAll('button')].indexOf(focusFrom);
    renderFavorites();
    if (listPosition !== -1) {
      const buttons = favoritesList.querySelectorAll('button');
      const focusTarget = [...buttons].find(button => button.dataset.idea === focusFrom.dataset.idea)
        || buttons[Math.min(listPosition, buttons.length - 1)] || (favorites.hidden ? title : favoritesTitle);
      focusTarget.focus();
    }
  }

  function toggleSaved(event) {
    const button = event.target.closest('button[data-idea]');
    if (!button) return;
    const saveSurface = button.closest?.('#favorites-list') ? 'favorites' : 'finder';
    const idea = favoriteIdeasById.get(button.dataset.idea);
    if (!idea) return;
    let saved;
    if (sharedFavorites) {
      const change = sharedFavorites.toggle(idea.id);
      saved = change.saved;
      savedIds = validIds(change.ids);
      canStore = change.canStore;
    } else {
      // Keep the existing finder usable if its optional shared store fails to load.
      saved = !savedIds.includes(idea.id);
      pendingFavoriteChanges.set(idea.id, saved);
      let latestIds = savedIds;
      try { latestIds = readStoredFavorites(); } catch { /* Keep this tab's in-memory list. */ }
      savedIds = applyFavoriteChanges(latestIds);
      try {
        localStorage.setItem(storageKey, JSON.stringify(savedIds));
        pendingFavoriteChanges.clear();
        canStore = true;
      } catch {
        canStore = false;
      }
    }
    refreshFavoriteViews(button);
    if (!saved && saveSurface === 'favorites' && !sharedIds.length && removedFavorite && sharedFavorites?.set) {
      removedId = idea.id;
      removedFavorite.querySelector('span').textContent = 'Poistettu: ' + idea.title;
      removedFavorite.classList.add('is-floating');
      removedFavorite.hidden = false;
      restoreFavorite.focus({preventScroll: true});
    }
    favoritesStatus.textContent = idea.title + (saved ? ' tallennettu suosikkeihin.' : ' poistettu suosikeista.');
    clearTimeout(saveFeedbackTimer);
    saveFeedback.hidden = !saved;
    if (saved) {
      saveFeedback.textContent = canStore ? 'Tallennettu suosikkeihin' : 'Lisätty tämän välilehden suosikkeihin';
      saveFeedbackTimer = setTimeout(() => { saveFeedback.hidden = true; }, 2000);
    }
    window.LahjaEvents?.track(saved ? 'gift_save' : 'gift_remove', {
      idea_id: idea.id, surface: saveSurface, placement: saveSurface
    });
  }

  // Keep the action reachable without a timer. Dock it below the list
  // once the reader continues elsewhere, so it cannot cover other controls.
  function dockRemoval(event) {
    if (removedId && !removedFavorite.contains(event.target)) removedFavorite.classList.remove('is-floating');
  }
  document.addEventListener('pointerdown', dockRemoval);
  document.addEventListener('focusin', dockRemoval);
  removedFavorite?.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      dismissRemoval();
      focusAfterRemoval();
    }
  });

  function focusAfterRemoval() {
    (favorites.hidden ? title : favoritesTitle).focus();
  }
  restoreFavorite?.addEventListener('click', () => {
    if (!removedId) return;
    const idea = favoriteIdeasById.get(removedId);
    const change = sharedFavorites.set(removedId, true);
    savedIds = validIds(change.ids);
    canStore = change.canStore;
    dismissRemoval();
    refreshFavoriteViews();
    favoritesStatus.textContent = idea.title + ' palautettu suosikkeihin.';
    window.LahjaEvents?.track('gift_save', {idea_id: idea.id, surface: 'favorites', placement: 'favorites'});
    focusAfterRemoval();
  });
  document.querySelector('#removed-favorite .close-restore')?.addEventListener('click', () => {
    dismissRemoval();
    focusAfterRemoval();
  });

  if (sharedFavorites) sharedFavorites.subscribe(state => {
    if (state.reason === 'local') return; // The click handler preserves its own focus.
    savedIds = validIds(state.ids);
    canStore = state.canStore;
    refreshFavoriteViews();
    if (state.reason === 'storage') favoritesStatus.textContent = 'Suosikkilista päivitettiin toisesta välilehdestä.';
  });
  else window.addEventListener('storage', event => {
    if (event.key !== storageKey && event.key !== null) return;
    try {
      if (event.storageArea && event.storageArea !== localStorage) return;
      savedIds = applyFavoriteChanges(readStoredFavorites());
      canStore = pendingFavoriteChanges.size === 0;
    } catch { return; }
    refreshFavoriteViews();
    favoritesStatus.textContent = 'Suosikkilista päivitettiin toisesta välilehdestä.';
  });

  const themePhoto = {
    kalastus: 'kalavesi', retkeily: 'rantapolku', puutarha: 'taimi', liikunta: 'rantapolku',
    elamykset: 'paketti', ruoka: 'pasta', kahvi: 'kuppi', askartelu: 'tyopoyta', kirjat: 'kirjat',
    korut: 'riipus', lautapelit: 'noppapeli', musiikki: 'vinyyli', pelaaminen: 'ohjain',
    lemmikit: 'koira', vaatteet: 'huivi', kauneus: 'voide', koti: 'valaisin'
  };
  // Only actual product photographs use the tuote- prefix. Other photos illustrate the activity.
  const productDetails = {
    ...Object.fromEntries(shopOffers.map(offer => [offer.theme + '-' + offer.key, [offer.brand, 'tuote-tt-' + offer.key]])),
    'askartelu-jaateloauto': ["Ugears", "tuote-ugears-kassakaappi", "Puusta koottu Ugears-kassakaappi ja pyöreä numerolukko"], 'askartelu-sakura': ["European Melody", "tuote-european-melody", "Kirjojen väliin koottava valaistu musiikkisalonki pianoineen"],
    'askartelu-clover': ['Clover', 'tuote-qa-askartelu-clover'], 'askartelu-premium-0': ["LEGO Ideas", "tuote-qa-askartelu-premium-0", "Italian Rivieran rantakylä LEGO-palikoista"],
    'kalastus-rantavirveli': ["Zebco", "tuote-zebco-trophy-reppu"], 'kalastus-ahven': ["Kuntokauppa", "tuote-ahven-kuha-jigit"],
    'kalastus-junior': ['Abu Garcia', 'tuote-qa-kalastus-junior'], 'kalastus-hyrrakela': ["Lew’s", "tuote-lews-kvd-elite"],
    'kalastus-onkisetti': ['Jasu', 'tuote-qa-kalastus-onkisetti'], 'kalastus-perhokurssi': ['Kymi Fishing', 'kela'],
    'kalastus-1': ['', 'rantapolku'],
    'kalastus-jigi': ['Kalastusretket Joensuu', 'vene'], 'kalastus-valoa': ['Nitecore', 'tuote-tt-nu21'],
    'retkeily-4': ['Nitecore', 'tuote-tt-nu21'], 'vaatteet-usva': ["Globe Hope", "tuote-qa-globe-hope-usva"],
    'elamykset-filmikuvausretki': ["Kodak", "tuote-funsaver", "Kodak FunSaver -kertakäyttökamera"], 'kahvi-mutteripannu': ["Bialetti", "tuote-bialetti-moka-3", "Alumiininen Bialetti Moka Express kolmen mokkakupin koossa"],
    'kirjat-4': ["SmartaSaker", "tuote-kaksiosainen-lukuvalo", "Kirjaan kiinnitetty kaksivartinen lukuvalo valaisee aukeaman"], 'kirjat-taikatalvi': ['Tove Jansson', 'kirjat'],
    'kirjat-muumiperhe': ['Tove Jansson', 'kirjat'], 'musiikki-otamatone': ["Korg", "tuote-korg-monotron-delay", "Musta Korg monotron Delay, oranssit säätimet ja kosketinnauha"],
    'pelaaminen-lisa-4': ["Nintendo", "tuote-mario-party-jamboree", "Super Mario Party Jamboree -pelikotelo Nintendo Switchille"], 'pelaaminen-dualsense': ["Sony", "tuote-qa-dualsense", "Sonyn mustavalkoinen DualSense-latausasema"],
    'pelaaminen-premium-1': ['Logitech', 'tuote-g29'], 'koti-premium-0': ["Samsung", "tuote-qa-samsung-hw-b450f", "Samsungin äänipalkki ja erillinen bassokaiutin"],
    'koti-premium-1': ["Anker Nebula", "tuote-qa-nebula-capsule-3", "Musta sylinterinmuotoinen Nebula Capsule 3 -projektori"], 'koti-krysanteemi': ["LEGO Botanicals", "tuote-qa-lego-10368", "Oranssi LEGO-krysanteemi vihreässä ruukussa"],
    'kauneus-naamio': ["Biodance", "tuote-qa-biodance-4pack"], 'lautapelit-kissaflipperi': ["KLASK", "tuote-klask-kaksinpeli", "KLASK-pelin sininen pelilauta, magneetit ja keltainen pallo"],
    'liikunta-pyora': ["leg&go", "tuote-qa-legandgo-3in1"], 'liikunta-boulderointi': ['KiipeilyAreena', 'rantapolku'],
    'ruoka-atlas': ["Marcato", "tuote-qa-atlas"], 'korut-sydan': ["Kalevala", "tuote-qa-kalevala"],
    'puutarha-kasvatussetti': ["Helsieni", "tuote-qa-helsieni"], 'lemmikit-muotokuva': ['KOTKAS', 'koira']
  };
  productDetails['liikunta-lisa-4'] = ['', 'paketti'];
  const scenePhotos = [
    [/^Aamiaisretki lempikahvilaan$|^Termomuki työmatkalle$/, 'retkikahvit'],
    [/^Käsimylly tai teenhaudutin$|^Vedenkeitin tai kahvimylly$/, 'kortti-keittio']
  ];
  const subjectPhotos = [
    [/suklaa|konvehti|herkkukassi/i, 'suklaa'], [/kuulok|levysoitin|vinyyli/i, 'vinyyli'],
    [/pelihiiri|pelikonsoli|peli-ilta|ohjain/i, 'ohjain'], [/muki|kahvi|teehetki|aamiainen/i, 'kuppi'],
    [/vene|kajakki|melonta/i, 'vene'], [/viehe|uistin/i, 'vieheet'], [/kela/i, 'kela'],
    [/neulo|neule|lankaa|huivi/i, 'lanka'], [/savi|keramiik|askartelu|painanta/i, 'tyopoyta'],
    [/kangaskassi|kirjailtu/i, 'laukku'],
    [/kirja(?!il)|lukemiseen/i, 'kirjat'], [/kaulakoru|riipus/i, 'riipus'], [/peli|nopp/i, 'noppapeli'],
    [/retki|teltta|mökki|polku/i, 'rantapolku'], [/maust|keitti|kokk/i, 'keittio']
  ];
  function ideaKind(idea) {
    if (ownInvitation(idea)) return idea.mode === 'Kutsu tänään' ? 'Oma kutsu' : 'Tee itse';
    if (idea.cardId) return 'Lahjakortti';
    if (idea.link?.matchType === 'service' && idea.link.priceScope === 'component') return 'Osuus lahjasta';
    if (idea.link?.matchType === 'category') return 'Tuotevalikoima';
    if (idea.link?.matchType === 'supplies') return 'Tarvikkeita lahjaideaan';
    if (idea.link?.matchType === 'service') return 'Palvelu';
    if (idea.id === 'liikunta-lisa-4') return 'Paitavalikoima';
    if (idea.link && (idea.id === 'liikunta-boulderointi' || idea.id === 'lemmikit-muotokuva')) return 'Elämyksen hinnasto';
    if (idea.link && idea.types.includes('esine')) return 'Tuote';
    if (idea.link) return typeLabels[idea.types[0]];
    return ideaLabels[idea.types[0]];
  }
  function resultLabel(idea, brand, today) {
    const kind = ideaKind(idea);
    if (ownInvitation(idea)) return kind;

    // The card can arrive by email even when the experience is local.
    // Keep the full payment and timing conditions in same-day searches.
    let detail = idea.finderDetail;
    const electronic = idea.mode === 'Sähköinen';
    if (!today && !detail && electronic && idea.deliveryLabel) {
      if (idea.cardId) detail = 'Sähköinen lahjakortti';
      else if (idea.deliveryLabel.includes('sähköpostiin')) detail = 'Kortti sähköpostiin';
    }
    const fallback = kind === 'Tuote' && brand ? '' : kind;
    const label = detail
      ? '<strong>' + detail + '</strong>' + (brand ? ' · ' + brand : '')
      : [brand, fallback].filter(Boolean).join(' · ');
    if (!today || !idea.mode) return label;

    let delivery = idea.mode;
    if (electronic) delivery = idea.deliveryLabel || 'Tarkista sähköinen toimitus';
    if (idea.mode === 'Kutsu tänään') delivery = 'Anna kutsuna';
    if (idea.mode === 'Itse tehty') delivery = 'Tee itse';
    return label + '<span class="delivery-tag">' + delivery + '</span>';
  }

  const fallbackPhotos = {
    'lautapelit-lisa-6': 'kortti-peli-ilta',
    'kalastus-lisa-3': 'opas-kuvitus-ajolasit',
    'lemmikit-6': 'kortti-paketti'
  };

  // These local scenes illustrate a gift idea. They are never labelled as a merchant photo.
  const giftScenes = {
    'yleinen-0-0': 'artikkeli-korttiteksti.webp',
    'yleinen-0-1': 'retkikahvit-small.webp',
    'yleinen-0-2': 'kortti-suklaa.webp',
    'yleinen-0-4': 'kuvitus-aarrejahti.webp',
    'yleinen-0-5': 'kuvitus-pelikortit.webp',
    'yleinen-0-7': 'kuvitus-pikkuleivat.webp',
    'yleinen-1-0': 'oppaiden-kuvalahjat.webp',
    'yleinen-1-1': 'kuvitus-herkkulahja.webp',
    'yleinen-1-2': 'kuvitus-aamupala.webp',
    'yleinen-1-6': 'kuvitus-muistivihko.webp',
    'yleinen-2-1': 'kuvitus-evaskori.webp',
    'yleinen-3-1': 'kuvitus-miniloma.webp',
    'yleinen-3-2': 'kuvitus-lahjakortti.webp',
    'yleinen-3-7': 'kuvitus-dreija.webp',
    'yleinen-4-4': 'kuvitus-pulma.webp',
    'yleinen-4-5': 'kuvitus-kaupunkiloma.webp',
    'yleinen-4-6': 'kuvitus-taidevedos.webp',
    'yleinen-4-7': 'kuvitus-festarit.webp',
    'retkeily-1': 'kuvitus-retkikahvi.webp',
    'ruoka-1': 'kuvitus-aamupullat.webp',
    'ruoka-5': 'kortti-pasta.webp',
    'ruoka-lisa-3': 'artikkeli-tuliaisleipa.webp',
    'musiikki-lisa-0': 'kuvitus-keikkakuvat.webp',
    'musiikki-premium-0': 'kuvitus-keikka.webp',
    'kirjat-1': 'kortti-lukuvalo.webp',
    'kirjat-7': 'kuvitus-lukuloma.webp',
    'kirjat-muumiperhe': 'kuvitus-romaanit.webp',
    'kirjat-lisa-2': 'tarjoukset-lahjapaketit.webp',
    'puutarha-0': 'artikkeli-kirjekuori.webp',
    'puutarha-1': 'kortti-taimi.webp',
    'puutarha-3': 'kuvitus-saviruukku.webp',
    'pelaaminen-0': 'kuvitus-kaksinpeli.webp',
    'pelaaminen-2': 'kuvitus-pelikonsoli.webp',
    'pelaaminen-lisa-0': 'kuvitus-kotikisat.webp',
    'liikunta-0': 'kuvitus-lenkkipolku.webp',
    'kahvi-1': 'kuvitus-kahvi.webp',
    'kahvi-lisa-2': 'kuvitus-maistelu.webp',
    'kahvi-teekutsut': 'kuvitus-teekutsut.webp',
    'vaatteet-lenkkarit': 'kuvitus-tennarit.webp',
    'vaatteet-lisa-0': 'kuvitus-korjaus.webp',
    'kauneus-0': 'kortti-voide.webp',
    'kauneus-5': 'kuvitus-hoitola.webp',
    'kauneus-6': 'kuvitus-kampaus.webp',
    'kauneus-7': 'kuvitus-kylpyla.webp',
    'lautapelit-0': 'kortti-peli-ilta.webp',
    'lemmikit-0': 'kuvitus-koiranherkut.webp',
    'lemmikit-lisa-5': 'kuvitus-lemmikkikuva.webp',
    'kalastus-1': 'kortti-vene.webp',
    'kalastus-2': 'kortti-vieheet.webp',
    'askartelu-lisa-2': 'kuvitus-paikkaus.webp',
    'ruoka-6': 'kortti-keittio.webp',
    'kirjat-lisa-4': 'kortti-kirjakaappi.webp',
    'koti-lisa-1': 'kuvitus-kotiseutu.webp',
    'askartelu-0': 'lahjapoyta.webp'
  };
  const ideaIllustrations = {
    'vaatteet-2': 'scarf',
    'yleinen-3-5': 'kayak',
    'kalastus-lisa-0': 'log',
    'yleinen-2-5': 'album',
    'liikunta-lumilauta': 'snowboard',
    'retkeily-lisa-6': 'poles',
    'kahvi-kaakaobaari': 'cocoa',
    'puutarha-mansikka': 'berry',
    'kahvi-4': 'latte',
    'kahvi-5': 'coffee',
    'kahvi-astiasto': 'teapot',
    'kahvi-iltapaivatee': 'tier',
    'ruoka-0': 'spices',
    'ruoka-lisa-1': 'dumpling',
    'musiikki-soitin': 'guitar',
    'kirjat-kuvakirjat': 'shelf',
    'kirjat-taikatalvi': 'snow',
    'kirjat-sarja': 'comic',
    'kauneus-3': 'wax',
    'kauneus-letit': 'bow',
    'elamykset-6': 'glasswork',
    'elamykset-7': 'key',
    'elamykset-lisa-3': 'camera',
    'elamykset-premium-2': 'dinner',
    'liikunta-lisa-4': 'jersey',
    'retkeily-lisa-5': 'compass',
    'lautapelit-lisa-7': 'cabin',
    'yleinen-1-5': 'sauna',
    'yleinen-2-3': 'ramen',
    'yleinen-2-6': 'board',
    'yleinen-3-3': 'ticket',
    'yleinen-4-1': 'balloon',
    'yleinen-4-2': 'family',
    'yleinen-4-3': 'tent',
    'retkeily-lisa-0': 'map',
    'retkeily-0': 'lunch',
    'liikunta-3': 'climb',
    'liikunta-boulderointi': 'rock',
    'liikunta-5': 'massage',
    'liikunta-7': 'gym',
    'musiikki-lisa-4': 'mic',
    'lautapelit-pelitapahtuma': 'meeple',
    'kirjat-0': 'pen',
    'kirjat-kirjamessut': 'train',
    'puutarha-kasvihuone': 'glass',
    'puutarha-kasvikaappi': 'lamp',
    'puutarha-omenapuu': 'tree',
    'korut-kivihionta': 'gem',
    'lautapelit-lisa-0': 'quiz',
    'lautapelit-7': 'tent',
    'kahvi-rooibos': 'biscuit',
    'kahvi-teesalonki': 'cake',
    'vaatteet-painopaja': 'shirt',
    'kauneus-spa': 'pool',
    'elamykset-premium-0': 'hotel',
    'lemmikit-5': 'paw',
    'lemmikit-1': 'tag',
    'koti-lisa-2': 'frame',
    'askartelu-5': 'pot',
    'askartelu-lisa-4': 'print',
    'askartelu-lisa-6': 'flame',
    'ruoka-lisa-4': 'cheese'
  };
  function commercial(idea) {
    return idea?.link?.sponsored && !idea.unavailableSince && !ownInvitation(idea);
  }
  function productAction(idea) {
    if (ownInvitation(idea)) return {
      url: '/tulostettava-lahjakortti/?kutsu=' + encodeURIComponent(idea.id) + '#voucher-editor',
      label: 'Muokkaa lahjakorttia', sponsored: false
    };
    if (!idea.link?.productPage) return idea.link;
    const label = idea.cardId ? idea.link.label : idea.link.shop === 'GetYourGuide' ? 'Katso retki' :
      idea.link.shop === 'Klook' ? 'Katso museolippu' : 'Katso tuote';
    return {url: idea.link.productPage, label, sponsored: false};
  }

  function cardMedia(idea, linkImage = true) {
    const [originalBrand, key, productAlt] = productDetails[idea.id] || ['', subjectPhotos.find(([pattern]) => pattern.test(idea.title))?.[1] || themePhoto[idea.id.split('-')[0]] || 'paketti'];
    const brand = ownInvitation(idea) ? '' : idea.link?.matchType ? (idea.link.shop || '') : originalBrand;
    if (idea.textOnly) return {brand, html: ''};
    const scene = !productDetails[idea.id] && scenePhotos.find(([pattern]) => pattern.test(idea.title))?.[1];
    const photo = scene || (key.startsWith('tuote-') ? key : 'kortti-' + key);
    // Keep the sketch distinct from Roihu's product photo.
    const illustration = !idea.image && idea.id === 'korut-3' ? {
      src: '/idea-earrings.svg',
      caption: 'Esimerkkikuva korvakoruista',
      alt: 'Piirros korvakoruista. Kuvassa ei ole linkin Terra Mini -mallia.'
    } : null;
    const servicePhoto = Boolean(idea.image) && idea.link?.matchType === 'service';
    const productPhoto = idea.cardId || !illustration && !servicePhoto && (Boolean(idea.image) || key.startsWith('tuote-'));
    const illustrativeLink = idea.link?.matchType && idea.link.matchType !== 'exact';
    const caption = (illustration?.caption || (idea.image && idea.imageCaption) || (servicePhoto ? 'Kuva palvelusta' :
      productPhoto && !illustrativeLink ? 'Tuotekuva' : 'Kuvituskuva'))
      .replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
    // Explicit catalogue images and older illustrations share the same delivery
    // data as guide images. Saved thumbnails request the smallest source as well.
    const drawing = ideaIllustrations[idea.id];
    const sceneSrc = giftScenes[idea.id];
    const originalSrc = idea.image || illustration?.src || (sceneSrc && !productPhoto ? '/' + sceneSrc : '') || (drawing ? '/idea-' + drawing + '.svg' : '/' + photo + '.webp');
    const delivery = window.GIFT_IMAGE_VARIANTS?.[originalSrc];
    const sizes = !linkImage ? '66px' : productPhoto
      ? '(max-width: 600px) 96px, (max-width: 760px) calc((100vw - 56px) / 2 - 26px), (max-width: 1050px) calc((100vw - 104px) / 2 - 26px), (max-width: 1200px) calc((100vw - 128px) / 3 - 26px), (max-width: 1360px) calc((100vw - 146px) / 3 - 26px), 278px'
      : '(max-width: 600px) 112px, (max-width: 760px) calc((100vw - 56px) / 2 - 2px), (max-width: 1050px) calc((100vw - 104px) / 2 - 2px), (max-width: 1200px) calc((100vw - 128px) / 3 - 2px), (max-width: 1360px) calc((100vw - 146px) / 3 - 2px), 302px';
    const responsive = delivery ? ' srcset="' + delivery.variants.map(([width, url]) => url + ' ' + width + 'w').join(', ') + '" sizes="' + sizes + '"' : '';
    const imageSrc = (delivery ? (linkImage ? delivery.src : delivery.variants[0][1]) : originalSrc).replaceAll('&', '&amp;').replaceAll('"', '&quot;');
    const fallbackPhoto = fallbackPhotos[idea.id] ||
      (key.startsWith('tuote-') ? 'kortti-' + (themePhoto[idea.id.split('-')[0]] || 'paketti') : photo);
    const fallback = idea.image ? ' data-fallback-src="/' + fallbackPhoto + '.webp"' : '';
    const imageAlt = (illustration?.alt || idea.imageAlt || (!idea.image && productAlt) || '').replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
    const img = '<img class="card-photo' + (productPhoto ? ' card-photo--product' : '') + '" src="' + imageSrc + '"' + responsive + fallback +
      ' width="' + (delivery?.width || 506) + '" height="' + (delivery?.height || 405) + '" loading="lazy" decoding="async" alt="' + imageAlt + '">';
    // The picture can show an item to use the credit on. The main button
    // always opens the digital card, with separate attribution for the photo.
    const action = productAction(idea);
    const pictureUrl = idea.sampleHref || action?.url;
    const pictureLabel = idea.sampleHref ? 'Katso esimerkkituote – ' + brand : action?.label;
    const picture = idea.link && linkImage ? '<a href="' + pictureUrl.replaceAll('&', '&amp;') + '"' + affiliateReferrerPolicy(pictureUrl) + ' ' +
      (action.sponsored ? 'rel="sponsored" ' : '') + 'aria-label="' + idea.title + ' – ' + pictureLabel +
      (action.sponsored ? ' (mainoslinkki)' : '') + '">' + img + '</a>' : img;
    return {brand, photo, source: originalSrc, html: '<div class="card-media">' + picture +
      '<span class="photo-caption"' + (caption === 'Tuotekuva' ? ' hidden' : '') + '>' + caption + '</span></div>'};
  }
  // Keep the card illustrated if a merchant image temporarily fails. A local
  // fallback is explicitly labelled as illustration and is attempted only once.
  function hideBrokenPhoto(event) {
    if (!event.target.matches?.('img.card-photo')) return;
    const media = event.target.closest('.card-media');
    if (!media) return;
    const fallback = event.target.dataset.fallbackSrc;
    if (fallback) {
      delete event.target.dataset.fallbackSrc;
      event.target.removeAttribute('srcset');
      event.target.removeAttribute('sizes');
      event.target.alt = '';
      event.target.classList.remove('card-photo--product');
      const caption = media.querySelector('.photo-caption');
      if (caption) { caption.hidden = false; caption.textContent = 'Kuvituskuva'; }
      event.target.src = fallback;
      return;
    }
    // Text and shopping actions remain usable even if the local image fails.
    media.hidden = true;
    const card = media.closest('.result-card');
    if (card) card.classList.add('result-card--text');
    else media.closest('li')?.classList.add('saved-without-photo');
  }
  grid.addEventListener('error', hideBrokenPhoto, true);
  favoritesList.addEventListener('error', hideBrokenPhoto, true);

  function render(reason = 'load') {
    const {interest, budget, budgetMode, recipient, today, type} = selection;
    window.LahjaEvents?.setFinderContext({...selection, budget_mode: budgetMode});
    const {targeted, other} = ideaPools(selection);
    const hasCategory = interest !== 'yllata';
    // Price is the fallback order after choosing a recipient-specific opening.
    const byPrice = budgetMode === 'max';
    const closestFirst = ideas => byPrice
      ? [...ideas].sort((a, b) => b.budgetCeiling - a.budgetCeiling) : ideas;
    const orderedTargeted = recipientOpening(closestFirst(targeted), selection);
    const opening = openingIdeas(orderedTargeted, categoryLimit, today, !byPrice, false, hasCategory && budgetMode === 'band');
    let alternatives;
    if (hasCategory) {
      const shownImages = new Set(opening.map(item => cardMedia(item, false).source));
      const surprises = surpriseChoices(other, opening, today).filter(item => !shownImages.has(cardMedia(item, false).source));
      alternatives = rotateIdeas(closestFirst(surprises), rotation);
    } else {
      const discovered = discoveryOrder(other, byPrice ? 0 : rotation, recipient, budgetMode);
      alternatives = closestFirst(discovered);
      // The unfiltered 35-euro opening shows the range of gifts before a specific search.
      if (budgetMode === 'max' && budget === 35 && !recipient && !today && !type) {
        const starters = starterGiftIds.map(id => alternatives.find(idea => idea.id === id)).filter(Boolean);
        alternatives = [...starters, ...alternatives.filter(idea => !starters.includes(idea))];
      }
      if (byPrice) alternatives = rotateIdeas(alternatives, rotation);
    }
    const firstIdeas = hasCategory ? opening : openingIdeas(alternatives, categoryLimit + 1, today, !byPrice, true);
    const surprise = hasCategory
      ? (opening.length === categoryLimit ? alternatives[0] : undefined)
      : firstIdeas[categoryLimit];
    const remainingIdeas = (hasCategory ? orderedTargeted : alternatives).filter(idea => !firstIdeas.includes(idea));
    const ideas = hasCategory && surprise ? [...firstIdeas, surprise, ...remainingIdeas] : [...firstIdeas, ...remainingIdeas];
    const initialCount = firstIdeas.length + Number(hasCategory && Boolean(surprise));
    ideaCount = ideas.length;
    lastSelection = ideas.slice(0, Math.max(initialCount, expandedCount));
    const tip = readingTip(interest, recipient);
    if (tip) {
      const readingTitles = {
        kalastus: 'Kuukausi kalajuttuja', puutarha: 'Lukukuukausi viherpeukalolle',
        lautapelit: 'Shakki-ilta ja lukukuukausi', lemmikit: 'Lukukuukausi koiraihmiselle',
        retkeily: 'Retkilukemista kuukaudeksi', askartelu: 'Origami-ilta ja lukukuukausi',
        korut: 'Korukirja ja lukukuukausi', ruoka: 'Leivontaa ja lukemista',
        koti: recipient === 'lapsi' ? 'Lukukuukausi omassa majassa' : 'Lukukuukausi sisustajalle'
      };
      lastSelection = lastSelection.map(idea => idea.id !== 'kirjat-lukuretki' ? idea : {
        ...idea, title: readingTitles[interest] || idea.title,
        text: tip + ' Nextoryn lahjakortilla saa kuukaudeksi 30 tuntia luku- ja kuunteluaikaa.'
      });
    }
    if (!ideaCount) title.textContent = 'Näillä valinnoilla ei löytynyt lahjaa';
    else if (recipient) title.textContent = 'Lahjaideoita ' + recipientLabels[recipient];
    else if (interest === 'yllata') title.textContent = type ? 'Lahjaideoita eri harrastuksiin' : 'Lahjaideoita sinulle';
    else title.textContent = 'Lahjaideoita ' + catalog[interest].audience;
    const interestLabel = (recipient || !ideaCount) && interest !== 'yllata' && form.elements.interest.selectedOptions[0].textContent;
    const recipientLabel = !ideaCount || (!recipient && interest === 'yllata')
      ? form.elements.recipient.selectedOptions[0].textContent : '';
    kicker.textContent = [recipientLabel, interestLabel, budgetLabel(selection), typeLabels[type], today && 'Tänään'].filter(Boolean).join(' · ');
    const guide = interestGuides[interest] || (!hasCategory && budgetMode !== 'max' && budgetGuides[budget]);
    finderGuide.hidden = !guide;
    if (guide) {
      finderGuide.setAttribute('href', guide[0]);
      finderGuide.textContent = 'Lue opas: ' + guide[1];
    }
    const restoreShuffleFocus = document.activeElement === shuffleButton;
    grid.innerHTML = lastSelection.map((idea, index) => {
      const isSurprise = idea.id === surprise?.id && (giftQuality[idea.id]?.score || 3) >= 3;
      const media = cardMedia(idea);
      const label = resultLabel(idea, media.brand, today);
      const isLead = index === 0 && hasCategory && targeted.length > 1;
      const topic = catalog[idea.id.split('-')[0]];
      const pickedForRecipient = recipientIdeas[recipient]?.includes(idea) || (recipient === 'lapsi' && isChildPick(idea));
      const firstLabel = pickedForRecipient ? 'Poiminta ' + recipientLabels[recipient] : '';
      const flag = isSurprise ? (hasCategory ? 'Yllätysidea eri aiheesta' : 'Yllätysidea') : isLead ? firstLabel : '';
      const cardStyle = isSurprise ? ' result-card--surprise' : isLead ? ' result-card--lead' : '';
      return '<article data-idea-id="' + idea.id + '" data-kind="' + idea.types[0] + '" class="result-card' + cardStyle + '">' +
        '<div class="result-copy">' +
          (flag ? '<p class="result-flag">' + flag + '</p>' : '') +
          '<h3 tabindex="-1">' + idea.title + '</h3>' +
          '<span class="card-price">' + idea.price + '</span>' +
          '<p class="result-label">' + label + '</p></div>' + media.html +
        '<div class="result-story">' +
          (isSurprise && hasCategory && topic ? '<p class="surprise-source">Poiminta ' + topic.audience + '</p>' : '') +
          '<p>' + idea.text + '</p></div>' +
        '<div class="result-bottom">' + (ideaLink(idea) || '') +
          (ownInvitation(idea) ? '' : '<a class="result-voucher-link" href="/tulostettava-lahjakortti/?lahja=' +
          encodeURIComponent(idea.title.slice(0, 64)) + '#voucher-editor">Tee kortti tälle lahjalle</a>') +
          saveButton(idea) + '</div></article>';
    }).join('');
    shuffleButton.textContent = hasCategory ? 'Vaihda yllätysidea' : 'Vaihda ehdotuksia';
    shuffleCount = alternatives.length;
    shuffleButton.hidden = !ideaCount || shuffleCount < 2 || (hasCategory && !surprise);
    const surpriseActions = hasCategory && grid.querySelector('.result-card--surprise .result-bottom');
    if (surpriseActions) surpriseActions.append(shuffleButton);
    else moreButton.after(shuffleButton);
    if (restoreShuffleFocus && !shuffleButton.hidden) shuffleButton.focus({preventScroll: true});
    const strictCount = hasCategory ? targeted.length : other.length;
    const countLabel = document.getElementById('results-count');
    if (countLabel) countLabel.textContent = strictCount ? strictCount + (strictCount === 1 ? ' sopiva idea' : ' sopivaa ideaa') : '';
    recoveryOptions = nearbyOptions(selection, strictCount);
    emptyNote.hidden = strictCount >= categoryLimit || (strictCount > 0 && !recoveryOptions.length);
    if (!emptyNote.hidden) {
      emptyNote.querySelector('p').textContent = strictCount
        ? 'Kaipaatko lisää ideoita?' : 'Kokeile jotakin näistä rajauksista.';
      recoveryActions.innerHTML = recoveryOptions.map((option, i) =>
        '<button type="button" class="shuffle-button" data-option="' + i + '">' + option.label
        + ' (' + option.count + ' ' + (option.count === 1 ? 'idea' : 'ideaa') + ')</button>'
      ).join('');
    }
    todayNote.hidden = !today || !ideaCount;
    priceNote.hidden = !ideaCount;
    document.getElementById('result-disclosure').hidden = !lastSelection.some(commercial);
    const hasQuotes = lastSelection.some(idea => idea.quote);
    const hasLegacyShopPrice = idea => idea.link?.checked && !idea.link.matchType;
    const hasShopPrices = lastSelection.some(hasLegacyShopPrice);
    const estimateLabel = hasQuotes || hasShopPrices ? 'Muiden ideoiden hinnat ovat arvioita.' : 'Hinnat ovat arvioita.';
    priceNote.textContent = [
      'Budjetti tarkoittaa tuotteen tai lahjan hintaa.',
      lastSelection.some(idea => !idea.quote && !hasLegacyShopPrice(idea)) && estimateLabel
    ].filter(Boolean).join(' ');
    const remaining = ideaCount - lastSelection.length;
    moreButton.hidden = remaining === 0;
    const expanded = lastSelection.length > initialCount;
    if (browseTools) {
      browseTools.hidden = !expanded && !remaining;
      collapseResults.hidden = !expanded;
      document.querySelector('#browse-progress').textContent = 'Näytetään ' + lastSelection.length + ' / ' + ideaCount +
        (hasCategory && surprise ? ' (mukana yllätysidea)' : '');
    }
    if (clearFilters) clearFilters.hidden = !(recipient || hasCategory || type || today);
    updateFilterSummary();
    moreButton.textContent = remaining === 1 ? 'Näytä vielä yksi idea' : 'Näytä vielä ' + Math.min(3, remaining) + ' ideaa';
    allIdeasNote.hidden = !ideaCount || !moreButton.hidden;
    copyButton.hidden = !ideaCount;
    copyButton.textContent = copyLabel;
    copyFallback.hidden = true;
    status.textContent = '';
    window.LahjaEvents?.track('finder_results', {
      surface: 'finder', recipient, interest, budget, budget_mode: budgetMode, type, today,
      matched_count: strictCount, shown_count: lastSelection.length, reason
    });
    window.LahjaEvents?.observe();
    return surprise;
  }

  function updateFilterSummary() {
    const summary = extraFilters.querySelector('summary');
    if (summary) {
      const active = Number(compactFinder.matches && selection.interest !== 'yllata') + Number(Boolean(selection.type)) + Number(selection.today) + Number(selection.budgetMode === 'band');
      summary.textContent = (compactFinder.matches ? 'Kiinnostus ja muut rajaukset' : 'Tarkemmat rajaukset') +
        (active ? ' (' + active + ')' : '');
    }
  }

  function showTypeCounts() {
    if (!extraFilters.open) return;
    for (const option of typeFilter.options) {
      const label = typeLabels[option.value] || 'Kaikki tyypit';
      // Choosing a type can enable additional gifts, notably store cards.
      const count = matchingCount({...selection, type: option.value});
      option.disabled = Boolean(option.value && !count && selection.type !== option.value);
      option.textContent = label + ' (' + count + ')';
    }
  }

  function syncBudgetControl(budgetMode) {
    form.elements.budgetMode.value = budgetMode;
    const labels = budgetMode === 'max' ? maxBudgetLabels : budgetLabels;
    // The label supplies the meaning; keep the amount fully visible on phones.
    for (const option of form.elements.budget.options) {
      option.hidden = option.disabled = !Object.hasOwn(labels, option.value);
      if (!option.disabled) option.textContent = budgetMode === 'max' ? option.value + ' €' : labels[option.value];
    }
    const selected = form.elements.budget.value;
    if (!Object.hasOwn(labels, selected)) form.elements.budget.value = selected === '100' ? '150' : selected === '20' ? '35' : '15';
    document.querySelector('#gift-budget-label').textContent = budgetMode === 'max' ? 'Enintään' : 'Hintaluokka';
  }

  const compactFinder = window.matchMedia('(max-width: 600px)');

  function updateFilters(reason = 'filter') {
    const budgetMode = form.elements.budgetMode.value === 'band' ? 'band' : 'max';
    syncBudgetControl(budgetMode);
    const data = new FormData(form);
    selection = {
      interest: data.get('interest'), budget: Number(data.get('budget')),
      budgetMode,
      type: data.get('type'), today: data.get('today') === '1', recipient: data.get('recipient')
    };
    rotation = 0;
    expandedCount = 0;
    if (compactFinder.matches && selection.interest !== 'yllata') extraFilters.open = true;
    showTypeCounts();
    placeShelf(true);
    render(reason === 'recovery' ? 'recovery' : 'filter');
    const url = selectionUrl();
    url.hash = 'tulokset';
    history.replaceState(null, '', url);
    renderedSearch = location.search;
    status.textContent = ideaCount ? title.textContent + '. Näytetään ' + lastSelection.length + (lastSelection.length === 1 ? ' idea.' : ' ideaa.') : title.textContent + '.';
  }

  let finderStarted = false;
  function trackFinderStart() {
    if (finderStarted) return;
    finderStarted = true;
    window.LahjaEvents?.track('finder_start', {surface: 'finder'});
  }
  form.addEventListener('submit', event => {
    event.preventDefault();
    trackFinderStart();
    placeShelf(true);
    title.focus({preventScroll: true});
    results.scrollIntoView();
  });
  form.addEventListener('change', () => {
    trackFinderStart();
    updateFilters();
  });
  extraFilters.addEventListener('toggle', showTypeCounts);

  recoveryActions.addEventListener('click', event => {
    const button = event.target.closest('button[data-option]');
    if (!button) return;
    const next = recoveryOptions[Number(button.dataset.option)].filters;
    typeFilter.value = next.type;
    todayFilter.checked = next.today;
    form.elements.interest.value = next.interest;
    form.elements.budget.value = String(next.budget);
    form.elements.budgetMode.value = next.budgetMode || 'band';
    updateFilters('recovery');
    title.focus();
  });

  shuffleButton.addEventListener('click', () => {
    if (shuffleButton.hidden) return;
    const step = selection.interest === 'yllata' && shuffleCount > categoryLimit + 1 ? categoryLimit + 1 : 1;
    rotation = (rotation + step) % shuffleCount;
    const surprise = render('shuffle');
    history.replaceState(null, '', selectionUrl());
    renderedSearch = location.search;
    status.textContent = selection.interest !== 'yllata' && surprise ? 'Uusi yllätysidea on ' + surprise.title + '.' : 'Lahjaehdotukset vaihtuivat.';
  });

  clearFilters?.addEventListener('click', () => {
    form.elements.recipient.value = '';
    form.elements.interest.value = 'yllata';
    typeFilter.value = '';
    todayFilter.checked = false;
    updateFilters();
    form.elements.recipient.focus();
    status.textContent = 'Muut rajaukset poistettu. ' + budgetLabel(selection) + '.';
  });

  collapseResults?.addEventListener('click', () => {
    expandedCount = 0;
    render('history');
    const url = selectionUrl();
    url.hash = 'tulokset';
    history.replaceState(null, '', url);
    renderedSearch = location.search;
    title.focus({preventScroll: true});
    results.scrollIntoView();
    status.textContent = 'Näytetään taas ensimmäiset ' + lastSelection.length + (lastSelection.length === 1 ? ' idea.' : ' ideaa.');
  });

  moreButton.addEventListener('click', () => {
    const previousCount = lastSelection.length;
    expandedCount = previousCount + 3;
    render('more');
    history.replaceState(null, '', selectionUrl());
    renderedSearch = location.search;
    grid.querySelectorAll('h3')[previousCount]?.focus();
    status.textContent = 'Näytetään ' + lastSelection.length + ' ideaa. ' +
      (moreButton.hidden ? allIdeasNote.textContent : '');
  });

  async function copyContent(text, button, label, liveStatus, fallback, field) {
    try {
      await navigator.clipboard.writeText(text);
      if (button === copyFavorites) window.LahjaEvents?.track('favorites_share', {
        surface: 'favorites', shown_count: (sharedIds.length ? sharedIds : savedIds).length
      });
      fallback.hidden = true;
      button.textContent = label;
      liveStatus.textContent = label;
    } catch {
      button.textContent = button === copyButton ? copyLabel : 'Kopioi listan linkki';
      fallback.querySelector('label').textContent = button === copyButton
        ? 'Automaattinen kopiointi ei onnistunut. Kopioi teksti tästä.'
        : 'Automaattinen kopiointi ei onnistunut. Kopioi listan linkki tästä.';
      liveStatus.textContent = '';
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
      const delivery = selection.today && idea.mode ? ' · ' + idea.mode : '';
      const prefix = index === categoryLimit && grid.querySelector('.result-card--surprise') ? 'Yllätysidea: ' : (index + 1) + '. ';
      return prefix + idea.title + ' (' + idea.price + ')\n' +
        idea.text + delivery;
    });
    lines.unshift(title.textContent + ' · ' + kicker.textContent);
    copyContent(lines.join('\n\n') + '\n\n' + url.href, copyButton, 'Ideat ja linkki kopioitu', status, copyFallback, copyText);
  });

  grid.addEventListener('click', toggleSaved);
  function focusFavorites() {
    if (location.hash !== '#suosikit') return;
    favoritesTitle.focus({preventScroll: true});
    favorites.scrollIntoView({block: 'start'});
  }
  // Use native fragment navigation for history and query parameters. Clicking
  // the current fragment again does not fire hashchange.
  for (const link of [railFavorites, navFavorites, favoritesJump]) {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      if (location.hash === '#suosikit') requestAnimationFrame(focusFavorites);
    });
  }
  favoritesList.addEventListener('click', toggleSaved);
  copyFavorites.addEventListener('click', () => {
    const url = new URL(location.pathname, location.origin);
    url.searchParams.set('ideat', (sharedIds.length ? sharedIds : savedIds).join(','));
    url.hash = 'suosikit';
    copyContent(url.href, copyFavorites, 'Listan linkki kopioitu', favoritesStatus, favoritesFallback, favoritesLink);
  });
  function restoreFinderFromUrl(initial = false) {
    const params = new URLSearchParams(location.search);
    placeShelf(location.hash === '#tulokset' ||
      ['saaja', 'aihe', 'budjetti', 'budjettimalli', 'tyyppi', 'tanaan', 'vaihto', 'maara'].some(key => params.has(key)));
    const queryInterest = params.get('aihe');
    const interest = Object.hasOwn(catalog, queryInterest) ? queryInterest : 'yllata';
    const queryBudget = Number(params.get('budjetti'));
    const budgetMode = budgetModeForUrl(params);
    const budgets = budgetMode === 'max' ? maxBudgetLabels : budgetLabels;
    const budget = Object.hasOwn(budgets, queryBudget) ? queryBudget : 35;
    const queryType = params.get('tyyppi');
    const queryRecipient = params.get('saaja');
    const recipient = Object.hasOwn(recipientLabels, queryRecipient) ? queryRecipient : '';
    typeFilter.value = Object.hasOwn(typeLabels, queryType) ? queryType : '';
    todayFilter.checked = params.get('tanaan') === '1';
    form.elements.interest.value = interest;
    form.elements.budget.value = String(budget);
    form.elements.recipient.value = recipient;
    syncBudgetControl(budgetMode);

    selection = {interest, budget, budgetMode, today: todayFilter.checked, type: typeFilter.value, recipient};
    const offset = Number(params.get('vaihto'));
    const extraCount = ideaPools(selection).other.length;
    rotation = Number.isInteger(offset) && offset >= 0 && offset < extraCount ? offset : 0;
    const requestedCount = Number(params.get('maara'));
    expandedCount = Number.isSafeInteger(requestedCount) && requestedCount > 0 ? requestedCount : 0;
    sharedIds = validIds((params.get('ideat') || '').split(','));
    favoritesOpened = location.hash === '#suosikit';
    renderFavorites();
    render(initial ? 'load' : 'history');
    extraFilters.open = selection.today || Boolean(selection.type) || budgetMode === 'band'
      || (compactFinder.matches && interest !== 'yllata');
    showTypeCounts();
    for (const button of document.querySelectorAll('[data-filter]')) {
      button.setAttribute('aria-pressed', String(form.elements[button.dataset.filter]?.value === button.value));
    }
    renderedSearch = location.search;
  }

  function restoreHistoryState() {
    if (location.search !== renderedSearch) restoreFinderFromUrl();
    else if (location.hash === '#tulokset') placeShelf(true);
    const opening = location.hash === '#suosikit';
    if (opening !== favoritesOpened) {
      favoritesOpened = opening;
      favorites.hidden = !opening && !savedIds.length && !sharedIds.length;
    }
  }
  window.addEventListener('popstate', restoreHistoryState);
  window.addEventListener('hashchange', () => {
    restoreHistoryState();
    if (favoritesOpened) requestAnimationFrame(focusFavorites);
  });
  restoreFinderFromUrl(true);
  const interestControl = form.elements.interest;
  const interestField = interestControl.closest('label');
  if (interestField) {
    const budgetField = form.elements.budget.closest('label');
    const advancedFields = extraFilters.querySelector('.finder-extra');
    function placeInterestField() {
      const hadFocus = document.activeElement === interestControl;
      if (compactFinder.matches) {
        if (hadFocus || interestControl.value !== 'yllata') extraFilters.open = true;
        advancedFields.prepend(interestField);
      } else {
        budgetField.before(interestField);
      }
      updateFilterSummary();
      if (hadFocus) interestControl.focus({preventScroll: true});
    }
    compactFinder.addEventListener('change', placeInterestField);
    placeInterestField();
  }
  form.hidden = false;
  results.hidden = false;
  const shelfFilters = document.querySelectorAll('[data-shelf-filter]');
  const shelfGrid = document.getElementById('home-shelf-grid');
  if (shelfFilters.length && shelfGrid) {
    const shelfCards = [...shelfGrid.children, ...document.getElementById('home-shelf-more').content.children];
    const shelfNext = document.getElementById('home-shelf-next');
    const shelfStatus = document.getElementById('home-shelf-status');
    const previous = document.getElementById('home-shelf-prev');
    const pageNumber = document.getElementById('shelf-page');
    const shelfPageSize = 3;
    let activeCards = shelfCards;
    let shelfStart = 0;

    function renderShelf() {
      const visibleCards = activeCards.slice(shelfStart, shelfStart + shelfPageSize);
      // Complete a short final page from the start, preserving each card's original link.
      if (visibleCards.length < shelfPageSize && activeCards.length > shelfPageSize) {
        visibleCards.push(...activeCards.slice(0, shelfPageSize - visibleCards.length));
      }
      shelfGrid.replaceChildren(...visibleCards);
      const pages = Math.ceil(activeCards.length / shelfPageSize);
      const page = 1 + shelfStart / shelfPageSize;
      shelfNext.hidden = pages <= 1;
      shelfNext.textContent = page === pages ? 'Katso alusta' : 'Seuraavat 3';
      if (previous && pageNumber) {
        previous.hidden = pageNumber.hidden = pages <= 1;
        previous.disabled = page === 1;
        pageNumber.textContent = page + ' / ' + pages;
      }
      shelfStatus.textContent = 'Sivu ' + page + ' / ' + pages + '. ' +
        visibleCards.map(card => card.querySelector('h3').textContent).join(', ');
    }

    previous?.addEventListener('click', () => {
      shelfStart = Math.max(0, shelfStart - shelfPageSize);
      renderShelf();
      if (previous.disabled) shelfNext.focus({preventScroll:true});
    });
    shelfNext.addEventListener('click', () => {
      const nextStart = shelfStart + shelfPageSize;
      shelfStart = nextStart < activeCards.length ? nextStart : 0;
      renderShelf();
    });
    for (const filter of shelfFilters) {
      filter.addEventListener('click', () => {
        const category = filter.dataset.shelfFilter;
        for (const option of shelfFilters) option.setAttribute('aria-pressed', String(option === filter));
        activeCards = category === 'kaikki' ? shelfCards : shelfCards.filter(card => card.dataset.shelfTags.split(' ').includes(category));
        shelfStart = 0;
        renderShelf();
      });
    }
    document.getElementById('home-shelf-filters').hidden = false;
    renderShelf();
  }
  if (location.hash === '#tulokset') requestAnimationFrame(() => results.scrollIntoView());
  if (location.hash === '#valitsin') requestAnimationFrame(() => finderSection.scrollIntoView());
  if (favoritesOpened) requestAnimationFrame(focusFavorites);
})();
