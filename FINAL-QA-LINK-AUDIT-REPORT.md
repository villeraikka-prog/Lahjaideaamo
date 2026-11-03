# Ilmaiskierrokset – Final QA link audit

**Tarkistettu:** 3.11.2026

**Nykyinen QA-luokitus: READY FOR RELEASE BRANCH PUSH** — tämä ei ole tuotantojulkaisun hyväksyntä.

**Nykyinen tarkistus:** release candidate -haara perustuu paikalliseen `origin/main`-viitteeseen ja on siitä kaksi commitia edellä; `origin/main` on nykyisen HEADin kanta. Käyttäjä on tarkistanut paikallisen sivuston visuaalisen toiminnan. Selainpohjaista QA:ta ei tehty tässä työssä.

## Yhteenveto

- Kaikki 18 julkaistua reittiä ja niiden sisältö on tarkistettu; julkaistujen sivujen 420/420 sisäistä linkkiä toimivat. Pikakasinot-linkit on poistettu julkaistujen sivujen navigaatiosta ja footerista.
- 13 muusta ulkoisesta URL:sta 12 vastasi aiemmassa GET-tarkistuksessa HTTP 200; Curaçaon rekisterisivun tarkistus aikakatkaistiin. Aiemmat vastaukset eivät ole tässä tehtävässä uudelleen tarkistettuja.
- Automaattisessa affiliate-GET-tarkistuksessa Ninja ja Boost palauttivat kohdesivulta HTTP 403, BitKingzin redirect-kohde aikakatkaistiin ja Lucky Wins ohjasi HTTP 200 -sivulle. Käyttäjä on tämän jälkeen avannut ja vahvistanut kaikkien neljän kohdesivun toimivuuden; manuaalinen näyttö on eritelty automaattisista tuloksista jäljempänä.
- Kuuden SlotsReach-upotuksen dokumenttivastaukset palauttivat HTTP 200. Pelattavuutta ei vahvistettu automaattisesti.
- Kaikki kahdeksan projektitestiä, 16 JavaScript/MJS-syntaksitarkistusta ja `git diff --check` läpäisivät. Käyttäjä on lisäksi vahvistanut paikallisen sivuston visuaalisen toiminnan.
- Julkaisuaihio on valmis **release branchin pushia varten**, ei tuotantodeployn hyväksynnäksi. Curacaon rekisterisivun aikakatkaisu on vähäinen avoin havainto, joka ei estä affiliate-kumppanikorttien toimintaa.

## Alkuperäisen auditoinnin sisäiset linkit (ennen navigaation siivousta)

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

### Historiallinen havainto: Pikakasinot-reitit ennen navigaation siivousta

Jokaisella julkaistulla sivulla on kaksi linkkiä `/pikakasinot/`-sivulle, yhteensä 36. Linkit ovat näkyviä ja tulevat jaetusta navigaatiosta/footerista. `/pikakasinot/` vastaa paikallisesti HTTP 200 omalla sisällöllään ja canonicalillaan. Reitti ei kuitenkaan kuulu julkaistujen 18 reitin joukkoon. Testi `validate-pikakasinot.mjs` läpäisee ja vahvistaa, että tämä osio on toteutettu nykyiseen työpuuhun, mutta linkkien tarkoitettu julkaisutila jää ratkaistavaksi.

Julkaistuista sivuista ei löytynyt linkkejä `/kasinot/ninjacasino/`- tai `/kasinot/boostcasino/`-profiilireiteille.

## Aiempi affiliate-linkkitarkistus (tulokset eivät tuolloin tallentuneet)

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

## Aiemmin ajetut testit (kehitystyöpuun aiempi tila)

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

## Affiliate-linkkien lopullinen tarkistus – 3.11.2026

Tarkistus tehtiin worktreessä `sidehustle2-release-candidate`, haarassa `release/affiliate-beta-candidate`, lähtöcommitin `e8fb128` päälle rakennetussa paikallisessa kandidaatissa. Käyttäjä on ilmoittanut hyväksyneensä sivuston visuaalisen toiminnan; tämä on käyttäjän tekemä hyväksyntä, eikä tässä tarkistuksessa tehty selainpohjaista visuaalista QA:ta.

Edellisessä auditoinnissa neljän affiliate-linkin GET-tulosteet eivät tallentuneet, joten niiden tuloksia ei toisteta raportissa faktana. Tässä tarkistuksessa tehdään yksi hallittu GET navigaatio kutakin affiliate-URL:ia kohti. Jokaisen pyynnön tulos kirjataan tähän raporttiin ennen seuraavan aloittamista. Vastauksen HTML:ää käytetään vain lopullisen sivun/esto- tai fallback-näkymän luokitteluun; kampanjan ehtoja ei päätellä URL:sta.

#### Ninja Casino

- Lähtö-URL: https://record.ncepartners.com/_cqXVmqhwaATE2r385jyHGGNd7ZgqdRLk/1
- Ensimmäinen HTTP-status: 301
- Redirectit: 1
- Lopullinen URL: https://www.ninjacasino.com/fi/?utm_source=affiliate&utm_medium=affiliate&utm_campaign=3227767&affiliate_id=3227767&campaign_id=3227767_1&Btag=aDPAqeNOu5zq64WAMh5uwWNd7ZgqdRLk&&
- Lopullinen domain: www.ninjacasino.com
- Lopullinen HTTP-status: 403
- Content-Type: text/html; charset=UTF-8
- Sivun otsikko / sisältöhavainto: Ninja Casino
- Sivuesto-/fallback-indikaattori: ei havaittu yleisillä merkeillä
- Odotettu kasinobrändi tunnistui lopullisesta URL:sta tai sivun sisällöstä: kyllä
- curl exit: 0
- Luokitus: **ESTETTY**

Redirect-vaiheet:
- Vaihe 1: HTTP 301; Location: https://www.ninjacasino.com/fi/?utm_source=affiliate&utm_medium=affiliate&utm_campaign=3227767&affiliate_id=3227767&campaign_id=3227767_1&Btag=aDPAqeNOu5zq64WAMh5uwWNd7ZgqdRLk&&
- Vaihe 2: HTTP 403; lopullinen vastaus
#### Boost Casino

- Lähtö-URL: https://record.ncepartners.com/_cqXVmqhwaASxlgijwzRoUWNd7ZgqdRLk/1
- Ensimmäinen HTTP-status: 301
- Redirectit: 1
- Lopullinen URL: https://www.boostcasino.com/fi/?utm_source=affiliate&utm_medium=affiliate&utm_campaign=3227767&affiliate_id=3227767&campaign_id=3227767_1&Btag=4kSQCoXHztJLXKqfKb5jy2Nd7ZgqdRLk&&
- Lopullinen domain: www.boostcasino.com
- Lopullinen HTTP-status: 403
- Content-Type: text/html; charset=UTF-8
- Sivun otsikko / sisältöhavainto: Boost Casino
- Sivuesto-/fallback-indikaattori: ei havaittu yleisillä merkeillä
- Odotettu kasinobrändi tunnistui lopullisesta URL:sta tai sivun sisällöstä: kyllä
- curl exit: 0
- Luokitus: **ESTETTY**

Redirect-vaiheet:
- Vaihe 1: HTTP 301; Location: https://www.boostcasino.com/fi/?utm_source=affiliate&utm_medium=affiliate&utm_campaign=3227767&affiliate_id=3227767&campaign_id=3227767_1&Btag=4kSQCoXHztJLXKqfKb5jy2Nd7ZgqdRLk&&
- Vaihe 2: HTTP 403; lopullinen vastaus
#### BitKingz

- Lähtö-URL: https://www.bitkingzmedia.com/amsnnfgzk
- Ensimmäinen HTTP-status: 302
- Redirectit: 1
- Lopullinen URL: ei saatu; viimeisin Location-osoite, johon pyynnön havaittiin etenevän: https://www.bitkingzredirect.com/?stag=251377_6aea224d9d7dc3419f997c65&sign-up=modal
- Viimeisin pyydetty domain: www.bitkingzredirect.com
- Lopullinen HTTP-status: ei saatu (viimeisin saatu vastaus lähtö-URL:sta oli 302)
- Viimeisimmän saadun 302-vastauksen Content-Type: text/html; charset=utf-8
- Sivun otsikko / sisältöhavainto: lopullista response bodya ei saatu
- Sivuesto-/fallback-sisältö: ei arvioitavissa ilman response bodya
- Kasinobrändin kohdesivua ei voitu vahvistaa; väli-URL:n domain sisältää BitKingz-nimen
- curl exit: 28
- Luokitus: **OHJAUTUU MUTTA KOHDE VAHVISTAMATTA**

Redirect-vaiheet:
- Vaihe 1: HTTP 302; Location: https://www.bitkingzredirect.com/?stag=251377_6aea224d9d7dc3419f997c65&sign-up=modal
- Virhe / rajoitus: curl exit 28 aikakatkaisun vuoksi; viimeiseksi saatiin HTTP 302 ja ohjaus bitkingzredirect.com-domainille, mutta lopullista vastausta tai sivun sisältöä ei saatu. Uusintapyyntöä ei tehty.

#### Lucky Wins!

- Lähtö-URL: https://playluckywins.com/jba908bb9
- Ensimmäinen HTTP-status: 302
- Redirectit: 1
- Lopullinen URL: https://luckywinsnow.com/?stag=4048_6aea229b9d7dc3419f99858f&sign-up=modal&tr_src=seo&tracking_link=http%3A%2F%2Fplayluckywins.com%2Fjba908bb9
- Lopullinen domain: luckywinsnow.com
- Lopullinen HTTP-status: 200
- Content-Type: text/html;charset=UTF-8
- Sivun otsikko / sisältöhavainto: LuckyWins Casino | Your Casino with the Best Winning
- Sivuesto-/fallback-indikaattori: ei havaittu yleisillä merkeillä
- Odotettu kasinobrändi tunnistui lopullisesta URL:sta tai sivun sisällöstä: kyllä
- curl exit: 0
- Luokitus: **TOIMIVA**

Redirect-vaiheet:
- Vaihe 1: HTTP 302; Location: https://luckywinsnow.com/?stag=4048_6aea229b9d7dc3419f99858f&sign-up=modal&tr_src=seo&tracking_link=http%3A%2F%2Fplayluckywins.com%2Fjba908bb9
- Vaihe 2: HTTP 200; lopullinen vastaus
### Curaçaon Gaming Control Board – uusi tarkistus

- Lähtö-URL: https://portal.gamingcontrolcuracao.org/page/info
- Ensimmäinen HTTP-status: ei HTTP-vastausta
- Redirectit: 0
- Lopullinen URL: https://portal.gamingcontrolcuracao.org/page/info
- Lopullinen domain: portal.gamingcontrolcuracao.org
- Lopullinen HTTP-status: 000
- Content-Type: ei saatu
- curl exit: 28
- Luokitus: **AIKAKATKAISU / VERKKOYHTEYSVIRHE**
- Virhe: curl exit 28, aikakatkaisu 15 sekunnin kokonaisrajalla

Redirect-vaiheet:

### Neljän affiliate-linkin yhteenveto

| Kumppani | Lähtö-URL | Ensimmäinen status | Redirectit | Lopullinen URL | Lopullinen status | Luokitus |
|---|---|---:|---:|---|---:|---|
| Ninja Casino | https://record.ncepartners.com/_cqXVmqhwaATE2r385jyHGGNd7ZgqdRLk/1 | 301 | 1 | https://www.ninjacasino.com/fi/?utm_source=affiliate&utm_medium=affiliate&utm_campaign=3227767&affiliate_id=3227767&campaign_id=3227767_1&Btag=aDPAqeNOu5zq64WAMh5uwWNd7ZgqdRLk&& | 403 | ESTETTY |
| Boost Casino | https://record.ncepartners.com/_cqXVmqhwaASxlgijwzRoUWNd7ZgqdRLk/1 | 301 | 1 | https://www.boostcasino.com/fi/?utm_source=affiliate&utm_medium=affiliate&utm_campaign=3227767&affiliate_id=3227767&campaign_id=3227767_1&Btag=4kSQCoXHztJLXKqfKb5jy2Nd7ZgqdRLk&& | 403 | ESTETTY |
| BitKingz | https://www.bitkingzmedia.com/amsnnfgzk | 302 | 1 | Ei lopullista vastausta; viimeisin Location https://www.bitkingzredirect.com/?stag=251377_6aea224d9d7dc3419f997c65&sign-up=modal | Ei saatu; aikakatkaisu | OHJAUTUU MUTTA KOHDE VAHVISTAMATTA |
| Lucky Wins! | https://playluckywins.com/jba908bb9 | 302 | 1 | https://luckywinsnow.com/?stag=4048_6aea229b9d7dc3419f99858f&sign-up=modal&tr_src=seo&tracking_link=http%3A%2F%2Fplayluckywins.com%2Fjba908bb9 | 200 | TOIMIVA |

Ninja- ja Boost-ohjaus päätyi odotetun kasinon domainiin, mutta lopullinen HTML-vastaus oli HTTP 403; näitä ei luokitella rikkinäisiksi. BitKingz ei edennyt viimeisestä 302-ohjauksesta vastaavaan lopulliseen sivuun. Lucky Wins ohjautui LuckyWins-brändillä vastaavaan sivuun eri domainissa; yksittäisen kampanjan sisältöä ei tästä päätellä. Mitään näistä linkeistä ei pyydetty uudelleen.

### Muut ulkoiset informaatio- ja lähdelinkit

Edellinen raportti dokumentoi 12 HTTP 200 -vastausta ilman redirectiä ja yhden Curacaon portaalin aikakatkaisun. Nykyisen julkaisuaihion ulkoisten ei-affiliate-linkkien inventaario vastaa näitä 13 kohdetta; 12 onnistunutta pyyntöä jätettiin pyytämättä uudelleen. Curacao-linkille tehtiin yksi uusi GET, joka aikakatkaistiin 15 sekunnissa ennen HTTP-vastausta.

| Kohde | URL | Tulos | Lähde / huomio |
|---|---|---|---|
| Curaçao Gaming Control Board | https://portal.gamingcontrolcuracao.org/page/info | Ei HTTP-vastausta; curl exit 28, timeout 15 s | Uusi yksi GET; ei redirectiä voitu todeta |
| Finlex | https://www.finlex.fi/fi/lainsaadanto/saadoskokoelma/2026/15 | HTTP 200, ei redirectiä | Aiempi tallennettu tulos |
| UK Gambling Commission, RTP-opas | https://www.gamblingcommission.gov.uk/public-and-players/guide/return-to-player-how-much-gaming-machines-payout | HTTP 200, ei redirectiä | Aiempi tallennettu tulos |
| Malta Gaming Authority, rekisteri | https://www.mga.org.mt/licensee-hub/licensee-register/ | HTTP 200, ei redirectiä | Aiempi tallennettu tulos |
| Play’n GO, Book of Dead -opas | https://www.playngo.com/post/a-complete-guide-on-how-to-play-book-of-dead | HTTP 200, ei redirectiä | Aiempi tallennettu tulos; demopelisivuilta ei löytynyt uusia valmistajalinkkejä |
| Verohallinto | https://www.vero.fi/syventavat-vero-ohjeet/kannanotot/209399/muualla-kuin-suomessa-tai-eueta-alueella-jarjestetyista-vedonlyonti-veikkaus--ja-raha-automaattipeleista-saatavien-tulojen-verotus-tuloverolain-mukaan/ | HTTP 200, ei redirectiä | Aiempi tallennettu tulos |
| Boost Casino, Razor Ways | https://www.boostcasino.com/slots/razor-ways | HTTP 200, ei redirectiä | Aiempi tallennettu tulos |
| Boost Casino, yleiset ehdot | https://www.boostcasino.com/terms | HTTP 200, ei redirectiä | Aiempi tallennettu tulos |
| Spinokkio, bonus-ehdot | https://spinokkio.com/fi/legality/bonus-terms | HTTP 200, ei redirectiä | Aiempi tallennettu tulos |
| Pottila, bonus-ehdot | https://pottila.com/en/legality/bonus-terms | HTTP 200, ei redirectiä | Aiempi tallennettu tulos |
| BigWin, bonus-ehdot | https://bigwin.com/fi/legality/bonus-terms | HTTP 200, ei redirectiä | Aiempi tallennettu tulos |
| Pelikaani, bonus-ehdot | https://pelikaani.com/fi/legality/bonus-terms | HTTP 200, ei redirectiä | Aiempi tallennettu tulos |
| Pelikioski, bonus-ehdot | https://pelikioski.com/fi/legal/bonus-terms | HTTP 200, ei redirectiä | Aiempi tallennettu tulos |

Ninja Casinon yleistä ehtolinkkiä ei löytynyt nykyisten 18 sivun näkyvistä ulkoisista linkeistä tai kumppanikorttien lähteistä; sitä ei voitu HTTP-testata. Boostin ehtosivu ja Razor Ways -sivu olivat jo aiemmin tarkistettuja. 12 aiempaa 200-tulosta vahvistavat vain, että URL vastasi tuolloin; eivät sisällön tai ehtojen ajantasaisuutta.

Muut valmiiksi olemassa olevat kaupalliset affiliate-CTA:t kuuluvat 18 vanhan CTA:n regressiotarkistukseen; niiden live-GETejä ei tehty tämän neljän kumppanin redirect-testin yhteydessä. Demopelien kuuden SlotsReach-embed-dokumentin aiempi HTTP 200 -tulos säilyy raportin iframe-osiossa; pelattavuutta ei tässä tehtävässä testattu.

## Paikallinen CTA- ja regressio-QA – 3.11.2026

- `node tests/validate-sitemap.mjs` — PASS: täsmälleen 18 julkaistua reittiä; ei keskeneräisiä Pikakasinot-reittejä tai duplikaatteja.
- `node tests/validate-demo-games.mjs` — PASS: demopelilistaus ja kuusi pelisivua, lazy iframe -osoitteet, navigaatio, sisäiset linkit ja paikalliset resurssit.
- `node tests/validate-published-navigation.mjs` — PASS: 18 sivua / 450 näkyvää ankkuria; keskeneräisiin reitteihin ei linkkejä, navigaatio/footer vastaavat baselinea.
- `node tests/validate-affiliate-rendering.mjs` — PASS: 18 vanhaa CTA-kohdetta, labelia ja attribuuttia säilyvät; renderöidyt CTA:t pysyvät toimivina ankkureina, vaikka testissä on lisätty pois-asetus.
- `node tests/validate-partners.mjs` — PASS: 5 partneritietuetta, 5 tarjousriviä ja neljän kumppanin täsmälliset referral-URL:t; staattinen ja ajonaikainen renderöinti täsmäävät.
- `node tests/validate-offer-model.mjs` — PASS: 19 tarjousriviä ja 18 vanhaa CTA-ankkuria.
- `node tests/validate-offers.mjs` — PASS: tarjousdata.
- `node tests/validate-beta-product.mjs` — PASS: beta-inventaario, demopelipilotti, ehtojen UI, CTA-renderöinti ja kaksi artikkelilinkkiä.
- `node --check` — PASS: kaikki 16 projektin `.js`- ja `.mjs`-tiedostoa.
- `git diff --check` — PASS.

Neljä kumppanikortin CTA:ta ovat tavallisia `<a href>`-linkkejä, eikä href ole tyhjä tai disabled. Lucky Winsillä on yksi yhteinen CTA kahdelle vaihtoehdolle. Partneritestit vahvistavat CTA-hrefien täsmällisen vastaavuuden kumppanidataan ja staattisen sekä `app.js`-renderöinnin yhtenevyyden. Datalähteissä ei ole sivustotason `commercialLinksEnabled`-kytkintä; testissä pois-asetuksen simulointi ei poista CTA:ita. Julkisten sivujen 18 vanhaa CTA:ta pysyvät regressiotestin mukaan ennallaan.

### Päätelmä

Automaattisen HTTP-tarkistuksen perusteella Lucky Wins vastasi kohdesivulla HTTP 200. Ninja ja Boost palauttivat HTTP 403, ja BitKingzin lopullinen vastaus aikakatkaistiin. Automaattisessa tarkistuksessa yhtäkään affiliate-URL:ia ei todettu rikkinäiseksi.

Ninja Casinon yleistä ehtolinkkiä ei löytynyt julkaisuaihion näkyvistä ulkoisista linkeistä, joten sitä ei testattu. Boostin yleiset ehdot ja Razor Ways -sivu on aiemmin testattu HTTP 200:lla. Muiden informatiivisten ulkoisten linkkien vanhat onnistuneet tulokset säilytettiin, eikä niitä pyydetty uudelleen. Curaçaon sivu aikakatkaistiin yhdellä sallitulla uudella pyynnöllä. Selainpohjaista visuaalista QA:ta ei tehty tässä tehtävässä.

Työpuussa muutettiin vain tätä QA-raporttia. Affiliate-URL:eja, tarjoustietoja, HTML/CSS-rakennetta tai sitemapia ei muutettu. Alkuperäistä työtilaa ei käytetty eikä muutettu. Mitään ei stageattu, commitoitu, pushettu tai deployattu.

## Manuaaliset vahvistukset ja lopullinen QA-luokitus – 3.11.2026

Käyttäjä avasi ja tarkisti itse kaikkien neljän affiliate-linkin kohdesivut ja vahvisti niiden avautuvan. Tämä on erillinen manuaalinen havainto; se ei muuta eikä korvaa yllä raportoituja automaattisia HTTP-statuksia. Manuaalisille tarkistuksille ei ole toimitettu HTTP-statuksia, redirect-ketjuja tai lopullisia URL-osoitteita, joten niitä ei raportoida.

| Kumppani | Automaattinen tarkistus | Manuaalinen tarkistus |
|---|---|---|
| Ninja Casino | HTTP 403 affiliate-ohjauksen jälkeen; loppuvastaus Ninja-domainista | Käyttäjä avannut ja vahvistanut kohdesivun |
| Boost Casino | HTTP 403 affiliate-ohjauksen jälkeen; loppuvastaus Boost-domainista | Käyttäjä avannut ja vahvistanut kohdesivun |
| BitKingz | 302-ohjaus; kohdevastaus aikakatkaistiin | Käyttäjä avannut ja vahvistanut kohdesivun |
| Lucky Wins! | 302 → HTTP 200 LuckyWins-brändin sivulta | Käyttäjä avannut ja vahvistanut kohdesivun |

### Lopullinen luokitus: READY FOR RELEASE BRANCH PUSH

Luokitus koskee release candidate -haaran pushia. Se ei ole tuotantodeployn hyväksyntä. Perusteet: release candidate on paikallisen tarkistuksen mukaan nykyisen `origin/main`-viitteen päällä; kaikki kahdeksan projektitestiä ja 16 JavaScript/MJS-syntaksitarkistusta läpäisivät; 18 julkaistua reittiä ja 420 sisäistä linkkiä on tarkistettu; julkaistujen sivujen Pikakasinot-linkit on poistettu; partnerikorttien ja kaikkien neljän referral-CTA:n data/renderöinti on varmennettu; käyttäjä vahvisti affiliate-kohdesivut ja paikallisen visuaalisen toiminnan.

Muut ulkoiset linkit pidetään erillään affiliate-kohteiden manuaalisesta tarkistuksesta: aiempi 12/13 HTTP 200 -tulos säilyy, ja Curaçaon rekisterisivun aikakatkaisu on vähäinen, kumppanikorttien toimintaan vaikuttamaton avoin havainto. Demopelien embed-endpointtien HTTP 200 ei ole pelattavuuden todiste.

Tuotantodeploy tehdään erillisen päätöksen jälkeen. Tässä työssä päivitettiin vain tämä QA-raportti; mitään ei stageattu, commitoitu, pushettu tai deployattu.
