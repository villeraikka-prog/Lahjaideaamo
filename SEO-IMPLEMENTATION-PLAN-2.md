# Ilmaiskierrokset.fi — SEO Implementation Plan 2

**Status:** tutkimuksesta johdettu ehdotus, ei toteutus. Tässä työssä ei muutettu sivustoa eikä Git-tilaa.

## Prioriteetit

### P0 — korjaa tuotannon soft-404 ennen kasvutyötä

**Havainto:** `/pikakasinot/`, `/kasinot/ninjacasino/` ja `/kasinot/boostcasino/` palauttavat tuotannossa etusivun saman HTML:n, title/H1:n ja canonicalin. Reitit puuttuvat tuotannon sitemapista. Paikalliset tiedostot ovat Gitin ulkopuolisia untracked-hakemistoja. Pagesin puuttuvan `404.html`:n SPA-varatila selittää HTTP 200 -vastauksen.

**Suunniteltu työ seuraavassa erikseen hyväksytyssä toteutuksessa:** päätä, sisältyvätkö Pikakasinot-sivut julkaisuun; tarkista sivujen ja tarvittavien assettien sisältö; lisää vain hyväksytyt tiedostot lähteeseen; päivitä sitemap vasta julkaisupäätöksen mukaan; julkaise normaalisti; hae kaikki kolme URL:ia uudelleen ja tarkista erillinen sisältö, title, H1, self-canonical sekä sitemap. Lisää projektin erillisessä toteutuksessa root `404.html`, jotta tuntematon reitti ei näytä etusivua.

**Hyväksymiskriteeri:** tuotannon sitemapissa jokainen URL palauttaa oman HTML-sivunsa tai poistetaan sitemapista; tuntematon URL palauttaa oikean 404:n. Katso todisteet [route-diagnostiikasta](PRODUCTION-ROUTE-DIAGNOSTIC.md).

### P1 — luo mittauspohja ennen uusia sivuja

Search Consolea ei voitu lukea tästä projektista. Omistajan vienti tarvitaan:

- Performance → Search results → Web → Suomi → viimeiset 28 ja 90 päivää.
- Vie erikseen Queries ja Pages; kentät clicks, impressions, CTR ja average position.
- Vie saman ajan raportti ilman maasuodatusta vertailuun.
- Page indexing -yhteenveto, sitemap status ja URL Inspection etusivulle, bonussivulle, artikkelilistalle, demohubille, kuudelle pelisivulle ja julkaistaville Pikakasinot-reiteille.
- GSC Links -raportti omille linkeille (raportti on osittainen; ei korvaa ulkoista backlink-indeksiä).

**Tulkintasäännöt:** älä tulkitse puuttuvaa query-riviä nollakysynnäksi; älä vertaa epäsamoja aikavälejä; erota sivukohtainen väärä intentio matalasta sijoituksesta.

### P1 — vahvista sivujen eri hakuroolit olemassa olevilla URL:illa

- `/`: talletuksettomat ilmaiskierrokset; näytä pääetu ja talletusvaatimus heti.
- `/kasinobonukset/`: talletusbonukset, Coolbet/OlyBet ja vaihtoehtoisen tarjouksen valinta.
- Molempien välille lyhyt kontekstuaalinen linkki.
- Älä tee rinnakkaisia sivuja synonyymeille kuten “ilmaispyöräytykset”, “ilmaiset pyöräytykset” tai “ilmaiskierrokset kasinolla”.
- Älä lisää listaan ehtokenttiä, joita tarjoustiedot eivät sisällä.

### P2 — käytä 8 artikkelia yhtenä klusterina

Pidä nykyiset aiheet, vältä artikkeleiden uudelleenkirjoittamista ja täydennä vain sisälinkit:

- artikkeli 1 → 6 (ilmaiskierrosten voitot)
- artikkeli 2 → 5 (maksimivoitto)
- artikkeli 3 → 6, 7 ja 8 (voittojen käsittely, RTP ja volatiliteetti)
- artikkeli 4 → 5 ja 6 (maksimivoitto ja ilmaiskierrosvoitot)
- RTP ja volatiliteetti ristiinlinkittävät toisiinsa

Uusia sisältöjä voidaan ensin testata lyhyinä FAQ-vastauksina nykyisillä sivuilla. Wild/scatter ja voittotaulukko yhdistetään yhdeksi käytännön oppaaksi vain, jos GSC tai käyttäjäpalaute osoittaa kysynnän ja yhden demopelin ensisijainen lähde antaa aineiston.

### P2 — demopelit: tarkka arvo ennen määrää

Pidä kuusi toimivaa demo-URL:ia ja hubi. Jos GSC osoittaa pelikohtaista näyttökertaa, täydennä 1–2 sivua kerrallaan: pelin nimi/versio, tarjoaja, miten demo avataan sekä yksi tai kaksi tarkistettua ominaisuutta pelin omista ohjeista. Älä kopioi RTP:tä kilpailijoilta; älä väitä demo- ja oikean rahan version olevan samanlaisia, jos lähde ei sitä vahvista. Pelikatalogikilpailijat listaavat satoja tai tuhansia pelejä, joten valikoiman kokoa ei kannata matkia.

## 30 päivän järjestys

| Aika | Työ | Valmistumiskriteeri |
|---|---|---|
| Päivät 1–3 | Tuotantoreittien ja sitemapin korjaus hyväksytyllä julkaisutyöllä. | Kolme reittiä palvelee omaa sisältöä tai ei ole sitemapsa; satunnainen URL saa 404:n. |
| Päivät 1–7 | Hanki GSC-viennit yllä mainituilla aikaväleillä ja rajauksilla. | Kysely-/sivukohtainen 28/90 päivän lähtötaulukko, ei arvattuja volyymeja. |
| Päivät 8–12 | Rakenna query → sivu -kartta etusivulle, bonussivulle, demohubille, peli- ja artikkelisivuille. | Nimeä enintään 3–5 konkreettista intentio- tai CTR-mismatchia. |
| Päivät 13–20 | Tee vain nykyisten sivujen sisältö- tai sisälinkkikorjaukset, joihin data antaa syyn. | Diff on pieni; tarjoukset ja referral-URL:t säilyvät; muutokset dokumentoidaan. |
| Päivät 21–30 | Valitse yksi pelisivu tai yksi yhdistetty pelimekaniikkaopas, jos mittaus tukee sitä. | Oma hyödyllinen aineisto, ensisijaislähteet ja erillinen intentio; muuten ei uutta URL:ia. |

## Linkityksen ja teknisen SEO:n päätökset

- Ei uutta schemaa, ellei näkyvä sisältö sitä oikeasti vastaa. Ei Review/Rating-merkintöjä.
- Ei uusia URL:eja vain avainsanavariaatioille.
- Staattisen HTML:n nykyinen crawlattavuus riittää; sivujen uudelleenrakennus JS-renderöinnille ei ole perusteltu.
- Tarkista jokaisen sisäisen navigaatio- ja CTA-linkin todellinen `href`; affiliate-URL:eja ei tarvitse muuttaa SEO-työn vuoksi.
- Lighthousea/CrUX-dataa ei saatu. Mittaa ensin; paikallisen herokuvan aiempi tiedostokoko ei yksin osoita suorituskykyhaittaa.
- Pidä URL:n canonical, sitemap-entry ja todellinen production response synkassa. Google pitää canonicalia vahvana signaalina mutta sitemapia heikompana signaalina ([canonicalization](https://developers.google.com/search/docs/crawling-indexing/canonicalization), [sitemaps](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)).

## Päätös uutta sisältöä koskien

Seuraava perusteltu julkaisu ei ole artikkelien määrän lisääminen. Ensisijaisesti korjaa julkaisemattomat reitit ja hanki oikeat GSC-tiedot. Nykydata tukee vahvimmin lyhyitä selvennyksiä talletusvaatimuksesta, ilmaiskierroksen ja käteiskierroksen käsitteestä, pääedusta/lisäedusta, demoista ja bonuksen kierrätyksen periaatteesta. Se ei tue kasinokohtaisia voimassaoloaikoja, pelirajoituksia, aktivointitapoja, max-bet-arvoja tai peliosuuksia.
