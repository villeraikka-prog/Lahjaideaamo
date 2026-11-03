# Ilmaiskierrokset.fi – tuotannon tekninen löydettävyysauditointi

**Tarkistettu:** 3.11.2026
**Tuotanto:** https://ilmaiskierrokset.pages.dev/
**Menetelmä:** suorat HTTP-pyynnöt PowerShellilla, sitemapin XML-jäsennys sekä tuotannon raakaa HTML:ää seuraava linkkikartoitus.

Ensimmäinen Python-pohjainen poimintayritys ei tuottanut tulosta. Vaihdoin PowerShellin suoriin HTTP-pyyntöihin; alla olevat havainnot perustuvat onnistuneisiin PowerShell-tarkistuksiin.

## Yhteenveto

Tarkastetuilla 18 tuotanto-URL:lla ei löytynyt konkreettista Googlen normaalia crawlusta estävää määritystä. Kaikki palauttavat oman sivunsa HTTP 200 -vastauksella suoraan pyydetystä URL:sta. Jokaisella on sisältökohtainen title, meta description ja H1 sekä kyseiseen tuotanto-URL:iin osoittava canonical. Robots-tiedosto sallii crawlauksen, eikä HTML:ssä tai HTTP-otsakkeissa ole robots-estettä. Kaikki 18 URL:ia ovat raakaa HTML:ää seuraavassa linkkiverkossa saavutettavissa etusivulta enintään kahdella klikkauksella.

Näillä havainnoilla ei voida selittää, miksi Search Console näyttää alasivut tuntemattomina, eikä todistaa, onko oikea Googlebot pyytänyt niitä. Tarkistettu tekninen toteutus ei osoita estettä, joka estäisi olemassa olevien sivujen lukemisen. Käyttäjän rajaamaa Search Consolen sitemap-tilaa tai indeksointipyyntöjä ei tutkittu uudelleen.

Toissijainen, vahvistettu löydös: tuntematon reitti palauttaa etusivun HTML:n HTTP 200 -vastauksena ja etusivun canonicalilla. Paikallisesta projektista puuttuu juuritason 404-sivu. Tämä voi tehdä virheellisistä tai poistuneista osoitteista soft 404 -tyyppisiä; se ei selitä sitemapissa olevien 18 oikean sivun löydettävyyttä.

## Tuotantoreittien tarkistus

Kaikki sivupolut haettiin suoraan avaamatta ensin etusivua. Lopullinen URL vastasi pyydettyä URL:ia; uudelleenohjausta ei havaittu. Kaikki vastaukset olivat text/html; charset=utf-8. Jokaisella sivulla oli fi-kielimääritys, sisältökohtainen title, meta description ja H1. Jokaisen canonical oli sama kuin kyseinen sitemap-URL. Yhdelläkään sivulla ei ollut robots-meta-tagia eikä X-Robots-Tag-otsaketta.

| Tuotannon URL | HTTP / koko | Title ja H1:n aihe | Canonical / robots | Raaka-HTML-linkkisyvyys |
|---|---:|---|---|---:|
| / | 200 / 26 656 B | Ilmaiskierrokset ilman talletusta | oma URL / ei estettä | 0 |
| /kasinobonukset/ | 200 / 30 934 B | Kasinobonukset ja talletusbonukset | oma URL / ei estettä | 1 |
| /artikkelit/ | 200 / 12 444 B | Artikkelit kasinoeduista; H1 “Artikkelit” | oma URL / ei estettä | 1 |
| /artikkelit/bonusraha-ilmaiskierrokset-ja-kateinen/ | 200 / 13 868 B | Bonusraha, ilmaiskierrokset ja käteinen – kolme eri asiaa | oma URL / ei estettä | 2 |
| /artikkelit/mita-tarkoittaa-kierratysvaatimus/ | 200 / 18 968 B | Mitä tarkoittaa kierrätysvaatimus? 10x, 20x ja 35x selitettynä | oma URL / ei estettä | 2 |
| /artikkelit/miksi-100-ilmaiskierrosta-ei-ole-aina-parempi-kuin-20/ | 200 / 15 497 B | 100 ilmaiskierrosta vai 20? Näin vertailet tarjouksia | oma URL / ei estettä | 2 |
| /artikkelit/talletusbonus-miten-se-toimii-kaytannossa/ | 200 / 16 500 B | Talletusbonus – miten se toimii käytännössä? | oma URL / ei estettä | 2 |
| /artikkelit/kasinobonuksen-maksimivoitto/ | 200 / 13 451 B | Mitä tarkoittaa kasinobonuksen maksimivoitto? | oma URL / ei estettä | 2 |
| /artikkelit/ilmaiskierrosten-voitot/ | 200 / 14 009 B | Mitä tapahtuu ilmaiskierrosten voitoille? | oma URL / ei estettä | 2 |
| /artikkelit/mita-rtp-palautusprosentti-tarkoittaa/ | 200 / 13 480 B | Mitä RTP eli palautusprosentti tarkoittaa? | oma URL / ei estettä | 2 |
| /artikkelit/mita-volatiliteetti-tarkoittaa-kolikkopeleissa/ | 200 / 12 520 B | Mitä volatiliteetti tarkoittaa kolikkopeleissä? | oma URL / ei estettä | 2 |
| /demopelit/ | 200 / 8 513 B | Kokeile kolikkopelejä ilmaiseksi – demopelit | oma URL / ei estettä | 1 |
| /demopelit/book-of-dead/ | 200 / 6 259 B | Book of Dead -demo | oma URL / ei estettä | 2 |
| /demopelit/gonzos-quest/ | 200 / 6 625 B | Gonzo’s Quest -demo | oma URL / ei estettä | 2 |
| /demopelit/sweet-bonanza/ | 200 / 6 587 B | Sweet Bonanza -demo | oma URL / ei estettä | 2 |
| /demopelit/gates-of-olympus-2500/ | 200 / 6 701 B | Gates of Olympus 2500 -demo | oma URL / ei estettä | 2 |
| /demopelit/big-bamboo-2/ | 200 / 6 585 B | Big Bamboo 2 -demo | oma URL / ei estettä | 2 |
| /demopelit/money-train-5/ | 200 / 6 598 B | Money Train 5 -demo | oma URL / ei estettä | 2 |

Koonti: kaikilla 18 sivulla oli title, description ja H1. Meta descriptionit olivat ei-tyhjiä ja yksilöllisiä. Canonicalit osuivat 18/18 vastaavaan sitemap-URL:iin. Robots-meta-osumia 0, X-Robots-Tag-osumia 0.

HTML:n otsikot ja sisältö olivat reittikohtaisia, eivät etusivun fallback-sisältöä. Tämä näkyi eri H1-otsikoissa, sisältökohtaisissa meta-tiedoissa ja sivujen tekstiosuuksissa.

## Robots, sitemap ja canonicalit

- Tuotannon [robots.txt](https://ilmaiskierrokset.pages.dev/robots.txt) palautti HTTP 200 ja sisältää säännöt User-agent: *, Allow: / sekä Sitemap: https://ilmaiskierrokset.pages.dev/sitemap.xml.
- Tuotannon [sitemap.xml](https://ilmaiskierrokset.pages.dev/sitemap.xml) palautti HTTP 200 application/xml -sisältötyypillä ja jäsentyi kelvolliseksi XML:ksi.
- Sitemapissa oli 18 yksilöllistä URL:ia. Kaikki käyttivät tuotantohostia, ja jokaiselle löytyi oikea tuotantosivu sekä täsmäävä self-canonical.
- Kaikki 18 sitemap-URL:ia löytyivät myös HTML-linkeistä. Tarkastetussa kokonaisuudessa sitemapissa ei ollut puuttuvaa tai virheellistä reittiä.
- Paikallisessa sitemapissa on 21 URL:ia, joista kolme on tämän auditoinnin ulkopuolisia. Niitä ei tutkittu. Kaikki 18 tämän auditoinnin tuotanto-URL:ia ovat myös paikallisessa sitemapissa.

## HTML-linkitys ja löydettävyys

Etusivun raakaa HTML:ää analysoitiin ilman JavaScriptin suorittamista. Navigaatio- ja sisältölinkit olivat tavallisia a-elementtejä href-osoitteilla. Etusivulta löytyivät suorat linkit artikkelilistaukseen, demopelien listaukseen ja bonussivulle. Polut olivat toimivia suhteellisia tai juuresta alkavia polkuja; navigaatiossa ei ollut tyhjiä, javascript:- tai pelkkiä #-kohteita. Etusivun sisäisissä polkulinkeissä ei ollut nofollow-attribuuttia.

Tuotannon raakaa HTML:ää seuraava linkkikartoitus löysi 18/18 sitemap-URL:ia. Artikkelilistaus linkitti kaikki kahdeksan artikkelia, ja demopelien listaus kaikki kuusi pelisivua. Kaikki tärkeät alasivut ovat enintään kahden sisäisen linkkisiirtymän päässä etusivulta. Artikkeleissa on myös aiheeseen liittyviä artikkeliristiinlinkkejä ja linkkejä sivuston muihin osioihin.

Tämä osoittaa sivuston nykyisen linkkigraafin olevan teknisesti crawlattava. Se ei todista, että Google olisi jo hakenut tai käsitellyt näitä linkkejä.

## Tavallinen selaimen User-Agent ja Googlebot-tyyppinen User-Agent

Vertailu tehtiin kuudella reitillä: etusivu, bonussivu, artikkelilistaus, demopelilistaus, yksi artikkeli ja yksi demopelisivu. Käytössä oli tavallinen Chrome-tyyppinen User-Agent sekä Googlebotia muistuttava User-Agent-merkkijono.

Kaikilla kuudella reitillä status, sisältötyyppi, rungon pituus, title, description, canonical ja robots-havainnot olivat samat. HTML-runkojen SHA-256-tiivisteet olivat kummallakin User-Agentilla identtiset reitti kerrallaan.

**Rajoite:** User-Agentin vaihtaminen ei ole testi oikealla Googlebotilla eikä todista, mitä Googlen verkosta tuleva crawler saa. Käytettävissä ei ollut Cloudflaren pyyntölokeja, joista aidon Googlebotin vierailut voisi vahvistaa.

## Paikallinen rakenne ja tuotantoversion vastaavuus

Jokaiselle 18 tuotannon sitemap-reitille on paikallinen staattinen index.html-tiedosto. Sivut ovat buildless-rakennetta, kuten paikallinen README kuvaa. Etusivun, bonussivun, artikkelilistauksen, artikkelien ja demopelisivujen HTML:ssä on otsikko ja sisältö ilman JavaScriptiä.

Paikallinen _redirects sisältää vain vanhan /demo-test/-reitin uudelleenohjaukset demopelien listaukseen. Juuritason _headers-, _routes.json-, _worker.js-, wrangler.*-, functions/- tai 404.html-tiedostoja ei löytynyt. Tuotannon 18 sitemap-reitillä ei havaittu uudelleenohjauksia eikä X-Robots-Tag-otsakkeita.

Tuotannon kaikkien 18 sivun title, description ja canonical vastasivat paikallisia lähdetiedostoja. Kokonaiset HTML-rungot kuitenkin erosivat paikallisista kaikilla 18 reitillä. Työpuu on jo valmiiksi laajasti muokattu ja sisältää keskeneräisiä muutoksia, joten niitä ei yhdistetty eikä julkaistu. Pelkkä metatietojen vastaavuus ei todista paikallisten sisältömuutosten olevan tuotannossa.

### Tuntemattoman polun fallback

Testipolku https://ilmaiskierrokset.pages.dev/__crawl-audit-route-that-does-not-exist-20261103/ palautti HTTP 200, etusivun HTML:n ja etusivun canonicalin. Paikallisesta projektista puuttuu 404.html. Tämä vastaa Cloudflare Pagesin dokumentoitua oletusta: ilman juuritason 404.html-tiedostoa Pages käsittelee projektia SPA-tyyppisesti ja voi palauttaa etusivun HTML:n reiteille, joille ei löydy staattista tiedostoa ([Cloudflare Pages: Serving Pages](https://developers.cloudflare.com/pages/configuration/serving-pages/)).

Tämä on vahvistettu yleinen virhepolku, ei havainto yhdestäkään tarkastetusta sitemap-sivusta. Olemassa olevat 18 reittiä palauttavat omat sivunsa. Puuttuvan 404-sivun korjaus vähentäisi virheellisten tai poistuneiden URL:ien soft 404 -riskiä, mutta ei ole näyttöön perustuva juurisyy nykyisten 18 sivun tuntemattomuudelle.

## Juuri- ja toissijaisten syiden arvio

### Todistettu

- Tuotannon 18 sisältö-URL:ia vastaavat omia sivujaan, eivät etusivun fallbackia.
- Robots, canonicalit ja HTTP-status eivät estä niiden crawlusta.
- Sitemap ja raakaa HTML:ää seuraava sisäinen linkkigraafi sisältävät samat 18 URL:ia.
- Keskeiset alasivut ovat yhden tai kahden klikkauksen päässä etusivulta.
- Tuntemattomat polut voivat palauttaa etusivun 200-vastauksena; tämän vahvistaa suora testipyyntö.
- Paikallinen työpuu ei ole byte-for-byte sama kuin tuotanto, vaikka näiden sivujen title-, description- ja canonical-arvot vastaavat.

### Ei ratkaistavissa tällä auditoinnilla

- Miksi Search Console ei vielä ilmoita alasivuja löydetyiksi. HTTP- ja linkkitarkistukset eivät paljasta Googlebotin aikataulua, todellisia pyyntöjä tai Googlelle muodostunutta löydettävyystilaa.
- Onko oikea Googlebot vieraillut sivuilla. User-Agent-vertailu oli vain tavallisen ja jäljitellyn UA:n vastausten vertailu.
- Kuinka paljon ulkoiset linkki- ja laatumaininnat vaikuttavat crawlauksen priorisointiin. Tätä ei mitattu tässä rajatussa teknisessä työssä.

Käyttäjän toimittama URL Inspection -havainto “URL is unknown to Google” / “No referring page” viittaa siihen, ettei Google ole vielä yhdistänyt osoitteita omaan löydettyjen URL:ien graafiinsa. Tämä on annetun Search Console -tiedon tulkinta, ei tämän HTTP-auditoinnin itsenäisesti vahvistama syy.

## Priorisoidut toimet

1. **P0 – Ei havaittua korjausta 18 voimassa olevalle reitille.** Robots-asetuksia, canonicaleja tai HTML-linkkejä ei tarvitse muuttaa crawl-eston poistamiseksi: testit eivät löytäneet tällaista estettä.
2. **P2 – Lisää myöhemmin oma 404.html ja varmista tuntemattoman reitin HTTP 404.** Tämä korjaisi todistetun etusivufallbackin ja vähentäisi virheellisten tai poistuneiden URL:ien soft 404 -sekaannusta. Se ei vaadi voimassa olevien sisältösivujen muutosta.
3. **Julkaisun tarkistushuomio – Sovita paikalliset muutokset haluttuun julkaisuun erikseen.** Tuotannon ja paikallisten HTML-runkojen ero on todellinen; työpuussa on useita ennestään muokattuja ja uusia tiedostoja. Raportti ei suosittele niiden automaattista julkaisemista eikä arvioi tämän auditoinnin ulkopuolisia reittejä.

## Cloudflare-migraation kannalta olennaista

Cloudflare Pages palautti kaikki 18 voimassa olevaa sivua ja sitemapin oikealla sisällöllä. Robots-säännöt, canonicalit, HTML-linkit tai User-Agent-kohtainen vastaus eivät osoita Cloudflareen liittyvää crawl-estettä. Havaittu 200-etusivufallback on korjattavissa lisäämällä oikea 404-sivu, eikä se edellytä hosting-alustan vaihtoa.

Search Consolen sitemap-statuksen vertailua muihin hosteihin ei tehty, koska se oli rajattu pois. Tämän raportin perusteella Netlify-migraatiolle ei löytynyt teknistä perustetta; myöskään GSC-ongelman juurisyytä ei voida tällä aineistolla vahvistaa.

## Rajaukset ja varmuus

- Search Consolen sitemap-tilaa ja URL Inspection -näkymiä ei tutkittu uudelleen.
- Request indexing -pyyntöjä ei tehty.
- Rajatut Pikakasinot-reitit jätettiin tarkastamatta.
- Sivuston koodia, sisältöä, asetuksia tai DNS:ää ei muutettu; raportti on tämän tehtävän ainoa uusi tiedosto.
- Suorat HTTP-vastaukset, sitemap, robots ja HTML-linkit ovat mitattuja havaintoja. Googlen crawl- ja indeksointitila jää näiden ulkopuolelle.
