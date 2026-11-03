# Ilmaiskierrokset.fi – SEO-kasvun toteutuspolku

**Tarkoitus:** järjestää tutkimuksessa löydetyt, käyttökelpoiset kasvutyöt. Tämä on suunnitelma, ei toteutus. Sivustoon, tarjousdataan, affiliate-asetuksiin, tiedostoihin tai Git-tilaan ei tehty muutoksia tämän raportin laatimiseksi.

## Tärkein johtopäätös

Seuraava paras askel on omien hakutietojen hankinta sekä julkaistavien reittien oikeellisuuden tarkistus, ei uusi artikkelisarja. Paikallisessa puussa on 21 sivua, mutta vanha tuotannon sitemap oli 18 URL:n tilassa. Paikalliset Pikakasinot-sivut palauttivat tuotantodomainilla aiemmassa tarkistuksessa etusivun HTML:n, vaikka HTTP-status oli 200. Tämä pitää ratkaista normaalissa julkaisuprosessissa ennen kuin kyseisiä sivuja pidetään tuotantosisältönä.

**Työn järjestys:** 0) tarkista oikeat julkaistut reitit, 1) tuo GSC-data päätöksiin, 2) vahvista etusivun ja bonussivun eri roolit, 3) paranna nykyisiä artikkeli- ja demosivujen välisiä linkkejä, 4) syvennä demopelisivuja vain lähteistetyillä tiedoilla, 5) vasta kysyntäsignaalin jälkeen harkitse yhtä uutta pelimekaniikkaopasta.

## P0 – julkaisun ja tiedon perustan varmistaminen

### P0.1 Julkaistujen reittien inventaario

- **Muuta:** ennen seuraavaa julkaisua varmista, että kaikki sitemapiin päätyvät URL:t lataavat oman sivunsa eivätkä fallback-etusivua.
- **Miksi:** 200-status voi palauttaa väärän HTML-dokumentin. Paikallisen Pikakasinot-osion kolme URL:ia puuttuivat vanhasta tuotantotilanteesta ja palauttivat etusivun.
- **Nykyiset tiedostot:** index.html, pikakasinot/index.html, kasinot/ninjacasino/index.html, kasinot/boostcasino/index.html, sitemap.xml, mahdolliset Cloudflare Pages -redirect-/not-found-tiedostot.
- **Uudet tiedostot:** ei tarvita, ellei käytössä oleva Pages-konfiguraatio tarvitse nimenomaista 404-sivua.
- **URL:t:** /, /pikakasinot/, /kasinot/ninjacasino/, /kasinot/boostcasino/, muut sitemap-URL:t.
- **Sisältö-/SEO-muutos:** ei uusia SEO-tekstejä. Canonicalien ja sitemapin tulee vastata vain oikeasti julkaistuja sivuja.
- **Sisäiset linkit:** varmista, etteivät tuotantosivut linkitä reittiin, joka antaa etusivun fallbackin.
- **Schema/meta:** olemassa olevien canonicalien ja titlejen tarkistus jokaisesta vastauksesta.
- **Riippuvuudet:** valittu julkaisu sisältää reittien HTML:n; Cloudflare Pagesin fallback-käyttäytyminen tunnetaan.
- **Työ:** pieni, ennen julkaisemista tehtävä QA.
- **Odotettu hyöty:** estää väärän sivun indeksointisignaalit ja varmistaa, että sivuston oma sisältölupaus vastaa tuotantoa. Ei ranking-lupaus.

### P0.2 Search Console -lähtötaso

- **Muuta:** hanki 28 ja 90 päivän Web-hakutulosten CSV:t Suomi-rajauksella ja ilman sitä. Vie erikseen Queries ja Pages; lisäksi Page indexing, sitemap status ja tärkeimpien URL:ien URL Inspection.
- **Miksi:** tällä hetkellä ei ole mitattuja kysely-, impressions-, click-, CTR- tai position-arvoja.
- **Tiedostot:** ei projektitiedostoja. Tallenna vienti omana analyysitiedostona projektin ulkopuolella tai omistajan valitsemaan ei-julkiseen paikkaan.
- **Uudet URL:t:** ei uusia.
- **Mitä analysoida:** (a) etusivun ja bonussivun kyselyristiriidat; (b) demohubin/pelisivujen exact game + demo -haut; (c) artikkelien kyselyt ja CTR; (d) impressions ilman klikkejä; (e) sivut, joilla on impressions mutta väärä intentio.
- **Metadata/schema:** älä muuta titleä pelkkien yleisten SEO-ohjeiden perusteella; tee muutos vain, jos todellinen kysely ja näkyvä title eivät vastaa toisiaan.
- **Riippuvuudet:** sivuston omistajan Search Console -oikeudet ja CSV-viennit.
- **Työ:** pieni/keskitaso, riippuu vientien määrästä.
- **Odotettu hyöty:** vähentää arvailua ja priorisoi jo olemassa olevan näkyvyyden parantamisen uusien URLien sijasta.

### P0.3 Nykyisen työpuun ja tuotannon ero

- **Muuta:** ylläpidä kahdessa sarakkeessa paikallista sisältöluetteloa ja viimeisintä julkaistua URL-inventaariota.
- **Miksi:** vanha SEO-GROWTH-AUDIT.md kertoo 18 reittiä, nykyinen paikallinen puu 21. Tämä on normaalia, jos paikalliset työt ovat julkaisematta, mutta dokumentin tulosta ei pidä käyttää tuotantofaktana.
- **Nykyiset tiedostot:** SEO-GROWTH-AUDIT.md on vanhentunut; sitä ei muutettu. Päivitä vasta erillisellä hyväksytyllä tehtävällä, jotta käyttäjän muutokset eivät peity.
- **Uudet tiedostot:** ei vaadita.
- **Työ:** pieni.
- **Hyöty:** raportoinnin ja julkaisupäätösten tarkkuus.

## P1 – nykyisten kaupallisten sivujen intentio ja sisäinen linkitys

### P1.1 Etusivu vastaa talletuksettomaan hakuun, bonussivu talletusbonus-hakuun

- **Muuta:** säilytä etusivun viisi pääkorttia ensisijaisena ja tee selkeä mutta lyhyt talletusvaatimuksen ero. Bonussivulla Coolbet/OlyBet pysyvät pääosiossa ja no-deposit-osio pienempänä.
- **Miksi:** kilpailijasivuilla yhdistyy toisinaan termi “ilman talletusta” ja talletuksen vaatimus. Sivuston kilpailukykyinen ero on, että kävijä näkee heti vaaditaanko talletusta.
- **Nykyiset tiedostot:** index.html, kasinobonukset/index.html, styles.css; tarjousdataa ei ole tarvetta muuttaa.
- **Uudet tiedostot/URL:t:** ei.
- **Sisältörunko:** yksi lyhyt vastaus “Mitä tarkoittaa ilman talletusta?”; erottele pääetu ja vain talletukseen sidottu lisäetu. Bonus-sivulle yksi lyhyt selite talletusbonuksen periaatteesta ja Coolbetin kahden vaihtoehdon luonteesta.
- **Sisäiset linkit:** etusivu ↔ bonussivu; etusivun ehdot → artikkeli 3 / 6; bonussivu → artikkeli 4 / 2 / 5; no-deposit-osio → etusivu.
- **Metadata/schema:** title, description ja H1 säilyttävät eri intentiot. FAQPage schemaa ei lisätä; FAQ HTML:nä on käytettävissä.
- **Riippuvuudet:** nykyiset tarjoukset ja ryhmittely pidetään ennallaan.
- **Työ:** pieni.
- **Hyöty:** kaupallisen hakuintention selkeys ja sisäinen käyttäjäpolku. Liikennevaikutus ei ole mitattu.

### P1.2 Kahdeksan artikkelin klusteri – linkitä, älä toista

- **Muuta:** tarkista kontekstuaaliset linkit aiheittain: artikkeli 1 → 6; 2 → 5; 3 → 6, 7 ja 8; 4 → 5 ja 6; 7 ↔ 8.
- **Miksi:** nykyiset artikkelit kattavat jo paljon hakukysymyksiä. Lisäämällä samat määritelmät uudestaan kasvatetaan päällekkäisyyttä, ei olennaista kattavuutta.
- **Nykyiset tiedostot:** artikkelit/index.html ja kahdeksan artikkelin omat index.html-sivut.
- **Uudet tiedostot/URL:t:** ei.
- **Sisältörunko:** jokainen artikkeli vastaa otsikon kysymykseen; käsitteen pidempi selitys sijaitsee yhdellä kotisivulla. Lisää sisäinen linkki vain kun mainittu asia on lukijalle luonteva jatkokysymys.
- **Metadata/schema:** säilytä nykyiset canonicalit ja Article JSON-LD. Ei uusia FAQ-/Review-merkintöjä.
- **Riippuvuudet:** GSC:llä voidaan myöhemmin tunnistaa väärälle sivulle osuvat kyselyt.
- **Työ:** pieni/keskitaso.
- **Hyöty:** selkeä topic cluster ja helpompi navigointi, pienempi päällekkäisyys.

### P1.3 Demohubi ja kuusi pelikohdetta yhtenä reittinä

- **Muuta:** säilytä hubin kuuden pelin listaus ja varmista jokaisella sivulla vastavuoroinen linkki takaisin hubiin. Lisää artikkeliin linkki vain relevanttiin peliin ja pelisivulta relevanttiin RTP-/volatiliteettiartikkeliin.
- **Nykyiset tiedostot:** demopelit/index.html, kuuden pelisivun index.html-tiedostot ja tarvittaessa artikkelien 7/8 sivut.
- **Uudet tiedostot/URL:t:** ei.
- **Sisältörunko:** listaus → valittu demo → pelinimi/valmistaja/lyhyt oma kuvaus → takaisin valikoimaan. Ei kuuden samansisältöisen sivun template-tekstiä.
- **Metadata/schema:** nykyiset uniikit title, description, canonical ja WebPage säilytetään; Article schemaa ei lisätä pelisivuille ellei sivu oikeasti ole artikkeli.
- **Riippuvuudet:** pelikohtaiset ominaisuudet tarkistetaan pelin omista säännöistä/virallisesta lähteestä.
- **Työ:** pieni.
- **Hyöty:** vahvistaa tarkkojen peli + demo -sivujen löydettävyyttä ja sisäistä crawl-polkuja.

## P1 – demopelisivujen sisältölaadun vaiheistus

### P1.4 Lisää pelikohteisiin rajattua, todennettavaa omaa sisältöä

- **Muuta:** laajenna vain ne pelisivut, joiden GSC tai muu havainto osoittaa kiinnostusta; jokaiselle sivulle oma kuvaus, ei identtinen teksti.
- **Nykyiset tiedostot:** demopelit/book-of-dead/index.html, gonzos-quest/index.html, sweet-bonanza/index.html, gates-of-olympus-2500/index.html, big-bamboo-2/index.html, money-train-5/index.html, ja tarvittaessa demopelit/index.html.
- **Uudet tiedostot/URL:t:** ei. Pidä kuusi nykyistä URLia.
- **Sisältörunko per sivu:** (1) pelin valmistaja ja demo; (2) yhdestä kahteen tarkistettua pelin sääntö-/mekaniikkatietoa; (3) miten demoon siirrytään ja että kyseessä ovat virtuaalikrediitit; (4) lyhyt oma havainto siitä, mitä demossa voi kokeilla, ilman voittolupausta; (5) linkki hubiin ja yhteen aiheartikkeliin.
- **Tavoitekyselyt:** kunkin pelinimi + demo / ilmaiseksi; sivukohtaiset hakukyselyt GSC:stä.
- **Lähteet:** pelin virallinen ohjesivu tai pelin sisäinen paytable/rules, vain jos tiedon esittäminen on sallittua; pelin ominaisuuksia ei päätellä pelkästä nimestä.
- **Metadata/schema:** oma title/meta/canonical pysyy. Article schema ei ole automaattinen. Peliominaisuuksille ei lisätä koneellisesti väitettyjä luokituksia.
- **Riippuvuudet:** virallisen tietolähteen saatavuus ja sisällön oikeellisuus.
- **Työ:** keskitaso yhteensä, pieni per sivu.
- **Hyöty:** mahdollisuus tarkkoihin pelihakuihin ja ainutlaatuinen sivusisältö. Volyymia ei voi ennustaa.

### Pelisivukohtainen faktarunko

| Sivu | Mitä tarkistetaan ennen tekstiä | Sisäinen linkki |
|---|---|---|
| Book of Dead | Pelin viralliset ohjeet ja demossa oikeasti näkyvät mekaniikat; ei kopioida kolmannen osapuolen RTP-lukuja. | Demohubi, artikkeli 7 tai 8 vain aiheessa. |
| Gonzo’s Quest | Peliversion oikeat ominaisuudet ja valmistajan kuvaus. | Demohubi, volatiliteetti/RTP-artikkeli tarvittaessa. |
| Sweet Bonanza | Kyseisen version ohjeista symbolit ja bonusmekaniikka. | Demohubi, artikkeli 7/8 vain todellisessa kontekstissa. |
| Gates of Olympus 2500 | Tarkka peliversio eroteltuna muista Gates of Olympus -versioista. | Demohubi; muu linkki vain jos kysymys vastaa pelin ominaisuutta. |
| Big Bamboo 2 | Täsmälleen Big Bamboo 2:n ohje, ei Big Bamboo -alkuperäispelin tietojen siirtoa. | Demohubi ja tarvittaessa artikkeli 8. |
| Money Train 5 | Täsmälleen viidennen version peliohje; älä lainaa aiemman Money Trainin sääntöjä. | Demohubi ja bonusartikkeli vain jos pelisivu käsittelee bonustoimintoa. |

## P2 – yksi uusi sisältö vain jos kysyntä tai oma näyttö tukee sitä

### P2.1 Wild, scatter ja voittotaulukko – yksi käytännön opas, ei kolmea sanastosivua

- **Ehdotettu otsikko:** “Näin luet kolikkopelin symboleita ja voittotaulukkoa”.
- **Tavoitekyselyt:** wild-symboli, scatter-symboli, kolikkopelin voittotaulukko, miten kolikkopelin voitto muodostuu.
- **Hakuintentio/kilpailu:** informatiivinen, joitakin suomenkielisiä symboleita ja paytablea selittäviä sivuja on olemassa.
- **Uusi URL:** ehdotuksena /artikkelit/kolikkopelin-symbolit-ja-voittotaulukko/; luo vain, jos GSC osoittaa nämä kyselyt tai käyttäjiltä saadaan vastaava kysymys.
- **Sisältörunko:** yksi konkreettinen paytable-kuva; tavallisen, wild- ja scatter-symbolin ero; yksi esimerkki yhden demopelin virallisista säännöistä; loppuun linkit RTP/volatiliteetti-oppaaseen ja demoihin.
- **Linkit:** artikkeli 7/8 ja demohubi → uusi opas; opas → juuri siihen peliin, jonka säännöistä esimerkki otetaan.
- **Metadata/schema:** oma title/description/canonical; Article JSON-LD vain jos kyseessä on toimitettu artikkeli. Ei FAQ rich result -schemaa.
- **Riippuvuudet:** oikeudet omaan kuvaan ja valmistajan sääntöjen tarkistus.
- **Työ:** keskitaso.
- **Odotettu hyöty:** erillinen pitkän hännän intentio ja potentiaali tarjota käytännön kuva, jota yleinen sanasto ei anna. Kilpailua ja kysyntää ei ole määrällisesti vahvistettu.

### P2.2 Sisällytä RTP vs. volatiliteetti jo olemassa oleviin sivuihin

- **Muuta:** lisää artikkeliin 7/8 lyhyt vertailu, ettei RTP ole lyhyen session tulosennuste ja volatiliteetti kuvaa vaihtelua.
- **Tiedostot:** artikkelit/mita-rtp-palautusprosentti-tarkoittaa/index.html, artikkelit/mita-volatiliteetti-tarkoittaa-kolikkopeleissa/index.html.
- **Uusi URL:** ei.
- **Sisäiset linkit:** artikkeli 7 ↔ 8 sekä relevanteista pelisivuista.
- **Riippuvuus:** ei kasinokohtaisia RTP-/volatiliteettiarvoja ilman virallista lähdettä.
- **Työ:** pieni.
- **Hyöty:** vastaa vertailukysymykseen ilman kolmatta päällekkäistä artikkelia.

### P2.3 Vapaaehtoinen toimituksellinen julkaisu

- **Kohteet:** Yritysblogi.fi; Pirkan Blogit vain heidän käytäntöjensä puitteissa.
- **Toimi:** pyydä ylläpidolta ennen kirjoittamista kirjallinen vahvistus siitä, julkaisevatko he aiheen, sallivatko yhden ei-affiliate-lähdelinkin ja millä rel-attribuutilla.
- **Sisältöidea:** konkreettinen, alkuperäinen selitys siitä, miten lukea bonuksen ehtoa (esim. erottaa talletusvapaa pääetu ja talletukseen sidottu lisäetu). Ei kasinoiden yleistäviä väitteitä, suosittelua, kampanjalinkkejä eikä keksittyjä ehtoja.
- **Linkki:** jos sallitaan, linkitä korkeintaan yhteen informatiiviseen artikkeliin (esim. kierrätysvaatimus), ei affiliate-CTA:han.
- **Hyöty:** voi tuoda suoraa kävijää ja yhden aidon viittauksen, mutta vaikutus on epävarma.
- **Työ:** pieni/keskitaso. Älä tee, jos editori ei hyväksy aihetta tai linkkiä.

## P3 – pitkäaikaiset ansaitut linkit

### P3.1 Alkuperäinen, viitattava aineisto

Mahdollinen kehityssuunta on yksi pieni, läpinäkyvä aineisto kuuden testatun demon käytännöllisistä eroista: pelin nimi, valmistaja, toimiva testattu reitti sekä se, mitä sivusto itse mahdollistaa käyttäjän kokeilla. Tämä on ensin suunnitteluidea, ei väite siitä, että kyseinen dataset yksin houkuttelisi linkkejä.

- **Sisältö:** vain omat vahvistetut havainnot, selkeä “testasimme nämä kuusi demoa” -rajaus ja tarkastelun päivämäärä vasta kun oikea testi tehdään. Ei kasinotietoja, voittoarvioita, RTP-taulukkoa tai “parhaat”-luokitusta.
- **Paikka:** mahdollisesti demopelit-hubissa; ei uutta URL:ia ennen kuin sisältö on tarpeeksi erottuva.
- **Riippuvuudet:** toistettava testimenetelmä ja todellisten tulosten kirjaus.
- **Työ:** keskitaso.
- **Hyöty:** omaperäinen resurssi on uskottavampi toimituksellisen viittauksen aihe kuin yleinen synonyymiartikkeli; backlink-hyötyä ei voi luvata.

## Hylätyt ideat

| Idea | Miksi ei |
|---|---|
| Lisää 20 geneeristä bonusartikkelia | Nykyiset kahdeksan kattavat jo bonuksen keskeiset käsitteet. |
| Sivut “kasinobonus ilman rekisteröitymistä” tai “kierrätysvapaat tarjoukset” nykyisellä datalla | Tarjousdata ei tue kaikkia ehtoja tai kasinokohtaista ehtolistaa. |
| Bonus- tai ilmaiskierroslaskuri | Suora suomalainen kilpailija on olemassa, ja nykyisestä datasta puuttuvat laskennan arvot. |
| Kuusi uutta, samannäköistä “paras peli” -artikkelia | Pelisivut ovat jo olemassa; vain uniikki peli-informaatio voi perustella laajennusta. |
| Kasinoarvostelut, star ratings tai rankingit | Tarvittavaa aineistoa, testausmenetelmää ja arviopohjaa ei ole tämän tutkimuksen tehtävänä keksiä. |
| Hakemistot, kommentit, profiililinkit tai forum-signaturet | Heikko relevanssi, sääntö-/spammi-riskit ja matala suora arvo. |
| FAQPage-schema | Ei relevanttia rich result -odotusta tälle sivustolle; pidä FAQ käyttäjälle HTML:nä. |
| Kotiutus-, KYC- tai maksutapavertailut | Ei nykyisessä tarjousdatassa; vaatisi erillistä, kasinokohtaista aineistoa. |

## Suositeltu 30 päivän järjestys

| Aika | Työ | Päätös |
|---|---|---|
| Päivät 1–3 | Täsmäytä tuotanto-URLit sitemapin ja oikean HTML-sisällön kanssa. Vahvista, että paikalliset uudet reitit ovat julkaistut vasta silloin kun hyväksyt julkaisun. | Jatka vasta kun sitemapiin listatulla reitillä ei ole etusivufallbackia. |
| Päivät 1–7 | Hanki 28/90 päivän GSC CSV:t ja indeksointitiedot. | Tallenna lähtötaso, älä päättele puuttuvista riveistä nollakysyntää. |
| Päivät 8–14 | Vertaa kyselyitä etusivuun, bonussivuun, demohubiin, kuuteen peliin ja artikkeleihin. | Valitse 3–5 selkeää sivu/kysely-mismatchia. |
| Päivät 15–21 | Tee P1 sisäinen linkitys ja termien selkeys nykyisissä tiedostoissa. | Älä muuta tarjoustietoja tai lisää tukemattomia ehtoja. |
| Päivät 22–30 | Valitse yksi tai kaksi pelisivua, joilla on näyttöjä tai selkeä haku; lisää faktat ensisijaislähteestä. | Jos signaalia ei ole, älä pakota uutta artikkelia. |

## Suositellut toteutustiedostot ja vaikutukset

| Työ | Olemassa olevat tiedostot | Uudet tiedostot | URL | Metadata / schema | Työ |
|---|---|---|---|---|---|
| Reitti- ja soft-404-tarkistus | sitemap.xml, julkaistavat sivut pikakasinot/index.html, kasinot/*/index.html; Pages redirect/not-found-konfiguraatio | Ei oletusarvoisesti | Nykyiset reitit | canonical vastaa omaa URL:ia; ei noindexiä | Pieni |
| GSC analyysi | Ei kooditiedostoa | Ei julkiseen repoon | Ei uusia | Ei muutosta | Pieni/keskitaso |
| Etusivu ↔ bonussivu | index.html, kasinobonukset/index.html, styles.css | Ei | Nykyiset sivut | title/H1/description eri intentioihin | Pieni |
| Artikkelien ristilinkit | artikkelit/*/index.html | Ei | Nykyiset artikkelit | Article JSON-LD säilyy | Pieni |
| Demo hub + peli-linkit | demopelit/index.html, kuuden pelin index.html | Ei | Nykyiset demo-URLit | WebPage säilyy | Pieni |
| Peliartikkelien laajennukset | Valitut demopelit/*/index.html | Mahdollinen oma kuva vain jos tarpeen | Nykyiset pelisivut | title/canonical pysyvät; ei rating-merkintää | Keskitaso |
| Wild/scatter/paytable-opas | artikkelit 7/8 ja demohubi linkitykseen | Uusi staattinen artikkeli ja metatieto artikkelilistaan | Ehdotus /artikkelit/kolikkopelin-symbolit-ja-voittotaulukko/ | Article schema; oma canonical/title/description; ei FAQ schemaa | Keskitaso |
| Ansaittu linkkiresurssi | demopelit/index.html | Sisältömoduuli tai dataset, ei välttämättä uusi sivu | Demohubi | Ei erikoisschemaa | Keskitaso |

## Mittarit ja päätöskriteerit

Älä aseta etukäteen tavoitetta tietylle sijoitukselle tai liikennemäärälle, kun lähtötaso puuttuu. GSC-viennin jälkeen seuraa:

- klikkaukset ja näyttökerrat sivu/kyselyittäin 28 vs. 90 päivän vertailussa
- kyselyt, joihin nykyisen sivun sisältö ei vastaa
- CTR suhteessa kyselyn tarkoitukseen ja snippetin sisältöön
- sivut, joita GSC näyttää väärän kyselyryhmän kohdalla
- indeksoinnin tila ja canonicalin valinta
- kuuden demopelisivun tarkat peli + demo -haut

Muutoksen jälkeen pidä samalla sivulla sama mittausjakso ja kirjaa muutos. Kausivaihtelu, verkkotunnuksen ikä, SERP-muutokset ja sivun indeksointi vaikuttavat tulkintaan; yhden viikon liike ei yksin todista vaikutusta.
