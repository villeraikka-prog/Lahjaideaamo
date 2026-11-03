# Ilmaiskierrokset.fi — SEO Deep Dive 2

**Päivä:** 3.11.2026 (Europe/Helsinki)\
**Työ:** tutkimus ja suunnittelu; ei verkkosivun tiedosto-, sisältö- tai data-muutoksia, ei commitia, pushia eikä julkaisua.\
**Tärkein havainto:** tuotannon Pikakasinot-reitit palauttavat etusivun HTML:n ja etusivun canonicalin. Ks. [PRODUCTION-ROUTE-DIAGNOSTIC.md](PRODUCTION-ROUTE-DIAGNOSTIC.md).

## Tiivistelmä

Paikallisessa työpuussa on 21 HTML-reittiä, mutta tuotannon sitemapissa on 18 URL:ia. Kolme paikallista Pikakasinot-reittiä ei ole julkaistussa `main`-lähteessä: ne palautuvat tuotannossa HTTP 200:lla etusivun sisältönä. Tämä on tekninen soft-404 ja tämän tutkimuksen selvästi tärkein SEO-ongelma.

Nykyinen sisältö kattaa jo kaupalliset etusivun ja talletusbonusten intentiot, kahdeksan bonus- ja peliaiheista artikkelia sekä kuuden pelin demohubin ja pelisivut. Arvioin aiemman raportin 24 sisältömahdollisuutta: 19 on jo toteutettu paikallisissa sivuissa, 3 on nykyisiin sivuihin sisällytettäviä jatkokysymyksiä ja 2 (wild/scatter sekä voittotaulukko) on ehdollisia, yhdistettäväksi tarkoitettuja sisältöideoita. Uusia URL-osoitteita ei nyt perustella ilman GSC-signaalia.

Tutkimuksessa löytyi 15 lisäkysymystä tai kyselyklusteria. Niistä osa sopii lyhyiksi selvennyksiksi nykyisiin sivuihin; useat vaatisivat puuttuvaa kasino- tai pelikohtaista tietoa. Ne eivät ole 15 artikkelin julkaisulista.

Hakumääriä, vaikeusasteita, sijoituksia tai ennustettua liikennettä ei ole saatavilla. Google-autocomplete palautti ehdotuksia esimerkiksi ilmauksille “ilmaiskierrokset ilman kierrätystä” ja “kasinobonus ilman talletusta”; ehdotukset ovat kyselymuotojen vihjeitä, eivät volyymi- tai ranking-todisteita.

## 1. Havaitut faktat

### Paikallinen ja julkaistu sivusto

- Paikallisessa työpuussa ja sitemapissa on 21 HTML-reittiä: etusivu, bonussivu, 3 Pikakasinot-sivua, artikkelilista ja 8 artikkelia, demopelihubi ja 6 pelisivua.
- Tuotannon sitemapissa on 18 URL:ia. Paikallisten `pikakasinot/`- ja `kasinot/`-hakemistojen sivut ovat Gitin ulkopuolisia untracked-tiedostoja.
- Tuotannon `/pikakasinot/`, `/kasinot/ninjacasino/` ja `/kasinot/boostcasino/` palauttavat etusivun kanssa saman 26 656 tavun HTML-vastauksen ja saman SHA-256-tiivisteen. Kaikissa näkyy etusivun title, H1 ja canonical. Tulos on HTTP 200, mutta sivut eivät ole siellä oikein.
- robots.txt sallii indeksoinnin, viittaa tuotannon sitemap-URL:iin, eikä testatuilla reiteillä ollut `X-Robots-Tag`-otsaketta. Näiden Pikakasinot-reittien vika ei johdu robots-estosta.
- Cloudflare Pagesin [serving documentation](https://developers.cloudflare.com/pages/configuration/serving-pages/) kuvaa, että ilman juuren `404.html`-tiedostoa tuntematon polku voi palautua juuren HTML:nä SPA-varatilassa. Tämä vastaa havaittua sisältöä.
- Sivusto on buildless staattinen HTML/CSS/JS-sivusto. Tarjouskorttien ja artikkeleiden pääteksti on staattisessa HTML:ssä; Google ei tarvitse JavaScript-renderöintiä lukeakseen ydinsisältöä. Google suosittelee silti crawlattavia `<a href>`-linkkejä ([JavaScript SEO](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics), [linkkien parhaat käytännöt](https://developers.google.com/search/docs/crawling-indexing/links-crawlable)).
- Aiemman tutkimuksen paikallistarkastuksessa kaikilla HTML-sivuilla oli title, description, canonical ja yksi H1; kanoniset URL:t vastasivat paikallisia sivuja. Tuotannon kaikkien 18 URL:n tuoretta metadatacrawlia ei tehty tässä tehtävässä uudelleen; reittidiagnostiikka koski kolmea ongelmareittiä sekä sitemapia ja robots.txt:tä.

### Search Console ja mittaus

Projektista ei löytynyt GSC-yhteyttä eikä CSV/XLSX-vientiä. Avointa GSC-työkalua ei ole käytettävissä. Siksi emme tiedä sivukohtaisia näyttökertoja, klikkauksia, CTR:ää, keskimääräistä sijoitusta, kyselyitä, indeksointitilaa tai backlinkkejä. Hakumäärä- ja vaikeusastetyökalua ei ollut.

Google-tulossivun suora HTML-haku palautti JavaScript-/enablejs-haasteen. Bingin suorat tulossivut vastasivat testatuissa kyselyissä epäolennaisilla, väärän kielialueen tuloksilla. Näitä ei käytetty ranking-todisteina. Käytin vaihtoehtoista verkkohakua, suoria julkisia sivuja ja Googlen autocomplete-endpointia; nämä tuottavat esimerkkejä kyselyistä ja sivutyypeistä, eivät personoitua Google SERP -mittausta.

## 2. Aiemman raportin 24 mahdollisuuden validointi

“Toteutettu” tarkoittaa, että sisältö tai URL löytyy paikallisesta toteutuksesta; se ei väitä, että Google olisi indeksoinut sen. 24 kohdan lähde ja alkuperäiset suositukset löytyvät [SEO-GROWTH-RESEARCH.md](SEO-GROWTH-RESEARCH.md).

| # | Mahdollisuus | Tila ja johtopäätös |
|---:|---|---|
| 1 | Ilmaiskierrokset ilman talletusta | **Toteutettu:** etusivun pääintentio ja viisi ydintarjousta. Säilytä päärooli. |
| 2 | Kasinobonukset ja talletusbonukset | **Toteutettu:** `/kasinobonukset/` on erillinen kaupallinen sivu. Säilytä erottelu etusivusta. |
| 3 | Ilmaiskierrokset ilman talletusta vs. talletuksen jälkeen | **Toteutettu:** sivujen ryhmittely ja kortit erottavat talletusvaatimuksen. Lyhyt kontekstuaalinen ristiinlinkki on hyödyllinen. |
| 4 | Miksi 100 kierrosta ei aina voita 20:tä | **Toteutettu:** oma artikkeli; pidä laskelma ja kierrosarvon ero keskiössä. |
| 5 | Mitä ilmaiskierrosten voitoille tapahtuu | **Toteutettu:** oma pääartikkeli. Ristiinlinkitys artikkelista 1 ja 3 vastaa lukijan jatkokysymykseen. |
| 6 | 10x/20x/35x kierrätysvaatimus | **Toteutettu:** oma artikkeli konkreettisine laskuineen. Ei tarvetta rinnakkaiselle kertoimien sanastosivulle. |
| 7 | Kasinobonuksen maksimivoitto | **Toteutettu:** oma artikkeli. Pidä bonuskatto ja maksimivoitto erillään. |
| 8 | Talletusbonus käytännössä | **Toteutettu:** oma artikkeli ja bonussivu. Sisäinen linkki bonussivulle on tärkeä. |
| 9 | Bonusraha, ilmaiskierrokset ja käteinen | **Toteutettu:** oma erotteleva artikkeli; yksityiskohtainen voittojen käsittely kuuluu artikkeliin 6. |
| 10 | RTP/palautusprosentti | **Toteutettu:** oma artikkeli. Älä esitä RTP:tä lyhyen session ennusteena. |
| 11 | Volatiliteetti | **Toteutettu:** oma artikkeli. RTP:n ja osumatiheyden erottelu on luonteva lyhyt lisä. |
| 12 | Book of Dead demo | **Toteutettu:** oma pelisivu. Mahdollinen näkyvyys exact-match-haussa on hypoteesi, koska GSC-data puuttuu. |
| 13 | Gonzo’s Quest demo | **Toteutettu:** oma pelisivu; sisältöä voi laajentaa vain peliversion tosilla ominaisuuksilla. |
| 14 | Sweet Bonanza demo | **Toteutettu:** oma pelisivu; sama lähderajaus. |
| 15 | Gates of Olympus 2500 demo | **Toteutettu:** oma erillisen version pelisivu. Älä sekoita muihin Gates-versioihin. |
| 16 | Big Bamboo 2 demo | **Toteutettu:** oma pelisivu; pelinimellä ja tarkalla versiolla. |
| 17 | Money Train 5 demo | **Toteutettu:** oma pelisivu; pelisivun tiedot on erotettava muista Money Train -versioista. |
| 18 | Ilmaisten demopelien hubi | **Toteutettu:** kuuden pelin hubi. Katalogikilpailu on määrältään paljon suurempi, joten kuratoitu valikoima on rehellinen asema. |
| 19 | Demo vs. oikean rahan peli | **Toteutettu osittain:** demohubin virtuaalikrediittiselite vastaa peruskysymykseen. Pidä vastaus lyhyenä, älä lupaa peliversioiden yhtäläisyyksiä ilman näyttöä. |
| 20 | Wild- ja scatter-symbolit | **Ei omaa artikkelia:** kilpailijoilla on aiheesta sisältöä. Yhdistä tarvittaessa yhteen käytännön symboli-/paytable-oppaaseen, jos GSC tai käyttäjäpalaute tukee. |
| 21 | Voittotaulukon lukeminen | **Ei omaa artikkelia:** yhdistä kohtaan 20; vaatii käyttöoikeuksiltaan turvallisen oman havainnekuvan ja pelin viralliset säännöt. |
| 22 | RTP:n ja volatiliteetin ero | **Toteutettu kahden artikkelin kautta:** yksi lyhyt vertailu ja ristiinlinkki, ei uutta URL:ia. |
| 23 | Mitä ilmaiskierros tarkoittaa | **Toteutettu hajautettuna:** artikkelit 1, 3 ja 6 kattavat eri näkökulmat. Älä kopioi samaa määritelmää. |
| 24 | Pääetu vs. talletukseen sidottu lisäetu | **Toteutettu:** etusivun tarjouskortit erottavat edut. Säilytä ero ja linkitä talletusbonusosioon. |

**Yhteenveto:** 19 mahdollisuutta on jo paikallisesti toteutettu, 3 ovat olemassa olevan sisällön tarkennuksia/ristilinkkejä (#3, #19, #22), 2 ovat ehdollisia yhdistettyjä oppaita (#20–21). Mikään ei perustele 24:n rinnalle 24 uutta sivua.

## 3. 15 lisäkyselyä ja sisältömahdollisuutta

Alla “autocomplete” on vain sanamuotosignaali. “SERP/sivu” tarkoittaa, että vastaava kenttä tai käsittely näkyi tarkastetulla suomalaisella kilpailijasivulla. “Hypoteesi” tarkoittaa, ettei kysyntää ole varmennettu. Uudet URL:t eivät ole oletussuositus.

| # | Kysely-/kysymysaihio | Havaintopohja ja oma sivu | Rajaus / prioriteetti |
|---:|---|---|---|
| 1 | Ilmaiskierrokset ilman kierrätystä | Google autocomplete palautti täsmällisen muunnelman; nykyinen artikkeli 2 selittää kierrätyksen, etusivun data kattaa osan tarjouksista. | **P1, nykyisille sivuille.** Älä tee yleistä “kaikki tarjoukset” -listaa ilman kasinokohtaista ehtodataasi. |
| 2 | Ilmaiskierrokset ilman talletusta ja kierrätystä | Autocomplete palautti yhdistelmäkyselyitä. | **P2, FAQ/termien selvennys.** Tarjouksen kelpoisuus pitää osoittaa tarjoustiedoista. |
| 3 | Kasinobonus ilman talletusta | Autocomplete palautti; kilpailijasivuilla “bonus ilman talletusta” on usein erillinen sisältötyyppi. | **P2, käsitteiden erottelu.** Nykyiset viisi no-deposit-tarjousta ovat ilmaiskierroksia; älä nimeä niitä bonusrahaksi. |
| 4 | Rekisteröitymällä saatavat ilmaiskierrokset vs. ilman rekisteröitymistä | Autocomplete ehdotti “ilmaiskierrokset rekisteröitymällä”; kaksi eri käyttäjän toimenpidettä sekoittuvat hakutuloksissa. | **P2, vain selittävä FAQ.** Älä lupaa rekisteröitymättömyyttä tai tiettyä aktivointia ilman kampanjatietoa. |
| 5 | Käteiskierrokset vs. ilmaiskierrokset | Autocomplete palautti “kasino käteiskierrokset”; kilpailijoiden bonussivuissa käytetään sekä “käteiskierros” että “free spin”. | **P2, artikkeli 1:n termiselvennys.** Määritelmää ei pidä yleistää kaikkiin kasinoihin. |
| 6 | Kuinka paljon yksi ilmaiskierros on euroina? | Talleta.com ja Kasinoluuppi näyttävät kierroksen arvoa ja kertolaskua; omassa tarjoustiedossa ei ole kierroshintoja. | **P2, artikkeli 3:n esimerkki, ei tarjouslaskuria.** Ei voida laskea omien tarjousten arvoa puuttuvalla yksikköarvolla. |
| 7 | Milloin ilmaiskierrokset vanhenevat? | Kilpailijasivut nostavat voimassaoloajan esiin; oma nykyinen tarjousdata ei sisällä sitä. | **P3 / defer.** Älä lisää yleistä tai keksittyä määräaikaa. |
| 8 | Mihin peliin ilmaiskierrokset käyvät? | Kilpailijoiden vertailuissa pelirajoitus on näkyvä kenttä. Nykyinen tarjousdata ei tue kaikkia pelikohtaisia vastauksia. | **P3 / defer tarjouksissa.** Lisää vain kampanjan lähteestä toimitettu peli. |
| 9 | Talletusbonus ilman talletusta vai talletuksen kanssa | Autocomplete + kilpailijoiden erilliset osiot osoittavat käsitteellistä sekaannusta. Etusivu ja `/kasinobonukset/` jo jakavat kaupalliset intentiot. | **P1, sisälinkitys.** Ei uutta sivua. |
| 10 | Kierrätetäänkö bonusraha, talletus vai molemmat? | Artikkelit 2 ja 4 käsittelevät kerrointa ja talletusbonusta; kilpailijat listaavat kierrätyspohjaa vertailukenttänä. | **P2, täsmennys nykyiseen artikkeliin.** Kasinokohtaista ehtoa ei päätellä yleissäännöstä. |
| 11 | Mikä on bonuksen maksimipanos kierrätyksen aikana? | Tarkastetuilla vertailusivuilla maksimipanos esiintyy kenttänä; sivustolla ei ole kaikkien tarjousten arvoja. | **P3 / defer.** Artikkeli voi määritellä termin lyhyesti, mutta ei täyttää kasinokohtaisia numeroita. |
| 12 | Vaikuttaako pelin panos tai pelirajoitus bonuksen kierrätykseen? | Kilpailijoiden ehtokentät ja artikkeleissa käsitellyt kierrätyksen laskukaavat; yksittäisen kampanjan peliosuuksia ei ole toimitettu. | **P3 / defer.** Ei laskuria tai prosenttitaulukkoa ilman ehtoja. |
| 13 | Pitääkö bonus aktivoida koodilla vai automaattisesti? | Haku on uskottava käyttäjän toimenpidekysymys, mutta tämän kierroksen autocomplete ei antanut sille vahvistusta eikä tarjousdata kerro mekanismia. | **Hypoteesi, P3.** Ei sisältöä ennen tarjouksen aktivointitietoa. |
| 14 | Onko saman kolikkopelin RTP aina sama kasinolla? | Suomalaiset pelisivut huomauttavat RTP-versioista; oma RTP-artikkeli käsittelee palautusprosenttia. | **P2, artikkelin 7 lyhyt täsmennys**, jos se perustuu peli-/operaattorikohtaiseen ensisijaiseen lähteeseen. Ei yleistä taulukkoa. |
| 15 | Tarkoittaako korkea volatiliteetti harvempia osumia? | Volatiliteettioppaat vertaavat myös osumatiheyttä; nykyiset artikkelit 7 ja 8 voivat vastata ristiinlinkillä. | **P2, olemassa olevien artikkelien ristiinlinkki/FAQ.** Ei uutta sanastosivua. |

Autocomplete-evidenssi kerättiin Suomen kieli- ja alueparametreilla ehdotepalvelusta; se ei ilmoita volyymiä. Tarkemmat kyselyt kuten “ilmaiskierroksen arvo”, “voiko demopelissä voittaa rahaa” ja “pelin RTP eri kasinoilla” eivät palauttaneet ehdotusta. Tämä ei ole näyttö kysynnän puuttumisesta.

## 4. Kilpailijat: sivurakenteet ja aidot aukot

| Sivusto | Havaittu rakenne | Mitä sivusto tekee hyvin / realistinen aukko |
|---|---|---|
| [Kasinoluuppi: ilmaiskierrokset](https://kasinoluuppi.fi/bonukset/ilmaiskierrokset/) | Pitkä artikkelimainen johdanto, päivämäärä/toimittaja, 12 kasinon vertailu, nimellisarvo, pelit, kierrätys, voimassaolo ja FAQ sekä sisäinen navigaatio bonus- ja maksusivuihin. | Paljon kenttiä ja laaja luottamuskehys. Sivuston mahdollisuus on vain tarkasti toimitetuilla tiedoilla näkyvä talletusvaatimus ja pääedun/lisäedun jako, ei laajuuden kopiointi. |
| [Talleta: ilmaiskierrokset](https://talleta.com/ilmaiskierroksia/) | Kortit/taulukko: bonus, kierrätys, minitalletus ja lisenssi; lisäksi vastuuvapaus- ja toimituslinkit. | Vertailu on nopeasti luettavissa. Oma data ei tue kaikkia samoja kenttiä, joten niitä ei pidä jäljitellä. |
| [Casinohuoneet: demot](https://www.casinohuoneet.fi/demot) | Pelikatalogi, 323 kokonaispeliä (sivun tarkastushetken ilmoitus), suodattimet tarjoajalle, volatiliteetille, teemalle ja RTP:lle; listassa demo-CTA, nimi ja tarjoaja. | Katalogin määrä ja suodatus ovat kilpailuetu. Kuuden pelin sivuston järkevä asema on pieni kuratoitu valikoima, ei katalogihaku. |
| [BETO: ilmaiset kolikkopelit](https://beto.fi/ilmaiset-kolikkopelit) | Suuri pelilista ja useita lajiteltavia peliominaisuuksia, kuten RTP ja volatiliteetti (sivun lokakuun 2026 näkymässä ilmoitettiin tuhansia pelejä). | Sama määräkilpailu. Vältä toistuvia templated-pelisivuja; lisää vain tarkat peliversion tiedot. |
| [Kasinossa: bonuslaskuri](https://www.kasinossa.fi/bonuslaskuri) ja [Laskuri.org](https://laskuri.org/ilmaiskierroksia/) | Laskureissa käyttäjä syöttää bonuksen/talletuksen, kierrätyskertoimen tai kierroksen arvon. | Yleislaskuri ei erotu nykyisellä datajoukolla: kierroksen euroarvo, kierrätyksen kohde, peliosuudet ja muut laskennan syötteet puuttuvat. |
| [CasinoProffa: volatiliteetti](https://casinoproffa.fi/volatiliteetti/) ja [Pelipotti: miten kolikkopelit toimivat](https://pelipotti.fi/oppaat/miten-kolikkopelit-toimivat/) | Laajat sanasto-/mekaniikkaoppaat ja RTP:n, volatiliteetin, symbolien ja pelitaulukon yhdistäminen. | Näiden aiheiden yleiset määritelmät eivät ole sisältöaukko. Mahdollinen lisäarvo edellyttää oman demopelin lähdepohjaista havainnollistusta. |

Kilpailijoiden tiedot ovat havainto sivun tarkastushetkeltä, eivät riippumattomasti vahvistettuja kampanjaehtoja. Kilpailijoiden tarjoukset, arvioinnit tai yleistävät maksuaikaväitteet eivät ole tämän sivuston lähdeaineistoa.

## 5. Googlen people-first-ohjeet ja sisältölinja

Googlen [people-first content -ohje](https://developers.google.com/search/docs/fundamentals/creating-helpful-content) painottaa omaa lisäarvoa ja lukijan tyydyttävää vastausta. Tälle sivustolle konkreettinen sovellus ei ole lisää tekstimäärää vaan:

1. Varmista että jokainen sitemap-URL palvelee omaa sivuaan oikealla canonicalilla.
2. Pidä etusivu ilmaiskierrosten vertailuna ja `/kasinobonukset/` talletusbonusten sivuna.
3. Linkitä kahdeksan artikkelia jatkokysymysten mukaan ilman määritelmien toistoa.
4. Tee pelisivuista hyödyllisiä vain sellaisilla peliominaisuuksilla, jotka on varmistettu juuri kyseisen peliversion virallisesta ohjeesta tai todellisesta demosta.
5. Älä lisää arvioita, tähtiluokituksia, päivityspäiviä tai ehtoja ilman omaa näyttöä.

Googlen [snippet-ohje](https://developers.google.com/search/docs/appearance/snippet) sanoo, että hakukatkelma voidaan muodostaa sivun tekstistä; meta description ei takaa tiettyä snippettiä. [Linkkiohje](https://developers.google.com/search/docs/crawling-indexing/links-crawlable) edellyttää crawlattavia, kuvaavia linkkejä. Nämä ovat nykyisessä staattisessa rakenteessa helpommin toteutettavissa kuin JS-renderöidyllä listalla.

## 6. Konkreettiset tekniset parannukset

1. **P0 — julkaise/ratkaise kolme pehmeää 404-reittiä.** Tarkista ennen julkaisua, mitkä paikalliset sivut on tarkoitus viedä tuotantoon; toimita niitä vasta hyväksytyssä Git-julkaisussa. Pyydä jokaiselta reitiltä oma sisältö, title, H1 ja self-canonical. Tuotannon sitemapin pitää vastata julkaistuja sivuja.
2. **P1 — lisää projektin myöhemmässä, erikseen hyväksytyssä toteutuksessa juuren `404.html`.** Pagesin dokumentoitu SPA-varatila voi muuten palauttaa etusivun tuntemattomalle polulle. Testaa että satunnainen osoite palauttaa oikean 404:n.
3. **P1 — hanki GSC-lähtötaso.** Vienti: Web-haku, Suomi, 28 ja 90 päivää; Queries- ja Pages-taulukot (impressions, clicks, CTR, average position); lisäksi Page indexing, Sitemap ja URL Inspection tärkeille sivuille. Tiedot puuttuvat eikä niitä korvata hakutyökalun arviolla.
4. **P2 — tarkista sisälinkit ensisijaisesti kysyntä-/indeksitiedon jälkeen.** Etusivu ↔ bonussivu; artikkeli 1 → 6, 2 → 5, 3 → 6/7/8 ja 4 → 5/6; pelisivut takaisin demohubiin. Vältä navigaation tai sivumäärän kasvattamista.
5. **P2 — mittaa kuvat ja kenttäsuorituskyky ennen optimointia.** Aiempaan tutkimukseen kirjattu hero-kuva oli noin 1,99 MB, mutta Lighthouse/CrUX-mittausta ei saatu. Tämä on tarkistuskohde, ei todettu ranking- tai Core Web Vitals -vika.

## 7. Rajoitteet ja luottamus

- **Korkea varmuus:** production route-bodyt, sitemap- ja robots-vastaukset, Gitin tracked/untracked-tiedostot, sivujen näkyvä rakenne ja Google Search Centralin ohjeet.
- **Keskitaso:** hakuintentioiden ja kilpailijan sisältörakenteen laadullinen vertailu.
- **Matala/ei mitattu:** kysyntä, kilpailuvaikeus, sijoitukset, liikenne, CTR, konversio ja backlinkkien määrä/arvo.
- Search Console-, keyword-volume- ja kolmannen osapuolen backlink-työkaludataa ei ollut. Google SERP ei auennut HTML:nä ja Bingin suora haku oli epäluotettava. Autocomplete-tuloksia käytettiin vain kyselymuotojen löytämiseen.
- Tämä tehtävä ei selvittänyt rahapelilainsäädäntöä eikä arvioi markkinointimallin sallittavuutta.

## Lähteet

- [Cloudflare Pages: serving pages](https://developers.cloudflare.com/pages/configuration/serving-pages/)
- [Google Search: people-first content](https://developers.google.com/search/docs/fundamentals/creating-helpful-content)
- [Google Search: JavaScript SEO](https://developers.google.com/search/docs/crawling-indexing/javascript/javascript-seo-basics)
- [Google Search: crawlable links](https://developers.google.com/search/docs/crawling-indexing/links-crawlable)
- [Google Search: snippets and meta descriptions](https://developers.google.com/search/docs/appearance/snippet)
- [Kasinoluuppi: free spins](https://kasinoluuppi.fi/bonukset/ilmaiskierrokset/)
- [Talleta: free spins](https://talleta.com/ilmaiskierroksia/)
- [Casinohuoneet: demos](https://www.casinohuoneet.fi/demot)
- [BETO: free slots](https://beto.fi/ilmaiset-kolikkopelit)
- [Pelipotti: how slots work](https://pelipotti.fi/oppaat/miten-kolikkopelit-toimivat/)
- [CasinoProffa: volatility](https://casinoproffa.fi/volatiliteetti/)
- Aiempi projektitutkimus: [SEO-GROWTH-RESEARCH.md](SEO-GROWTH-RESEARCH.md), [SEO-IMPLEMENTATION-ROADMAP.md](SEO-IMPLEMENTATION-ROADMAP.md).
