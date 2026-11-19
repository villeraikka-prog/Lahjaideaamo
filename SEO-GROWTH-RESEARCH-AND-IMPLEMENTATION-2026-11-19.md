# SEO-kasvutyö: kilpailijatutkimus ja toteutus

Päiväys: 19.11.2026
Kohde: `https://ilmaiskierrokset.pages.dev/`

## Tiivistelmä

Tutkitut suomalaiset kasinotarjoussivut voittavat ennen kaikkea hakuaikomusten kattavuudessa: yleisen bonuslistauksen rinnalla niillä on erillisiä sivuja ilmaiskierroksista, talletusbonuksista ja kierrätysvapaista eduista. Listauksissa käyttäjä pystyy selaamaan tarjouksia nopeasti ja löytämään keskeiset luvut ennen ehtojen avaamista. Osa kilpailijoista tarjoaa myös pidempiä ohjeita, jotka vastaavat tarjousten arviointiin liittyviin kysymyksiin.

Ilmaiskierrokset-sivustolla on jo vastaava perusrakenne: etusivu, kasinobonukset, ilmaiskierrokset, laskuri, kuusi demopeliä ja kahdeksan opasta. Tässä työssä paransin olemassa olevien sivujen välistä reittiä ja hakusivujen aiheiden erottelua sen sijaan, että lisäisin päällekkäisiä sivuja tai kasvattaisin korttien ehtotekstejä. Tarjousdataa ja kumppanilinkkejä ei muutettu.

## Tutkimuksen rajat

Tarkastelin suomenkielisiä kilpailijoiden sivuja, jotka nousivat aihehakujen verkkotuloksissa ja joiden sisältöä pystyi avaamaan. Tämä ei ole kirjautumaton, sijaintiin sidottu Google-rankkausseuranta eikä täydellinen kilpailijaluettelo. Siksi raportti kuvaa löydettyjä sivurakenteita, ei väitä yksittäisten sivujen tarkkoja Google-sijoituksia.

Kilpailijoiden omia väitteitä tarjousten tarkistamisesta tai määristä ei käsitelty riippumattomasti varmistettuina faktoina.

## Mitä kilpailijoiden sivuilla toimii rakenteellisesti

| Sivusto | Havaittu rakenne | Sovellettava oppi |
|---|---|---|
| [Bonusetu: kasinobonukset](https://bonusetu.com/kasinobonukset/) | Selkeä bonuslista, sisältölinkit kierrätysvapaisiin bonuksiin ja bonusehtojen tarkistuslistaan. | Kaupallinen lista toimii paremmin, kun käyttäjä voi jatkaa suoraan tarkempaan, samaa aihetta käsittelevään oppaaseen. |
| [Casinofy: casino bonus](https://www.casinofy.com/fi/casino-bonus/) | Tarjoustyyppien suodattimia sekä ryhmittely kierrätyskertoimen mukaan. | Tarjousmäärästä tulee helpommin hahmotettava, kun luokitteluperusteet ovat näkyvissä. Meillä on jo tarjoushaku ja suodattimet; niiden yhteyteen kannattaa tuoda aiheeseen sopivat opaslinkit. |
| [Kasinon.live: ilmaiskierrokset](https://kasinon.live/kasinobonukset/ilmaiskierroksia/) | Erillinen ilmaiskierrosten laskeutumissivu, tarjouskorttien lyhyet tärkeät luvut ja linkit tarkempiin sääntöihin. | Hakuaikomukseen kohdistettu ilmaiskierrossivu on perusteltu erillisenä laskeutumissivuna. Kortin pitää kertoa nopeasti, vaatiiko etu talletuksen ja mitä kierrätys koskee. |
| [Pactbonus: ilmaiskierrokset](https://pactbonus.fi/ilmaiskierrokset/) | Pitkä käytännön opas kierrosten nimellisarvosta, kierrätyksestä ja ehtojen eroista sekä listauksen säätimiä. | Konkreettiset laskuesimerkit ja tarjousten arviointiapu palvelevat käyttäjää paremmin kuin yleinen SEO-teksti. Meillä vastaavat oppaat ja laskuri ovat jo olemassa, joten niiden sisäistä löydettävyyttä kannattaa parantaa. |
| [Kasinokurki: bonukset](https://kasinokurki.com/bonukset) | Tarjouskortit sekä rinnakkaiset faktat, kuten kierrätys ja minimitalletus. | Korttien yhteismitalliset faktat helpottavat selaamista. Sivustollamme näitä tietoja on jo tarjousmalleissa. |

## Sivuston tärkeimmät kasvurajoitteet

### 1. Löydettävyys ja indeksointi ovat sisällöntuotantoa kiireellisempi kysymys

Käyttäjän toimittamassa Search Console -kuvassa kohdeominaisuudella näkyi yksi indeksoitu ja 20 indeksoimatonta sivua. URL-tarkastuksen esimerkissä laskurin osoite oli Googlen mukaan tuntematon, eikä sille näkynyt viittaavaa sivua tai sitemapia. Tämä kertoo, ettei lisäsivujen julkaisu yksin riitä: Googlen pitää löytää ja valita sivut indeksiin.

`Request indexing` ei ole tässä suunnitelmassa toimenpide, koska käyttäjä on kertonut kiintiön estävän sen toistuvasti. Sitemapin onnistunut lukutila toisessa Search Console -ominaisuudessa ei yksinään osoita, että kaikki `pages.dev`-URL:t on indeksoitu. Seuranta pitää tehdä sen ominaisuuden URL- ja sivuindeksointiraporteista, johon kanoniset `pages.dev`-URL:t kuuluvat.

### 2. Sisäisten linkkien aiheyhteys

Oppaissa on jo oikeaa tietoa, mutta lukijan kaupallinen seuraava askel tai syventävä sivu ei aina ollut linkitetty juuri siinä kohdassa, jossa tarve syntyy. Tämä on pieni mutta todellinen löydettävyys- ja käytettävyysaukko: selkeä, kuvaava ankkuriteksti auttaa lukijaa ja hakukonetta ymmärtämään linkin kohteen.

### 3. Etusivun hakuaiheen ja H1:n vastaavuus

Etusivun title käsittelee kasinotarjouksia ja vedonlyöntibonuksia, mutta pääotsikko puhui aiemmin vain kasinobonuksista. H1:n laajentaminen tekee etusivun näkyvästä pääaiheesta yhtenäisemmän metatietojen ja kahden tarjousryhmän kanssa. Erillinen `/kasinobonukset/` säilyy syvempänä bonusvertailuna.

## Toteutettu tässä työpaketissa

1. Etusivun H1 muutettiin muotoon **Kasinotarjoukset**. Title ja description säilyivät ennallaan.
2. Poistin tarjouskorttien teknisen huomautuksen “Kampanjakuvaus on toimitettu; ehtoja ei ole varmennettu erikseen.” Se oli ristiriidassa ylläpitäjän tekemän tarjousvahvistuksen kanssa ja heikensi suoraan pääsisällön luettavuutta. Tarjousarvot, ehdot ja affiliate-URL:t säilyivät.
3. Lisäsin `/ilmaiskierrokset/`-sivun alkuun lyhyet hyppylinkit viiteen talletuksettomaan tarjoukseen, talletusta vaativiin kierroksiin ja ilmaiskierroslaskuriin.
4. Lisäsin kontekstuaaliset linkit:
   - bonusrahaa, ilmaiskierroksia ja käteistä käsittelevästä oppaasta ilmaiskierrossivulle;
   - ilmaiskierrosten voittoja käsittelevästä oppaasta ilmaiskierrossivulle ja CasinoFriday-tarjoukseen;
   - kierrätysvaatimusoppaasta kasinobonusten vertailuun;
   - 100 ja 20 kierroksen vertailuoppaasta poistettiin vanhentunut varmistuslausuma, ja kampanjaesimerkin linkki säilytettiin.
5. Päivitin sitemapin `lastmod`-arvon vain sivuille, joiden sisältöä muutettiin: etusivu, kasinobonussivu, ilmaiskierrossivu ja neljä edellä lueteltua opasta. Päivämäärä on tämän työpäivän päivämäärä `2026-11-19`.

## Seuraavaksi priorisoitavat toimet

### P1 — Seuraa indeksointia ennen uusien sivujen lisäämistä

- Tarkista kohdeominaisuuden Pages-raportista, mitkä 20 URL:ia ovat indeksoimatta ja mikä kunkin ilmoitettu syy on.
- Tarkista Vercelissä tarjoillun sitemapin sisältö, ettei se vain vastaa `200` vaan sisältää tämänhetkiset kanoniset `pages.dev`-osoitteet. Vertaa sitemapissa olevia URL:eja Search Consolen URL-tarkastuksessa näkyviin kanonisiin URL:eihin.
- Varmista, että HTML-sivukartta ja sivuston navigaatio johtavat tärkeimpiin kaupallisiin sivuihin tavallisilla HTML-linkeillä.
- Seuraa indeksoitujen sivujen määrän muutosta; älä päättele onnistumista sitemapin “Success”-tilasta yksin.

### P1 — Vahvista sisälinkkien polut tärkeimmiltä sivuilta

- Etusivu → ilmaiskierrokset-sivu ja Book of Dead -demo.
- Ilmaiskierrokset-sivu → laskuri ja ilmaiskierrosten ehtoja selittävät oppaat.
- Kasinobonukset → kierrätys-, talletusbonus- ja maksimivoitto-oppaat.
- Artikkelit → niihin suoraan liittyvät tarjoukset, laskuri ja pelidemo-oppaat.

### P2 — Mittaa hakukyselyt ennen uusien sisältöklustereiden avaamista

Kun GSC:hen kertyy riittävästi havaintoja, vertaa kyselyitä sivuihin: esimerkiksi “ilmaiskierrokset ilman talletusta”, “kasinobonukset”, “kierrätysvapaat ilmaiskierrokset” sekä yksittäiset demopelit. Luo uusi sivu vasta, jos se palvelee selvästi erillistä hakuaikomusta eikä vain toista nykyisen sivun sisältöä.

### P2 — Päivitä hyödyllisyys olemassa olevissa sivuissa

Tarjouskorttien pääedun, minimitalletuksen ja kierrätyksen pitää pysyä helposti skannattavina. Pidemmät ehdot voi jättää avattaviksi. Oppaissa kannattaa näyttää yksi laskettu esimerkki ja linkittää laskuriin tai vastaavaan tarjoukseen silloin, kun se auttaa ratkaisemaan lukijan kysymyksen.

## Miksi en lisännyt uusia yleisiä SEO-sivuja

Sivustolla on jo aiheeseen sopivia laskeutumissivuja, laskuri ja aihekohtaiset oppaat. Useiden yleisluontoisten sivujen luominen samoille kysymyksille toistaisi sisältöä ja lisäisi ylläpidettävää tarjousten ohella. Google suosittelee ensisijaisesti ihmisille hyödyllistä sisältöä ja luonnollisia, kuvaavia sisäisiä linkkejä, ei hakusanojen toistelua.

## Lähteet

- [Google Search Central: crawlable links ja kuvaavat linkkitekstit](https://developers.google.com/search/docs/crawling-indexing/links-crawlable?hl=en)
- [Google Search Central: people-first-sisältö ja sivukokemus](https://developers.google.com/search/docs/fundamentals/creating-helpful-content?platform=hootsuite)
- [Bonusetu: kasinobonukset](https://bonusetu.com/kasinobonukset/)
- [Casinofy: kasinobonukset](https://www.casinofy.com/fi/casino-bonus/)
- [Kasinon.live: ilmaiskierrokset](https://kasinon.live/kasinobonukset/ilmaiskierroksia/)
- [Pactbonus: ilmaiskierrokset](https://pactbonus.fi/ilmaiskierrokset/)
- [Kasinokurki: bonukset](https://kasinokurki.com/bonukset)

## Jatkotutkimus ja lisäkorjaus 19.11.2026

Uusi hakutulosten otos vahvisti saman rakenteellisen havainnon mutta toi mukaan lisää suomalaisia sivuja. Tämäkään otos ei ole täydellinen kilpailijalista tai tarkka Google-sijoitusten mittaus.

| Sivusto | Hakutuloksissa havaittu sisältö | Käyttökelpoinen oppi meille |
|---|---|---|
| [Kasinopartio: ilmaiskierrokset ilman talletusta](https://kasinopartio.com/ilmaiskierrokset/ilman-talletusta/) | Oma kohdesivu hakusanalle sekä tarjouskortit, joissa tarjouksen perustiedot ovat nopeasti vertailtavissa. | Pidä talletukseton osio omana selkeänä listanaan; älä sekoita siihen talletusta vaativia tarjouksia. Meidän `/ilmaiskierrokset/` tekee jo tämän ja erottaa ryhmät otsikoilla sekä hyppylinkeillä. |
| [BonusRadar: kasinobonukset](https://bonusradar.fi/kasinobonukset/) | Bonustyypit ryhmitelty yhteen, ja sivu esittää tyyppejä myös määrinä. | Näytä luokittelu ja tarjousten määrä vain silloin, kun määrä johdetaan sivun todellisesta datasta. Älä kopioi kilpailijan numeroita tai sen markkinointiväitteitä. |
| [Kasinoluuppi: bonukset ilman talletusta](https://kasinoluuppi.fi/bonukset/ilman-talletusta/) | Erillinen hakuaikomukseen vastaava sivu ja tiivis UKK. | Vastaa suoraan sitä hakevan käyttäjän kysymykseen ennen laajempaa selitystä; erottele selvästi no-deposit-etu talletusta vaativasta tarjouksesta. |
| [Rahapelisanomat: ilmaiskierrokset ilman talletusta](https://rahapelisanomat.fi/ilmaiskierroksia-ilman-talletusta/) | Ajankohtainen laskeutumissivu, joka selittää ensin käsitteen ja jatkaa tarjouksiin sekä ehtojen tulkintaan. | Yhdistä tarjousten selailu ja lyhyt, käytännöllinen selitys. Meidän sivulla tämä on jo toteutettu listan ja oppaiden yhdistelmänä; tärkeintä on pitää ne helposti löydettävinä. |

Kilpailijoiden yksittäisiä tarjouksia, määrälukuja tai ajantasaisuusväitteitä ei ole vahvistettu, eikä niitä käytetty sivustomme tarjoustietojen lähteenä.

Paikallisen sitemapin URL-osoitteita verrattiin tavallisiin HTML-ankkurilinkkeihin. Jokaiselle sitemapin reitille löytyi vähintään yksi sivuston sisäinen linkki. Tämä tarkistus todentaa linkin olemassaolon, ei sen näkyvyyttä, indeksointia tai Googlelle välittyvää painoarvoa. Reittikartoitus ei siten osoita sisäisen linkityksen puutetta koko sivuston laajuisesti.

Lisäksi kasinobonussivun UKK sisälsi vanhentuneen väitteen, ettei talletuksettomia tarjouksia listata. Korjasin vastauksen kertomaan, että `/ilmaiskierrokset/` sisältää sekä talletuksettomat että talletusta vaativat kierrostarjoukset. Päivitin kasinobonussivun `lastmod`-päiväksi `2026-11-19`.

## Rajaukset ja validointi

- Tarjousdataa, referral-URL:eja, analytiikkaa tai sivuston muuta navigaatiota ei muutettu tämän työpaketin takia.
- Käyttäjän aiemmat muokkaamattomat työpuun muutokset säilytettiin.
- Selainpohjaista visuaalista QA:ta tai projektin testejä ei ajettu tässä tutkimus- ja toteutusvaiheessa.
- Muutoksia ei commitoitu, pusketettu eikä julkaistu.
