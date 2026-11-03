# Ilmaiskierrokset.fi – etusivun julkaisuvalmiuden QA

Päivä: 3.11.2026\
Tarkastettu työpuu: `main`\
Paikallinen preview: `http://localhost:8010/`

## Yhteenveto

Etusivu renderöityi desktopissa ja mobiilissa oikein. Hero, viisi talletuksetonta tarjouskorttia, talletusbonukset, kuusi UKK-vastausta, Hyvä tietää -osio, vastuullisen pelaamisen osio ja footer näkyivät ilman rikkoutunutta asettelua. Vaakasuoraa ylivuotoa tai selainkonsolin virheitä ei löytynyt.

Tässä QA-kierroksessa ei muokattu sivuston koodia tai tarjoustietoja. Ainoa tähän tehtävään lisätty projektitiedosto on tämä raportti. Kuvakaappaukset ovat käyttöjärjestelmän väliaikaisessa kansiossa projektin ulkopuolella.

## Visuaalinen tarkistus

| Näkymä | Viewport | Koko sivun kuva | Tulos |
|---|---:|---|---|
| Desktop | 1440 × 1000 px | `C:\Users\VilleRäikkä\AppData\Local\Temp\sidehustle2-homepage-qa\homepage-desktop-1440.jpg` (1440 × 3757 px) | PASS |
| Mobiili | 390 × 844 px | `C:\Users\VilleRäikkä\AppData\Local\Temp\sidehustle2-homepage-qa\homepage-mobile-390.jpg` (390 × 7237 px) | PASS |

### Desktop

- Hero-kuva latautui ja näkyi otsikon vieressä. Otsikko, lyhyt ingressi ja kumppanuuslinkki-ilmoitus eivät peittäneet kuvaa.
- Viisi pääkorttia olivat yhdellä rivillä, tarjoukset erottuivat lisäedusta ja CTA:t olivat selkeästi löydettävissä.
- OlyBet ja Coolbet näkyivät rinnakkain; Coolbetin kaksi vaihtoehtoa oli erotettu toisistaan.
- Kolmen kohdan yhteenvetokaista näkyi heron ja tarjousten välissä.
- UKK, Hyvä tietää, vastuullisen pelaamisen osio ja footer olivat luettavia ja omissa visuaalisissa osioissaan.
- Dokumentin `scrollWidth` oli 1440 px, sama kuin viewportin leveys.

### Mobiili

- Hero ja tarjouskortit asettuivat yhteen palstaan. Pääetu, talletusvaatimus ja CTA säilyivät luettavina.
- Talletusbonus- ja Coolbet-kortit pinoutuivat oikein. Pitkä UKK-vastaus listoineen rivittyi ilman päällekkäisyyksiä.
- Mobiilivalikko avautui ja sulkeutui. Footer-linkit pinoutuivat pystysuuntaan.
- Dokumentin `scrollWidth` oli 390 px, sama kuin viewportin leveys. Vaakavieritystä ei ollut.

### Vertailuopas ja UKK

Erillistä `Vertailuopas`-otsikkoa tai -elementtiä ei löydy nykyisestä `index.html`-tiedostosta. Vertailua palvelevat nyt kolmen kohdan yhteenvetokaista, tarjouskorttien pääedun ja lisäedun erottelu sekä UKK. Jos tarkoititte erillistä uutta opasosuutta, sitä ei ole tässä paikallisessa versiossa.

Kaikki kuusi UKK-kysymystä avattiin selaimessa. Vastaukset eivät leikkautuneet; pitkän ehtotarkistusvastauksen kolme luetelmakohtaa ja artikkelilinkki näkyivät siististi mobiilissa. Oletustilassa ensimmäinen vastaus on auki ja muut suljettuina.

## Kuvat ja fallback

Chromium latasi kuvat sekä 1440 px että 390 px leveydellä. Käytetyt `currentSrc`-polut sisälsivät hero-kuvan WebP-version sekä Spinokkion, BigWinin, Pelikaanin, Pelikioskin ja OlyBetin WebP-logoversiot. Pottilan PNG ja SpinFeverin JPG latautuivat alkuperäisinä.

Kaikki tarkistetut WebP-resurssit ja alkuperäiset fallback-kuvat palauttivat HTTP 200:n oikealla MIME-tyypillä. Kuville ei tullut selainpyyntövirheitä eikä rikkinäisen kuvan merkkejä. Hero käytti testatuissa DPR 1 -näkymissä `hero-slot-machine-384.webp`-tiedostoa. `hero-slot-machine-768.webp` on mukana suurempaa näyttötarkkuutta varten, mutta sitä ei valittu näissä DPR 1 -testeissä.

`<picture>`-elementtien WebP-lähteen alla on alkuperäinen PNG/JPG `<img src>`-fallback. Alkuperäiset tiedostot ovat tallella ja niiden osoitteet palauttivat 200:n. WebP:tä tukematonta selainta ei emuloitu; fallbackin toiminta on varmistettu rakenteesta ja fallback-tiedostojen saatavuudesta. Hero-PNG-fallback on noin 1,99 MB, joten WebP:tä tukemattomissa selaimissa kuorma on edelleen suuri.

Paikallisen Chromium-testin konsolivirheet: 0. Epäonnistuneet resurssipyynnöt: 0.

## CTA- ja affiliate-linkit

Kaikki yhdeksän etusivun CTA-osoitetta luettiin renderöidystä DOMista. `app.js` ja `data/casinos.js` eivät ole muuttuneet; `node tests/validate-offers.mjs` läpäisi. Linkkejä ei avattu, joten tarkistus koskee koodissa olevia kohdeosoitteita.

- Spinokkio — `https://4pk.me/s?ref=nrvgkh9`
- Pottila — `https://4pk.me/o?ref=zxrbx2b`
- BigWin — `https://4pk.me/b?ref=58a5dde`
- Pelikaani — `https://4pk.me/e?ref=5rmy4cj`
- Pelikioski — `https://4pk.me/p?ref=m0m0gjw`
- SpinFever — `https://spinfever.live/?ref_code=WGrcu890Ke`
- OlyBet — `https://www.olybet.eu/register?ref=48d587c28a947467a47e69b28370fbadd6c10364`
- Coolbet, vaihtoehdot 1 ja 2 — `https://coolbet.com/fi/refer?code=bjlMEC-L`

## Havainnot ja jäljellä olevat asiat

1. **P2 – Coolbetin logo puuttuu.** Etusivun Coolbet-kortissa näkyy kirjaimellinen C-fallback, koska `assets/logos/`-hakemistossa ei ole Coolbetin virallista logoa. Kortti ja CTA ovat muuten ehjät. Korjaus edellyttää virallista logoassetia; sitä ei luotu eikä haettu tässä QA:ssa.
2. **P2 – vertailuopas ei ole nimetty omaksi osiokseen.** Nykyinen tiivis vertailutieto on yhteenvetokaistassa ja UKK:ssa. Tämä ei riko käyttöliittymää, mutta erillistä opasosuutta ei pidä olettaa julkaisuun kuuluvaksi.
3. **Ei WebP-fallback-tukea emuloivaa testiä.** Fallback-HTML ja kaikki alkuperäiset tiedostot tarkistettiin, mutta selain ilman WebP-tukea ei ollut käytettävissä.
4. **Pikakasino-linkit ovat paikallisessa näkymässä.** Navigaatio ja footer näyttävät Pikakasinot-linkin, ja muutamissa sivuissa sekä sitemapissa on keskeneräiseen Pikakasinot-osioon liittyviä muutoksia. Ne pitää jättää pois etusivun erillisestä julkaisusta.

## Git-työpuu ja muutosten luokittelu

Työpuu oli tarkistuksessa haarassa `main...origin/main`. Nykytila on 20 muokattua seurattua tiedostoa ja 28 uutta tiedostoa (laskettu tiedostotasolla; `git status` niputtaa kaksi uutta hakemistoa), ilman poistettuja tai staged-tiedostoja. Ennen tämän raportin lisäämistä uusia tiedostoja oli 27. Muita muutoksia ei palautettu tai ylikirjoitettu.

| Luokka | Nykyiset muutokset | Julkaisusuositus |
|---|---|---|
| Etusivun sisältö | `index.html`: tiivis UKK-intro ja kuusi nykyistä kysymystä/vastausta; `styles.css`: FAQ:n luettavuus- ja välistystyylit | Ota etusivun sisältö- ja tyylimuutokset mukaan |
| Suorituskyky ja saavutettavuus | `index.html`: hero-/logokuvien WebP-`picture`-lähteet, kuvan mitat, alapuolisten kuvien lazy loading, vastuullisuuspisteiden semanttinen lista ja meta-elementin siistintä; `styles.css`: kontrastia parantavat väriarvot ja listan tyyli; seitsemän WebP-tiedostoa | Ota mukaan; valitse CSS:stä vain etusivun säännöt |
| Pikakasino-navigaatio ja footer | Pikakasinot-linkit `index.html`-tiedostossa, `kasinobonukset/index.html`-tiedostossa, yhdeksässä `artikkelit/`-HTML-tiedostossa sekä seitsemässä `demopelit/`-HTML-tiedostossa. `styles.css` sisältää myös `.bonus-pikakasino-crosslink`-säännön ja bonus-sivulla on vastaava linkki. | Jätä pois etusivun erillisestä julkaisusta |
| Pikakasinoiden indeksointi ja toteutus | `sitemap.xml` lisää `/pikakasinot/`, `/kasinot/ninjacasino/` ja `/kasinot/boostcasino/`; uudet tiedostot `data/affiliate-destinations.js`, `kasinot/boostcasino/index.html`, `kasinot/ninjacasino/index.html`, `pikakasinot/affiliate-ctas.js`, `pikakasinot/index.html`, `pikakasinot/pikakasinot.css`, `tests/validate-pikakasinot.mjs` | Jätä pois, kunnes osio on valmis |
| Muut dokumentit | `FINNISH-BACKLINK-DEEP-DIVE-2.md`, `FINNISH-BACKLINK-OPPORTUNITIES.md`, `PRODUCTION-LOCAL-CONTENT-DIFF.md`, `PRODUCTION-ROUTE-DIAGNOSTIC.md`, `SEO-CRAWLABILITY-AUDIT.md`, `SEO-DEEP-DIVE-2.md`, `SEO-DEEP-DIVE-LOG-2.md`, `SEO-GROWTH-AUDIT.md`, `SEO-GROWTH-RESEARCH.md`, `SEO-IMPLEMENTATION-PLAN-2.md`, `SEO-IMPLEMENTATION-ROADMAP.md`, `SEO-RESEARCH-LOG.md`, `HOMEPAGE-PERFORMANCE-FIX-REPORT.md` sekä tämä raportti | Älä lisää staattisen sivuston julkaisuun; raporttitiedostot muuten palveltaisiin julkisina resursseina |

## Rajattu tiedostolista etusivun julkaisuun

Kun julkaistaan vain nykyiset etusivun muutokset, tarvittava joukko on:

1. `index.html` — poimi FAQ-, kuva-, semantiikka- ja saavutettavuusmuutokset, mutta jätä pois Pikakasinot-linkit navigaatiosta ja footerista.
2. `styles.css` — poimi etusivun kontrasti-, FAQ- ja vastuullisuuspistelistan säännöt, mutta jätä pois `.bonus-pikakasino-crosslink`-sääntö.
3. `assets/hero-slot-machine-384.webp`
4. `assets/hero-slot-machine-768.webp`
5. `assets/logos/BigWin-128.webp`
6. `assets/logos/Pelikioski-128.webp`
7. `assets/logos/olybet-128.webp`
8. `assets/logos/pelikaani-128.webp`
9. `assets/logos/spinokkio-128.webp`

Etusivun julkaisu ei tarvitse muutoksia `app.js`-, `data/casinos.js`-, `sitemap.xml`-, artikkeli- tai demopelitiedostoihin. Alkuperäiset PNG/JPG-kuvat ovat jo seurannassa. Älä lisää julkaisuun tämän raportin tai `HOMEPAGE-PERFORMANCE-FIX-REPORT.md`-tiedostoa.

Turvallinen rajaus Gitissä: käytä `git add -p index.html styles.css` ja hyväksy vain etusivun hunkit; hylkää Pikakasinot-linkkien ja bonus-crosslinkin hunkit. Lisää sen jälkeen vain yllä luetellut seitsemän WebP-tiedostoa. Tarkista ennen commitia sekä `git diff --cached --name-only` että koko `git diff --cached`. Älä käytä `git add -A` tässä työpuussa.

## Ajetut tarkistukset

- `node --check app.js` — PASS
- `node tests/validate-offers.mjs` — PASS (`Offer data validation passed.`)
- `git diff --check` — PASS; Git ilmoitti olemassa olevien muokattujen tiedostojen LF/CRLF-muunnosvaroituksia, ei whitespace-virheitä.
- Desktop- ja mobiilinäkymä, kuvat, UKK ja footer — PASS
- Etusivun leveys 1440 px ja 390 px — ei vaakasuuntaista ylivuotoa
- Seitsemän WebP-tiedostoa ja fallback-alkuperäiskuvat — HTTP 200 paikallisessa palvelimessa

## Julkaisuarvio

Etusivun käyttöliittymä- ja suorituskykymuutokset voidaan julkaista rajatulla yhdeksän tiedoston kokonaisuudella yllä kuvatulla osittaisella Git-stagella. Nykyistä koko työpuuta ei pidä julkaista yhtenä kokonaisuutena: se sisältää keskeneräisen Pikakasinot-osion, sen sitemap-URLit ja useita paikallisia tutkimusraportteja. Tässä tehtävässä ei tehty committia, pushia eikä deployta.
