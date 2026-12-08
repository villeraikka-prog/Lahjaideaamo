# Lahjaideaamon suorituskyvyn lähtötaso — 8.12.2026

## Rajaus ja mittausmenetelmä

**Kaikki tämän raportin PageSpeed Insights -mittaukset koskevat julkista `lahjaideaamo.fi`-sivustoa, julkaistua Nordic UI -versiota `fe3b061`, ennen `perf/technical-qa`-optimointien julkaisua.** Tässä ei ole suorituskykymittausta vanhasta, UI-uudistusta edeltäneestä `2e6288f`-versiosta. Raportti ei siten osoita UI-uudistuksen vaikutusta latausaikoihin.

Etusivulta mitattiin kolme erillistä PSI-ajoa sekä mobiili- että työpöytäprofiililla. Blogilistalta `/blog/` mitattiin yksi ajo kummallakin profiililla. Kaikissa kahdeksassa tallennetussa tuloksessa **Performance, Accessibility, Best Practices ja SEO ovat 100/100**. CrUX-osio näyttää kaikissa **No Data**: käytettävissä on laboratorion lähtötaso, ei tosikäyttäjien kenttädatavertailua.

| Mittausasetus | Tallennettu arvo |
| --- | --- |
| Lighthouse | 13.7.0 |
| Selain | HeadlessChromium 158.0.8127.107 |
| Mobiili | Emulated Moto G Power, Slow 4G throttling |
| Työpöytä | Emulated Desktop, Custom throttling |
| Istunto | Single page session, Initial page load |
| Päivä | 8.12.2026 |

**FCP, LCP, TBT ja Speed Index on poimittu snapshotin `See calculator.` -linkin hash-parametreista millisekunteina.** Nämä ovat tarkemmat vertailuarvot kuin PSI-käyttöliittymän yhden desimaalin sekuntiluvut. CLS on poimittu näkyvästä mittarista: calculator-linkki pyöristää esimerkiksi mobiilin `0.001`-arvon nollaksi ja työpöydän `0.016`-arvon arvoon `0.02`. Alla oleva vaihteluväli tarkoittaa havaittua pienintä ja suurinta arvoa, ei luottamusväliä.

## Etusivu: kaikki kolme ajoa

Mitattu URL: `https://lahjaideaamo.fi/`. FCP, LCP, TBT ja SI ovat millisekunteja; CLS on yksikötön.

| Profiili | Ajo | FCP (ms) | LCP (ms) | TBT (ms) | CLS | SI (ms) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Mobiili | 1 | 902 | 1890 | 0 | 0.001 | 1139 |
| Mobiili | 2 | 904 | 1579 | 0 | 0.001 | 961 |
| Mobiili | 3 | 902 | 1886 | 0 | 0.001 | 1139 |
| Työpöytä | 1 | 246 | 419 | 0 | 0.005 | 447 |
| Työpöytä | 2 | 242 | 438 | 0 | 0.016 | 469 |
| Työpöytä | 3 | 242 | 402 | 0 | 0.016 | 398 |

### Mediaanit ja vaihteluvälit

| Mittari | Mobiilin mediaani | Mobiilin min–max | Työpöydän mediaani | Työpöydän min–max |
| --- | ---: | ---: | ---: | ---: |
| FCP | **902 ms** | 902–904 ms | **242 ms** | 242–246 ms |
| LCP | **1886 ms** | 1579–1890 ms | **419 ms** | 402–438 ms |
| TBT | **0 ms** | 0–0 ms | **0 ms** | 0–0 ms |
| CLS | **0.001** | 0.001–0.001 | **0.016** | 0.005–0.016 |
| Speed Index | **1139 ms** | 961–1139 ms | **447 ms** | 398–469 ms |

Näkyvän PSI-käyttöliittymän LCP-mediaanit pyöristyvät arvoihin 1.9 s ja 0.4 s. Jälkivertailu tulee tehdä yllä olevilla millisekuntiarvoilla.

## Blogilista: yksi lähtötasoajo

Mitattu URL: `https://lahjaideaamo.fi/blog/`. Yhdestä ajosta ei lasketa toistojen vaihteluväliä.

| Profiili | FCP (ms) | LCP (ms) | TBT (ms) | CLS | SI (ms) |
| --- | ---: | ---: | ---: | ---: | ---: |
| Mobiili | 902 | 1577 | 0 | 0.001 | 1052 |
| Työpöytä | 242 | 382 | 0 | 0.002 | 367 |

## PSI-raportit ja tallenteet

Ajat alla ovat Helsingin aikaa (EET, UTC+2). PSI-tallenteessa ilmoitettu GMT+1-aika on muunnettu lisäämällä yksi tunti.

| Kohde / ajo | Aika 8.12.2026 | Mobiiliraportti | Työpöytäraportti |
| --- | --- | --- | --- |
| Etusivu 1 | 23.18 | [PSI M1](https://pagespeed.web.dev/analysis/https-lahjaideaamo-fi/6n5ssoemlv6saabq9il5vi?form_factor=mobile) | [PSI D1](https://pagespeed.web.dev/analysis/https-lahjaideaamo-fi/6n5ssoemlv6saabq9il5vi?form_factor=desktop) |
| Etusivu 2 | 23.20 | [PSI M2](https://pagespeed.web.dev/analysis/https-lahjaideaamo-fi/arbpm9m1byby0r6846u8fm?form_factor=mobile) | [PSI D2](https://pagespeed.web.dev/analysis/https-lahjaideaamo-fi/arbpm9m1byby0r6846u8fm?form_factor=desktop) |
| Etusivu 3 | 23.24 | [PSI M3](https://pagespeed.web.dev/analysis/https-lahjaideaamo-fi/ebslw3ax7nqcfr6y1xz4a2?form_factor=mobile) | [PSI D3](https://pagespeed.web.dev/analysis/https-lahjaideaamo-fi/ebslw3ax7nqcfr6y1xz4a2?form_factor=desktop) |
| Blogilista | 23.28 | [PSI blog mobiili](https://pagespeed.web.dev/analysis/https-lahjaideaamo-fi-blog/11v3kz822odebn7d3inovt?form_factor=mobile) | [PSI blog työpöytä](https://pagespeed.web.dev/analysis/https-lahjaideaamo-fi-blog/11v3kz822odebn7d3inovt?form_factor=desktop) |

Mittarit luettiin seuraavista `/workspace/shared/`-snapshot-tiedostoista:

- `lahjaideaamo-psi-before-mobile-1.txt`, `lahjaideaamo-psi-before-mobile-2.txt`, `lahjaideaamo-psi-before-mobile-3.txt`
- `lahjaideaamo-psi-before-desktop-1.txt`, `lahjaideaamo-psi-before-desktop-2.txt`, `lahjaideaamo-psi-before-desktop-3.txt`
- `lahjaideaamo-psi-blog-before-mobile.txt`, `lahjaideaamo-psi-blog-before-desktop.txt`

## Valmistellut resurssioptimoinnit

Alla olevat luvut on mitattu paikallisista tiedostoista. Ne kuvaavat tiedostojen ja toimitusvaihtoehtojen kokoja, **eivät julkaistun version jälkimittausta tai luvattua LCP-parannusta**. Responsiivisen kuvan todellisen siirtokoon ratkaisevat selaimen valitsema kandidaatti, näkymän leveys ja pikselitiheys. Eri vaihtoehtojen säästöjä ei pidä summata yhden sivulatauksen kokonaissäästöksi.

| Resurssi / toimitusvaihtoehto | Lähtötilanteen tavut | Optimoidut tavut | Erotus |
| --- | ---: | ---: | ---: |
| Manrope, viisi fonttitiedostoa → yksi variable-tiedosto | 80 248 | 30 776 | −49 472 B (61.65 %) |
| Katalogin käyttämätön Instrument Serif -preload | 21 032 | 0 | −21 032 B |
| Etusivun hero, 1200 × 900 → uusi 800 × 600 -kandidaatti | 85 162 | 33 982 | −51 180 B (60.10 %) |
| Helsieni, 900 × 669 → uusi 640 × 476 -kandidaatti | 82 222 | 47 060 | −35 162 B (42.76 %) |
| Helsieni, 900 × 669 → uusi 360 × 268 -kandidaatti | 82 222 | 22 174 | −60 048 B (73.03 %) |
| Neljä discovery-kuvaa → neljä 320 × 320 -kandidaattia | 167 008 | 95 108 | −71 900 B (43.05 %) |
| Blogin 11 JPG-kuvaa → samankokoiset WebP q82 -versiot | 548 786 | 209 956 | −338 830 B (61.74 %) |

Etusivun 600 × 450 -herokandidaatti (19 748 B) säilyy, 800 × 600 lisätään sen ja 1200 × 900 -version väliin. `sizes` korjataan vastaamaan todellisia sarakeleveyksiä ja 600 px:n mobiilirajaa.

Neljän discovery-kuvan summat on tarkistettu erikseen:

| Kuva | Alkuperäinen | 320 × 320 -versio | Säästö |
| --- | ---: | ---: | ---: |
| `kortti-rantapolku` | 73 648 B | 38 280 B | 35 368 B |
| `kortti-keittio` | 36 558 B | 20 828 B | 15 730 B |
| `kortti-kirjat` | 32 576 B | 19 948 B | 12 628 B |
| `kortti-kuppi` | 24 226 B | 16 052 B | 8 174 B |
| **Yhteensä** | **167 008 B** | **95 108 B** | **71 900 B** |

Buildin reittikohtainen CSS-muutos jättää `nordic-editorial.css`:n pois **vain etusivulta**; sisäsivut käyttävät sitä edelleen. Pois jäävä tiedosto on 27 716 B raakana, 5 112 B gzipillä ja 4 354 B Brotli-pakkauksella paikallisesti laskettuna. Tämä poistaa etusivulta yhden stylesheet-pyynnön. Build lisää yhden `manrope-variable-latin.woff2`-preloadin kaikille sivuille; kaikki viisi säilytettyä fonttipainoa käyttävät samaa URL:ia.

Fontin merkkikattavuus, painojen vastaavuus, metriikat, lisenssi ja valmistus on dokumentoitu [fonttimuistiossa](font-performance-qa.md). Blogikuvien tiedostokohtaiset säästöt, muuttumattomat originaalit, mitat, ICC-profiilit ja visuaalinen vertailu on dokumentoitu [kuvamuistiossa](blog-image-performance-qa.md).

## Julkaisun jälkeinen vertailu

Tämän tiedoston kirjoitushetkellä optimointien julkaistua jälkimittausta ei ole kirjattu. Julkaisun jälkeen tulokset, raporttilinkit ja vertailukelpoinen mittausprofiili kirjataan PR:ään ja loppuraporttiin. Etusivun vertailussa käytetään kolmen ajon millisekuntimediaaneja ja min–max-välejä; blogin nykyinen lähtötaso on kertamittaus. Nykyiset 100-pisteiset tulokset, nollan TBT ja pieni CLS eivät yksin kerro, miten paljon pienemmät resurssit muuttavat seuraavaa laboratorioajoa.
