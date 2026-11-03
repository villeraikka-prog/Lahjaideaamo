# Ilmaiskierrokset – Final QA link audit

**Tarkistettu:** 3.11.2026

**Tarkistustapa:** paikallinen HTTP-palvelin, staattisen HTML/CSS/JS:n jäsennys ja projektitestit. Selainta ei ohjattu eikä visuaalista QA:ta tehty.

## Yhteenveto

- Kaikki `tests/validate-sitemap.mjs`-tiedostossa luetellut 18 julkaistua reittiä palauttavat paikallisesti HTTP 200 ja oman sivunsa HTML:n. Canonical, title ja H1 vastaavat reittiä.
- 18 sivulta löytyi yhteensä 486 staattista ankkuria: 456 sisäistä ja 30 ulkoista linkkiesiintymää. Kaikki 456 sisäistä linkkiä palauttivat HTTP 200, kohteen sisältö ja canonical vastasivat odotettua sivua/resurssia, eikä fragmenttikohteita puuttunut.
- **Avoin löydös:** 36 näkyvää sisäistä linkkiä (kaksi kullakin 18 sivulla) vie `/pikakasinot/`-reitille. Ne tulevat jaetusta navigaatiosta/footerista. Reitti toimii paikallisesti ja sisältää oman sivunsa, joten kyse ei ole SPA-fallbackista tai rikkinäisestä linkistä. Se on kuitenkin keskeneräinen kokonaisuus, jota ei lasketa julkaistuihin reitteihin. Linkkien näkyvyys pitää ratkaista ennen kuin sivuston voi katsoa tältä osin valmiiksi.
- 13 uniikista ei-affiliate-ulkoisesta osoitteesta 12 vastasi HTTP 200 ilman uudelleenohjausta. Curacaon rekisterisivu aikakatkaistiin; sitä ei luokiteltu rikkinäiseksi.
- Neljän affiliate-linkin GET-tarkistukset tehtiin kerran kuten pyydettiin, mutta työkalun tuloste katosi ennen kuin vastaukset saatiin talteen. Niitä ei pyydetty uudelleen, joten redirect-ketjuja ja statuksia ei voida luotettavasti raportoida.
- Kaikki kuusi SlotsReachin iframe-dokumenttiosoitetta vastasivat HTTP 200. Tämä tarkisti vain embed-dokumentin HTTP-vastauksen; sivun JavaScriptiä ei ajettu eikä pelejä käynnistetty tai pelattu.
- Kaikki alla luetellut projektitestit läpäisivät. `git diff --check` ei löytänyt whitespace-virheitä; Git antoi vain LF/CRLF-rivinvaihtohuomautuksia.

## Sisäiset linkit

| Tarkistus | Tulos |
|---|---:|
| Julkaistuja reittejä | 18/18, HTTP 200 |
| Staattisia ankkureita | 486 |
| Sisäisiä linkkiesiintymiä | 456 |
| Sisäisiä linkkejä, joiden kohde vastasi | 456/456 |
| Rikkinäiset tai väärälle sivulle päätyvät linkit | 0 |
| Puuttuvat fragmenttikohteet | 0 |
| Tyhjät `href`-arvot | 0 |
| Duplikaatti-ID:t tai sisäkkäiset ankkurit | 0 |

18 julkaistua reittiä testattiin paikallisesti. Kaikki sivupolut palauttivat oman sisältönsä; resurssipoluissa ei havaittu etusivun HTML-fallbackia.

### Keskeneräisiin Pikakasinot-reitteihin osoittavat linkit

Jokaisella julkaistulla sivulla on kaksi linkkiä `/pikakasinot/`-sivulle, yhteensä 36. Linkit ovat näkyviä ja tulevat jaetusta navigaatiosta/footerista. `/pikakasinot/` vastaa paikallisesti HTTP 200 omalla sisällöllään ja canonicalillaan. Reitti ei kuitenkaan kuulu julkaistujen 18 reitin joukkoon. Testi `validate-pikakasinot.mjs` läpäisee ja vahvistaa, että tämä osio on toteutettu nykyiseen työpuuhun, mutta linkkien tarkoitettu julkaisutila jää ratkaistavaksi.

Julkaistuista sivuista ei löytynyt linkkejä `/kasinot/ninjacasino/`- tai `/kasinot/boostcasino/`-profiilireiteille.

## Affiliate-linkit

Kukin alla oleva URL sai yhden GET-tarkistusyrityksen. Tuloste ei ollut jälkikäteen noudettavissa. Koska tehtävä rajasi tarkistuksen yhteen pyyntöön per linkki, pyyntöjä ei toistettu.

| Kumppani | Lähtö-URL | Ensivastaus / redirect-ketju | Luokitus |
|---|---|---|---|
| Ninja Casino | `https://record.ncepartners.com/_cqXVmqhwaATE2r385jyHGGNd7ZgqdRLk/1` | Ei palautettavissa työkalutulosteesta | **INCOMPLETE** |
| Boost Casino | `https://record.ncepartners.com/_cqXVmqhwaASxlgijwzRoUWNd7ZgqdRLk/1` | Ei palautettavissa työkalutulosteesta | **INCOMPLETE** |
| BitKingz | `https://www.bitkingzmedia.com/amsnnfgzk` | Ei palautettavissa työkalutulosteesta | **INCOMPLETE** |
| Lucky Wins! | `https://playluckywins.com/jba908bb9` | Ei palautettavissa työkalutulosteesta | **INCOMPLETE** |

Status, redirect-kohteet ja lopullinen domain jäivät varmistamatta. Linkkien olemassaolo ja tarkka CTA-kohde tarkistettiin paikallisesta HTML:stä ja regressiotesteillä, mutta tätä ei pidä tulkita ulkoisen kohdesivun toimivuustestiksi. Affiliate-linkkien toimivuus on tämän auditoinnin keskeneräinen osa.

## Muut ulkoiset linkit

13 uniikkia ei-affiliate-osoitetta tarkistettiin GET-pyynnöllä, enintään 10 redirect-askelta ja 12 sekunnin aikakatkaisu:

| Kohde | Tulos |
|---|---|
| Curaçaon Gaming Control Board -infosivu | Aikakatkaisu, ei redirect-tulosta |
| Finlex, säädöskokoelman sivu | HTTP 200, ei redirectiä |
| UK Gambling Commission, RTP-opas | HTTP 200, ei redirectiä |
| Malta Gaming Authority, rekisteri | HTTP 200, ei redirectiä |
| Play’n GO, Book of Dead -opas | HTTP 200, ei redirectiä |
| Verohallinto, rahapelitulojen verotusohje | HTTP 200, ei redirectiä |
| Boost Casino, Razor Ways -sivu | HTTP 200, ei redirectiä |
| Boost Casino, ehdot | HTTP 200, ei redirectiä |
| Spinokkio, bonus-ehdot | HTTP 200, ei redirectiä |
| Pottila, bonus-ehdot | HTTP 200, ei redirectiä |
| BigWin, bonus-ehdot | HTTP 200, ei redirectiä |
| Pelikaani, bonus-ehdot | HTTP 200, ei redirectiä |
| Pelikioski, bonus-ehdot | HTTP 200, ei redirectiä |

**Luokitus:** 12 toimivaa HTTP-vastausta, yksi aikakatkaisu, nolla todistetusti rikkinäistä linkkiä. HTTP 200 vahvistaa resurssin vastaamisen, ei ulkoisen sisällön oikeellisuutta tai kampanjaehtojen ajantasaisuutta.

## Paikalliset resurssit

18 julkaistulta sivulta ja niiden CSS-tyyleistä löytyi 36 yksilöllistä paikallista resurssipolkua. Kaikki vastasivat HTTP 200 oikealla sisältötyypillä:

| Resurssityyppi | Määrä | Tulos |
|---|---:|---|
| CSS | 2 | Kaikki 200 |
| JavaScript | 4 | Kaikki 200 |
| SVG | 16 | Kaikki 200 |
| PNG | 8 | Kaikki 200 |
| JPEG | 4 | Kaikki 200 |
| WebP | 2 | Kaikki 200 |

Neljä julkisilla sivuilla käytettyä kumppanilogoa (Ninja, Boost, BitKingz ja Lucky Wins) latautuvat. Lucky Spins -logo on projektissa, mutta sitä ei käytetä julkisessa sivusisällössä. CSS:n paikalliset `url()`-resurssit tarkistettiin. Fonttitiedostoihin tai selaimen ajonaikaisesti pyytämiin resursseihin ei löytynyt erillisiä HTTP-pyyntöjä ilman selainajoa.

### Iframe-osoitteet

Kaikkien kuuden pelin SlotsReach Direct Embed -dokumenttiosoite vastasi HTTP 200 ja `text/html`-sisältötyypillä:

- Book of Dead — `book-of-dead-playn-go`
- Gonzo’s Quest — `gonzos-quest-netent`
- Sweet Bonanza — `sweet-bonanza-pragmatic-play`
- Gates of Olympus 2500 — `gates-of-olympus-2500-pragmatic-play`
- Big Bamboo 2 — `big-bamboo-2-push-gaming`
- Money Train 5 — `money-train-5-relax-gaming`

Pyyntö tarkisti embed-endpointin dokumenttivastauksen. Se ei ajanut iframe-sivun JavaScriptiä, tehnyt pelipalvelun token-POST-pyyntöä, käsitellyt ikävahvistusta tai todentanut pelattavuutta. Mitään salaisuutta tai token-parametria ei tulostettu raporttiin.

## HTML-rakenne

18 sivun staattinen rakennetarkistus ei löytänyt tyhjiä `href`-arvoja, puuttuvia `alt`-attribuutteja, duplikaatti-ID:itä, sisäkkäisiä ankkureita tai puuttuvia fragmenttikohteita. Osa kuvista käyttää tyhjää `alt`-tekstiä ja `aria-hidden="true"`-määritystä koristekuvina; se on tarkoituksenmukaista, kun viereinen sisältö välittää saman tiedon.

Nu HTML Checker -komentoa ei löytynyt paikallisesti. Julkiseen validaattoriin ei lähetetty projektin sivuja. Näin ollen raportti ei väitä Nu-validatorin hyväksyneen HTML:ää.

## Ajetut testit

| Komento | Tulos |
|---|---|
| `node tests/validate-sitemap.mjs` | PASS — 18 julkaistua + 3 keskeneräistä Pikakasinot-reittiä, ei duplikaatteja |
| `node tests/validate-demo-games.mjs` | PASS — lista, kuusi sivua, lazy iframe-osoitteet, navigaatio ja resurssit |
| `node tests/validate-affiliate-rendering.mjs` | PASS — 18 vanhaa CTA-kohdetta ja renderöinti ennallaan, linkit pois päältä |
| `node tests/validate-partners.mjs` | PASS — kumppaniprofiilit, tarjoukset, CTA:t ja vanhat CTA:t |
| `node tests/validate-offer-model.mjs` | PASS — 19 tarjousriviä ja 18 vanhaa CTA-ankkuria |
| `node tests/validate-offers.mjs` | PASS |
| `node tests/validate-beta-product.mjs` | PASS |
| `node tests/validate-pikakasinot.mjs` | PASS — 3 reittiä ja kumppaniasetukset |
| `node --check` — `app.js`, `scripts/render-offers.mjs`, `data/demo-games.js`, kaikki `tests/*.mjs` | PASS |
| `git diff --check` | PASS — vain Gitin LF/CRLF-huomautuksia |

## Rajoitukset ja avoimet asiat

- Visuaalista desktop- tai mobiili-QA:ta ei tehty; selainohjausta ei yritetty uudelleen eikä selainautomaatiota asennettu.
- Affiliate-linkkien neljän GET-pyynnön tulokset eivät tallentuneet. Linkkejä ei pyydetty uudelleen, joten ulkoisten kohteiden redirectit ovat **INCOMPLETE**.
- Curaçaon tietolähteen HTTP-tarkistus aikakatkaistiin.
- 36 julkaistulta sivulta näkyvää `/pikakasinot/`-linkkiä vaativat omistajan julkaisutilapäätöksen. Niitä ei muutettu tämän auditoinnin yhteydessä.
- Iframe-dokumentit vastasivat HTTP 200, mutta demopelien selaimessa käynnistymistä tai pelattavuutta ei tässä auditoinnissa todennettu.

## Työpuu ja julkaisu

Tämä auditointi lisäsi vain tämän raporttitiedoston. Aiemmat muutokset ja tiedostot säilytettiin. Affiliate-linkkejä, tarjousdataa, Pikakasinot-sivuja tai sitemapia ei muutettu. Mitään ei stageattu, commitoitu, pushettu tai deployattu.

Alkuperäisen auditoinnin hetkellä julkaisuvalmiutta ei luokiteltu valmiiksi: visuaalinen QA oli tekemättä, affiliate-redirect-tulokset puuttuivat ja Pikakasinot-linkit olivat näkyvissä. Tämän raportin lopussa on korjauksen jälkeinen tila.

## Pikakasinot-linkkien poistaminen julkaistusta navigaatiosta

### Alkuperäisen löydöksen täsmennys

Alkuperäinen auditointi löysi oikein yhteensä 36 näkyvää linkkiä `/pikakasinot/`-reitille, mutta niiden sijaintijakauma oli siinä kuvattu liian yleisesti. Ennen korjausta tehty kaikkien 18 julkaistun sivun tarkastus vahvisti tarkan jakauman:

| Sijainti | Teksti | Määrä |
|---|---|---:|
| Päävalikko (`nav.site-nav`, sama HTML myös mobiilivalikon sisältönä) | `Pikakasinot` | 18 |
| Footer (`nav.footer-links`) | `Pikakasinot` | 17 |
| Kasinobonukset-sivun pääsisältö | `Katso Ninja Casinon ja Boost Casinon vertailu →` | 1 |
| **Yhteensä** |  | **36** |

Kaikkien href oli täsmälleen `/pikakasinot/`. Kasinobonukset-sivun footerissa ei ollut tätä linkkiä; sillä sivulla kolmas esiintymä oli edellä mainittu sisältölinkki. Mobiilivalikko ei ollut erillinen lähde: se käyttää päävalikon samaa `nav[data-nav]`-elementtiä. Muut 17 footer-esiintymää olivat julkaistujen sivujen staattisissa HTML-tiedostoissa.

Linkit eivät syntyneet JavaScriptillä eikä `scripts/render-offers.mjs`-generaattori lisännyt niitä. Kyse oli 18 staattiseen HTML-sivuun kopioiduista navigaatio- ja footer-ankkureista sekä yhdestä Kasinobonukset-sivun staattisesta tekstikappaleesta.

### Korjaus

Poistin 18 julkaistun sivun `site-nav`-päävalikosta Pikakasinot-ankkurin, 17 sivun footerista vastaavan ankkurin sekä Kasinobonukset-sivulta koko `bonus-pikakasino-crosslink`-kappaleen. Näin sivulle ei jäänyt orpoa selitystekstiä tai tyhjää linkkiriviä. Poistot tehtiin julkaistujen sivujen HTML-rakenteesta; CSS-piilotusta tai korvaavia URL-osoitteita ei käytetty.

Kasinobonukset-sivun paikallinen `validate-pikakasinot.mjs`-odotus muutettiin vastaamaan uutta rajausta: bonus-sivun ei enää pidä linkittää keskeneräiseen Pikakasinot-osioon. Kolmen keskeneräisen reitin sisältöä ei muutettu.

### Regressiosuojaus ja tiedostot

Julkaistujen reittien luettelo siirrettiin yhteiseen `tests/published-routes.mjs`-määrittelyyn, jota käyttävät sekä sitemap-testi että uusi navigaatiotesti. Ennen muutoksia tallennettu navigaatio/footer-baseline varmistaa, että kaikki muut julkaistut valikkolinkit, järjestys, luokat ja aktiivisuustiedot säilyvät. Uusi `tests/validate-published-navigation.mjs` normalisoi suhteelliset, absoluuttiset, kyselyparametrilliset, kauttaviivalliset ja URL-koodatut reitit, mutta jättää ulkoiset affiliate-domainit erilleen.

Muutetut julkaistut HTML-sivut:

- `index.html`
- `kasinobonukset/index.html`
- `artikkelit/index.html`
- `artikkelit/bonusraha-ilmaiskierrokset-ja-kateinen/index.html`
- `artikkelit/mita-tarkoittaa-kierratysvaatimus/index.html`
- `artikkelit/miksi-100-ilmaiskierrosta-ei-ole-aina-parempi-kuin-20/index.html`
- `artikkelit/talletusbonus-miten-se-toimii-kaytannossa/index.html`
- `artikkelit/kasinobonuksen-maksimivoitto/index.html`
- `artikkelit/ilmaiskierrosten-voitot/index.html`
- `artikkelit/mita-rtp-palautusprosentti-tarkoittaa/index.html`
- `artikkelit/mita-volatiliteetti-tarkoittaa-kolikkopeleissa/index.html`
- `demopelit/index.html`
- `demopelit/book-of-dead/index.html`
- `demopelit/gonzos-quest/index.html`
- `demopelit/sweet-bonanza/index.html`
- `demopelit/gates-of-olympus-2500/index.html`
- `demopelit/big-bamboo-2/index.html`
- `demopelit/money-train-5/index.html`

Lisäksi muutettiin tai lisättiin:

- `tests/published-routes.mjs` — yhteinen 18 julkaistun ja kolmen keskeneräisen reitin määrittely.
- `tests/validate-sitemap.mjs` — käyttää yhteistä reittilähdettä; sitemap-tarkistuksen odotukset pysyivät 18 + 3.
- `tests/fixtures/published-navigation-baseline.json` — ennen korjausta tallennettu navigaatio/footer-vertailupohja.
- `tests/validate-published-navigation.mjs` — tarkistaa kaikki 18 sivua, ettei linkkejä keskeneräisiin reitteihin ole ja muut valikkolinkit vastaavat baselinea.
- `tests/validate-pikakasinot.mjs` — bonus-sivun linkkioletus päivitetty.
- Tämä raportti.

`app.js`, `scripts/render-offers.mjs`, kumppanidata, tarjousdata ja kumppanikorttien CTA:t eivät muuttuneet tässä korjauksessa.

### Jälkitarkastus

- Poistettuja näkyviä linkkiesiintymiä: **36** (35 ankkuria ja yksi linkin sisältänyt kappale).
- Jäljellä olevia näkyviä linkkejä kolmeen keskeneräiseen reittiin 18 julkaistulla sivulla: **0**.
- Julkaistujen sivujen staattisia ankkureita nyt: **450**, joista sisäisiä **420** ja ulkoisia **30**.
- Kaikkien 18 reitin paikallinen HTTP-tarkistus: **18/18 HTTP 200**, oikea title, H1 ja canonical.
- Linkkitarkistus: **420/420 sisäistä linkkiesiintymää** vastasi HTTP 200; puuttuvia fragmentteja tai väärälle julkaistulle sivulle päätyviä linkkejä ei löytynyt.
- Paikalliset CSS-, JavaScript-, kuva- ja muut kerätyt resurssit: **37 yksilöllistä polkua**, kaikki HTTP 200; neljä käytössä olevaa kumppanilogoa latautui.
- Ninja- ja Boost-kumppanikorttien ulkoiset affiliate-CTA:t säilyivät normaaleina `<a href>`-elementteinä täsmälleen aiemmilla href-arvoilla. Partneri- ja affiliate-renderöinnin testit vahvistivat myös muiden kumppanien sekä 18 alkuperäisen CTA:n säilymisen.
- `node tests/validate-sitemap.mjs` vahvisti yhä **21 sitemap-URL:ia** (18 julkaistua + 3 keskeneräistä). Sitemap-tiedostoa ei muutettu.
- `node tests/validate-pikakasinot.mjs` läpäisi: keskeneräiset kolme reittiä, niiden tiedostot ja neljä inaktiivista CTA:ta säilyivät.
- Kaikki vaaditut navigaatio-, sitemap-, demopeli-, affiliate-, partneri-, tarjousmalli-, tarjousdata-, Beta- ja Pikakasinot-testit läpäisivät. `git diff --check` on puhdas.

Pikakasinot-sivua tai kahta kasinoprofiilia ei muokattu. Ninja-, Boost-, BitKingz- tai Lucky Wins -affiliate-linkkejä ei muutettu. Työtä ei stageattu, commitoitu, pushettu tai deployattu.
