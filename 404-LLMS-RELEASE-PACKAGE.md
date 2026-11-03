# 404- ja llms.txt-julkaisupaketti

Tarkistuspäivä: 3.11.2026\
Tuotanto: <https://ilmaiskierrokset.pages.dev/>

## Julkaisupaketti

- Sijainti: `C:\Users\VilleRäikkä\Documents\ChatGPT\sidehustle2-404-llms-release`
- Lähtöhaara: päivitetty `origin/main`
- Lähtöcommit: `fb2d8749c0bceb84d84ba829519dbffa4092df9e`
- Worktree: puhdas detached worktree lähtöcommitilta.
- Paketin muutokset: vain `404.html` ja `llms.txt`, molemmat lisättyinä tiedostoina. Muita tiedostoja ei kopioitu alkuperäisestä työpuusta.
- Näitä tiedostoja ei ollut lähtöcommitissa. Kopioiden SHA-256-tarkisteet täsmäävät alkuperäisen työpuun tiedostoihin.

Worktree sisältää lähtöcommitin seuratut sivustotiedostot, koska se rakennettiin `origin/main`-versiosta. Julkaisun muutosdiffissä on kuitenkin täsmälleen vain nämä kaksi uutta tiedostoa. Kumpaakaan ei stageattu varsinaisesti, eikä commitia tehty.

## Sisällön tarkistus

### `404.html`

- Suomenkielinen ilmoitus kertoo sivun puuttuvan ja tarjoaa linkin etusivulle.
- Automaattista uudelleenohjausta ei ole.
- CSS-, favicon-, WebP- ja PNG-polut ovat juuresta alkavia ja toimivat lähtöversion resurssien kanssa.
- Nu HTML Checker: **0 virhettä, 0 varoitusta**.

### `llms.txt`

- Kelvollinen Markdown-alkurakenne: H1 ja lyhyt blockquote-kuvaus.
- 18 Markdown-linkkiä: etusivu, bonussivu, artikkelilistaus, demopelilistaus, kahdeksan artikkelia ja kuusi demopelisivua.
- Kaikki linkit käyttävät `https://ilmaiskierrokset.pages.dev/`-domainia.
- Mukana on affiliate-linkkejä koskeva ilmoitus ja pyyntö tarkistaa ajantasaiset ehdot operaattorin sivuilta.
- Pikakasinot-sisältöä tai linkkejä ei ole.

Kaikki 18 llms.txt-linkkiä testattiin tuotannossa: HTTP 200 ja odotettu sivukohtainen canonical. Myös 404-sivun viittaamat tuotannon CSS-, favicon-, WebP- ja PNG-resurssit palauttivat HTTP 200:n oikeilla Content-Type-arvoilla.

## Testitulokset

| Testi | Tulos |
|---|---|
| Nu HTML Checker (`404.html`) | 0 virhettä, 0 varoitusta |
| Markdown-rakenne ja sisältörajoitukset | H1 ja blockquote löytyvät; 18 linkkiä; 8 artikkelia; 6 peliä; ei Pikakasinot-mainintaa |
| Puhdas worktree: `/404.html` | HTTP 200, `text/html` |
| Puhdas worktree: `/llms.txt` | HTTP 200, `text/plain` |
| 404:n CSS-, SVG-, WebP- ja PNG-resurssit | HTTP 200, odotetut Content-Type-arvot |
| Paikalliset puuttuvat ARD- ja testireitit | HTTP 404 Pythonin staattisella palvelimella |
| `git diff --check` | Läpäisi; Git tulosti vain LF→CRLF-muunnosvaroitukset |
| Julkaisudiff | Täsmälleen `404.html` ja `llms.txt`; ei muita muuttuneita tai stageattuja tiedostoja erillisessä worktreessä |

Paikallinen Python-palvelin vahvisti tiedostojen ja reittien perustason HTTP-käyttäytymisen. Tuotantoon ei deployattu, joten Cloudflare Pagesin tuntemattomien URL-osoitteiden todellista vastausta ei ole tässä vaiheessa voitu jälkitestata. Pagesin dokumentaatio kuvaa juuritason `404.html`-tiedoston käytön tuntemattomille reiteille: <https://developers.cloudflare.com/pages/configuration/serving-pages/>.

## Julkaisu

Paketti on valmis tarkistettavaksi ja myöhemmin julkaistavaksi GitHubin kautta. Tässä työvaiheessa ei tehty committia, pushia eikä deployta.
