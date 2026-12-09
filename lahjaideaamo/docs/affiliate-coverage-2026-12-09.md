# Lahjavalitsimen affiliate-kattavuus – 9.12.2026

## Tarkistetun työpuun tulos

- **419 alkuperäistä idea-ID:tä** säilyy.
- **Kaikki 83 alkuperäistä affiliate-URL:ia** säilyvät muuttumattomina.
- **221 lisälinkitystä** nykyisiin ideoihin: 218 Adtractionista ja 3 TradeTrackerista.
- Linkillisiä yhteensä **304 / 419**; vielä linkittömiä **115**.
- Aktiivisia ideoita on 418, joista **303 linkillisiä**. Yksi aiemmin loppuneeksi merkitty tuote säilyy vanhojen listojen tunnisteena.

Luvut on laskettu nykyisestä sovelluksen runtimesta. `trade-gifts.js` ja `app.js` ilman lisälinkkejä muodostavat vertailutason, ja `idea-affiliate-links.js` lisätään samalla tavalla kuin selaimessa. Raportti kuvaa tarkistettua työpuuta ennen julkaisua. Luku 304 sisältää myös valikoima-, palvelu- ja tarvikelinkkejä; se ei tarkoita 304 erillistä valmista tuotepakettia.

## Erien alkuperä

| Erä | Lisälinkityksiä | Kauppoja | Varmennus |
|---|---:|---:|---|
| Adtraction 9.12.2026 | 218 | 16 | Hyväksytyt ohjelmat, alkuperäiset tuotesyötteiden linkit ja tilillä varmennettu syvälinkkimalli. |
| TradeTracker 9.12.2026 | 3 | 2 | Linkit generoitu tilillä Lahjaideaamo valittuna; kaikkien kolmen ohjaus tarkistettu selaimessa. |
| **Yhteensä** | **221** | **18** | Alkuperäisten 83 linkin osoitteita ei muutettu. |

### Adtraction-erän säilyvä kattavuus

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

## Lisälinkkien laajuus

| Tyyppi | Adtraction | TradeTracker | Yhteensä |
|---|---:|---:|---:|
| Tarvike tai lahjan osa | 66 | 0 | 66 |
| Tarkka tuote tai tuotekokonaisuus | 70 | 1 | 71 |
| Todellinen tuote-/palveluvalikoima | 31 | 2 | 33 |
| Palvelu tai palveluosuus | 51 | 0 | 51 |
| **Yhteensä** | **218** | **3** | **221** |

Tarvikelinkki nimeää sen osan, jonka linkin takaa voi hankkia. Esimerkiksi siemenkirjeen linkki johtaa merkintäkyniin, taidelahjan linkki kehykseen ja mansikkamaan linkki istutuslaatikkoon. Siemenet, taideteos tai taimet eivät sisälly näihin tarvikkeisiin. Palvelulinkki voi kattaa yhden palveluosan, kuten lemmikkiyöreissun majoituksen.

Tarvike- ja valikoimalinkit säilyttävät yleensä alkuperäisen lahjaidean hinta-arvion. Nimetty ja varmennettu kokonaisuus voi saada oman tarkistetun kokonaishinnan: `kahvi-astiasto` on 79 € kannu ja 64,90 € kuppipakkaus, yhteensä 143,90 €. Budjettiluokka perustuu tähän koko nimettyyn tuotekokonaisuuteen. Hinnat koskevat tuotteita; toimituksia tai muita lisäkuluja ei lasketa mukaan.

## Toiminnallinen QA

- Lopullinen testiajo: `npm test`, **78/78 testiä läpi**. Mukana ovat alkuperäiset ID:t ja URL:t, budjetit, ikäsopivuus, Tänään-suodatin, suosikit, historia, jaetut listat, kuvat sekä hintamerkinnät.
- Uusi TradeTracker-tarkistus kattaa teekokonaisuuden 143,90 € budjetin, mukin oikean tuotekuvan ja viehelinkin valikoimarajauksen.
- Teemahaun ensimmäisissä kolmessa ideassa suositaan eri kauppoja; yleishaussa tavoite on neljä. Vaihtelu käyttää vain valittuihin ehtoihin sopivia ideoita. Jos sopivia kauppoja on vähemmän, uusia kauppoja tai suodattimien ulkopuolisia lahjoja ei keksitä.
- Kaupan tunnistus toimii verkostosta ja tracking-hostista riippumatta. Sekoitus, yllätysehdotukset ja Näytä lisää säilyttävät kaikki sopivat ideat. Kahden samankaltaisen viehelahjan ja peräkkäisten maistelujen järjestys on tarkistettu.
- Adtraction-erässä tehtyjen 15 postitustuotteen Tänään-korjausten toiminta säilyy; esimerkiksi Overcooked: Code in a Box on fyysinen paketti.
- Cloudflare-rakennus onnistui: nykyinen sivusto ja 13 blogisivua rakentuivat. `git diff --check` oli puhdas lopullisen QA-ajon yhteydessä.
- Adtraction-erän **14 kaupan** edustava seurantaohjaus tarkistettiin kauppasivulle asti. **Elämyslahjojen ja Kahvikaverin** loppusivu jäi automaattiseen Cloudflare-varmistukseen, vaikka kohde ja seurantatunniste toteutuivat. Tuotetiedot varmennettiin ensisijaisista sivuista ja tuotesyötteistä.
- Kaikki **kolme uutta TradeTracker-linkkiä** generoitiin tilillä oikealle sivustolle ja avattiin selaimessa oikeaan kohteeseen. Edustava Adtraction-ohjaustarkistus ei tarkoita kaikkien 218 linkin yksittäistä selaintestiä. Ostotapahtumaa tai komission maksua ei testattu.
- Lisälinkkidata: **113434 tavua**, gzip-pakkausarvio **20240 tavua**. Data ladataan defer-skriptinä; kuvat latautuvat laiskasti yhtenäiseen kuvakehykseen.

## CSV:n tulkinta

Samanniminen CSV sisältää kaikki 419 runtime-ideaa. `new-affiliate` tarkoittaa 9.12.2026 lisättyä linkkiä, `original-affiliate` säilytettyä alkuperäistä linkkiä ja `unlinked` vielä linkitöntä ideaa. `link_batch` erottaa Adtractionin 218 linkitystä TradeTrackerin kolmesta. Alkuperäisten linkkien batch on `original`; se ei väitä niiden lisäyspäivää tai ohjelmahyväksynnän päivää.

`active` erottaa nykyiset suositukset vanhojen listojen tunnisteesta. `link_scope` ja `link_label` kertovat linkin todellisen kohteen. `gift_price` on ideakortissa näkyvä tuotteen tai lahjaidean hinta, ei tarvikelinkin tuotteen hinta. `checked_on` on linkin tarkistuspäivä. Hinnalla on erillinen `price_checked_on`, ja `price_basis` erottaa tarkistetun tuotteen, nimetyn kokonaisuuden tai palvelupaketin säilytetystä hinta-arviosta.

## Jäljellä olevat linkittömät ideat

Tämä luettelo kuvaa jäljellä olevan työn. Se ei ole poistettavien ideoiden lista eikä väite siitä, että kaikki 115 aukkoa voitaisiin täyttää nykyisistä TradeTracker-ohjelmista. Nimettyä tuotetta tai palvelua ei vaihdeta eri tuotteeseen linkin saamiseksi. Aidosti maksuttomiin tekoihin ei lisätä asiaan kuulumatonta ostolinkkiä kattavuusluvun kasvattamiseksi.

| Teema | Puuttuvia |
|---|---:|
| askartelu | 2 |
| elamykset | 12 |
| kahvi | 6 |
| kalastus | 12 |
| kauneus | 4 |
| kirjat | 6 |
| korut | 9 |
| koti | 5 |
| lautapelit | 6 |
| lemmikit | 4 |
| liikunta | 8 |
| musiikki | 8 |
| pelaaminen | 2 |
| puutarha | 7 |
| retkeily | 2 |
| ruoka | 5 |
| vaatteet | 6 |
| yleinen | 11 |
| **Yhteensä** | **115** |

| ID | Idea |
|---|---|
| `yleinen-0-3` | Kolme tuntia apua |
| `yleinen-0-6` | Yhteinen valokuva-arkiston ilta |
| `yleinen-1-3` | Antikvariaattikierros ja kirjalöytö |
| `yleinen-1-7` | Lähileipomon lahjakortti |
| `yleinen-2-0` | Harrastusliikkeen lahjakortti ja herkku |
| `yleinen-2-2` | Liput paikalliseen tapahtumaan |
| `yleinen-2-4` | Astian maalaus kahdelle |
| `yleinen-2-7` | Lahja vaatehuollosta |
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
| `musiikki-1` | Käytetty levy |
| `musiikki-3` | Kierros levykaupassa |
| `musiikki-5` | Lippu suosikkiartistin keikalle |
| `musiikki-7` | Käytetty levysoitin tai festaripäivä |
| `musiikki-lisa-3` | Paita lempibändin kiertueelta |
| `musiikki-lisa-6` | Oma kappale äänitysstudiossa |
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
| `korut-6` | Hopeakoru paikalliselta tekijältä |
| `korut-7` | Tilauksesta tehty pieni hopeakoru |
| `korut-sydan` | Kalevalan Talon sydän -riipus |
| `korut-kaiverrus` | Kultariipus omalla kaiverruksella |
| `korut-rumpu` | Kivirumpu omille löydöille |
| `korut-lisa-3` | Lasiriipus paikalliselta tekijältä |
| `korut-lisa-4` | Lempikorun kunnostus |
| `korut-lisa-6` | Hopeasormus omasta luonnoksesta |
| `pelaaminen-1` | Pieni pelisaldo |
| `pelaaminen-3` | Pelilahjakortti |
| `liikunta-pyora` | Ensimmäinen oma potkupyörä |
| `liikunta-kausikortti` | Kausikortti lempijoukkueen katsomoon |
| `liikunta-lumilauta` | Lumilauta ensimmäiselle omalle kaudelle |
| `liikunta-valmennus` | Kolme tuntia oman lajin valmentajan kanssa |
| `liikunta-lisa-0` | Frisbeegolf lainakiekoilla |
| `liikunta-lisa-3` | Sulkapallovuoro kahdelle |
| `liikunta-lisa-5` | Starttipaikka kisaan ja omat huoltojoukot |
| `liikunta-lisa-7` | Melonnan alkeiskurssi |
| `kahvi-2` | Aamiaisretki lempikahvilaan |
| `kahvi-kuppipaja` | Omat teemukit savipajassa |
| `kahvi-keramiikka` | Käsin maalatut teekupit kahdelle |
| `kahvi-lisa-1` | Kahvi ja korvapuusti leipomosta |
| `kahvi-lisa-5` | Paahtimon sähköinen lahjakortti |
| `kahvi-lisa-7` | Kahvikurssi kahdelle |
| `vaatteet-0` | Kirppariasuste |
| `vaatteet-5` | Ostoskierros yhdessä |
| `vaatteet-7` | Laadukas käytetty takki |
| `vaatteet-farkkupaja` | Oma takki tekstiilitaiteilijan kanssa |
| `vaatteet-lisa-5` | Lempikengät takaisin käyttöön |
| `vaatteet-lisa-6` | Vintage-aarre hänen valitsemaltaan vuosikymmeneltä |
| `kauneus-kampaus` | Juhlakampaukset omalle porukalle |
| `kauneus-maskipaja` | Teatterimaskin työpaja |
| `kauneus-varit` | Kasvomaalaaja juhliin |
| `kauneus-lisa-4` | Lahjakortti saajan omalle parturille |
| `lautapelit-2` | Käytetty lautapeli |
| `lautapelit-miniatyyrit` | Miniatyyripelin kahden armeijan aloituslaatikko |
| `lautapelit-pelipoyta` | Pöytälevy keskeneräiselle kampanjalle |
| `lautapelit-lisa-3` | Korttisuojat suosikkipeliin |
| `lautapelit-lisa-5` | Ilta lautapelikahvilassa |
| `lautapelit-lisa-7` | Lautapeliviikonloppu mökillä |
| `koti-0` | Sisustuslöytö kirpparilta |
| `koti-7` | Taide-esine tai sisustusneuvonta |
| `koti-lisa-4` | Kukkia kolmelle viikolle |
| `koti-lisa-5` | Astian maalaus keramiikkastudiolla |
| `koti-lisa-6` | Käsintehty tarjoiluvati juustoillalle |
| `lemmikit-2` | Koirametsä tai käynti kissakahvilassa |
| `lemmikit-3` | Muki tai avaimenperä lemmikin kuvalla |
| `lemmikit-harrastus` | Ensimmäinen agilitykausi koiran kanssa |
| `lemmikit-lisa-0` | Yksi sovittu koiranulkoilutus |
| `elamykset-1` | Lippu yhteen tarkoin valittuun näyttelyyn |
| `elamykset-2` | Minigolfkierros ja revanssi |
| `elamykset-3` | Sunnuntaibrunssi kahdelle |
| `elamykset-4` | Tuorepastakurssi |
| `elamykset-5` | Ilta teatterissa |
| `elamykset-lisa-0` | Kävely kolmen rakennuksen kautta |
| `elamykset-lisa-1` | Pieni katuruokakierros |
| `elamykset-lisa-2` | Uimaan ja kaakaolle |
| `elamykset-lisa-4` | Lippu paikallisotteluun |
| `elamykset-lisa-6` | Opastettu ruokakierros |
| `elamykset-lisa-7` | Junaretki uuteen kaupunkiin |
| `elamykset-premium-1` | Koiravaljakkoajelu kahdelle |
| `kalastus-4` | Kelluva haavi rantakalastukseen |
| `kalastus-5` | Kalastuskaupan lahjakortti |
| `kalastus-7` | Paikka opastetulla kalastusretkellä |
| `kalastus-rantavirveli` | IFISH X-Wand ensimmäisiin heittoihin |
| `kalastus-ahven` | Rapalan ahvenvieheet |
| `kalastus-junior` | Abu Garcia Abumatic Junior |
| `kalastus-jigi` | Opastettu jigireissu Joensuussa |
| `kalastus-hyrrakela` | Abu Garcia MAX X -hyrräkelasetti |
| `kalastus-perhokurssi` | Oma perhokurssi Siikakoskella |
| `kalastus-onkisetti` | Kolmen metrin Jasu-onkisetti |
| `kalastus-lisa-4` | Kelan huolto lahjaksi |
| `kalastus-lisa-6` | Oma vaappu alusta asti |
| `askartelu-lisa-0` | Vapaa iltapäivä kesken olevalle työlle |
| `askartelu-premium-2` | Oma keramiikkavuoro kaveriporukalle |
