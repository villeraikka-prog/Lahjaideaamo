# Kasvu- ja UX-erä 1: teinioppaat, kuvat ja tapahtumamittaus

Toteutuspäivä: 9.12.2026. Lähtökohta: tuotannon commit `dceb0c29a9d71ca4a286106efeb5586aa0acf45b` (PR 29).

## Toteutus

- Yleisen teinioppaan alkuun neljä nykyisestä aineistosta valittua lahjaa: POSCA-maalitussit, Minecraft-juliste, LEGO Creator -astronautti ja hohtominigolf kahdelle. Kuva, hinta, sopivuusperuste ja kauppatoiminto näkyvät yhdessä.
- Jouluteinioppaan alkuun astronautti, One Piece -pinssit, Hevoshullun määräaikainen lahjatilaus ja hohtominigolf. Alkuosan vanhat pikavalinnat korvattiin, kolmen tuotteen alempi toisto poistettiin ja aineettomat ideat tiivistettiin myöhemmäksi. Vanhat tuoteankkurit osoittavat samoihin lahjoihin niiden uudessa sijainnissa.
- Teinipoikaoppaan 13-vuotiaan aikuisille suunniteltu LEGO Ideas -nosto vaihtui Creator 31152 -astronauttiin (ikäsuositus 9+). 16-vuotiaan lasten mikrofoni vaihtui kahden pelaajan Escape Room Horror -peliin (16+). Sopivuus on pääkuvauksessa.
- Kaikissa kolmessa oppaassa kevyt, natiivi GET-lomake vie suoraan valitsimen tuloksiin. `saaja=teini`, valittu `budjetti`, `aihe` ja sallittu lähdeoppaan `opas` kulkevat mukana. Lomake toimii ilman JavaScriptiä.
- Kirjailtu kangaskassi ei enää osu sanan *kirja* kuvahakuun. Korvakorujen riipuskuva korvattiin selvästi merkityllä korvakoruesimerkillä; sitä ei väitetä linkitetyn Terra Mini -mallin tuotekuvaksi.
- Neljälle raskaalle opaskuvalle ja 14 suoralle valitsinkuvalle tehtiin yhteiset responsiiviset toimituskoot. Sama manifesti palvelee valitsinta, suosikkeja, jaettuja listoja ja oppaiden buildia. Aiemmat viisi responsiivista kuvamääritystä säilyvät.
- Rajattu tapahtumamittaus käyttää nykyisen Cloudflare Workerin omaa vastaanotinta.

Nykyinen visuaalinen identiteetti, URL:t ja vanhat ankkurit säilyvät. Budjetin merkitystä, lahjojen järjestystä tai jaettujen hakulinkkien valintoja ei muutettu. Uusi enimmäisbudjettimalli, oppaiden suosikit ja lahjakortin suora PDF-vienti kuuluvat seuraaviin eriin.

Tuote- tai saatavuussivuja, affiliate-uudelleenohjauksia eikä feedejä avattu uudelleen. Kauppakohteet, hinnat ja kuvat perustuvat aiemmin kerättyyn aineistoon; alkuperäiset havaintopäivät säilyvät.

## Mitatut muutokset

Ensimmäisen mainoslinkin y-koordinaatti dokumentissa, sama selain ja näkymä ennen/jälkeen:

| Sivu | 390 × 844 ennen | 390 × 844 jälkeen | 1366 × 900 ennen | 1366 × 900 jälkeen |
|---|---:|---:|---:|---:|
| Lahja teinille | 2 223 px | 672 px | 1 378 px | 833 px |
| Joululahja teinille | 4 622 px | 672 px | 3 147 px | 858 px |
| Lahja teinipojalle | 2 324 px | 2 160 px | 1 947 px | 1 422 px |

Jouluteinioppaan dokumentti lyheni mobiilissa 17 150 → 15 248 px ja työpöydällä 11 207 → 9 548 px. Yleisen teinioppaan kokonaispituus kasvoi nostoista ja lomakkeesta, mutta ensimmäinen kokonainen lahjavaihtoehto ja kauppatoiminto mahtuvat nyt 390 × 844 -aloitusnäkymään.

Nämä ovat käyttöliittymän sijaintimittauksia, eivät havaittua konversio- tai hakuliikenteen kasvua.

### Kuvien tiedostokoot

| Kuvasarja | Alkuperäiset | 640 px versiot tai alkuperäinen leveys, jos pienempi | Muutos |
|---|---:|---:|---:|
| Neljä opaskuvaa | 3 882 518 B | 167 340 B | −95,69 % |
| 14 valitsinkuvaa | 6 503 292 B | 822 828 B | −87,35 % |
| Kaikki 18 | 10 385 810 B | 990 168 B | −90,47 % |

Kyse on kuvasarjojen summista, ei yhden sivulatauksen painosta. Selain valitsee `srcset`-/`sizes`-tietojen perusteella sopivan koon. Alkuperäiset säilyvät, kuvien mittasuhteet ja läpinäkyvyys säilyvät, eikä pieniä alkuperäisiä suurenneta.

Toistettava generointi: `python scripts/generate-responsive-images.py`. Valmiit kuvat ja manifesti ovat versionhallinnassa; tuotantobuild ei tarvitse Pythonia tai kuvien verkkohakua. `npm run check:images` listaa yli 250 000 tavun toimituskuvat. Tässä erässä tarkistettuja lähteitä oli 228 ja ylityksiä 0.

## Tapahtumamittaus ja sen lukeminen

Cloudflare Web Analytics ei tue omia tapahtumia. Vanha Vercel-Insights-skripti poistetaan jo nykyisessä Cloudflare-buildissa. Siksi oma vastaanotin on `POST /api/events` ja tallennus Cloudflare Workers Logs.

Mittaus ladataan vain etusivulle ja näihin kolmeen teinioppaaseen. Tapahtuman yhteiset kentät ovat `version`, `name`, `page` ja `surface`; muut sallitut kentät riippuvat toiminnosta.

| Tapahtuma | Merkitys |
|---|---|
| `gift_view` | Kortin nimi-/hinta-alueesta vähintään puolet näkyy 750 ms aktiivisessa välilehdessä. Sama lahja, sijoittelu ja hakurajaus kirjataan kerran sivulatausta kohden. |
| `affiliate_click` | Kortin mainoslinkkiä avataan. Kuva- ja tekstitoiminto kohdistuvat samaan lahjaan. Ei osoita ostosta. |
| `guide_finder_open` | Oppaan rajauslomake lähetetään. Mukana valittu budjetti ja kiinnostus. |
| `finder_results` | Tulokset muodostuvat. `matched_count` laskee varsinaiseen rajaukseen sopivat lahjat, `shown_count` ruudulle muodostetut kortit. `reason` erottaa latauksen, rajauksen, palautumisen, yllätyksen vaihdon ja lisätulokset. |
| `gift_save`, `gift_remove` | Suosikin tallentaminen tai poistaminen. |
| `favorites_share` | Suosikkilistan linkki kopioitiin onnistuneesti. |

Oppaan tunniste siirtyy URL:n `opas`-kentässä; vain kolme tunnettua tunnistetta hyväksytään `source_guide`-kenttään. Ei pysyviä käyttäjä- tai istuntotunnisteita. Käyttöä voi vertailla sivun ja lähtöoppaan mukaan, mutta kyse ei ole käyttäjäkohtaisesta ostopolkuanalyysistä. Rajauksen oletuslataus erotetaan aktiivisesta muutoksesta `reason`-kentällä.

Cloudflare-hallinnassa: **Workers & Pages → lahjaideaamo → Observability**. Etsi `lahjaideaamo_event` ja ryhmittele esimerkiksi `name`, `page`, `source_guide`, `idea_id` tai `placement`. `placement` erottaa alkupään nostot muusta oppaasta. Omien tapahtumien vastaanotto ei lisää niitä Web Analytics -näkymään.

Lokien nykyinen oletussäilytys on seitsemän päivää; tilin käyttörajat ja lokien näytteenotto vaikuttavat saatavuuteen. Tätä ei esitetä pysyvänä kuukausiraportointina. Lokikoontia tai tilin vastaanottamaa dataa ei ole varmennettu hallintanäkymästä. Tuotannon HTTP 204 -vastaus voi todentaa vastaanoton, mutta ei yksin pysyvää lokitallennusta.

### Datan rajaus

- Lähetyksessä `credentials: omit`, `referrerPolicy: no-referrer` ja `keepalive: true`. Mittaus ei pysäytä navigointia eikä odota ennen kauppaan siirtymistä.
- Ei evästeitä, uutta selaintallennusta, vierailijatunnisteita, lahjakorttitekstejä, nimikenttiä, kokonaisia URL:eja tai raakaa referreriä omassa tapahtumassa.
- DNT/GPC estävät omat tapahtumat. Valitsin toimii silti.
- Palvelin hyväksyy vain tunnetut tapahtumat, sivut, katalogin idea-ID:t, valmiit rajausarvot ja rajatut lukumäärät. Tuntemattomat kentät ja yli 2 048 tavun pyynnöt hylätään. Myös ilman `Content-Length`-otsaketta tulevan kehon koko rajataan.
- Sama origin vaaditaan. Pyynnön otsakkeita, raakaa sisältöä ja virheellisiä syötteitä ei kirjata.
- Workerin automaattiset invocation-lokit ja traces ovat pois käytöstä. Omat validoidut tapahtumat kirjataan rakenteisina. Cloudflare käsittelee yhteyden teknisiä tietoja palvelun toimittamiseksi.

## Tarkistus

- `node scripts/build.mjs --cloudflare` onnistuu.
- `npm test`: 128 hyväksyttyä testiä, ei epäonnistumisia. Mukana oikea Workers/HTMLRewriter-ajo vanhenevalle risteilytarjoukselle ja tapahtumareitille.
- 31 hyväksyttyä kohdennettua selaintarkistusta: 320/390/768/1366 px, vanhat ankkurit, canonical/H1, lomakkeet hiirellä ja näppäimistöllä, ilman JavaScriptiä toimiva GET, vanhat URL:t, suosikkien tallennus/jaettu lista, kuvat ja tapahtumat.
- Neljä determinististä vanhaa hakulinkkiä tuottivat täsmälleen samat lahja-ID:t ja nimet kuin ennen muutosta.
- Kaikki 56 talteen otettua selaintapahtumaa läpäisivät varsinaisen Worker-validaattorin. Kaikki seitsemän tapahtumanimeä katettiin. Piilossa oleva kortti ei saanut näyttökertaa, uudelleen vieritys ei monistanut sitä, ja suosikkilistalta poistamisen `surface` säilyi oikein.
- Ei selaimen JavaScript-virheitä, rikkoutuneita kuvia, paikallisten resurssien HTTP-virheitä tai vaakavieritystä tarkastetuissa näkymissä.

## Ensisijaiset tekniset lähteet

- [Cloudflare Web Analytics: omat tapahtumat ja FAQ](https://developers.cloudflare.com/web-analytics/faq/)
- [Cloudflare Workers Logs](https://developers.cloudflare.com/workers/observability/logs/workers-logs/)
- [Cloudflare Observability: säilytys ja hinnoittelu](https://developers.cloudflare.com/observability/pricing/)

Käytetyt skillit: frontend-design, ui-ux-pro-max, seo-audit, content-strategy, web-design-guidelines, performance ja webapp-testing.
