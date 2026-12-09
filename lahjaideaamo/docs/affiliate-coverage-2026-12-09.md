# Lahjavalitsimen affiliate-kattavuus – 9.12.2026

## Tarkistetun erän tulos

- 419 alkuperäistä idea-ID:tä säilyy.
- Kaikki 83 alkuperäistä affiliate-URL:ia säilyvät muuttumattomina.
- **218 uutta affiliate-linkitystä** nykyisiin ideoihin; linkillisiä yhteensä **301 / 419**.
- **118 idealla** ei vielä ole varmennettua affiliate-kohdetta.
- Yksi aiemmin loppuneeksi merkitty tuote säilyy vanhojen listojen tunnisteena mutta ei uutena suosituksena. Aktiivisia ideoita on 418, joista 300 linkillisiä.

Luvut on laskettu sovelluksen muodostamasta ideapankista: `trade-gifts.js` ja `app.js` ilman lisälinkkejä muodostavat vertailutason, ja `idea-affiliate-links.js` lisätään samalla tavalla kuin selaimessa. Lisälinkkidatasetin rivit on tarkistettu toteutuneita runtime-linkkejä vasten. Luku 301 sisältää myös valikoima-, palvelu- ja tarvikelinkit; se ei tarkoita 301 erillistä valmista tuotepakettia.

## Uusien linkkien laajuus

| Tyyppi | Ideoita |
|---|---:|
| Tarvike tai lahjan osa | 66 |
| Tarkka tuote tai tuotekokonaisuus | 70 |
| Todellinen tuote-/palveluvalikoima | 31 |
| Palvelu tai palveluosuus | 51 |
| **Yhteensä** | **218** |

Tarvikelinkki nimeää sen osan, jonka linkin takaa voi hankkia. Esimerkiksi siemenkirjeen linkki johtaa merkintäkyniin, taidelahjan linkki kehykseen ja mansikkamaan linkki istutuslaatikkoon. Siemenet, taideteos tai taimet eivät sisälly näihin tarvikkeisiin. Palvelulinkki voi kattaa yhden palveluosan: Naantalin Kylpylän linkki koskee lemmikkiyöreissun majoitusta, ja saatavuus sekä hinta tarkistetaan valituille päiville.

Varmennettu tuote, valittu kokonainen palvelupaketti tai nimettyjen tuotteiden kokonaisuus voi saada tarkistetun hinnan ja sen mukaisen budjettiluokan. Tarvike- tai valikoimalinkki säilyttää alkuperäisen lahjan hinta-arvion. Tuotteen hintaan ei lisätä toimitusta, matkaa, tarjoiluja tai muita lisäkuluja. Esimerkiksi Ooni-uunissa näytetään uunin tuotehinta, ei pizzaillan lisäkulujen laskelmaa.

## Kaupat

Uudet linkitykset jakautuvat 16 hyväksytylle kaupalle tai palveluntarjoajalle.

| Kauppa | Uusia linkityksiä |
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

## Seuranta ja QA

Kaikki uudet linkit käyttävät hyväksytyn Adtraction-ohjelman omaa seurantalinkkiä ja kanavaa `2135692721`. Tuotesyötteen URL säilytetään alkuperäisenä; muissa linkeissä käytetään tilillä varmennettua syvälinkkimallia. Tuotesyvälinkki voi tuoda komission myös kaupan muista palkkiokelpoisista ostoksista. Ohjelmaehdot, seuranta-aika ja myynnin hyväksyntä ratkaisevat; ehdotonta komissiota jokaisesta tapahtumasta ei luvata.

Lähde: https://help.adtraction.com/en/articles/13759480-influencer-guide

- Lopullinen toiminnallinen testiajo: `npm test`, **70/70 testiä läpi**. Tarkistukset kattavat alkuperäiset ID:t ja URL:t, budjettisuodatuksen, ikärajat, suosikit, selaimen historian, jaetut listat, kuvat sekä hintamerkinnät.
- Korjattu 15 varmennetun postitustuotteen toimitustapamerkintä Tänään-suodatusta varten. Esimerkiksi Overcooked: Code in a Box luokitellaan fyysiseksi postitettavaksi paketiksi. Korjaukselle lisättiin regressiotarkistus.
- Kaupan tuotekuvan latausvirhe vaihtaa korttiin paikallisen, aiheeseen sopivan kuvituskuvan ja kuvatekstiksi "Kuvituskuva". Varakuvaa yritetään kerran; teksti ja ostolinkki säilyvät myös sen epäonnistuessa. Virheenkäsittely tarkistettiin sekä tuloksissa että suosikkilistassa.
- Cloudflare-tuotantorakennus onnistui: nykyinen sivusto ja 13 blogisivua rakentuivat.
- Affiliate-erän julkaisu varmennettiin `Workers Builds: lahjaideaamo` -tarkistuksesta ja osoitteesta https://lahjaideaamo.fi/. Live-sivulla tarkistettiin uusi data, hinnat, tuotekuvia, suosikin tallentaminen, jaettu lista sekä postitettavan pelikoodin poistuminen Tänään-tuloksista.
- `git diff --check` oli puhdas lopullisen QA-ajon yhteydessä.
- **14 kaupan** edustava seurantalinkki avautui oikealle kauppasivulle ja säilytti Adtractionin seurantatunnisteen. Naantalin Kylpylä sisältyy tähän joukkoon.
- **Elämyslahjojen ja Kahvikaverin** testissä oikea kohde ja seurantatunniste toteutuivat, mutta kauppasivu jäi pilviselaimen automaattiseen Cloudflare-varmistukseen. Tuotetiedot varmennettiin ensisijaisista sivuista ja tuotesyötteistä.
- Edustavien linkkien ohjaustarkistus ei tarkoita kaikkien 218 yksittäisen linkin selaintestiä. Komission maksua ei testattu tekemällä ostosta.
- Uusi erillinen data: **111083 tavua**, gzip-pakkausarvio **19554 tavua**. Se ladataan defer-skriptinä. Kuvat latautuvat laiskasti olemassaolevaan kuvakehykseen.

## CSV:n tulkinta

Samanniminen CSV sisältää kaikki 419 runtime-ideaa. `new-affiliate` tarkoittaa tämän erän lisälinkkiä, `original-affiliate` säilytettyä alkuperäistä linkkiä ja `unlinked` vielä linkitöntä ideaa. `active` erottaa nykyiset suositukset vanhojen listojen säilytetystä tunnisteesta. `link_scope` ja `link_label` kertovat linkin todellisen kohteen.

`gift_price` on ideakortissa näkyvä tuotteen tai lahjaidean hinta. Se ei ole tarvikelinkin tuotteen hinta. `checked_on` on linkin tarkistuspäivä, kun se on runtime-datassa saatavilla. Hinnan tarkistuspäivä on erillinen `price_checked_on`, ja `price_basis` erottaa tässä erässä tarkistetun tuotteen/palvelupaketin hinnan säilytetystä arviosta tai aiemmasta hinnasta.

## Jäljellä olevat linkittömät ideat

Tämä luettelo on jäljellä oleva työ, ei poistettavia ideoita. Nimettyä tuotetta tai palvelua ei vaihdeta eri tuotteeseen linkin saamiseksi. Muiden affiliate-verkostojen uusiin ohjelmatietoihin ei tässä erässä ollut kirjautunutta pääsyä.

| Teema | Puuttuvia |
|---|---:|
| askartelu | 2 |
| elamykset | 12 |
| kahvi | 7 |
| kalastus | 13 |
| kauneus | 4 |
| kirjat | 6 |
| korut | 9 |
| koti | 6 |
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
| **Yhteensä** | **118** |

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
| `kahvi-astiasto` | Teekannu ja käsintehdyt kupit |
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
| `koti-3` | Paikallisen keraamikon muki |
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
| `kalastus-2` | Varaviehe sen kadonneen tilalle |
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
