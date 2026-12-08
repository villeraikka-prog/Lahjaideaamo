# Tekninen ja toiminnallinen QA

Päivä: **8.12.2026**. Työhaara: `perf/technical-qa`.

Vertailu tehtiin live-version `fe3b061` ja alkuperäisen `2e6288f`-version välillä. Tässä raportissa kuvattujen korjausten, fontti-/kuvaoptimointien ja viimeisen blogikuvaintegraation jälkeen **kaikki 39 automaattista testiä läpäisevät**. Tarkistetuissa käyttäjäpoluissa, sisäisissä linkeissä, ankkureissa tai kuvakohteissa ei havaittu uutta regressiota.

Raportti erottaa aiemmin olemassa olleet viat, korjauksen varmentavat testit, selaimessa tehdyt kokeet ja tarkistuksen rajaukset. Se ei ole väite kaikkien mahdollisten laite-, syöte- ja tulostusyhdistelmien virheettömyydestä.

## 1. Korjatut toiminnalliset viat ja baseline-näyttö

Kaikki alla olevat kuusi vikaa olivat olemassa jo `2e6288f`:ssä. Ne eivät syntyneet Nordic UI -uudistuksesta.

| Vika | Toistettu käyttäytyminen ennen korjausta | Korjattu toiminta |
| --- | --- | --- |
| P2: Back/Forward ei palauttanut hakua | `?aihe=kahvi&budjetti=35#tulokset` → Rajaa lahjoja → retkeily → Back palautti kahvi-URL:n, mutta valinta ja kortit jäivät retkeilyyn. Myös jaettu lista jäi alkuperäiseen tilaan. | URL:n validoitu palautus päivittää suodattimet, tulokset, kierron, laajennetun määrän, jaetun listan ja navigaation valinnat. Historiaan ei lisätä tai korvata merkintöjä palautuksen aikana. |
| P2: kaksi välilehteä ylikirjoitti suosikkeja | A tallensi `ruoka-atlas`, sitten aiemmin avattu B tallensi `vaatteet-usva`. Tallennukseen jäi vain B:n valinta. | Yksittäinen lisäys tai poisto sovelletaan uusimpaan tallennettuun listaan. `storage`-tapahtuma päivittää toisen välilehden listan, laskurin ja painikkeet. |
| P2: viimeisen suosikin poisto kadotti näkyvän kohdistuksen | Tulososion Suosikit-ankkurin kautta listaan tullut käyttäjä poisti ainoan suosikin. Lista piilotettiin ja koodi yritti kohdistaa suljetun lisärajausosion `#gift-type`-kenttään. | Erikseen avattu tyhjä lista säilyy näkyvänä, ja kohdistus siirtyy sen otsikkoon. Muussa tapauksessa kohdistus siirtyy näkyvään tulosotsikkoon. |
| P2: puuttuva trade-katalogi kaatoi teinihaun | Ilman `tradeGiftOffers`-dataa `?saaja=teini&budjetti=35` aiheutti `TypeError: Cannot read properties of undefined (reading 'unavailableSince')`. | Puuttuvat shortlist-viitteet ohitetaan. Muut ideat säilyvät käytettävinä eikä tunnettujen tuotteiden tietoja tai suodatussääntöjä muuteta. |
| P2: sallittu lahjakorttiviesti tuotti 239 tulostettavaa riviä | 240-merkkinen `'A' + '\n'.repeat(238) + 'B'` säilyi esikatselussa 239 rivinä ja ylitti yhden A4-sivun tilan. | Esikatselu säilyttää yhden peräkkäisen tyhjän rivin ja enintään kahdeksan eksplisiittistä riviä. Myöhemmät rivinvaihdot muuttuvat välilyönneiksi. Kenttäarvo ja viestin sisältö säilyvät; tiivistämisestä ilmoitetaan tarvittaessa. |
| P3: Secret Santa hyväksyi näkymättömän osallistujan | `Aino\nEeli\n\u200b` käynnisti kolmen osallistujan arvonnan ja tuotti silmälle tyhjän vuoron/saajan. | Pelkistä välilyönneistä ja näkymättömistä Unicode-muotoilumerkeistä koostuvat rivit käsitellään tyhjinä. Näkyvien kansainvälisten nimien merkit säilyvät. |

Finderin uudet runtime-testit ajettiin myös alkuperäistä app-lähdettä vasten muistissa. Vanhan otsakkeen tekstisolmulle annettiin vastaava testiympäristön tuki, jotta ulkoasun DOM-ero ei aiheuttaisi vääriä epäonnistumisia.

| Uusi regressiotestisarja | Alkuperäinen versio ennen korjauksia | Korjattu versio |
| --- | ---: | ---: |
| Finder runtime | 3 läpi, **6 epäonnistui** | **9/9 läpi** |
| Secret Santa | 1 läpi, **3 epäonnistui** | **4/4 läpi** |
| Lahjakortti | 2 läpi, **3 epäonnistui** | **5/5 läpi** |

Finderin kuusi baseline-epäonnistumista koskivat Back/Forward-tilaa, paluuta alkuperäiseen satunnaiseen hakuun, jaetun listan historiaa, kahta välilehteä, viimeisen suosikin kohdistusta ja puuttuvaa trade-katalogia. Santa- ja voucher-lähteet varmistettiin ennen korjauksia tavutasolla samoiksi kuin `2e6288f`:ssä.

Täydet baseline-lokit QA-työtilassa:

- `/tmp/lahjaideaamo-tech-qa/runtime-baseline.txt`
- `/tmp/lahjaideaamo-tech-qa/santa-baseline.tap`
- `/tmp/lahjaideaamo-tech-qa/voucher-baseline.tap`

## 2. Automaattiset testit viimeisen integraation jälkeen

Komento: `npm test`. Tulos: **39 testiä, 39 läpi, 0 epäonnistumista**. Tämä ajo tehtiin lopullisen blogikuvaintegraation jälkeen.

| Tiedosto | Testejä | Tarkistettava toiminta |
| --- | ---: | --- |
| `scripts/blog.test.mjs` | 12 | Julkaisut, sisältöjen puhdistus, kanoniset linkit, päivämäärät, toimituksen uudelleenyritys ja artikkelin navigaatio. |
| `scripts/finder.test.mjs` | 9 | Saajat, kiinnostukset, budjetit, tarkat tyyppi-/tänään-rajaukset, tyhjän haun vaihtoehdot, ikärajaukset, kaupalliset kohteet ja poistuneen tuotteen tunnistettavuus. |
| `scripts/runtime.test.mjs` | 9 | Koko appin tapahtumapolut: Back/Forward, jaetut listat, kahden välilehden suosikit, tallennusvirheiden muistivara, näkyvä kohdistus, puuttuva katalogi, virheelliset URL-arvot, tyhjät tulokset ja kopioinnin varatoiminto. |
| `scripts/santa.test.mjs` | 4 | Näkymättömät rivit, 3–40 osallistujan rajat, kansainväliset nimet, duplikaatit sekä arvonnan paljastus/piilotus/palautus. |
| `scripts/voucher.test.mjs` | 5 | Tavallinen teksti, pitkät rivinvaihtosarjat, kahdeksan rivin käsittely, sisältöä säilyttävä esikatselu/`beforeprint` ja URL-esiasetukset. |
| **Yhteensä** | **39** | **Kaikki läpäisivät.** |

Lisäksi read-only VM-tarkastuksessa käytiin ennen korjauksia läpi 15 URL-/virhesyöte-/tuloslinkkitapausta, lisää/shuffle-toiminnot, tavallinen suosikkien pysyvyys, virheelliset tallennetut ID:t, tyhjän haun palautuminen, estetty tallennus ja estetty leikepöytä. Nämä peruspolut toimivat sekä alkuperäisessä että live-versiossa.

Laskurin 12 erillistä reunatapausta kattoivat senttijäännökset, `0,01 € / 1000`, maksimisumman, suomalaiset välilyöntierottimet sekä virheelliset desimaalit ja osallistujamäärät. Secret Santasta tarkistettiin 100 kokonaista kierrosta kolmella nimellä ja 100 kierrosta 40 nimellä: jokainen sai yhden eri saajan, kaikki saajat esiintyivät kerran ja piilotus tyhjensi vastaanottajan tekstin.

Node VM -testit ajavat varsinaisen sovelluksen tapahtumakäsittelijöitä pienessä DOM-/storage-/history-adapterissa. Ne eivät mallinna selaimen taittoa. `git diff --check` läpäisi ilman whitespace-virheitä.

## 3. Selaimessa varmennetut käyttäjäpolut

Root teki suorat CUA-kokeet rakennetussa paikallisessa esikatselussa `http://127.0.0.1:4173/`. Koneluettava havaintotiedosto:

**`/workspace/shared/lahjaideaamo-functional-qa.json`**

Tiedoston 14 nimettyä havaintoa kattavat seuraavat tilanteet:

| Polku | Havaittu tulos |
| --- | --- |
| Laajennettu kahvihaku → retkeily → Back → Forward | Kahvihaun **6 korttia** ja `maara=6` palautuivat Backilla; Forward palautti retkeilyn **4 korttia**. Valittu kiinnostus vastasi URL:ää molemmissa suunnissa. |
| Suosikit kahdessa välilehdessä | Molemmissa välilehdissä näkyivät samat kaksi tallennettua ideaa; ensimmäinen tallennus ei kadonnut toisen välilehden tallennukseen. |
| Viimeisen suosikin poisto | `activeId` oli `favorites-title`, lista pysyi näkyvänä ja tyhjän listan ohjeteksti näkyi. |
| Jaetun listan linkin avaus | `?ideat=kahvi-2#suosikit` palautti oikean tallennetun idean. |
| Santa: näkymätön nimi | Arvonta ei käynnistynyt kahdella näkyvällä nimellä ja U+200B-rivillä, vaan lomake näytti 3–40 osallistujan virheen. |
| Santa: kaikki kolme vuoroa | Aino → Noora, Eeli → Aino ja Noora → Eeli; jokainen saaja esiintyi kerran eikä kukaan saanut itseään. |
| `100 € / 3` | Näytetty jako oli `2 × 33,33 € ja 1 × 33,34 €`, yhteensä `100,00 €`. |
| Lahjakortin URL-esiasetus | Yhteinen retkipäivä -otsikko ja esiasetettu viesti näkyivät esikatselussa. |
| 240-merkkinen rivinvaihtotapaus | Kentän pituus pysyi 240 merkissä, esikatselussa näkyi `A`, yksi tyhjä rivi ja `B`, ja tiivistämisen huomio näkyi. |

Root varmisti saman CUA-ajon aikana lisäksi kopiointipainikkeen/UI-ilmoituksen, leikepöydän luennan ja negatiivisen laskurisumman virheilmoituksen. Nämä lisäaskeleet raportoitiin ajon yhteenvedossa; nykyisen JSON-tiedoston erilliset tietueet sisältävät jaetun linkin roundtripin ja positiivisen summan laskennan.

### Responsiivisuus ja näppäimistönavigaatio

Root teki lisäksi CUA-tarkistuksen 390 px ja 650 px iframe-kehyksissä. Pystysuuntaisen vierityspalkin jälkeen varsinaiset sisältöleveydet olivat 375 px ja 635 px.

| Sivu / kehys | `html.scrollWidth` | `html.clientWidth` | Havainto |
| --- | ---: | ---: | --- |
| Etusivu, 390 px kehys | 375 px | 375 px | Ei vaakaylivuotoa. |
| Etusivu, 650 px kehys | 635 px | 635 px | Ei vaakaylivuotoa. |
| Lahjaoppaiden katalogi, 390 px kehys | 375 px | 375 px | Ei vaakaylivuotoa navigoinnin jälkeen. |

Fontit, otsikoiden rivitys ja hero nähtiin kuvakaappauksessa. 650 px kehyksessä herokuvan näytetty leveys oli **286,5 px**, ja selain valitsi **600 px small-version** srcsetistä.

390 px kehyksessä valikon Enter avasi valikon, Escape sulki sen ja Lahjaoppaat-linkin Enter navigoi katalogiin. Tarkastelussa näkyneet konsolivirheet olivat `chrome-extension://`-alkuisesta selaintyökalun laajennuksesta, eivät sivuston URL:ista.

Nämä ovat selaimen iframe-kehyksissä tehtyjä mittauksia ja näppäimistökokeita, **eivät fyysisen mobiililaitteen testejä**.

## 4. Tuotantosivuston linkki-, ankkuri- ja asset-QA

Täysi staattinen tarkistus tehtiin **87 tuotanto-HTML-sivulle** ennen viimeistä blogikuvien JPG→WebP-URL-muunnosta. Viimeinen muutos koski vain kuvakohteita, joten koko linkkicrawlia ei toistettu; muuttuneet kuvaviitteet tarkistettiin erikseen luvussa 5.

Väliaikainen `dist/site/technical-qa.html` on responsiivisuuden iframe-testisivu. Sitä **ei laskettu tuotantosivuihin** eikä tuloksiin.

| Tarkistus | Tulos |
| --- | ---: |
| Tuotanto-HTML-sivut | 87 |
| Sisäiset navigaatiolinkit | 4 943 |
| HTML-fragmenttiin osoittavat linkit | 2 816 |
| Puuttuvat sisäiset sivu-/tiedostokohteet | **0** |
| Puuttuvat hash-ankkurit | **0** |
| Duplikaatti-ID:t | **0** |
| Dynaamiset kortti- ja suosikkimediaesitykset | 838 eli 419 ideaa kahdessa esitysmuodossa |
| Tarkistetut yksilölliset paikalliset assetit | 157 |
| Onnistuneesti dekoodatut rasterikuvat | 140 |
| Srcset-attribuutit | 209 |
| Srcset-kandidaatit, joiden todellinen leveys tarkistettiin | 421 |
| Puuttuvat assetit tai virheelliset srcset-deskriptorit | **0** |

Suhteelliset ja oman sivuston absoluuttiset linkit ratkaistiin todellisiin kohteisiinsa. URL-koodatut fragmentit purettiin ja generoidut blogisivut huomioitiin. Ulkoisia kauppasivuja ei käsitelty sisäisinä linkkeinä.

Kaikkien 421 srcset-kandidaatin `w`-arvo vastasi kuvatiedoston todellista pikselileveyttä. Yhteiset `kattaus.css`, `ilme.css`, `home-navigation.js` ja Manrope-fontin preload olivat kukin kerran sivua kohden. `nordic-editorial.css` oli tarkoituksella jätetty pois etusivulta ja mukana muilla sivuilla.

## 5. Kohdistettu tarkistus viimeisen blogikuvaintegraation jälkeen

Lopullisesta buildista löytyi odotetusti **21 uutta `<img>`-viittausta 11 WebP-tiedostoon**. Kaikki tiedostot löytyvät dististä, dekoodautuvat ja vastaavat tavutasolla lähdetiedostoja. Hero- ja oppaiden sisältökuvien ilmoitetut mitat vastaavat niiden todellisia mittoja. Blogilistan 480×240-korttikuvat käyttävät tarkoituksellista näyttökuvasuhdetta.

| Kuva | Todellinen koko |
| --- | --- |
| `lehti-yllatyslippu.webp` | 1138 × 727 |
| `lehti-osuus.webp` | 1200 × 600 |
| `lehti-kutsu.webp` | 1200 × 600 |
| `lehti-ilta.webp` | 1200 × 600 |
| `lehti-rahatasku.webp` | 1200 × 600 |
| `lehti-puhe.webp` | 1200 × 600 |
| `lehti-kortti.webp` | 1200 × 600 |
| `lehti-joulukassit.webp` | 1200 × 600 |
| `lehti-joulun-vihjekortti.webp` | 1200 × 600 |
| `lehti-synttaribistro.webp` | 1200 × 600 |
| `lehti-kylakassi.webp` | 1200 × 600 |

Myös **12 alkuperäistä JPG-jakokuvaviittausta** osoittavat edelleen olemassa oleviin tiedostoihin. Muunnos ei rikkonut jakokuvien URL:eja. Kohdistettu tarkistus löysi **0 uutta regressiota**. Tuotantosivujen määrä pysyi 87:ssä, kun väliaikainen iframe-harness jätettiin pois.

## 6. Rajaukset ja jäljelle jäävät huomiot

- **Fyysistä puhelinta tai tulostinta ei käytetty.** Selaimen responsiivisuus-/esikatselukoe ei ole sama asia kuin fyysisen laitteen kosketus-, näppäimistö- tai ajurikäytöksen varmistus.
- **Kaikille Unicode-, fontti- ja tulostusasetusyhdistelmille ei anneta matemaattista yhden A4-sivun takuuta.** Kahdeksan eksplisiittisen rivin raja poistaa todistetun 239-rivisen tapauksen, mutta leveät merkit, pehmeä rivitys, varafontit ja käyttäjän skaalaus voivat edelleen kasvattaa korkeutta. Viestiä ei leikata, piiloteta tai lyhennetä sanoja poistamalla.
- Lahjakortin nykyiset merkkirajat ovat 48/48 nimille, 64 lahjalle ja 240 viestille. A4:n 18 mm sivumarginaalit jättävät 261 mm korkeutta; kortin paddingien ja reunojen jälkeen sisältötilaa on noin 238,9 mm pystysuunnassa.
- Leikepöytä- ja localStorage-estot käsitellään varatoiminnoilla. Tallentumattomien suosikkien säilyminen sivun uudelleenlatauksen yli ei ole mahdollista tallennuksen ollessa estetty, ja käyttäjälle kerrotaan tästä.
- Secret Santan kesken oleva kierros on edelleen vain muistissa. Sivun uudelleenlataus menettää kierroksen; tähän ei lisätty pysyvää henkilötietojen tallennusta.
- Tarkistus ei ollut ulkoisten kauppojen saatavuus-, toimitus- tai hintojen uudelleentarkistus eikä suorituskykylukujen raportti. Niitä ei päätellä toiminnallisten testien onnistumisesta.

Tämän QA-raportin kirjoittamisen yhteydessä ei ajettu uutta buildia eikä tehty commitia. Viimeinen testiajo ja kohdistettu kuvatarkistus käyttivät rootin valmiiksi rakentamaa lopullista outputia.
