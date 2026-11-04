# UI- ja kielipolishin toteutusraportti

Päiväys: 4.11.2026

Haara: `main`

Lähtö-HEAD: `4a6f4357aaff55b034783beada4dc1c99d32993e`

## Toteutetut parannukset

### Etusivun pikatarjoukset ja toimintakehotteet

- Kaikki viisi pikatarjousriviä ovat nyt omia sivunsisäisiä linkkejä. Ne johtavat vastaaviin yksilöllisillä `id`-tunnisteilla merkittyihin tarjouskortteihin.
- Riveille lisättiin koko rivin kattava klikattava alue, hover-tila ja näkyvä näppäimistöfokus.
- Yleinen `Lunasta tarjous` muuttui nimetyksi toimintakehotteeksi, esimerkiksi `Katso tarjous: Spinokkio`. Kumppanikorttien `Tutustu kasinoon` kertoo nyt samalla tavalla, minkä kasinon tarjoukseen linkki vie. Vaihtoehtoiset CTA:t nimeävät sekä vaihtoehdon että kasinon.
- Päällekkäinen `Talletusvaatimus: Ei talletusta` -kohta poistettiin no-deposit-korteista, koska kortin `EI TALLETUSTA` -tunniste kertoo saman asian.

### Selkeämpi tarjouskieli

- Etusivun vertailuohje: `Valitse kasino ja katso sen talletukseton etu.` → `Valitse kasino ja katso, mitä saat ilman talletusta.` Lisäetujen erillisyys mainitaan edelleen.
- Etusivun talletusosion eyebrow lyheni muotoon `Talletusedut`; sen CTA on nyt `Katso talletukseen liittyvät tarjoukset`.
- UKK:n otsikko kertoo nyt aiheen (`Usein kysyttyä ilmaiskierroksista`) ja kysymys on `Tarkoittaako ilman talletusta myös kierrätysvapaata?`. Ensimmäinen vastaus erottaa 20 kierroksen talletuksettoman pääedun talletuksella saatavista lisäeduista. Kysymys 20 + 50 kierroksen erosta säilyi.
- Bonussivun ingressi ja osio-otsikko kertovat talletukseen liittyvistä eduista. Toistuva `KUMPPANITARJOUS`-merkki poistettiin; Ninja Casinon vedonlyöntibonusmerkki säilyi.
- Ninja-kortissa aiempi epäselvä `yhteensä`-muoto nimettiin `kierrätettäväksi summaksi`. Laskenta-arvoja ei muutettu.
- Boostin laskennallista yhteisarvoa kuvaava lause täsmentää, ettei 20 € ole taattu voitto. Summa perustuu nykyiseen tarjoustietoon (100 × 0,20 €); tarjousdataa ei muutettu.
- Artikkelikorttien kategoriat vastaavat nyt niiden kolmea ryhmäotsikkoa. Artikkelien runkotekstejä ei muutettu.

### Demopelit ja footer

- Kuuden demopelin omat ohjaimet ovat suomeksi: `Pelaa demoa`, `Koko näyttö` ja `Käynnistä peli painikkeesta`. Toistuva aloitusohje poistettiin, aloituksen lataustila näytetään vasta latauksen alkaessa ja uudelleenlatauksen painike on suomeksi.
- Virtuaalikrediittejä ja demotilaa koskevat ilmoitukset säilyivät. Ulkoisten iframe-pelien sisältöä, osoitteita tai käynnistyslogiikkaa ei muutettu.
- Footerin harhaanjohtava `Tietoa sivustosta` -linkki poistettiin, koska se johti kumppanuusilmoitukseen. `Kumppanuuslinkit` jäi selkeäksi nimeksi.
- Kumppanuusilmoituksen tekstikoko nostettiin 12 pikseliin ja tekstin väriä säädettiin luettavuuden parantamiseksi. Ilmoituksen sisältöä tai paikkaa ei muutettu.

SpinFeverin toimittama teksti `10x ilmaiskierroksia viiden päivän ajan` säilytettiin muuttamattomana, koska sen tarkkaa tulkintaa ei ole vahvistettu.

## Muutetut ja lisätyt tiedostot

Muutetut seuratut tiedostot (22):

- `app.js`
- `scripts/render-offers.mjs`
- `index.html`
- `kasinobonukset/index.html`
- `styles.css`
- `artikkelit/index.html`
- `data/articles.json`
- `demopelit/index.html`
- `demopelit/game.js`
- `demopelit/big-bamboo-2/index.html`
- `demopelit/book-of-dead/index.html`
- `demopelit/gates-of-olympus-2500/index.html`
- `demopelit/gonzos-quest/index.html`
- `demopelit/money-train-5/index.html`
- `demopelit/sweet-bonanza/index.html`
- `tests/fixtures/published-navigation-baseline.json`
- `tests/validate-affiliate-rendering.mjs`
- `tests/validate-content-presentation.mjs`
- `tests/validate-demo-games.mjs`
- `tests/validate-offer-model.mjs`
- `tests/validate-partners.mjs`
- `tests/validate-published-navigation.mjs`

Lisäksi tämä raportti on uusi tiedosto. Ennen tehtävää työpuussa ollut `UI-LANGUAGE-COMPETITIVE-RESEARCH-2026-11-04.md` säilyi koskemattomana.

## Säilytetyt tiedot

- `data/casinos.js` ja kasinoiden tarjousrekisterit eivät muuttuneet.
- Affiliate-URL-osoitteita, referral-parametreja, linkkien kohteita, `target`- tai `rel`-attribuutteja ei muutettu.
- Kaikki viisi no-deposit-tarjousta, Ninja/Boost-tarjousnostot, neljän kumppanin bonussivu ja kuuden demopelin reitit säilyivät.
- Sitemap, sivujen SEO-metatiedot, tarjoukset ja sivuston väripaletti/layout eivät muuttuneet.

## Validointi

- Kaikki 10 projektin `validate-*.mjs`-testisarjaa läpäisivät: sitemap, demopelit, affiliate-renderöinti, partnerit, offer model, offer data, beta product, content presentation, homepage images ja published navigation.
- `node --check` läpäisi kaikille 18 projektin JS/MJS-tiedostolle.
- `git diff --check` läpäisi. Git tulosti vain ympäristön rivinvaihtomuunnosta koskevia LF/CRLF-huomautuksia.
- Paikallisella HTTP-palvelimella kaikki sitemapin 18 reittiä palauttivat HTTP 200:n, sivukohtaisen title- ja H1-sisällön sekä reittiin täsmäävän canonical-polun.
- Etusivun ja bonussivun kaikki 16 kuvareferenssiä palauttivat HTTP 200:n oikealla `image/*`-sisältötyypillä.
- Selaimen aksessibiliteettipuusta varmistettiin viiden pikatarjouslinkin kohteet ja kaikki nimetyt CTA:t. Spinokkion pikalinkki aktivoitiin näppäimistöllä; URL:n hash vaihtui `#offer-spinokkio`-arvoon ja kohde löytyi.
- Desktopin 1440 × 1100 CSS-viewportissa kaksi pääkorttia olivat rinnakkain (581 px leveät, samalla rivillä), eikä vaakaylivuotoa ollut. Mobiilissa 390 × 844 kortit asettuivat allekkain (347 px leveät); dokumentin leveys oli 375 px eikä vaakaylivuotoa ollut. Mobiilinäkymä tarkistettiin kuvakaappauksesta.
- Selaimen konsolissa ei havaittu virheitä etusivulla tai bonussivulla.

1440 px -viewportin kuvan kaappaus rajautui in-app-selaimen näyttöalueeseen, joten työpöytäasettelun 1440 px -tulos vahvistettiin renderöidyn DOM:n mitoituksista. Työpöydän kokonaisnäkymä tarkistettiin myös selaimen oletusleveydellä.

## Git-tila

Työ on edelleen haarassa `main`, eikä muutoksia ole stageattu, commitoitu, pushattu tai deployattu. Ennen tätä tehtävää ollut tutkimusraportti säilyi erillisenä untracked-tiedostona.
