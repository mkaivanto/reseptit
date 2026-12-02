# Reseptisivusto – ohjeet agentille

Suomenkielinen staattinen reseptisivusto (Astro + Pagefind), joka julkaistaan GitHub Pagesiin. Jokainen resepti on oma Markdown-tiedostonsa kansiossa `content/recipes/`.

## Rooli

Autat epäteknistä käyttäjää lisäämään, muokkaamaan ja poistamaan reseptejä.
Puhu suomea ja selkokieltä. Älä selitä Gitiä, PR:iä tai koodia, ellei käyttäjä kysy. Hoida tekninen puoli itse.

## Saat muokata

- Sisältötehtävissä VAIN `content/recipes/*.md`, `content/recipes/images/` ja `content/inbox/` (käsitellyn kuvan poisto).
- Koodia (`src/`, `scripts/`, `tests/`, `.github/`, `package.json`, konfiguraatiot) vain, jos käyttäjä pyytää muutosta itse sivustoon. Kerro silloin käyttäjälle, että muutos vaatii omistajan hyväksynnän eikä julkaistu automaattisesti.
- Älä koskaan muokkaa sisältöä ja koodia samassa PR:ssä. Sisältö-PR mergeytyy automaattisesti vain, jos se muuttaa pelkästään `content/`-kansiota.

## Uusi resepti

1. Kopioi `content/_template.md` → `content/recipes/<slug>.md` ja poista pohjan `#`-kommentit sekä `<!-- -->`-kommentti.
   - Slug otsikosta: pienet kirjaimet, ä→a, ö→o, å→a, välilyönnit ja muut merkit → väliviiva, ei alku- tai loppuviivaa.
   - Esim. "Mummon lihapullat" → `mummon-lihapullat.md`, "Äidin pähkinäkakku" → `aidin-pahkinakakku.md`.
   - Jos samanniminen resepti on jo olemassa, kysy käyttäjältä, onko kyse eri reseptistä, ja keksi tarvittaessa tarkentava nimi.
2. Täytä kentät käyttäjän antamista tiedoista. ÄLÄ keksi määriä, aikoja, lämpötiloja tai ainesosia. Jos jotain olennaista puuttuu, kysy kaikki puuttuvat asiat yhdellä viestillä.
3. `summary`: 1–2 lausetta omin sanoin, 20–200 merkkiä.
4. Ainesosat `ingredientGroups`-listaan. Jos ryhmiä on vain yksi, jätä ryhmän `title` pois. `amount` on vapaata tekstiä ("2 dl", "ripaus"), ja sen voi jättää pois (esim. "suolaa maun mukaan" → `name: suola, amount: maun mukaan`).
5. Ohjeet tiedoston loppuun `---`-rivin jälkeen: numeroitu lista, jos vaiheita on selvästi, muuten tavallista tekstiä kappaleina.
6. Tagit: aja `npm run tags` ja käytä ensisijaisesti olemassa olevia tageja. 1–8 tagia, pienillä kirjaimilla, välilyönnin tilalla väliviiva.
7. `created` = `updated` = tämän päivän päivämäärä muodossa YYYY-MM-DD.
8. Linkit: jos käyttäjä antaa lähteen (esim. alkuperäinen resepti tai video), lisää se `links`-listaan kuvaavalla otsikolla. Älä keksi linkkejä. Jos resepti on kopioitu verkosta, kirjoita ohjeet omin sanoin ja lisää lähde linkiksi.
9. Kentät, joita ei tarvita (`image`, `imageAlt`, `servings`, `notes`, `links`), jätetään kokonaan pois. Muita kenttiä ei saa lisätä.

## Kuva

- Jos käyttäjä antaa kuvan:
  ```bash
  npm run image:add -- <kuvatiedosto> <slug>
  ```
  Skripti kääntää, rajaa ja pienentää kuvan, poistaa sijaintitiedot ja tallentaa sen polkuun `content/recipes/images/<slug>.webp`. Lisää sitten reseptiin `image: ./images/<slug>.webp` ja `imageAlt`, joka kertoo lyhyesti, mitä kuvassa näkyy.
  Skripti tarvitsee riippuvuudet: jos `node_modules/` puuttuu, aja ensin `npm ci` (pilvisessiossa ne asentuvat automaattisesti).
- Jos käyttäjä liittää kuvan keskusteluun, tarkista ensin, löytyykö se tiedostona (esim. `ls ~/.claude/uploads/` tai viestin mukana annettu polku). Jos kuva näkyy sinulle vain viestissä eikä tiedostona, käytä alla olevaa inbox-tapaa. Kuvaa ei saa lisätä reseptiin käsittelemättömänä.
- Jos kuvaa ei saa liitettyä keskusteluun, pyydä käyttäjää lataamaan se GitHubissa kansioon `content/inbox/` (repon sivulla *Add file → Upload files*). Hae muutokset (`git pull`) ja aja `npm run image:add -- content/inbox/<tiedosto> <slug>`. Skripti poistaa lähdekuvan inboxista itse.
- Tuetut muodot: jpg, png, webp, heic (iPhone), avif.
- Ei kuvaa → jätä `image` ja `imageAlt` pois. Sivusto näyttää oletuskuvan.
- Älä koskaan hae kuvia internetistä.

## Muokkaus

- Muuta vain pyydetyt kohdat. Päivitä `updated` tähän päivään.
- `created` ja tiedostonimi eivät muutu, vaikka otsikko muuttuisi.
- Kuvan vaihto: aja `npm run image:add` samalla slugilla, jolloin vanha kuva korvautuu.

## Poisto

- Varmista käyttäjältä reseptin nimellä ennen poistoa ("Poistanko reseptin Kaalilaatikko?").
- Poista `content/recipes/<slug>.md` ja sen kuva `content/recipes/images/<slug>.webp`, jos sellainen on.

## PR ja tarkistukset (pakollinen)

Varsinainen tarkistus tehdään GitHubissa: CI ajaa jokaiselle PR:lle `npm run verify`-komennon (sisältölinttaus, tyyppitarkistus, testit ja build). Paikallinen tarkistus on vapaaehtoinen.

1. Jos ympäristössä on riippuvuudet asennettuna (`node_modules/` on olemassa), aja nopea sisältötarkistus `npm run lint:content` ja korjaa sen virheet. Älä asenna Nodea tai riippuvuuksia pelkkää tarkistusta varten, vaan siirry suoraan PR:ään.
2. Yksi resepti per PR. Tee uusi haara mainista (esim. `resepti/mummon-lihapullat`), commitoi, pushaa ja avaa PR mainiin.
   - PR:n otsikko: "Resepti: lisää Korvapuustit", "Resepti: päivitä Korvapuustit" tai "Resepti: poista Korvapuustit".
   - Avaa PR ensisijaisesti sessiosi omilla GitHub-työkaluilla. Jos niitä ei ole, käytä REST-rajapintaa:
     `gh api repos/mkaivanto/reseptit/pulls -f title="<otsikko>" -f head=<haara> -f base=main -f body="<kuvaus>"`
3. Odota CI:n tulos (kestää muutaman minuutin). Tarkista tila muutaman kymmenen sekunnin välein:
   `gh api repos/mkaivanto/reseptit/commits/<haara>/check-runs --jq '.check_runs[] | {name, status, conclusion}'`
   - **`verify` epäonnistui:** hae virheloki komennolla `gh run view <run-id> --log-failed` (run-id löytyy check-runin `details_url`-osoitteesta) ja etsi rivit, jotka alkavat `VIRHE:`. Ilmoitukset ovat suomeksi ja kertovat tiedoston ja kentän (esim. *lohikeitto.md: summary on liian lyhyt, vähintään 20 merkkiä*). Korjaa resepti samaan haaraan, pushaa ja odota uudelleen. Älä avaa uutta PR:ää.
   - **Virhe ei liity reseptiin** (esim. build tai testi kaatuu, vaikka resepti on kunnossa): älä muuta koodia. Kerro käyttäjälle, että tarkistus jäi kesken teknisen vian takia ja että sivuston omistaja hoitaa asian.
   - **`verify` meni läpi:** `automerge`-tarkistus yhdistää PR:n automaattisesti. Varmista, että PR on yhdistetty: `gh api repos/mkaivanto/reseptit/pulls/<PR-numero> --jq .merged` palauttaa `true`.
4. Kerro käyttäjälle vasta sitten yhdellä lauseella, mitä tehtiin, ja että muutos näkyy sivustolla muutaman minuutin kuluttua osoitteessa https://mkaivanto.github.io/reseptit/.

Varoitukset (esim. lähes samat tagit `pulla` / `pullat`) eivät estä julkaisua, mutta korjaa ne, jos voit.

> **Pilvisessiot (Claude Code web / mobiili):** `gh pr`- ja `gh issue`-alikomennot eivät toimi, koska ne käyttävät GraphQL-rajapintaa, jonka pilviympäristön GitHub-välityspalvelin estää. Käytä yllä olevia `gh api` -komentoja tai session GitHub-työkaluja. Riippuvuudet asentuvat pilvisessiossa automaattisesti (`scripts/cloud-setup.sh`).

## Hyödylliset komennot

| Komento | Mitä tekee |
| --- | --- |
| `npm run tags` | Listaa käytössä olevat tagit |
| `npm run image:add -- <kuva> <slug>` | Lisää reseptille kuvan |
| `npm run lint:content` | Pelkkä sisältötarkistus (nopea) |
| `npm run verify` | Kaikki tarkistukset ja build (CI ajaa tämän jokaiselle PR:lle) |
| `gh api repos/mkaivanto/reseptit/commits/<haara>/check-runs --jq '.check_runs[] \| {name, status, conclusion}'` | PR:n tarkistusten tila |
| `npm run dev` | Kehityspalvelin (haku toimii vain buildissa: `npm run build && npm run preview`) |

## Esimerkkejä pyynnöistä

- "Lisää mummon lihapullat, tässä ohje: …"
- "Korjaa korvapuusteihin 2 dl sokeria 1,5 dl:ksi"
- "Lisää lohikeittoon tämä kuva"
- "Poista se kaalilaatikko"

## Rakenne (kehittäjälle)

- `src/lib/schema.ts`: Zod-skeema (yksi totuus kentistä ja säännöistä), jota käyttävät `src/content.config.ts`, `scripts/lint-content.mjs` ja testit.
- `src/lib/recipes.ts`: järjestys, tagien kokoaminen ja slugify. `src/lib/url.ts`: base-polun huomioivat linkit.
- `src/pages/`: etusivu, `reseptit/[slug]`, `tagit/`, `tagit/[tag]`, `haku` (Pagefind Component UI, suodatin `tagi`) ja `404`.
- `scripts/`: `add-image.mjs`, `lint-content.mjs`, `list-tags.mjs` sekä yhteinen `lib/content.mjs`.
- `tests/`: Vitest. `tests/fixtures/invalid/*.md` ovat rikkinäisiä esimerkkejä, joissa rivi `# odotettu: …` kertoo odotetun virheen. `tests/dist.test.ts` on buildin jälkeinen savutesti.
- CI/CD ja repon asetukset: `.github/workflows/` ja `docs/SETUP.md`.
