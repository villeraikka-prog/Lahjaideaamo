# Blogin korttikuvien responsiivinen toimitus

Tarkistettu 8.12.2026. Lähtöversio on julkaistu tekninen päivitys `0f875ba` (PR #3). Tämä jatkomuutos koskee vain `/blog/`-listan 11 korttikuvaa: 22 uutta WebP-tiedostoa ja niiden `srcset`-/`sizes`-attribuutit `scripts/blog-pages.mjs`-generaattorissa.

## Havaittu tarve

PR #3:n jälkeisen PageSpeed Insights -mittauksen laajennettu **Improve image delivery** -diagnostiikka tunnisti työpöydällä 12 kuvaa, yhteensä 477 336 B (466,1 KiB), ja arvioi mahdolliseksi säästöksi 366 658 B (358,1 KiB). Näistä 11 oli korttikuvia. Mobiilimittaus tunnisti kuusi korttikuvaa, yhteensä 177 772 B (173,6 KiB), ja arvioi säästöksi 119 508 B (116,7 KiB).

Lähteet ovat tallennetut `lahjaideaamo-psi-blog-after-desktop-expanded.txt`- ja `lahjaideaamo-psi-blog-after-mobile-expanded.txt`-raportit. Nämä ovat Lighthouse-arvioita ennen tätä jatkomuutosta, eivät toteutuneita jälkimittauksen säästöjä. Työpöydän tunnistetut kuvakoot olivat noin 270–376 px; mobiilin tarkkuustarve oli raportissa noin 581–662 px.

## Toteutus ja kuvavalinta

Jokaiselle alla mainitulle kuvalle on lisätty 400 ja 720 pikselin levyiset versiot. Tiedostonimi muodostuu alkuperäisestä nimestä lisäämällä `-400` tai `-720` ennen `.webp`-päätettä. Alkuperäinen täysikokoinen WebP säilyy sekä `src`-varakuvana että suurimpana `srcset`-ehdokkaana. Leveyskuvaajat vastaavat tiedostojen todellisia pikselileveyksiä.

`lehti-*`-versiot on tehty alkuperäisistä JPG-tiedostoista; `artikkeli-*`-versiot alkuperäisistä WebP-tiedostoista. Menetelmä on Pillow, LANCZOS-pienennys, WebP-laatu 82 ja `method=6`. Korkeus pyöristetään lähimpään kokonaispikseliin, kuvasuhde säilytetään ilman uutta rajausta, ja mahdollinen ICC-profiili säilytetään. Alkuperäisiä JPG- ja WebP-tiedostoja ei muuteta.

Kortit käyttävät seuraavaa määritystä:

```html
sizes="auto, (max-width: 583px) calc(100vw - 32px), (max-width: 907px) 50vw, 420px"
```

[WHATWG HTML Living Standardin kuvamääritys](https://html.spec.whatwg.org/multipage/images.html) sallii `auto`-koon viivästetysti ladattaville kuville sekä sitä seuraavan varamäärityksen. Kaikilla näillä korteilla on ennestään `loading="lazy"`, `width` ja `height`. `auto` antaa selaimen käyttää kuvan todellista CSS-leveyttä: blogin `auto-fit`-ruudukon sarakemäärä riippuu myös kunkin aihealueen korttimäärästä. Vanhempien selainten varamääritys arvioi tilan maltillisesti yläkanttiin. Nykyisen ruudukon CSS:ää, korttien mittasuhteita tai `object-fit`-rajausta ei muuteta.

Listan suuri `artikkeli-tuliaisleipa.webp`-nostokuva säilyy ennallaan. Sen diagnostiikka näytti vain 5 973 B:n pakkausvaran. Artikkelien yläkuvat, kuvitukset, tekstit, linkit, päivämäärät ja jakamisen metadata säilyvät myös ennallaan.

## Tiedostokoot

Kaikki koot ovat paikallisista tiedostoista mitattuja tavuja. Taulukon kuvanimistä on jätetty `.webp` pois tilan säästämiseksi.

| Kuva | Täysikokoinen, px | Täysi, B | 400 px -versio | 400, B | 720 px -versio | 720, B |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| artikkeli-kirjekuori | 867 × 1300 | 115 730 | 400 × 600 | 28 044 | 720 × 1080 | 71 356 |
| artikkeli-joulupaketit | 1040 × 693 | 68 874 | 400 × 267 | 17 890 | 720 × 480 | 37 972 |
| lehti-synttaribistro | 1200 × 600 | 47 472 | 400 × 200 | 12 578 | 720 × 360 | 25 952 |
| artikkeli-syntymapaiva | 1040 × 694 | 38 250 | 400 × 267 | 11 272 | 720 × 480 | 22 508 |
| artikkeli-korttiteksti | 1040 × 693 | 28 478 | 400 × 267 | 8 748 | 720 × 480 | 16 822 |
| lehti-yllatyslippu | 1138 × 727 | 27 808 | 400 × 256 | 7 014 | 720 × 460 | 15 726 |
| lehti-joulun-vihjekortti | 1200 × 600 | 20 380 | 400 × 200 | 6 286 | 720 × 360 | 11 536 |
| lehti-ilta | 1200 × 600 | 18 052 | 400 × 200 | 5 682 | 720 × 360 | 10 452 |
| lehti-kutsu | 1200 × 600 | 15 384 | 400 × 200 | 5 036 | 720 × 360 | 9 172 |
| lehti-osuus | 1200 × 600 | 13 444 | 400 × 200 | 4 286 | 720 × 360 | 7 594 |
| lehti-rahatasku | 1200 × 600 | 12 136 | 400 × 200 | 4 188 | 720 × 360 | 7 416 |
| **Yhteensä** | | **406 008** | | **111 024** | | **236 506** |

Jos kaikista 11 kuvasta valitaan 400 px:n versio, tiedostojen yhteiskoko pienenee 294 984 B eli **72,65 %**. Vastaava 720 px:n vertailu säästää 169 502 B eli **41,75 %**. Nämä ovat tiedostojen yhteiskokojen vertailuja, eivät yhden sivulatauksen verkkosiirron mittauksia. Selain valitsee yhden ehdokkaan kuvan näyttökoon ja laitteiston tarkkuuden perusteella, ja viivästetty lataus vaikuttaa siihen, mitkä kuvat latautuvat heti.

## Tarkistus

- Kaikki 22 uutta WebP-tiedostoa avautuvat ja dekoodautuvat. Leveydet, pyöristetyt korkeudet sekä ICC-profiilit vastaavat lähteitä ja `srcset`-leveyskuvaajia.
- Käytetyt alkuperäiset JPG- ja WebP-tiedostot ovat tavutasolla samat kuin `HEAD`-versiossa `0f875ba`.
- Synttäribistron ja yllätyslipun 400/720 px -versiot tarkistettiin silmämääräisesti. Otsikot, ohuet viivat ja tekstien reunat säilyvät selkeinä; pienennetyissä kuvissa ei havaittu häiritseviä pakkausvirheitä. Kirjekuorikuvan 400 px -versiossa paperin ja kuivakukkien yksityiskohdat säilyvät kokoon nähden luontevina.
- `node --check scripts/blog-pages.mjs` ja `git diff --check` läpäisevät.
- Integraatiotarkistuksessa Cloudflare-build ja 12 blogitestiä läpäisivät. Generoitujen tiedostojen tiivistevertailussa vain `blog/index.html` muuttui; 86 muuta HTML-sivua, JavaScript, CSS ja artikkelien yläkuvat säilyivät tavutasolla samoina. Lisäksi syntyi 22 uutta kuva-assetia.

- Selaimessa verrattiin kaikkien 11 kortin leveyttä, korkeutta sekä kuvan leveyttä ja korkeutta tuotannossa olevaan PR #3 -versioon samalla 1 348 px:n näkymällä. Kaikki mitat olivat täsmälleen samat. Selain valitsi jokaiselle kuvalle 400 px:n ehdokkaan, ja kaikki kuvat latautuivat onnistuneesti. Kuvakaappauksessa korttien rajaukset, tekstit ja asettelu säilyivät ennallaan.

Tämä muistio ei esitä uutta LCP-, CLS- tai PageSpeed-jälkimittaustulosta. Julkaisun jälkeen mitatut tulokset kirjataan muutoksen pull requestiin; etusivun ja muiden muuttumattomien sivujen PR #3 -mittaukset koskevat samoja rakennettuja tiedostoja myös tässä versiossa.
