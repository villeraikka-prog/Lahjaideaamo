# SEO Deep Dive 2 — tutkimusloki

**Tarkastelupäivä:** 3.11.2026 (Europe/Helsinki)\
**Tutkimuksen aktiivinen aika:** noin 20 minuuttia (aloitus paikallisen ajan mukaan noin 00:14, viimeiset lähde- ja tiedostotarkistukset noin 00:34; raporttien viimeistely tähän päälle). Tämä on todellinen työskentelyaika, ei 2–3 tunnin tutkimus.\
**Valmistuneet tutkimussyklit:** 16 temaattista sykliä; syklin sisällä saattoi olla useita kyselyitä tai sivuavauksia.

## Tutkimussyklit

1. Tarkistettiin Git-haara/tila, paikallinen sitemap ja kolme production-reittiä suoraan HTTP:llä.
2. Vertailtiin kolmen reitin status, loppuosoite, vastauksen SHA-256, title/H1/canonical/robots sekä tuotannon etusivuun.
3. Verrattiin paikallista 21 URL:n sitemapia tuotannon 18 URL:iin; selvitettiin missing route -tiedostojen tracked/untracked-tila.
4. Tarkistettiin Cloudflare Pagesin dokumentoitu puuttuvan polun/`404.html`-fallback ja paikalliset `_redirects`, `_headers`, `404.html`, Functions-konfiguraation löydöt.
5. Luettiin neljä aikaisempaa tutkimusraporttia sekä niiden nykyinen 24 kohdan sisältösuunnitelma ja 30 backlink-kandidaatin luokittelu.
6. Tarkistettiin sivuston nykyinen paikallinen reittiryhmittely, artikkeleiden, demojen ja tarjoussivujen hakuroolit aikaisempien raporttien ja nykyisten tiedostojen avulla.
7. Haettiin suomenkielisiä bonukset-, ilmaiskierros- ja demokyselyitä vaihtoehtoisella hakutyökalulla ja avattiin kilpailijoiden näkyviä sivuja.
8. Tarkistettiin aiemman backlink-raportin seitsemän epävarmaa kohdetta erikseen: NettiPokeri, Casinofoorumi, Reddit r/Finland, Uusi Suomi Puheenvuoro, Lisää linkki, Yritysblogi.fi, Pirkan Blogit.
9. Haettiin kilpailijoiden domain-mainintoja ja ulkoisia viittauksia nimeltä; havaittiin hakukonetulosten puutteet ja omien profiilien/affiliate-testimonialien rajallisuus.
10. Testattiin Bingin suoraa HTML-hakua eri termeillä. Vastaukset olivat usein väärän alueen tai aiheen sivuja, joten Bing-hakua ei käytetty SERP- tai kilpailijarankingien lähteenä.
11. Haettiin Google-autocomplete Suomen kieli-/alueasetuksilla useille kyselyille. Kirjattiin ehdotetut fraasit, mutta ei johdettu niistä volyymiä.
12. Seulottiin 40 uutta suomalaista/suomeksi suunnattua backlink-kandidaattia peliyhteisöistä, hakemistoista, blogeista, medioista ja järjestöistä; luokiteltiin mekanismin, aiheen ja hinnan perusteella.
13. Avattiin erikseen peliyhteisöjen sivuja/sääntöjä (KonsoliFIN, Fintendo, Pelilauta, Pelisivut.org, Jonneweb, Pelikaista) ja hylättiin väärät yleisöt tai kielletyt linkit.
14. Avattiin blogien/vieraskynien ohjeita (Blogit.fi, Linkki.org, Linkkiluettelo, Pirkan Blogit, New Finland, Kirjoittaminen.fi, Puoliksi Tehty, Liikkuvakoti); erotettiin tekninen lomake toimituksellisesta hyväksynnästä.
15. Tutkittiin lisähakemistot ja ehdotus-/julkaisumekanismit (Paikallinen Yritys, Me.app, 020100, Topfirmat, Bizni, Lohjan Sanomat ja lähikandidaatit); hylättiin yritysprofiili ilman todellista yritystietoa ja maksulliset sijoitukset.
16. Avattiin kilpailijoiden ilmaiskierros-, demo-, laskuri- ja pelimekaniikkasivuja (Kasinoluuppi, Talleta, Casinohuoneet, Pelipotti, CasinoProffa) ja päivitettiin 24 olemassa olevan mahdollisuuden sekä 15 uuden kysymysaiheen arviot.

## Työkalut ja epäonnistuneet menetelmät

- Tuotantoreittien tarkistus tehtiin `Invoke-WebRequest`/HTTP-pyynnöillä ja sisältötiivisteillä; selainohjausta ei käytetty eikä sen suojausrajoitusta kierretty.
- Google-tulossivu ei tarjonnut luettavaa suoraa HTML:ää, vaan JavaScript-/enablejs-haasteen. Google autocomplete toimi mutta ei palauta hakumääriä.
- Bingin suorat tulossivut palauttivat useissa kohdekyselyissä esimerkiksi speedtest-, uutis-etusivu- ja Copilot-tuloksia. Bing hylättiin SERP-näyttönä.
- Vaihtoehtoinen verkkohaku toimi discovery-tasona; sitä ei käsitelty lokalisoituna tai personoimattomana Google-sijoituskatsauksena.
- Ahrefs/Semrush/Majestic-työkalua tai vastaavaa kilpailijoiden backlink-indeksiä ei ollut yhdistettynä. Hakukoneen exact-domain-haut eivät anna täydellistä referring-domain-listaa.
- GSC-tiliä tai vientitiedostoja ei löytynyt projektista. Ei GSC-numeroita, traffic-estimaatteja tai keyword volume -lukuja keksitty.
- Osa kandidaattisivuista palautti 404/ei avautunut tai ohje oli robots-rajoitettu. Ne merkittiin epävarmoiksi, ei myönteisiksi.

## Lopputilanne

- **24 vanhaa sisältömahdollisuutta:** 19 jo toteutettu paikallisesti; 3 ovat nykyisten sivujen tarkennuksia/ristilinkkejä; 2 ovat ehdollisia yhdistettyjä opasideoita. Erottelu on [SEO-DEEP-DIVE-2.md](SEO-DEEP-DIVE-2.md):ssa.
- **15 lisäaihetta/kysymystä:** tunnistettu. Osa perustuu autocompleteen tai kilpailijoiden vertailukenttiin, osa on eksplisiittisesti hypoteeseja. Nämä eivät ole 15 uutta sivua.
- **Backlinkit:** 7 aiempaa epävarmaa kandidaattia päivitetty; 40 uutta kandidaattia seulottu; 0 uutta suositeltavaa maksutonta paikkaa. Aiemman 30 kohteen tulokset ovat alkuperäisessä raportissa.
- **Tuotantovika:** kolme soft-404-reittiä vahvistettu bittitasolla; täsmällinen ehdotus on tuotantodiagnoosissa.

Tutkimuksen rajoitukset on kerrottu raporttien omissa lähde- ja varmuusosioissa. Työtä ei markkinoida 2–3 tunnin syväselvityksenä.
