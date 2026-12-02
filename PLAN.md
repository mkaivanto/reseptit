# Reseptisivusto – toteutussuunnitelma

> **Ohje toteuttavalle agentille**
>
> Toteuta tämä suunnitelma tähän repoon vaiheittain (ks. [Toteutusvaiheet](#toteutusvaiheet)). Tee jokaisesta vaiheesta oma PR ja aja `npm run verify` ennen jokaista PR:ää.
>
> Avoimissa kysymyksissä käytä annettuja oletuksia ja listaa PR:n kuvaukseen, mitä oletit. Repon asetuksia (Pages, ruleset, secretit, auto-merge) et voi muuttaa koodista käsin: kirjoita niistä tarkistuslista tiedostoon `docs/SETUP.md` repon omistajalle.
>
> Tämä tiedosto on suunnitelma, ei agentin pysyvä ohje. Pysyvä ohje kirjoitetaan `AGENTS.md`:hen vaiheessa 6.

## Tavoite ja päätökset

Rakennetaan suomenkielinen, täysin staattinen reseptisivusto GitHub Pagesiin. Epätekninen käyttäjä lisää, muokkaa ja poistaa reseptejä pelkästään promptaamalla Claude Codea, ja muutos julkaistaan automaattisesti, kun testit menevät läpi.

| Asia | Päätös |
| --- | --- |
| Tallennusmuoto | Markdown + YAML-frontmatter, yksi tiedosto per resepti |
| Validointi | Zod-skeema buildissa + oma sisältölinttaus CI:ssä |
| Annosmäärä | Vapaa teksti tai luku, ei skaalausta |
| Ainesosien määrät | Vapaa teksti ("2 dl", "ripaus") |
| Kuvat | Valinnaisia; agentti skaalaa ja lisää repoon, puuttuva kuva → placeholder |
| Linkit | Valinnaisia, esim. alkuperäinen resepti tai video |
| Tuotantoon | Auto-merge, kun testit menevät läpi (vain sisältömuutoksille) |
| Hosting | GitHub Pages + GitHub Actions |
| Käyttöliittymä | Claude Code (web tai mobiilin Code-välilehti) |

**Rajattu pois minimiversiosta:** annosten skaalaus, monikielisyys, käyttäjätilit, kommentit ja analytiikka.

## Teknologiavalinnat

Pohjana on Astro, koska sen content collections validoi jokaisen reseptin Zod-skeemaa vasten buildin aikana. Virheellinen resepti kaataa buildin ennen julkaisua, mikä on agenttityönkulun tärkein turva.

| Osa | Valinta | Miksi |
| --- | --- | --- |
| Framework | Astro (static output) | Nolla JS:ää oletuksena, content collections + Zod, vakaa ja laajasti käytetty |
| Validointi | Zod (Astron mukana) | Tyypitetty skeema, selkeät virheilmoitukset agentille |
| Tyylit | Tailwind CSS + @tailwindcss/typography | Responsiivisuus utility-luokilla, typography muotoilee ohjetekstin |
| Komponentit | Omat Astro-komponentit (kortti, tagi, layout) | Minimiversio ei tarvitse raskasta kirjastoa |
| Haku | Pagefind | Rakentaa hakuindeksin buildin jälkeen, toimii ilman palvelinta, tukee suomea |
| Kuvat | sharp + astro:assets | Agentti esiskaalaa sharpilla, Astro tekee buildissa responsiiviset koot |
| Testit | Vitest + astro check + oma linttausskripti | Kevyt ja nopea CI |
| Hosting | GitHub Pages + Actions | Ilmainen, ei ulkoisia tilejä |

Käytä kunkin kirjaston uusinta vakaata versiota. Riippuvuudet lukitaan `package-lock.json`-tiedostolla ja Node-versio (nykyinen LTS) `.nvmrc`-tiedostolla, jotta agentin pilviympäristö ja CI käyttäytyvät samoin.

## Datamalli

Rakenteinen data on frontmatterissa, ja valmistusohjeet ovat Markdown-bodyssa. Body voi olla numeroitu lista tai kevyesti muotoiltua tekstiä, joten molemmat ohjetyylit toimivat ilman erillistä kenttää. Tiedostonimi on reseptin slug ja URL.

| Kenttä | Tyyppi | Pakollinen | Säännöt |
| --- | --- | --- | --- |
| `title` | teksti | kyllä | 3–100 merkkiä |
| `summary` | teksti | kyllä | 20–200 merkkiä, näkyy listauksessa |
| `image` | kuvapolku | ei | `./images/<slug>.webp`, tiedoston on oltava olemassa |
| `imageAlt` | teksti | jos kuva | Kuvaus näkövammaisille |
| `servings` | teksti tai luku | ei | esim. `4` tai "6–8 annosta" |
| `ingredientGroups` | lista | kyllä | vähintään 1 ryhmä, jossa vähintään 1 ainesosa |
| `ingredientGroups[].title` | teksti | ei | esim. "Taikina", "Täyte"; pois, jos ryhmiä on vain yksi |
| `ingredientGroups[].items[]` | `{name, amount?}` | kyllä | `amount` on vapaata tekstiä |
| `notes` | tekstilista | ei | Vinkit ja huomiot |
| `links` | lista `{title, url}` | ei | 0–5 kpl, `url` alkaa `https://`, esim. alkuperäinen resepti tai video |
| `tags` | tekstilista | kyllä | 1–8 kpl, pienillä kirjaimilla, muoto `^[a-zåäö0-9-]+$` |
| `created` | päivämäärä | kyllä | YYYY-MM-DD, ei muutu koskaan |
| `updated` | päivämäärä | kyllä | ≥ `created` |
| (body) | Markdown | kyllä | Valmistusohjeet, ei tyhjä |

### Esimerkkiresepti

```markdown
---
title: Korvapuustit
summary: Mehevät kanelipullat perinteisellä taikinalla, joista riittää koko perheelle.
image: ./images/korvapuustit.webp
imageAlt: Uunipellillä vastapaistettuja korvapuusteja
servings: noin 30 kpl
ingredientGroups:
  - title: Taikina
    items:
      - { name: maito, amount: 5 dl }
      - { name: hiiva, amount: 50 g }
      - { name: vehnäjauhot, amount: n. 15 dl }
  - title: Täyte
    items:
      - { name: voi, amount: 150 g }
      - { name: kaneli, amount: 2 rkl }
notes:
  - Taikinan voi nostattaa yön yli jääkaapissa.
links:
  - { title: Alkuperäinen resepti, url: https://example.com/korvapuustit }
tags: [leivonnaiset, pulla, kahvipöytä]
created: 2026-11-28
updated: 2026-11-28
---

1. Lämmitä maito kädenlämpöiseksi ja liuota hiiva siihen.
2. Lisää loput taikina-aineet ja vaivaa kimmoisaksi.
3. Kohota liinan alla 30 min.
```

### Zod-skeema (`src/content.config.ts`)

Tämä on suuntaa-antava luonnos. Sovita se käytössä olevan Astro- ja Zod-version API:in.

```ts
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const recipes = defineCollection({
  loader: glob({ pattern: '*.md', base: './content/recipes' }),
  schema: ({ image }) => z.object({
    title: z.string().min(3).max(100),
    summary: z.string().min(20).max(200),
    image: image().optional(),
    imageAlt: z.string().optional(),
    servings: z.union([z.string(), z.number()]).optional(),
    ingredientGroups: z.array(z.object({
      title: z.string().optional(),
      items: z.array(z.object({
        name: z.string().min(1),
        amount: z.string().optional(),
      })).min(1),
    })).min(1),
    notes: z.array(z.string()).optional(),
    links: z.array(z.object({
      title: z.string().min(1).max(80),
      url: z.string().url().startsWith('https://'),
    })).max(5).optional(),
    tags: z.array(z.string().regex(/^[a-zåäö0-9-]+$/)).min(1).max(8),
    created: z.coerce.date(),
    updated: z.coerce.date(),
  })
  .refine(d => d.updated >= d.created, 'updated ei voi olla ennen created-päivää')
  .refine(d => !d.image || d.imageAlt, 'imageAlt vaaditaan, kun kuva on annettu'),
});

export const collections = { recipes };
```

**Miksi Markdown eikä JSON:** kielimallit kirjoittavat Markdownia luontevasti, ohjeteksti ei vaadi escapausta, ja diffit ovat luettavia PR:ssä. Validointikyky on sama, koska Zod tarkistaa frontmatterin yhtä tiukasti kuin JSON Schema.

## Repon rakenne

Sisältö on koodista erillään `content/`-kansiossa, jotta agentin sisältötehtävät rajautuvat yhteen paikkaan. Tämä mahdollistaa myös auto-mergen polkusäännön.

```text
/
├── AGENTS.md                 # agentin pääohje (kanoninen)
├── CLAUDE.md                 # sisältää vain: @AGENTS.md
├── PLAN.md                   # tämä suunnitelma
├── docs/SETUP.md             # repon asetukset omistajalle
├── content/
│   ├── recipes/
│   │   ├── korvapuustit.md
│   │   └── images/
│   │       └── korvapuustit.webp
│   └── _template.md          # kopioitava reseptipohja
├── scripts/
│   ├── add-image.mjs         # skaalaa, muuntaa webp:ksi, poistaa EXIFin
│   ├── lint-content.mjs      # sisältösäännöt, joita Zod ei kata
│   └── list-tags.mjs         # tulostaa käytössä olevat tagit
├── src/
│   ├── content.config.ts     # Zod-skeema
│   ├── assets/placeholder.svg
│   ├── components/           # RecipeCard, TagList, SearchBox, Layout
│   ├── lib/recipes.ts        # järjestys, tagien kokoaminen
│   └── pages/
│       ├── index.astro
│       ├── reseptit/[slug].astro
│       ├── tagit/index.astro
│       ├── tagit/[tag].astro
│       ├── haku.astro
│       └── 404.astro
├── tests/                    # Vitest
├── .github/
│   ├── workflows/ci.yml
│   ├── workflows/deploy.yml
│   └── CODEOWNERS
├── astro.config.mjs
├── .nvmrc
└── package.json
```

## Sivut ja toiminnot

Kaikki sivut rakennetaan valmiiksi buildissa. Ainoa selaimessa ajettava JavaScript on Pagefindin hakukenttä.

| Sivu | Polku | Sisältö |
| --- | --- | --- |
| Etusivu | `/` | Reseptikortit uusimmasta vanhimpaan (`created`, laskeva): kuva, otsikko, summary ja linkki; hakukenttä ylhäällä |
| Resepti | `/reseptit/<slug>/` | Kuva, otsikko, summary, annosmäärä, tagit linkkeinä, ainesosat ryhmittäin, ohjeet, huomiot, linkit (uuteen välilehteen, `rel="noopener noreferrer"`) sekä luonti- ja päivityspäivä |
| Tagit | `/tagit/` | Kaikki tagit ja reseptien määrä per tagi |
| Tagisivu | `/tagit/<tag>/` | Tagin reseptit korttilistana, uusin ensin |
| Haku | `/haku/` | Pagefind-käyttöliittymä; etusivun kenttä ohjaa tänne `?q=`-parametrilla |
| 404 | `/404.html` | Linkki etusivulle ja hakuun |

Näin perustoiminnot toteutetaan:

- **Responsiivisuus:** korttiruudukko on mobiilissa 1 sarake, tabletilla 2 ja työpöydällä 3. Reseptisivulla ainesosat ja ohjeet ovat vierekkäin leveällä näytöllä ja allekkain kapealla.
- **Placeholder:** jos `image` puuttuu, kortti ja reseptisivu näyttävät `src/assets/placeholder.svg`:n tyhjällä alt-tekstillä.
- **Haku:** Pagefind indeksoi vain reseptisivut (`data-pagefind-body` reseptin pääelementissä), ja tagit ovat suodattimina (`data-pagefind-filter="tag"`). Indeksin kieli on `fi`.
- **Saavutettavuus ja SEO:** semanttiset otsikot, `lang="fi"`, alt-tekstit, Open Graph -kuva reseptistä ja automaattinen sitemap (`@astrojs/sitemap`).
- **Base-polku:** GitHub Pagesin projektisivu toimii polussa `/<repo>/`, joten `astro.config.mjs`:iin asetetaan `site` ja `base`, ja kaikki sisäiset linkit tehdään `import.meta.env.BASE_URL`:n kautta. Lue `site` ja `base` ympäristömuuttujista, jotta oman domainin käyttöönotto on yhden rivin muutos.

## Kuvien käsittely

Agentti ajaa jokaiselle uudelle kuvalle yhden skriptin, joten kuvat ovat aina samankokoisia, kevyitä ja ilman sijaintitietoja:

```bash
npm run image:add -- <lähdekuva> <slug>
```

1. `scripts/add-image.mjs` lukee kuvan sharpilla (jpg, png, heic, webp).
2. Se kääntää kuvan EXIF-orientaation mukaan ja poistaa kaikki metatiedot, myös GPS-sijainnin.
3. Kuva rajataan 4:3-kuvasuhteeseen keskeltä ja pienennetään enintään 1600 × 1200 pikseliin.
4. Tulos tallennetaan WebP-muodossa (laatu 80) polkuun `content/recipes/images/<slug>.webp`.
5. Skripti tulostaa tiedostokoon. Linttaus hylkää yli 400 kt:n kuvat.

Buildissa Astro tekee kuvasta vielä responsiiviset koot (esim. `<Image widths={[400, 800, 1200]}>`), joten repoon tallennetaan vain yksi lähdekuva per resepti.

Kun resepti poistetaan, sen kuva poistetaan samalla. Linttaus varoittaa orpokuvista eli kuvista, joihin mikään resepti ei viittaa.

## Validointi ja testit

Yksi komento ajaa kaikki tarkistukset samassa järjestyksessä sekä agentin sessiossa että CI:ssä: `npm run verify`. Jos komento menee läpi paikallisesti, CI:n pitäisi mennä läpi myös.

| Vaihe | Komento | Mitä tarkistaa |
| --- | --- | --- |
| 1. Sisältölinttaus | `npm run lint:content` | Tiedostonimi kebab-case, ei päällekkäisiä otsikoita tai slugeja, kuva enintään 400 kt, ei päällekkäisiä linkkejä samassa reseptissä, ei orpokuvia; varoitus lähes samoista tageista (esim. `pulla` / `pullat`) |
| 2. Tyypit ja skeema | `astro check` | TypeScript ja content collection -skeema |
| 3. Yksikkötestit | `vitest run` | Uutuusjärjestys, tagien kokoaminen ja slugit, skeema hylkää rikkinäiset esimerkit (`tests/fixtures/invalid/*.md`) |
| 4. Build | `astro build && pagefind --site dist` | Zod validoi jokaisen reseptin, ja hakuindeksi syntyy |
| 5. Savutesti | `vitest run tests/dist.test.ts` | Jokaiselle reseptille ja tagille on HTML-sivu `dist/`:ssä, etusivulla on yhtä monta korttia kuin reseptejä, ja Pagefind-indeksi on olemassa |

Virheilmoitukset kirjoitetaan suomeksi ja niin, että niissä on tiedostonimi ja kenttä (esim. *korvapuustit.md: summary on liian lyhyt, vähintään 20 merkkiä*). Näin agentti osaa korjata virheen itse ilman käyttäjän apua.

## CI/CD ja auto-merge

Auto-merge sallitaan vain PR:ille, jotka muuttavat pelkästään `content/`-kansiota. Koodimuutokset jäävät ihmisen tarkistettaviksi, joten sisällön lisääjä ei voi vahingossa rikkoa sivustoa.

1. Agentti pushaa haaran ja avaa PR:n.
2. `ci.yml` käynnistyy (`on: pull_request`) ja ajaa `npm ci` ja `npm run verify`. Jobin nimi on `verify`.
3. Erillinen job (`needs: verify`) katsoo muuttuneet tiedostot `git diff --name-only`-komennolla:
   - Vain `content/**` muuttui → `gh pr merge --auto --squash`.
   - Muuta muuttui → PR saa labelin `needs-review`, eikä auto-mergeä kytketä.
4. Kun CI-tarkistus on vihreä, GitHub mergeää PR:n mainiin.
5. `deploy.yml` (`on: push: branches: [main]` + `workflow_dispatch`) buildaa uudelleen ja julkaisee `actions/upload-pages-artifact`- ja `actions/deploy-pages`-actioneilla.

**Tärkeä sudenkuoppa:** jos auto-merge kytketään oletus-`GITHUB_TOKEN`:lla, mergen synnyttämä push ei käynnistä `deploy.yml`:ää. Siksi auto-merge kytketään erillisellä tokenilla: fine-grained PAT tai oma GitHub App, joka tallennetaan secretiksi `AUTOMERGE_TOKEN`. Oikeuksiksi riittävät `contents: write` ja `pull_requests: write` tähän repoon.

### Repon asetukset (dokumentoi `docs/SETUP.md`:hen)

- Settings → General: *Allow auto-merge* päälle ja *Automatically delete head branches* päälle.
- Settings → Pages: Source = *GitHub Actions*.
- Ruleset mainille: PR vaaditaan, status check `verify` vaaditaan, haaran on oltava ajan tasalla, eikä suoria pusheja tai force pusheja sallita.
- Secret `AUTOMERGE_TOKEN` (ks. yllä).
- `CODEOWNERS`: `* @omistaja` ja erikseen `/content/` ilman omistajaa. Tämä on lisäsuoja polkutarkistukselle, mutta sen toimivuus 0 vaaditun hyväksynnän kanssa pitää testata ennen kuin siihen luotetaan.
- `deploy.yml`:ään `concurrency: pages`, jotta päällekkäiset julkaisut eivät riitele.

## Agenttiohjeet

`AGENTS.md` on kanoninen ohje, jota myös muut agentit lukevat. `CLAUDE.md` sisältää vain rivin `@AGENTS.md`, jolloin Claude Code tuo sen automaattisesti. Ohje on kirjoitettu käyttäjälle, joka ei tunne Gitiä: agentti hoitaa kaiken teknisen ja puhuu käyttäjälle selkokielellä.

Kirjoita `AGENTS.md` tämän rungon pohjalta ja täydennä se toteutuksen todellisilla komennoilla ja poluilla:

```markdown
# Reseptisivusto – ohjeet agentille

## Rooli
Autat epäteknistä käyttäjää lisäämään, muokkaamaan ja poistamaan reseptejä.
Puhu suomea ja selkokieltä. Älä selitä Gitiä, PR:iä tai koodia, ellei kysytä.

## Saat muokata
- Sisältötehtävissä VAIN content/recipes/ ja content/recipes/images/.
- Koodia (src/, scripts/, .github/, config) vain, jos käyttäjä pyytää
  sivuston muutosta. Kerro silloin, että muutos vaatii omistajan hyväksynnän.

## Uusi resepti
1. Kopioi content/_template.md → content/recipes/<slug>.md.
   Slug: otsikosta, pienet kirjaimet, ä→a ö→o å→a, välit → viiva.
2. Täytä kentät käyttäjän antamista tiedoista. ÄLÄ keksi määriä, aikoja
   tai ainesosia. Jos jotain puuttuu, kysy yhdellä viestillä.
3. summary: 1–2 lausetta omin sanoin, 20–200 merkkiä.
4. Ohjeet bodyyn: numeroitu lista, jos vaiheita on selvästi, muuten teksti.
5. Tagit: aja `npm run tags` ja käytä olemassa olevia ensisijaisesti.
6. created = updated = tämän päivän päivämäärä.
7. Linkit: jos käyttäjä antaa lähteen (esim. alkuperäinen resepti),
   lisää se links-listaan kuvaavalla otsikolla. Älä keksi linkkejä.
   Jos resepti on kopioitu verkosta, kirjoita ohjeet omin sanoin
   ja lisää lähde linkiksi.

## Kuva
- Jos käyttäjä antaa kuvan: `npm run image:add -- <polku> <slug>`,
  sitten image: ./images/<slug>.webp ja kuvaava imageAlt.
- Ei kuvaa → jätä image ja imageAlt pois (placeholder näytetään).
- Älä koskaan hae kuvia internetistä.

## Muokkaus
- Muuta vain pyydetyt kohdat. Päivitä updated tähän päivään.
- created ja tiedostonimi eivät muutu, vaikka otsikko muuttuisi.

## Poisto
- Varmista käyttäjältä reseptin nimellä ennen poistoa.
- Poista .md-tiedosto ja sen kuva.

## Ennen PR:ää (pakollinen)
- Aja `npm run verify`. Korjaa virheet itse, kunnes se menee läpi.
- Yksi resepti per PR. Otsikko: "Resepti: lisää Korvapuustit" /
  "Resepti: päivitä …" / "Resepti: poista …".
- Kerro käyttäjälle lopuksi yhdellä lauseella, mitä tehtiin ja että
  muutos näkyy sivustolla muutaman minuutin kuluttua.

## Esimerkki pyynnöistä
- "Lisää mummon lihapullat, tässä ohje: …"
- "Korjaa korvapuusteihin 2 dl sokeria 1,5 dl:ksi"
- "Poista se kaalilaatikko"
```

Lisäksi:

- **`content/_template.md`:** kommentoitu pohja, jossa jokainen kenttä on selitetty. Agentti kopioi sen, joten rakenne pysyy samana.
- **Valinnainen Claude Code -skill** `.claude/skills/resepti/SKILL.md`, johon lisäys-, muokkaus- ja poistotyönkulku on paketoitu. Tee tämä vasta, jos `AGENTS.md` alkaa paisua.

## Toteutusvaiheet

Toteutus etenee kuudessa vaiheessa, ja jokainen vaihe on yksi PR. Auto-merge otetaan käyttöön vasta, kun CI on todistetusti vakaa.

- [ ] **1. Runko:** Astro + Tailwind, Zod-skeema, `_template.md` ja 3 esimerkkireseptiä (yksi ryhmitellyillä ainesosilla, yksi tekstiohjeilla, yksi ilman kuvaa; vähintään yhdessä linkki)
- [ ] **2. Sivut:** etusivu, reseptisivu, tagisivut, 404 ja placeholder
- [ ] **3. Haku:** Pagefind, hakukenttä ja tagisuodattimet
- [ ] **4. Kuvat ja linttaus:** `add-image.mjs`, `lint-content.mjs`, `list-tags.mjs`, npm-skriptit (`image:add`, `lint:content`, `tags`, `verify`) ja Vitest-testit
- [ ] **5. CI/CD:** `ci.yml`, `deploy.yml`, `CODEOWNERS` ja `docs/SETUP.md` (Pages, ruleset, `AUTOMERGE_TOKEN`). Testaa yhdellä tarkoituksella rikkinäisellä PR:llä, että merge estyy.
- [ ] **6. Agenttiohjeet ja kuivaharjoitus:** `AGENTS.md` ja `CLAUDE.md`, minkä jälkeen epätekninen käyttäjä lisää, muokkaa ja poistaa yhden reseptin itse. Hänen kompastuskohtansa korjataan ohjeisiin.

## Avoimet kysymykset ja oletukset

| Kysymys | Oletus toteutukseen |
| --- | --- |
| Voiko käyttäjä liittää kuvan Claude Coden web- tai mobiilisessioon niin, että se päätyy pilviympäristön levylle? | Testataan vaiheessa 6. Tee varalle `content/inbox/`-kansio (`.gitkeep`): käyttäjä lataa kuvan sinne GitHubin web-käyttöliittymällä, ja agentti käsittelee sen `image:add`-skriptillä ja poistaa lähdekuvan inboxista. |
| Käytetäänkö projektisivua (`/<repo>/`) vai omaa domainia? | Projektisivu. `site` ja `base` ympäristömuuttujista. |
| Kuka tarkistaa koodimuutokset, ja kenen tunnuksella `AUTOMERGE_TOKEN` tehdään? | Repon omistaja. Käytä `CODEOWNERS`issa paikkamerkkiä `@OMISTAJA` ja mainitse se `docs/SETUP.md`:ssä. |
| Tummateema? | Ei minimiversioon, mutta käytä värit CSS-muuttujina, jotta sen lisääminen on helppoa. |
