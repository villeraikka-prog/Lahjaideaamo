# SEO-tutkimuksen loki

**Aikavyöhyke:** Europe/Helsinki (UTC+2 tutkimusajankohtana). UTC-aikaleimat perustuvat käytettävissä oleviin kellotarkistuksiin; yksittäisten verkkohakujen millisekuntia ei tallennettu, joten kierrosten rajat ovat likimääräisiä.\
**Tutkimusikkuna, josta aikaleima on varmasti tiedossa:** noin 2.11.2026 23:54–3.11.2026 00:10 Helsinki (21:54–22:10 UTC). Tätä pidempi työaika ei ole lokitiedon perusteella todennettavissa, joten 2–3 tunnin työmäärää ei väitetä.

## Tutkimuskierrokset

### 1. Projektin tila ja vanhan auditin tarkistus

- **Aika:** 2.11.2026 noin 23:54–23:58 Helsinki (21:54–21:58 UTC), aiemmasta tutkimusvaiheen tarkistuspisteestä.
- **Kysymys:** Mitä työpuussa todella on, ja mikä on julkaisun sekä vanhan kasvuauditin lähtötilanne?
- **Menetelmä:** Git-status, HTML-reittien inventaario, sitemap, README, vanha SEO-GROWTH-AUDIT.md, robots/redirect-tiedostot.
- **Hakuja:** ei ulkoisia kyselyjä tässä kierroksessa.
- **Hyödylliset löydöt:** 21 paikallista HTML-reittiä ja 21 paikallista sitemap-URL:ia; aiempi audit kuvaa 18. Tuotannon sitemap oli 18 URL:n tilassa. Työpuussa oli 20 ennestään muokattua tiedostoa sekä käyttäjän ennestään lisäämiä untracked-kokonaisuuksia.
- **Lähteet:** projektin omat tiedostot ja Git-tila.
- **Umpikujat:** Search Console -dataa ei löydetty projektista; GSC-mittareita ei voitu raportoida.
- **Seuraava suunta:** analysoida yksittäinen local/production-reitti-ero ja selvittää, onko vika linkeissä vai julkaisutilassa.

### 2. Paikallinen crawl ja tuotannon soft-404-jälki

- **Aika:** 2.11.2026 noin 23:58–3.11.2026 00:02 Helsinki (21:58–22:02 UTC), likimääräinen.
- **Kysymys:** Onko crawlattavuudessa, sisäisissä linkeissä tai canonicaleissa konkreettinen ongelma?
- **Menetelmä:** paikalliset HTML-metatiedot, canonicalit, H1:t, robots, JSON-LD, alt-attribuutit, sisäisten linkkien polut, tuotannon sitemap/robots ja muutaman reitin vastaussisältö.
- **Hyödylliset löydöt:** kaikilla 21 paikallisella sivulla oli title, description, canonical ja yksi H1; canonicalit vastasivat sivuja; noindexiä ei ollut; sisäisten linkkien tarkistuksessa 0 rikkinäistä paikallista polkua. Pikakasinot-reiteillä tuotanto vastasi etusivun HTML:llä vaikka HTTP oli 200. Aiempi “3 orpoa artikkelia” -tulkinta kumoutui suhteellisten URLien oikealla käsittelyllä.
- **Lähteet:** paikallinen HTML/sitemap; tuotannon robots/sitemap ja reittivastaukset.
- **Umpikujat:** selaimen Lighthouse-, CrUX- tai Playwright-ympäristöä ei ollut kytketty. Staattinen HTML-metadata ei osoita Google-indeksointia.
- **Seuraava suunta:** siirry sisältökilpailuun, koska paikallisessa crawlissa ei ollut selkeää rikkinäisen sisäisen linkin ongelmaa.

### 3. Kaupalliset ilmaiskierros- ja bonushakutulokset

- **Aika:** 3.11.2026 noin 00:02–00:04 Helsinki (22:02–22:04 UTC), likimääräinen.
- **Kysymys:** Miten suomalaiset vertailusivut vastaavat hakuihin ilman talletusta ja talletusbonuksiin?
- **Käytetyt kyselyt:** ilmaiskierrokset ilman talletusta, ilmaisia kierroksia ilman talletusta, kierrätysvapaat ilmaiskierrokset, kasinobonukset, talletusbonukset; lisäksi verkkotunnusrajattuja hakuja.
- **Hyödylliset löydöt:** kaupallisissa tuloksissa näkyy paljon tarjoustaulukoita, kasino-/ehtokenttiä, FAQ:ita ja erillisiä talletus/talletusvapaa-osioita. Ajoittain hakusivun nimi ja esitettyjen tarjousten talletusvaatimus eivät vastanneet toisiaan.
- **Esimerkkilähteet:** Kasinodiili, Kasinoluuppi, Bonukset.fi, Nettikasinot.com, Nettikasinotilmantalletusta.fi, Kasinopartio, Uhmapelaajat ja CasinoProffa.
- **Umpikujat:** hakutulokset eivät tarjoa määrällistä kysyntää; useat sivustojen itse ilmoittamat “parhaat” ja ehtoväitteet eivät ole riippumattomia lähteitä.
- **Seuraava suunta:** tarkenna omaa eroa talletusvaatimuksen selkeyteen ja siirry demopelien kilpailuun.

### 4. Demopelikatalogit ja yksittäiset pelit

- **Aika:** 3.11.2026 noin 00:04–00:05 Helsinki (22:04–22:05 UTC), likimääräinen.
- **Kysymys:** Pystyykö kuuden pelin valikoima kilpailemaan laajoja demokatalogeja vastaan?
- **Käytetyt kyselyt:** ilmaiset kolikkopelit, kolikkopelit demo, Book of Dead demo, Gonzo’s Quest demo, Sweet Bonanza demo, Gates of Olympus 2500 demo; sivuhaussa muut nykyiset peliotsikot.
- **Hyödylliset löydöt:** BETO ja Casinohuoneet tarjoavat katalogeja, suodattimia, valmistajatietoja ja usein RTP-/volatiliteettiominaisuuksia; SlotsUp listaa laajasti pelejä. Tämä tekee volyymikilpailusta epärealistisen, mutta tarkka peli + demo -sivu sopii olemassa oleviin routeihin.
- **Lähteet:** [BETO demoslots](https://beto.fi/ilmaiset-kolikkopelit), [Casinohuoneet demot](https://www.casinohuoneet.fi/demot), [SlotsUp](https://fi.slotsup.com/kolikkopelit).
- **Umpikujat:** pelinimen löydettävyys ei kerro haun volyymia eikä pelisivun sijoitusta.
- **Seuraava suunta:** arvioi olemassa olevien demo-sivujen sisältöä ja varmista, ettei uusi yleinen katalogi ole tarpeen.

### 5. Pelimekaniikkojen ja sisältöaukkojen vertailu

- **Aika:** 3.11.2026 noin 00:05–00:07 Helsinki (22:05–22:07 UTC), likimääräinen.
- **Kysymys:** Mitkä informatiiviset aiheet eivät vielä ole nykyisissä kahdeksassa artikkelissa?
- **Käytetyt kyselyt:** RTP palautusprosentti, volatiliteetti kolikkopeli, wild/scatter-symboli, kolikkopelin voittotaulukko, 100 vs 20 ilmaiskierrosta.
- **Hyödylliset löydöt:** nykyinen artikkelijoukko jo kattaa bonuksen, kierrätyksen, maksimivoiton, ilmaiskierrosvoitot, RTP:n ja volatiliteetin. Wild/scatter/paytable on lähin looginen laajennus, mutta siitä löytyy suomenkielistä sisältöä jo kilpailijoilta.
- **Lähteet:** CasinoProffa, Bonusetu, Pelioppaat, Casino Guru; omat artikkelit ja artikkelidata.
- **Umpikujat:** pelikohtaisten ominaisuuksien täydentämistä ei voitu tehdä pelien ensisijaislähteisiin perustuen tämän yleisen sisältötutkimuksen yhteydessä. Uusi artikkeli ei siksi ole vielä kirjoitusvalmis.
- **Seuraava suunta:** rajaa artikkeli yhteen kuvalliseen käytännön esimerkkiin ja aseta ehdoksi GSC-kysyntä tai käyttäjäpalautteen signaali.

### 6. Laskurit ja ainutlaatuiset työkalut

- **Aika:** 3.11.2026 noin 00:07–00:08 Helsinki (22:07–22:08 UTC), likimääräinen.
- **Kysymys:** Olisiko oma bonus-/ilmaiskierroslaskuri oikeasti erottuva?
- **Käytetyt kyselyt:** ilmaiskierroslaskuri, bonuksen kierrätyslaskuri, kierrätysvaatimus laskuri, RTP laskuri.
- **Hyödylliset löydöt:** Laskuri.org laskee ilmaiskierrosten nimellisarvoa, RTP-oletusta ja kierrätystä; Kasinossa ja Kasinolokki tarjoavat bonuskierrätyksen laskentaa. Nykyisestä tarjoustiedosta puuttuvat monien laskelmien kasinokohtaiset arvot.
- **Lähteet:** [Laskuri.org](https://laskuri.org/ilmaiskierroksia/), [Kasinossa](https://www.kasinossa.fi/bonuslaskuri), [Kasinolokki](https://kasinolokki.com/bonukset/talletusbonukset).
- **Umpikujat:** laskurin lisääminen ei olisi oma kilpailuetu ilman luotettavia syötteitä ja oikeaa, rajattua kysyntää.
- **Seuraava suunta:** hylkää yleinen laskuri ja arvioi, onko kuuden pelin omista, testatuista havainnoista mahdollista tehdä rajattu oma resurssi.

### 7. Backlink-kandidaattien menetelmäseulonta

- **Aika:** 3.11.2026 noin 00:08–00:10 Helsinki (22:08–22:10 UTC), likimääräinen.
- **Kysymys:** Missä suomalaisessa sivustossa on oikea maksuton linkin sijoittelutapa, eikä pelkkä verkkosivun olemassaolo?
- **Menetelmä:** haettiin foorumeita, yhteisöjä, blogeja, avoimia julkaisuja ja linkki-/yrityshakemistoja; avattiin sääntö-, lisäys- ja kirjoittajaohjesivuja.
- **Hyödylliset löydöt:** tutkittiin 30 eri yhteisöä/sivustoa. Kaksi oli ehdollisia toimituksellisia julkaisukanavia, viisi jäi vahvistamatta ja 23 hylättiin. Forum-säännöt kielsivät useissa paikoissa markkinoinnin/affiliate-linkit; kaksi yleistä hakemistoa tarjoaa teknisesti linkin lisäyksen mutta ne hylättiin laadun ja linkkiskeeman riskin takia.
- **Lähteet:** Casino Guru, Suomi24, TechBBS, Vauva, Sijoitustieto, FutisForum5, Ilvesfoorumi, Propilkki, NettiPokeri, Casinofoorumi, Reddit, Peluuri, Blogit.fi, Yritysblogi.fi, Pirkan Blogit ja muut backlink-raportissa linkitetyt sivut.
- **Umpikujat:** monissa sivustoissa oli keskustelua, mutta ei näyttöä hyväksytystä yritys-/affiliate-linkistä. Robots-eston takia Uusi Suomi Puheenvuoron ohjeita ei voitu tarkistaa.
- **Seuraava suunta:** älä kasvata listaa määrän vuoksi. Vain Yritysblogi.fi ja Pirkan Blogit voidaan harkita ehdollisena, ei-mainosmuotoisena artikkelina.

### 8. Google-ohjeet, Search Console ja synteesi

- **Aika:** 3.11.2026 noin 00:09–00:10 Helsinki (22:09–22:10 UTC), likimääräinen.
- **Kysymys:** Miten suositukset sovitetaan Google-ohjeisiin ja oikean datan puuttumiseen?
- **Menetelmä:** avattiin Google Search Centralin people-first-, spam-, sitemap-, canonical-, JS SEO-, Article-, Breadcrumb- ja FAQ-rich-results-ohjeet sekä Search Console -raporttien vientiohjeet. Tarkistettiin saatavilla olevien pluginien joukosta GSC-dataintegraatio.
- **Hyödylliset löydöt:** sitemap ei takaa indeksointia; canonical on signaali; sisältö tulee tehdä lukijalle; FAQ-rich-result ei ole realistinen tavoite tälle sivustolle; GSC-viennin taulukko voi olla rajallinen. GSC-tiliä ei ole yhdistetty.
- **Lähteet:** Google Search Central ja Search Console -ohjeet tutkimusraportissa.
- **Umpikujat:** ei GSC CSV/XLSX-aineistoa, ei SEO-avainsanatyökalua, ei Lighthouse/CrUX-lukuja eikä kilpailijoiden backlink-tietokantaa.
- **Seuraava suunta:** kirjataan päätelmät, epävarmuudet ja seuraavat datapyynnöt neljään toimitettavaan raporttiin.

## Aikakäytön rehellinen rajaus

Liitetyn toimeksiannon tavoite oli noin 2–3 tuntia tutkimusta, jos ympäristö ja työkalut sallivat. Käytettävissä olevasta työskentelyjäljestä voidaan varmistaa vain noin 16 minuutin tutkimusikkuna 2.11.2026 21:54 UTC – 22:10 UTC (noin 23:54 – 3.11.2026 00:10 Helsinki). Aiemman tiivistetyn työn tarkkaa alkuaikaa ei voi rekonstruoida. Siksi tämä raportti ei väitä, että 2–3 tuntia olisi toteutunut; tutkimus oli iteratiivinen usealla hakureitillä, mutta aikavaatimus jäi täyttymättä. Tarkkojen start/end-aikojen puuttuessa kierrosrajat yllä on merkitty likimääräisiksi.

## Mitä seuraavalla kierroksella tutkittaisiin, jos data tulee

1. Search Console -kyselyiden sivukohtainen mapping 28/90 päivän ajalta.
2. Kuuden demo-URL:n erilliset impressions- ja klikkausluvut sekä indeksoinnin tila.
3. Jos klikit/impressions tukevat uutta peliopasta, sen lähdetietojen tarkastus pelien virallisista ohjeista.
4. Jos julkaisukanava kiinnostaa, kirjallinen toimitusvastaus Yritysblogi.fi:ltä tai Pirkan Blogeilta linkkikäytännöstä ennen artikkelin kirjoitusta.

Tämän lokin tarkoitus on osoittaa, miten hakutapaa muutettiin tuloksettomien tai matalan arvon lähestymisten jälkeen. Se ei ole väite siitä, että kaikki mahdolliset suomalaiset sivustot tai kyselyt olisi tutkittu.
