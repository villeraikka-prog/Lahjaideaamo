> Tämä dokumentti säilyttää aiempien linkityserien tarkistushistorian. Uusin 83 placeholderin korvaus ja 100 % aktiivinen linkkikattavuus on kuvattu dokumentissa [Placeholderien korvaus 9.12.2026](placeholder-replacements-2026-12-09.md). Alla olevat 336/419-luvut koskevat tätä muutosta edeltänyttä versiota.

# Lahjavalitsimen affiliate-kattavuus – 9.12.2026

## Julkaistun version tulos

- **419 alkuperäistä idea-ID:tä** säilyy.
- **Kaikki 83 alkuperäistä affiliate-URL:ia** sekä **kaikki tätä erää edeltäneet 320 URL:ia ja 237 lisäystietuetta** säilyvät muuttumattomina.
- **253 lisälinkitystä** nykyisiin ideoihin: 232 Adtractionista, 3 TradeTrackerista, 10 Circlewisesta ja 8 Takeadsista.
- Linkillisiä yhteensä **336 / 419**; vielä linkittömiä **83**. Tämä erä täyttää 16 aiemmin linkitöntä ideaa.
- Aktiivisia ideoita on **418**, joista **335 linkillisiä**. Yksi aiemmin loppuneeksi merkitty tuote säilyy vanhojen listojen tunnisteena.

Luvut on laskettu sovelluksen lopullisesta runtimesta. `trade-gifts.js` ja `app.js` ilman lisälinkkejä muodostavat alkuperäisen 83 linkin vertailutason, ja `idea-affiliate-links.js` lisätään samalla tavalla kuin selaimessa. Tämän erän julkaisua edeltävä vertailu on commit `ece8a83719eeab5477b5246b811be84121aae186` (Takeadsin CTA-korjaus, PR #13), joka on jo varmennettu livestä. Kattavuus 336 sisältää myös valikoima-, palvelu- ja tarvikelinkkejä; se ei tarkoita 336 erillistä valmista tuotepakettia.

**Erä on julkaistu ja varmennettu livestä.** [PR #14](https://github.com/villeraikka-prog/Lahjaideaamo/pull/14), commit `c818c0f8cd830f677135176c0756fade83d9c673`, läpäisi **Workers Builds: lahjaideaamo** -julkaisun (versio `e778f9e4-fe4a-4233-b4ca-a0808fb383de`). `npm test` läpäisi **92/92 testiä**. Pilviselaimessa varmennettiin kaikki 16 uutta valitsinkorttia ja 16 opaskorttia kahdeksalla sivulla: kuvat latautuivat, sponsorilinkit näkyivät ja uuden suosikin tallennus säilyi uudelleenlatauksessa. Näkymä oli 1363 × 936 pikseliä; vaakaylivuotoa ei havaittu. Erillistä mobiiliselainajoa ei voitu tehdä: paikallinen selainbinääri puuttui, virallinen lataus palautti ympäristössä HTTP 403 -virheen eikä pilviselain tarjonnut näkymäkoon vaihtoa. Alla säilytetään myös aiempien erien auditointihistoria.

## Nykyinen kattavuus verkostoittain

Taulukko koskee 253 lisäystietuetta. Alkuperäiset 83 affiliate-URL:ia säilyvät näiden lisäksi.

| Verkosto | Lisälinkityksiä nyt | Tässä erässä | Kauppoja nyt |
|---|---:|---:|---:|
| Adtraction | 232 | 14 | 17 |
| TradeTracker | 3 | 0 | 2 |
| Circlewise | 10 | 2 | 4 |
| Takeads | 8 | 0 | 5 |
| **Yhteensä** | **253** | **16** | **27** |

Kauppamäärät on laskettu lisäystietueiden normalisoiduista kauppanimistä. Hobby Hall kuuluu sekä Circlewise- että Takeads-linkityksiin, ja se lasketaan yhteismäärään kerran. Tämän erän kuusi kauppaa ovat Scandinavian Outdoor, Elämyslahjat, Ivalo, Interflora, Naantalin Kylpylä ja Hobby Hall.

## Uusi 16 linkityksen täydennys

Erä `gap-fill-2026-12-09` sisältää **neljä tarkkaa tuotetta tai tuotekokonaisuutta, 11 koko nimetyn palvelulahjan kattavaa palvelua ja yhden palveluosuuden**. Kaikki linkit on annettu oikean tilin käyttöliittymästä; affiliate-tunnisteita ei ole rakennettu oletuksista. Todelliset tuote- ja palveluhinnat korjaavat aiempia arvioita ja budjettiluokkia. Hinnat on tarkistettu 9.12.2026.

| Idea-ID | Kauppa / verkosto | Lahjan sisältö ja hintaperuste |
|---|---|---|
| `yleinen-2-7` | Scandinavian Outdoor / Adtraction | Alle 40 cm:n ratkenneen sauman korjaus **45,00 €**. Ei vedenpitäville vaatteille; työ ostetaan erillisenä palveluna. |
| `vaatteet-lisa-5` | Scandinavian Outdoor / Adtraction | Kenkäparin materiaalin hoito, uudet nauhat ja pohjalliset **52,00 €**. Kengät lähetetään palveluun; ei saman päivän huoltolupausta. |
| `elamykset-5` | Elämyslahjat / Adtraction | Tuikkeen Kotiopettajattaren romaani -sokkoteatteri yhdelle aikuiselle Helsingissä, **22,95 € kampanjahinta**, normaalihinta 27 €. Ikäraja 18; suomenkieliset näytökset 12.3.–3.4.2027. |
| `lautapelit-lisa-7` | Elämyslahjat / Adtraction | **Osuus mökkivuokrasta 100,00 € + ruoat ja mahdollinen vuokran loppuosuus**. Koivuniemen 100 € lahjakortti on osamaksu vuokrasta, ei kokonaisen lautapeliviikonlopun hinta. Budjetin 150 € arvio ja alkuperäinen kuvitus säilyvät. |
| `kalastus-hyrrakela` | Hobby Hall / Circlewise | Abu Garcia Fast Attack Casting -vapa ja hyrräkela **210,33 €**; myyjä Marketon. Vanha MAX X -mallinimi ja hinta-arvio korjataan todelliseen ostettavaan tuotteeseen. |
| `korut-lisa-6` | Elämyslahjat / Adtraction | SÖLV-hopeasormustyöpaja yhdelle, kolme tuntia, **169,00 €**, 14 vuotta täyttäneille. Saaja muotoilee vahamallin; ammattilaisen hopeavalu ja viimeistely sisältyvät. |
| `kauneus-varit` | Elämyslahjat / Adtraction | Hertta-Bertan kasvomaalaukset 10–20 hengen juhliin Uudellamaalla, kaksi tuntia, **295,00 € koko palvelusta**, 4 vuotta täyttäneille. Oman kuvion opetusta ei luvata kuuluvaksi tuotteeseen. |
| `koti-lisa-4` | Interflora / Adtraction | Kolme erikseen tilattavaa 35 € avointa kukkatuotetta, **3 × 35 € = 105,00 €**. Tilaaja valitsee eri viikot ja kimpputoiveet; kyse ei ole automaattisesta kukkatilauksesta. |
| `elamykset-2` | Elämyslahjat / Adtraction | Hyvinkään hohtominigolf **20,00 € kahdelle**: yksi 15 väylän kierros ja välineet. Toinen kierros ei kuulu lupaukseen. |
| `elamykset-3` | Naantalin Kylpylä / Adtraction | Le Soleil -ravintolan sunnuntaibrunssi **70,00 € kahdelle**. Lahjakorttikaupasta valitaan ”Sunnuntaibrunssi kahdelle hengelle”; kortti on voimassa 12 kuukautta, aattoja ja juhlapyhiä lukuun ottamatta. |
| `kalastus-rantavirveli` | Hobby Hall / Circlewise | Sininen Sougayilang 1,8 m teleskooppivapa, avokela, siima ja tarvikkeet **52,88 € normaalihintaan**; myyjä Rensyn, MB. Tuotekuvassa näkyy värivaihtoehtoja; lahjaan kuuluu yksi sininen setti. Saatavuus tarkistetaan lahjapäivää varten. |
| `musiikki-lisa-6` | Elämyslahjat / Adtraction | Jiffelin neljän tunnin studiosessio yhdelle laulajalle Espoossa **400,00 €**. Ohjaus, miksaus, masterointi sekä valmis tiedosto tai CD sisältyvät. |
| `kahvi-lisa-5` | Elämyslahjat / Adtraction | SLURP-kahvielämys kahdeksi kuukaudeksi, **4 × 200 g kahvia yhteensä 57,52 €**. Saaja valitsee makumaailman ja valmistustavan; ennakkoon maksettu kokonaisuus päättyy automaattisesti. |
| `korut-6` | Ivalo / Adtraction | Upcycle with Jing Lily of the Valley, **Silver-variantti 98,00 €**. Helsingissä käsintehty: ketju ja metalliosat ovat 925-hopeaa, kukat kierrätys-PET:iä. Tilaustuote, 45 cm ketju; korua ei kuvata kokonaan hopeiseksi tai kaikkialla paikalliseksi. |
| `liikunta-valmennus` | Elämyslahjat / Adtraction | Kolme erikseen ostettavaa Iisigolfin 60 minuutin valmennusta Espoossa, **3 × 80 € = 240,00 €**. Simulaattori ja valmentaja sisältyvät; saaja käyttää omia mailoja. Kolme valmennusaikaa sovitaan erikseen. |
| `kahvi-lisa-7` | Elämyslahjat / Adtraction | Helsingin baristakurssi **250,00 € kahdelle**: kaksi paikkaa noin 2,5 tunnin suomenkielisessä ryhmässä, jonka vähimmäiskoko on kuusi. Sama kurssikonsepti kuin vanhassa yhden hengen `kahvi-7`-ideassa kuuluu yhteiseen lahjaperheeseen. |

Tuotteiden hinnat eivät sisällä toimituksia tai valinnaisia lisäosia. Mökkivuokraosuuden 100 € ei korvaa koko viikonlopun budjettia: `idea.quote` ei muutu kokonaishinnaksi ja `maxPrice` säilyy 150 €:n arviona. Sen hintarivi nimeää maksettavan osuuden ja jäljelle jäävät osat. Kukkalahjan ja golfvalmennuksen kokonaishinnat puolestaan sisältävät kaikki ideassa luvatut kolme tuotetta tai palvelukertaa.

### Uuden erän laskeutumissivujen todellinen tarkistus

- **Kuusi tarkkaa tuote- tai palvelusivua avautui:** Scandinavian Outdoorin kaksi huoltoa, Hobby Hallin kaksi kalastussettiä, Interfloran avoin kukkatuote ja Ivalon Silver-variantti. Tuote ja ostettavuus havaittiin.
- **Naantalin lahjakorttivalikoima avautui**, ja nimetty kahden hengen sunnuntaibrunssi näkyi valikoimassa. CTA ohjaa valitsemaan tämän lahjakortin.
- **Tuikkeen ja Koivuniemen kohdalla oikea kohdepolku sekä Adtraction-tunnisteet havaittiin**, mutta kauppiaan Cloudflare-varmistus jäi kesken. Tämä todentaa redirect-kohteen, ei loppusivun täydellistä latautumista.
- **Seitsemää muuta uutta Elämyslahjat-linkkiä ei avattu yksitellen uudelleen** tämän selainesteen jälkeen. Niiden käyttöliittymästä annetut URLit sekä tuotteen sisältö ja hinta on varmennettu erikseen. CSV:n laskeutumissarakkeet jäävät näiltä riveiltä tyhjiksi.

Uuden erän 16 linkistä seitsemän loppusivu tai valikoima on näin havaittu ja kahden redirect-kohde on havaittu. Tarkistus ei sisällä ostotapahtumaa tai komission maksun testaamista. Tavallisen affiliate-klikin muiden hyväksyttävien ostosten attribuutio riippuu edelleen ohjelman ehdoista; ehdotonta komissiota jokaisesta kaupasta ei luvata.

## Aiemmat erät – auditointihistoria

Seuraavat erä- ja kauppamäärät kuvaavat **ennen tämän 16 linkityksen täydennystä** julkaistua tilannetta. Niiden 237 lisäystietuetta ja 320 linkillistä ideaa säilyvät uuden erän pohjana.


| Erä | Lisälinkityksiä | Kauppoja | Varmennus |
|---|---:|---:|---|
| Adtraction 9.12.2026 | 218 | 16 | Hyväksytyt ohjelmat, alkuperäiset tuotesyötteiden linkit ja tilillä varmennettu syvälinkkimalli. |
| TradeTracker 9.12.2026 | 3 | 2 | Linkit generoitu tilillä Lahjaideaamo valittuna; kaikkien kolmen ohjaus tarkistettu selaimessa. |
| Circlewise 9.12.2026 | 8 | 4 | Linkit valittu tai generoitu tilillä oikealle sivustolle; kaikkien kahdeksan ohjaus tarkistettu selaimessa. |
| Takeads 9.12.2026 | 8 | 5 | Kaikki kahdeksan linkkiä generoitu tilillä ja klikattu liven selaimessa: 8/8 oikea kauppa, 1 tuotesivu ja 7 etusivua. Tuote- ja varauslähteet varmennettu erikseen. |
| **Yhteensä** | **237** | **26** | Kaikki alkuperäiset 83 URL:ia sekä Takeads-kierrosta edeltäneet 312 URL:ia ja 229 lisäystietuetta säilyvät. |

Kauppojen yhteismäärä on lisälinkitysten normalisoitujen kauppiaiden määrä. Hobby Hall kuuluu sekä Circlewise- että Takeads-erään ja lasketaan yhteismäärään kerran. GetYourGuiden neljä eri elämystä ovat yhden kaupan tarjontaa. Verkostokohtaisia kauppamääriä ei summata päällekkäin.

Circlewise-kierroksen lopputilanne oli 312 linkillistä ideaa ja 107 aukkoa; sen kahdeksan lisäystä säilyttivät kaikki 221 edeltävää lisäystietuetta. Takeads täydensi tätä tilannetta kahdeksalla linkillä. Aiemmat erät ja niiden varmennukset säilyvät alla auditointihistoriana.

### Alkuperäinen Adtraction-erä: 218 linkitystä

| Kauppa | Lisälinkityksiä |
|---|---:|
| Proshop | 82 |
| Elämyslahjat | 43 |
| Ruohonjuuri | 33 |
| Beautycos | 8 |
| Finlayson | 8 |
| Omena Hotels | 8 |
| Finlandia Kirja | 7 |
| Partioaitta | 7 |
| Scandinavian Outdoor | 7 |
| Hobbybox | 6 |
| IVALO | 3 |
| Kahvikaveri | 2 |
| Naantalin Kylpylä | 1 |
| Nanso | 1 |
| Peten Koiratarvike | 1 |
| Vallila | 1 |
| **Yhteensä** | **218** |

### Kolme TradeTracker-lisäystä

| Idea-ID | Kauppa | Linkin todellinen laajuus | Hinta |
|---|---|---|---|
| `kahvi-astiasto` | Kokkiman | Tonfisk-valikoima: nimetty 0,6 l WARM-kannu ja kahden 16 cl kupin pakkaus, lisätään ostoskoriin erikseen. | 143,90 € yhteensä; tarkistettu 9.12.2026. |
| `koti-3` | Kokkiman | Tarkka valkoinen 40 cl WARM-muki; sama tuote kuvassa. Otsikko täsmennetty Turussa valmistettuun tuotteeseen. | 31,90 €; tarkistettu 9.12.2026. |
| `kalastus-2` | Virtasenkauppa | Viehevalikoima. Saajan kadonneen vieheen malli, väri ja paino varmistetaan ennen valintaa. | Alkuperäinen noin 16–24 € arvio; ei väite tietyn viehemallin hinnasta tai saatavuudesta. |

### Kahdeksan Circlewise-lisäystä

| Idea-ID | Kauppa | Linkin todellinen laajuus | Hinta |
|---|---|---|---|
| `lautapelit-miniatyyrit` | Hobby Hall | Kill Team -aloituspakkaus kahdelle: kaksi joukkuetta ja 14 miniatyyriä. Tarkka tuote ja tuotekuva. | 99,99 €; tarkistettu 9.12.2026. |
| `lautapelit-lisa-3` | Hobby Hall | Dragon Shield -korttisuojien valikoima. Korttikoko, määrä ja säilytystila tarkistetaan pelin mukaan. | Alkuperäinen noin 25–35 € arvio säilyy; ei väite jokaisen pakkauksen hinnasta. |
| `musiikki-1` | Antikvaari | Käytettyjen LP- ja vinyylilevyjen valikoima. Albumi ja kuntoluokitus valitaan saajan mukaan. | Alkuperäinen noin 7–14 € arvio säilyy; kappalekohtainen hinta ja saatavuus vaihtelevat. |
| `kalastus-4` | Hobby Hall | Kelluva teleskooppihaavi, kumipinnoitettu verkko ja noin 89 cm enimmäispituus. Tarkka tuote ja tuotekuva. | 48,32 € normaali hinta; tarkistettu 9.12.2026. |
| `kalastus-ahven` | Hobby Hall | Rapala-vieheiden valikoima. Lahjan vieheet ostetaan erikseen ja valitaan saajan vavan mukaan. | Alkuperäinen noin 16–24 € arvio säilyy; tarkistettu 12 € esimerkkiviehe tukee kahden vieheen 24 € kokonaisuutta. |
| `liikunta-lumilauta` | Hobby Hall | Lumilautojen ja siteiden valikoima. Koko ja yhteensopivuus valitaan saajan kanssa; osat voivat olla erikseen ostettavia. | Alkuperäinen noin 281–650 € arvio säilyy; ei väite yhden tietyn yhteensopivan paketin hinnasta. |
| `liikunta-pyora` | leg&go | Balance Bike 3in1 -potkupyörä. Tarkka tuote ja tuotekuva; lisäosat ovat erillisiä. | 236,00 €; tarkistettu 9.12.2026. |
| `koti-7` | Djusie | Jassir Kurosen Door to Harmony, 50 × 70 cm taidejuliste. Tarkka tuote ja tuotekuva. | 40,00 €; tarkistettu 9.12.2026. |

Neljä tarkkaa tuotetta saavat varmennetun hinnan ja saman tuotteen kuvan. Neljä valikoimalinkkiä säilyttää aiemman hinta-arvion eikä saa valikoimaa esittävää kuvaa tietyn tuotteen kuvana. Kaikki kahdeksan säilyttävät nykyisen idea-ID:nsä. `koti-7` täsmentyy alkuperäisen vaihtoehtoisen ajatuksen taideteokseksi: lahjatyyppi on `esine`, joten julistetta ei tarjota sisustusneuvontana tai elämyksenä.

### Kahdeksan Takeads-lisäystä

| Idea-ID | Kauppa | Varmennettu tuote, palvelu tai lahjan osa | Hinta | Selaimessa avautunut sivu |
|---|---|---|---|---|
| `lemmikit-3` | YourSurprise | Valkoinen 325 ml kuvamuki. Saajan lemmikin kuva ja haluttu teksti personoidaan tuotteeseen. Tarkka tuote ja tuotekuva. | 11,69 € tarjoushinta, normaalihinta 12,99 €; tarkistettu 9.12.2026. | YourSurprisen kuvamukin tuotesivu. |
| `elamykset-lisa-6` | GetYourGuide | Kallion kolmen tunnin ruokakierros Helsingissä. Englanninkielinen opastus sekä ruoka- ja juomamaistiaiset. | Alkaen 107,00 € yhdelle aikuiselle; tarkistettu 9.12.2026. | GetYourGuiden etusivu. Hae Kallio; Secret Food Tours. |
| `elamykset-premium-1` | GetYourGuide | Bearhillin talvinen 5 km koiravaljakkoajelu ja koiratarhavierailu kahdelle. Valjakkoa ajaa opas. | Alkaen 328,00 € kahdelle aikuiselle; varausvaihtoehto 13.1.2027, tarkistettu 9.12.2026. | GetYourGuiden etusivu. Hae Running with the Pack; Bearhill Huskyn 5 km retki. |
| `kalastus-7` | GetYourGuide | Noin neljän tunnin kalastusretki Rovaniemeltä kesällä tai syksyllä. Välineet, opastus ja grillitarjoilu kuuluvat retkeen. | Alkaen 89,00 € yhdelle aikuiselle; varausvaihtoehto 21.7.2027, tarkistettu 9.12.2026. | GetYourGuiden etusivu. Hae Rovaniemi Summer Autumn Fishing; Arctic GM Experiences. |
| `liikunta-lisa-7` | GetYourGuide | Natura Vivan kahden tunnin ohjattu ensimelonta Nuuksion Haukkalammella. Melonnan perusteet ja välineet; ikäraja 10 vuotta. | Alkaen 69,00 € yhdelle osallistujalle; yhden aikuisen varausvaihtoehto 21.7.2027, tarkistettu 9.12.2026. | GetYourGuiden etusivu. Hae Nuuksio; Natura Vivan melontaretki. |
| `elamykset-1` | Klook | Suomenlinna-museon näyttelylippu ja 25 minuutin elokuva valittuna päivänä. Museokortin tai Helsinki Cardin haltija ei tarvitse erillislippua. | Alkaen 10,00 € yhdelle aikuiselle; tarkistettu 9.12.2026. | Klookin etusivu. Hae Suomenlinna Museum ticket in Helsinki. |
| `korut-rumpu` | Hobby Hall | VEVOR KD-C3022 -kivirumpu, 1,81 kg. Hioma-aineet ja hiottavat kivet hankitaan erikseen. Myyjä: Pigiau EU, MB. Tarkka laite ja tuotekuva. | 106,57 €; tarkistettu 9.12.2026. | Hobby Hallin etusivu. Hae VEVOR KD-C3022. |
| `koti-lisa-6` | RoyalDesign | Lahjan osa: harmaa, Portugalissa käsin valmistettu Mateus Bubbles -vati, 35 cm. Juustot valitaan ja ostetaan erikseen. | Kortin hintateksti on **Vati 99,50 € + juustot**. 99,50 € koskee vain vatia; tarkistettu 9.12.2026. Juustoille ei ole annettu hintaa. Budjettiluokka säilyy itse koottavan lahjan arviona. | RoyalDesignin etusivu. Hae Mateus Bubbles vati 35 cm; valitse harmaa. |

Erässä on **kaksi tarkkaa tuotetta, viisi koko nimetyn palvelulahjan kattavaa palvelua ja yksi lahjan osa**. Molemmilla tarkasti nimetyillä tuotteilla ja kaikilla viidellä palvelulla on niitä esittävä kuva. Mateus-kortti näyttää varmennetun osahinnan ja erikseen hankittavat juustot: **Vati 99,50 € + juustot**. Tämä ei muodosta koko lahjan hintatarjousta: `idea.quote` ei muutu kokonaishinnaksi, ja budjettiluokka sekä `maxPrice` (125 €) säilyvät itse koottavan lahjan arviona. Paikallisen keraamikon sijasta kuvauksessa kerrotaan valmistusmaaksi Portugali.

Kalastusretken vähintään kaksi osallistujaa koskee koko ryhmän lähtöä; yhden aikuisen varaus on varmennettu. Huskyajelun 328 € koskee kahta aikuista, kun muiden palveluiden ilmoitettu hinta koskee yhtä osallistujaa. Nuuksion idea on rajattu ohjatuksi ensikokeiluksi. Suomenlinnan museolippu ei sisällä lauttamatkaa. Päiväkohtainen hinta ja saatavuus voivat muuttua.

Kaikki kahdeksan Takeads-URL:ia on generoitu tilin käyttöliittymässä CPA-valinnalla. Tuote- ja varauslähteet vahvistavat yllä nimetyn lahjan, sen sisällön ja hinnan. Linkin todellinen laskeutumissivu on erillinen havainto: **YourSurprise avaa kyseisen kuvamukin tuotesivun, seitsemän muuta linkkiä avaa oikean kaupan etusivun**. `exact`, `service` ja `supplies` kuvaavat ehdotuksen vastaavuutta lahjaideaan; ne eivät takaa suoraa tuotesivulle ohjautumista.

Selaintarkistus tehtiin 9.12.2026 ensimmäisen julkaisun livessä klikkaamalla jaetun suosikkilistan kahdeksaa mainoslinkkiä. Kaikki kahdeksan päätyivät oikeaan kauppaan. Kuuden lopullisessa osoitteessa näkyi affiliate-parametreja; Hobby Hallin ja RoyalDesignin loppuosoitteissa niitä ei näkynyt. Osoitehavainto ei yksin osoita tai kumoa ostoksen attribuutiota. Ostotapahtumaa tai komission maksua ei testattu.

CTA-korjauksessa etusivulle päätyvien linkkien painikkeet nimettiin etsimiseksi ja niiden yhteyteen lisättiin tuotteen tai retken hakunimi. Affiliate-URLit säilyivät samoina kuin selaimessa tarkistetussa julkaisussa. Myös CTA-korjaus on julkaistu ja varmennettu livestä: PR #13, commit `ece8a83719eeab5477b5246b811be84121aae186`, Cloudflare Workers Builds: lahjaideaamo. Tämä julkaisu edeltää yllä kuvattua uutta 16 linkityksen erää.

## Lisälinkkien laajuus nykyisessä työpuussa

| Tyyppi | Adtraction | TradeTracker | Circlewise | Takeads | Yhteensä |
|---|---:|---:|---:|---:|---:|
| Tarvike tai lahjan osa | 66 | 0 | 0 | 1 | 67 |
| Tarkka tuote tai tuotekokonaisuus | 72 | 1 | 6 | 2 | 81 |
| Todellinen tuote-/palveluvalikoima | 31 | 2 | 4 | 0 | 37 |
| Palvelu tai palveluosuus | 63 | 0 | 0 | 5 | 68 |
| **Yhteensä** | **232** | **3** | **10** | **8** | **253** |

Tarvikelinkki nimeää sen osan, jonka linkin takaa voi hankkia. Esimerkiksi siemenkirjeen linkki johtaa merkintäkyniin, idean `yleinen-4-6` taidelahjan linkki kehykseen ja mansikkamaan linkki istutuslaatikkoon. Siemenet, taideteos tai taimet eivät sisälly näihin tarvikkeisiin. Palvelulinkki voi kattaa yhden palveluosan, kuten lemmikkiyöreissun majoituksen tai `lautapelit-lisa-7`-idean 100 € mökkivuokraosuuden.

Tarvike- ja valikoimalinkit säilyttävät yleensä alkuperäisen lahjaidean hinta-arvion. Nimetty ja varmennettu kokonaisuus voi saada oman tarkistetun kokonaishinnan: `kahvi-astiasto` on 79 € kannu ja 64,90 € kuppipakkaus, yhteensä 143,90 €. `koti-lisa-4` on kolme 35 € kukkatuotetta, yhteensä 105 €, ja `liikunta-valmennus` kolme 80 € palvelukertaa, yhteensä 240 €. Budjettiluokka perustuu tällöin koko nimettyyn lahjaan.

## Toiminnallinen QA ja julkaisutila

- **Nykyinen erä:** `npm test`, **92/92 testiä läpi**, ja Cloudflare-rakennus onnistunut. Valitsimen 419 ID:tä, kaikki 320 aiempaa URL:ia sekä 237 aiempaa lisäystietuetta säilyvät. Paikallinen kuvallinen Playwright-QA jäi ympäristön selainlatauksen estoon. Cloudflare Workers -julkaisu ja pilviselaimen työpöytätarkistus on varmennettu: 16/16 uuden valitsinkortin URL vastasi tilillä annettua osoitetta, 16/16 valitsinkuvaa ja 16/16 opaskuvaa latautui, suosikin tallennus säilyi uudelleenlatauksessa. Erillinen mobiiliselainajo jäi tekemättä.
- Uuden erän testit kattavat todellisiin hintoihin perustuvat budjetit, koko lahjan osallistujamäärät, SÖLVin 14 vuoden ja kasvomaalauksen 4 vuoden ikärajat, Tuikkeen aikuisrajauksen sekä mökkivuokraosuuden erottamisen kokonaislahjasta. Postitettavat tuotteet ja huollot eivät peri perusteetonta Tänään-merkintää.
- `kahvi-7` ja `kahvi-lisa-7` on ryhmitelty samaan lahjaperheeseen. Tämä ei muuta vanhaa rikastustietuetta tai affiliate-URLia. Molemmat kurssit säilyvät saatavilla, mutta samankaltaista konseptia ei nosteta ensiriville kahdesti muiden vaihtoehtojen sijaan.
- Teemahaun ensimmäisissä kolmessa ideassa suositaan eri lahjakonsepteja ja niiden sisällä mahdollisimman montaa eri kauppaa; yleishaussa tavoite on neljä ideaa. Vaihtelu käyttää vain valittuihin ehtoihin sopivia ideoita. Sekoitus, yllätysehdotukset ja Näytä lisää säilyttävät kaikki sopivat ideat.
- Uuden erän 15 koko nimetyn lahjan kattavalla ehdotuksella on paikallinen kauppiaan tuote-, palvelu- tai esimerkkikuva. Mökkivuokraosuus säilyttää alkuperäisen kuvituskuvan. Kuvien varavaihtoehto merkitään kuvitukseksi. Koherentti kuvakehys ja kuvien laiska lataus säilyvät.
- **Aiempi TradeTracker- ja Circlewise-QA:** teekokonaisuuden 143,90 € budjetti, tarkkojen tuotteiden kuvat, valikoimalinkkien säilyvät arviot sekä taidejulisteen fyysinen lahjatyyppi tarkistettiin. Kolme TradeTracker-linkkiä ja aiemmat kahdeksan Circlewise-linkkiä avattiin oikeaan kohteeseen. Circlewise-erän testiajo oli 81/81.
- **Aiempi Adtraction-QA:** 14 kaupan edustava seurantaohjaus tarkistettiin kauppasivulle asti. Elämyslahjojen ja Kahvikaverin loppusivu jäi Cloudflare-varmistukseen, vaikka kohde ja seurantatunniste toteutuivat. Tämä ei tarkoita jokaisen alkuperäisen 218 linkin yksittäistä selaintestiä.
- **Takeadsin julkaistu historia:** ensimmäinen erä, PR #12 (`b07a78eeb1d428e2ecf93ca34de20ca459ce2ac2`), ja CTA-korjaus, PR #13 (`ece8a83719eeab5477b5246b811be84121aae186`), on varmennettu tuotannosta Cloudflare Workers Builds: lahjaideaamo -julkaisujen jälkeen. CTA-korjaus ei enää odota julkaisua. Takeads-erän viimeisin testiajo oli 87/87.
- Takeadsin **8/8 oikeaa kauppaa** varmennettiin aidolla mainoslinkin selainklikkauksella: **1/8 avasi nimetyn tuotteen ja 7/8 kaupan etusivun**. Etusivulinkkien CTA ja hakunimi on julkaistu. Kaikki kahdeksan seuranta-URLia säilyvät samoina. Selaimessa tarkistetun suosikkilistan kuvat näkyivät yhtenäisessä 66 × 66 pikselin koossa.
- Takeadsin `origin`-referrer säilyy oppaissa, tuotekuvissa, tuloksissa, suosikeissa ja jaetuissa listoissa. Palvelun alkaen-hinta, koko osallistujamäärän hinta ja Mateus-vadin osahinta on testattu. Ostotapahtumaa tai komission maksua ei testattu tässä eikä aiemmassa erässä.
- Nykyinen lisälinkkidata: **152160 tavua**, gzip-pakkausarvio **29058 tavua**. Aiemmassa Takeadsin CTA-julkaisussa vastaavat luvut olivat 131855 ja 24907 tavua. Data ladataan defer-skriptinä.

## CSV:n tulkinta

Samanniminen CSV sisältää kaikki 419 runtime-ideaa. `new-affiliate` tarkoittaa 9.12.2026 lisättyä linkkiä, `original-affiliate` säilytettyä alkuperäistä linkkiä ja `unlinked` vielä linkitöntä ideaa. `link_batch` säilyttää alkuperäisten Adtractionin 218, TradeTrackerin 3, Circlewisen 8 ja Takeadsin 8 linkityksen erätunnisteet. Uusien 16 rivin batch on `gap-fill-2026-12-09`: 14 Adtraction-linkkiä ja kaksi Circlewise-linkkiä. Alkuperäisten 83 linkin batch on `original`; se ei väitä niiden lisäyspäivää tai ohjelmahyväksynnän päivää.

`active` erottaa nykyiset suositukset vanhojen listojen tunnisteesta. `link_scope` kertoo varmennetun ehdotuksen vastaavuuden lahjaideaan, ja `link_label` toistaa nykyisen painiketekstin. `landing_scope` kertoo erikseen selaimessa todetun laskeutumisen:

- `exact-product`: nimetty tuote- tai palvelusivu avautui.
- `merchant-home`: oikean kaupan etusivu avautui.
- `gift-shop-selection`: lahjakorttivalikoima avautui ja nimetty lahjakortti näkyi.
- `target-redirect-only`: oikea redirect-kohde havaittiin, mutta Cloudflare-varmistus esti loppusivun täydellisen tarkistuksen.
- Tyhjä arvo: tätä laskeutumista ei ole kirjattu yksilöllisesti tarkistetuksi; se ei itsessään tarkoita epäonnistunutta linkkiä.

`landing_checked_on` on tämän selainhavainnon päivämäärä. Uudesta erästä kuudella rivillä on `exact-product`, yhdellä `gift-shop-selection`, kahdella `target-redirect-only` ja seitsemällä tyhjä arvo. Aiemmat kahdeksan Takeadsin laskeutumishavaintoa säilyvät ennallaan. `checked_on` on linkin tarkistuspäivä, eikä se korvaa loppusivun QA:ta.

`gift_price` toistaa ideakortin hintatekstin. `price_checked_on` on erillinen hinnan tarkistuspäivä. `price_basis` erottaa tarkistetun yksittäisen tuotteen (`verified-product-price`), nimetyn tuotekokonaisuuden (`verified-whole-gift-product-total`), palvelupaketin (`verified-service-package-price`), erikseen ostettavien palvelukertojen kokonaishinnan (`verified-whole-gift-service-total`) ja komponentin (`verified-component-price-plus-unpriced-parts`) säilytetystä hinta-arviosta.

`koti-lisa-6`-rivin **Vati 99,50 € + juustot** säilyy ennallaan. Uuden `lautapelit-lisa-7`-rivin hintateksti on **Osuus mökkivuokrasta 100,00 € + ruoat ja mahdollinen vuokran loppuosuus**. Molemmilla `price_basis` on `verified-component-price-plus-unpriced-parts`: päivä 9.12.2026 koskee vain varmennettua osahintaa. Hintariveistä ei muodostu koko lahjan varmennettua kokonaishintaa. Kukkalahjan 105 € ja golfvalmennuksen 240 € puolestaan kattavat kaikki kolme nimettyä tuotetta tai palvelukertaa.

**Tämän päivityksen yhteydessä CSV:stä muuttui vain 16 uuden linkityksen riviä. Muiden 403 rivin arvot ja alkuperäiset rivitavut säilyivät ennallaan.** Sarakkeita tai alkuperäisiä idea-ID:itä ei muutettu. Aiemmassa Takeads-päivityksessä muutettiin kahdeksan silloista uutta riviä; tämä historiallinen rajaus ei kuvaa nykyistä erää.

## Jäljellä olevat linkittömät ideat

Tämä luettelo kuvaa jäljellä olevan työn. Se ei ole poistettavien ideoiden lista eikä väite siitä, että kaikki **83 aukkoa** voitaisiin täyttää nykyisistä varmennetuista affiliate-ohjelmista. Todellisen tuotteen nimi ja hinta voivat täsmentää aiempaa arviota, mutta lahjan tarkoitus ja olennaiset ehdot säilytetään. Aidosti maksuttomiin tekoihin ei lisätä asiaan kuulumatonta ostolinkkiä kattavuusluvun kasvattamiseksi.

Teemataulukko sisältää kaikki 419 tunnistetta, myös vanhoissa listoissa säilytettävän yhden loppuneen tuotteen.

| Teema | Ideoita | Linkillisiä | Puuttuvia |
|---|---:|---:|---:|
| askartelu | 26 | 24 | 2 |
| elamykset | 23 | 17 | 6 |
| kahvi | 27 | 23 | 4 |
| kalastus | 24 | 17 | 7 |
| kauneus | 19 | 16 | 3 |
| kirjat | 21 | 15 | 6 |
| korut | 19 | 13 | 6 |
| koti | 22 | 20 | 2 |
| lautapelit | 26 | 23 | 3 |
| lemmikit | 19 | 16 | 3 |
| liikunta | 24 | 20 | 4 |
| musiikki | 19 | 13 | 6 |
| pelaaminen | 22 | 20 | 2 |
| puutarha | 21 | 14 | 7 |
| retkeily | 23 | 21 | 2 |
| ruoka | 23 | 18 | 5 |
| vaatteet | 21 | 16 | 5 |
| yleinen | 40 | 30 | 10 |
| **Yhteensä** | **419** | **336** | **83** |

| ID | Idea |
|---|---|
| `yleinen-0-3` | Kolme tuntia apua |
| `yleinen-0-6` | Yhteinen valokuva-arkiston ilta |
| `yleinen-1-3` | Antikvariaattikierros ja kirjalöytö |
| `yleinen-1-7` | Lähileipomon lahjakortti |
| `yleinen-2-0` | Harrastusliikkeen lahjakortti ja herkku |
| `yleinen-2-2` | Liput paikalliseen tapahtumaan |
| `yleinen-2-4` | Astian maalaus kahdelle |
| `yleinen-3-4` | Museokortti lahjaksi |
| `yleinen-3-6` | Kunnostettu levysoitin yhteislahjaksi |
| `yleinen-4-0` | Kaksi Museokorttia ja yhteinen avajaisreissu |
| `retkeily-lisa-7` | Yö varaustuvassa |
| `retkeily-premium-0` | Opastettu yöretki ja lämmin aamiainen |
| `ruoka-3` | Lähituottajan herkkukassi |
| `ruoka-leivontapaja` | Kakkukoulu omalle porukalle |
| `ruoka-lisa-6` | Ravintolalounas kahdelle |
| `ruoka-premium-1` | Pastakurssi kahdelle |
| `ruoka-premium-2` | Illallinen keittiön tiskillä kahdelle |
| `musiikki-0` | Soittolista yhteisistä muistoista |
| `musiikki-3` | Kierros levykaupassa |
| `musiikki-5` | Lippu suosikkiartistin keikalle |
| `musiikki-7` | Käytetty levysoitin tai festaripäivä |
| `musiikki-lisa-3` | Paita lempibändin kiertueelta |
| `musiikki-premium-1` | Ensimmäinen äänityspäivä studiossa |
| `kirjat-3` | Kirjakaupan lahjakortti |
| `kirjat-5` | Kirjailijailta kahdelle |
| `kirjat-6` | Lahjakortti ääni- tai e-kirjoihin |
| `kirjat-lisa-0` | Kirjanvaihtoilta |
| `kirjat-lisa-5` | Kirjansidontapaja |
| `kirjat-lisa-6` | Kirjoituskurssi omalle tarinalle |
| `puutarha-5` | Kierros taimistolla |
| `puutarha-7` | Puutarhakurssi tai käynti kasvihuoneella |
| `puutarha-kasvatussetti` | Helsienen osterivinokkaat kahdelle |
| `puutarha-lisa-0` | Kasteluapu lomalle |
| `puutarha-lisa-3` | Kimppu itse poimittuna |
| `puutarha-lisa-4` | Kukkasidontapaja |
| `puutarha-lisa-6` | Lahjakortti taimistoon |
| `korut-0` | Kiviretki rantaan |
| `korut-7` | Tilauksesta tehty pieni hopeakoru |
| `korut-sydan` | Kalevalan Talon sydän -riipus |
| `korut-kaiverrus` | Kultariipus omalla kaiverruksella |
| `korut-lisa-3` | Lasiriipus paikalliselta tekijältä |
| `korut-lisa-4` | Lempikorun kunnostus |
| `pelaaminen-1` | Pieni pelisaldo |
| `pelaaminen-3` | Pelilahjakortti |
| `liikunta-kausikortti` | Kausikortti lempijoukkueen katsomoon |
| `liikunta-lisa-0` | Frisbeegolf lainakiekoilla |
| `liikunta-lisa-3` | Sulkapallovuoro kahdelle |
| `liikunta-lisa-5` | Starttipaikka kisaan ja omat huoltojoukot |
| `kahvi-2` | Aamiaisretki lempikahvilaan |
| `kahvi-kuppipaja` | Omat teemukit savipajassa |
| `kahvi-keramiikka` | Käsin maalatut teekupit kahdelle |
| `kahvi-lisa-1` | Kahvi ja korvapuusti leipomosta |
| `vaatteet-0` | Kirppariasuste |
| `vaatteet-5` | Ostoskierros yhdessä |
| `vaatteet-7` | Laadukas käytetty takki |
| `vaatteet-farkkupaja` | Oma takki tekstiilitaiteilijan kanssa |
| `vaatteet-lisa-6` | Vintage-aarre hänen valitsemaltaan vuosikymmeneltä |
| `kauneus-kampaus` | Juhlakampaukset omalle porukalle |
| `kauneus-maskipaja` | Teatterimaskin työpaja |
| `kauneus-lisa-4` | Lahjakortti saajan omalle parturille |
| `lautapelit-2` | Käytetty lautapeli |
| `lautapelit-pelipoyta` | Pöytälevy keskeneräiselle kampanjalle |
| `lautapelit-lisa-5` | Ilta lautapelikahvilassa |
| `koti-0` | Sisustuslöytö kirpparilta |
| `koti-lisa-5` | Astian maalaus keramiikkastudiolla |
| `lemmikit-2` | Koirametsä tai käynti kissakahvilassa |
| `lemmikit-harrastus` | Ensimmäinen agilitykausi koiran kanssa |
| `lemmikit-lisa-0` | Yksi sovittu koiranulkoilutus |
| `elamykset-4` | Tuorepastakurssi |
| `elamykset-lisa-0` | Kävely kolmen rakennuksen kautta |
| `elamykset-lisa-1` | Pieni katuruokakierros |
| `elamykset-lisa-2` | Uimaan ja kaakaolle |
| `elamykset-lisa-4` | Lippu paikallisotteluun |
| `elamykset-lisa-7` | Junaretki uuteen kaupunkiin |
| `kalastus-5` | Kalastuskaupan lahjakortti |
| `kalastus-junior` | Abu Garcia Abumatic Junior |
| `kalastus-jigi` | Opastettu jigireissu Joensuussa |
| `kalastus-perhokurssi` | Oma perhokurssi Siikakoskella |
| `kalastus-onkisetti` | Kolmen metrin Jasu-onkisetti |
| `kalastus-lisa-4` | Kelan huolto lahjaksi |
| `kalastus-lisa-6` | Oma vaappu alusta asti |
| `askartelu-lisa-0` | Vapaa iltapäivä kesken olevalle työlle |
| `askartelu-premium-2` | Oma keramiikkavuoro kaveriporukalle |
