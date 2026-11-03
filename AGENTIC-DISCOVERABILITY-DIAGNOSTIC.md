# Agentic Discoverability -diagnostiikka

Tarkistuspäivä: 3.11.2026\
Kohde: <https://ilmaiskierrokset.pages.dev/>

## Yhteenveto

Molemmat epäonnistuneet tarkistukset johtuvat siitä, että Cloudflare Pages palauttaa puuttuville poluille etusivun HTML:n HTTP 200 -vastauksella.

- `/llms.txt` ei ole Markdown-tiedosto vaan etusivun HTML. Lighthouse 13.6 havaitsee täsmälleen puuttuvan Markdown H1 -otsikon ja Markdown-linkit.
- `/.well-known/ard.json` ja vanha `/.well-known/ai-catalog.json` palauttavat niin ikään etusivun HTML:n. Lighthouse 13.6 valitsee ensisijaisen `ard.json`-polun, yrittää jäsentää HTML:n JSONiksi ja ilmoittaa manifestin virheelliseksi. Tämä ei ole varsinainen ARD-skeemavirhe: sisältö ei ole alun perinkään JSONia.
- Sivustolta ei löytynyt julkaistavaa MCP-palvelinta, A2A-agenttia tai omaa APIa. Tyhjän tai tekaistun agenttikatalogin julkaiseminen ei olisi perusteltua. ARD-tarkistuksen pitäisi olla Not Applicable.

## Tuotannon HTTP-havainnot

Kaikki alla olevat pyynnöt päättyivät suoraan HTTP 200 -vastaukseen ilman uudelleenohjausta. Jokaisen vastauksen Content-Type oli `text/html; charset=utf-8`, ja runko oli sama etusivun HTML (noin 29 KB; sama title ja H1).

| Pyyntö | Status / redirectit | Content-Type ja sisältö | Tulkinta |
|---|---|---|---|
| `/llms.txt` | 200, ei redirectiä | `text/html; charset=utf-8`; etusivu | Polku ei tarjoa llms.txt-tiedostoa. |
| `/.well-known/ard.json` | 200, ei redirectiä | `text/html; charset=utf-8`; etusivu | Nykyinen ARD-manifesti puuttuu, mutta kotisivun HTML naamioituu onnistuneeksi vastaukseksi. |
| `/.well-known/ai-catalog.json` | 200, ei redirectiä | `text/html; charset=utf-8`; etusivu | Sama virheellinen fallback myös vanhassa osoitteessa. |
| `/` | 200, ei redirectiä | `text/html; charset=utf-8`; etusivu | Vertailuvastaus. HTTP `Link` -headeria ei ole. HTML:ssä ei ole `rel="ard"`- eikä `rel="ai-catalog"`-linkkiä. |
| `/robots.txt` | 200 | `text/plain; charset=utf-8`; sallii crawlaamisen ja ilmoittaa sitemapin | `Agentmap:`-direktiiviä ei ole. |

Paikallisen projektin juuressa ei ole `404.html`-, `llms.txt`-, `ard.json`- tai `ai-catalog.json`-tiedostoa. `_redirects` sisältää vain vanhan `/demo-test/`-reitin uudelleenohjaukset. `_headers`-, Wrangler- tai Functions-asetusta, joka selittäisi nämä vastaukset, ei löytynyt. Testatuissa vastauksissa ei ollut HTTP `Link` -headeria. Etusivun Schema.org `WebSite` JSON-LD ei ole ARD-manifesti eikä ilmoita agenttiresurssia.

## 1. llms.txt

### Miksi Lighthouse 13.6 epäonnistuu

Tuotanto palauttaa `/llms.txt`-pyyntöön etusivun HTML:n, ei Markdownia. Lighthouse 13.6:n `llms-txt`-audit tarkistaa sisällöstä vähintään:

- Markdown H1:n (`# Otsikko`)
- Markdown-linkin (`[nimi](https://...)`)
- ettei tiedosto ole alle 50 merkkiä.

Nykyisessä vastauksessa sisältöä on yli 50 merkkiä, mutta kumpaakaan Markdown-rakennetta ei löydy. Siten auditin tarkka sisältösyy on **H1 puuttuu ja Markdown-linkit puuttuvat**. Kyse ei ole HTTP-palvelinvirheestä eikä redirect-ongelmasta. HTTP-status 200 ja `text/html` osoittavat reitityksen/fallbackin ongelman; HTML ei täytä tiedostolle odotettua formaattia. Lighthouse 13.6:n tarkistuksen toteutus ei vaadi oikeaa Markdown-parseria, vaan käyttää näitä sisältötarkistuksia.

llms.txt-konvention mukaan tiedosto on sivuston juuressa julkaistava Markdown-yhteenveto: H1-nimi on pakollinen, ja lisäksi suositellaan lyhyttä kuvausta sekä ryhmiteltyjä Markdown-linkkilistoja. Konventio on nimenomaisesti ehdotus/emerging convention, ei hakukoneiden standardi.

### Hyöty ja korjausehdotus

Lyhyt, oikeita sivuja listaava llms.txt olisi kevyt tapa auttaa sellaisia kielimalleja tai agentteja, jotka tätä konventiota lukevat, hahmottamaan sivuston tarkoitus ja tärkeät osiot. Sen voi toteuttaa staattisena juuritiedostona, esimerkiksi tiiviillä esittelyllä ja linkeillä etusivulle, kasinobonuksiin, artikkeleihin ja demopeleihin. Tiedoston pitää palautua tekstinä/Markdownina eikä etusivun HTML:nä.

**Google-sijoituksista ei pidä odottaa hyötyä.** Google Search Central sanoo, ettei Google Search käytä llms.txt-tiedostoja; ne eivät auta eivätkä heikennä näkyvyyttä tai sijoituksia. Lighthouse-pisteen korjaaminen ei itsessään ole osoitus SEO-hyödystä.

## 2. ARD / ai-catalog

### Miksi audit epäonnistuu

Lighthouse 13.6:n lähdekoodi tunnistaa nykyisen ARD:n löytämistavat: `Agentmap`, HTML:n `rel="ard"`, HTTP `Link` -headerin `rel="ard"` ja pakollisen `/.well-known/ard.json`-polun. Se voi lisäksi tarkistaa vanhan `ai-catalog`-suhteen ja `/.well-known/ai-catalog.json`-polun yhteensopivuuden vuoksi.

Tässä sivustossa mitään näistä ei ole ilmoitettu. Lighthouse kokeilee siksi ensin `/.well-known/ard.json`-polkua. Koska Cloudflare palauttaa siitä HTTP 200:n ja ei-tyhjän rungon, gatherer hyväksyy vastauksen löytämäkseen manifestiksi. Sen jälkeen ARD-validointi tekee `JSON.parse`-jäsennyksen. Etusivun `<!doctype html>` ei ole JSONia, joten tarkka virhetyyppi on **Malformed JSON in manifest**. Skeemavalidointiin ei päästä lainkaan.

Siksi PageSpeedin yleinen teksti tyyliin “ai-catalog schema invalid” ei kuvaa tämänhetkisen Lighthouse 13.6:n tuotantovirhettä täsmällisesti. 13.6 käyttää ARD v0.91 -validointia ja ensisijaista `ard.json`-polkua; tässä todellinen ongelma on HTML:n palautuminen JSON-manifestin sijasta. Jos näkyvässä raportissa on nimenomaan skeemavirheen yksityiskohta, se voi olla vanhemmasta Lighthouse-/PSI-ajosta tai auditin käyttöliittymän yleistävä tekstiä.

ARD v0.91:n mukaan `/.well-known/ard.json` ja `rel="ard"` ovat nykyiset mekanismit. Vanha `ai-catalog`-polku on valinnainen yhteensopivuuspolku, ei julkaisijalle pakollinen. `robots.txt`-tiedoston `Agentmap` on yksi vaihtoehtoinen löytämistapa, eikä sitä vaadita.

### Onko sivustolla ARD:hen sopivia resursseja?

Tarkastettu toteutus on staattinen kuluttajasivusto. Siinä on HTML-sivuja, JavaScriptiä ja paikallista tarjousdataa, mutta ei omaa MCP-palvelinta, A2A-agenttikorttia tai agenttien käyttöön tarkoitettua APIa. Pelkkä artikkelien tai markkinointisivujen luetteleminen ARD-agenttikatalogissa olisi harhaanjohtavaa: se väittäisi sivuston tarjoavan agenttiresursseja, joita ei ole.

**Suositus:** älä julkaise tyhjää tai tekaistua `ard.json`-/`ai-catalog.json`-tiedostoa, äläkä lisää `Agentmap`- tai `rel`-merkintää vain pisteytystä varten. Ilman agenttiresursseja auditin pitäisi olla Not Applicable.

## 3. Todennäköinen reitityksen juurisyy

Cloudflare Pagesin virallisen dokumentaation mukaan, jos julkaisussa ei ole juuritason `404.html`-tiedostoa, Pages olettaa projektin olevan SPA ja palauttaa `/index.html`-sivun sellaisille reiteille, joille ei löydy vastaavaa tiedostoa. Paikallisessa projektissa ei ole `404.html`-tiedostoa, eikä `_redirects` määritä näitä polkuja. Tämä vastaa täsmälleen tuotannossa havaittua `200 text/html` -fallbackia.

Tämä on tekninen HTTP-/reititysongelma: puuttuvien sisältötiedostojen pitäisi vastata tarkoitustaan. Se ei edellytä tekaistua ARD-resurssia. Yleinen 404-sivu voisi palauttaa puuttuville poluille oikean 404-statuksen; Cloudflare Pagesin dokumentaation mukaan juuritason `404.html` muuttaa tuntemattomien reittien käsittelyä. Muutos kannattaa kuitenkin testata kaikkien nykyisten staattisten sivureittien kanssa ennen julkaisua.

## Priorisoidut suositukset

1. **Korjaa puuttuvien polkujen HTTP-semanttiikka erikseen.** Lisää harkittu 404-käsittely niin, että olemattomat `/.well-known/*`-reitit eivät palauta etusivua HTTP 200:na. Varmista samalla, että oikeat sivut pysyvät 200-vastauksina. Näin ARD-audit voi olla oikein Not Applicable ilman keksittyä katalogia.
2. **Päätä llms.txt:n ylläpidosta käyttötarkoituksen perusteella.** Jos halutaan palvella llms.txt-konventiota hyödyntäviä agentteja, lisää lyhyt ja ylläpidettävä Markdown-tiedosto, jossa on sivuston kuvaus ja todelliset sisällön linkit. Tämä täyttää myös Lighthouse 13.6:n yksinkertaiset H1-, linkki- ja pituustarkistukset. Älä käsittele sitä Google-rankingtoimenpiteenä.
3. **Älä lisää ARD-manifestia nykyisellä palveluvalikoimalla.** Arvioi se uudelleen vasta, jos sivusto tarjoaa aidon MCP-/A2A-palvelun tai muun koneellisesti käytettävän agenttiresurssin.

## Lähteet

- [Cloudflare Pages: Serving Pages ja SPA/404-käyttäytyminen](https://developers.cloudflare.com/pages/configuration/serving-pages/)
- [Lighthouse 13.6.0: llms.txt audit -toteutus](https://github.com/GoogleChrome/lighthouse/blob/v13.6.0/core/audits/agentic/llms-txt.js)
- [Lighthouse 13.6.0: llms.txt gatherer](https://github.com/GoogleChrome/lighthouse/blob/v13.6.0/core/gather/gatherers/agentic/llms-txt.js)
- [Lighthouse 13.6.0: ARD-discovery gatherer](https://github.com/GoogleChrome/lighthouse/blob/v13.6.0/core/gather/gatherers/agentic/ard.js)
- [Lighthouse 13.6.0: ARD-skeema-audit](https://github.com/GoogleChrome/lighthouse/blob/v13.6.0/core/audits/agentic/ard-schema.js)
- [Lighthouse 13.6.0: ARD v0.91 -validaattori](https://github.com/GoogleChrome/lighthouse/blob/v13.6.0/third-party/ard/ard.js)
- [Agentic Resource Discovery -spesifikaatio, §5.1](https://github.com/ards-project/ard-spec/blob/main/spec/ard.md#51-discovery-mechanisms)
- [llms.txt-konventio ja Markdown-rakenne](https://llmstxt.org/#format)
- [Google Search Central: AI-optimointiohje ja llms.txt:n vaikutus hakuun](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- [Lighthouse 13.6.0 -julkaisu](https://github.com/GoogleChrome/lighthouse/releases/tag/v13.6.0)
