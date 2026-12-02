# Repon asetukset – tarkistuslista omistajalle

Nämä asetukset tehdään GitHubin web-käyttöliittymässä, eikä niitä voi muuttaa koodista. Ilman niitä sivustoa ei julkaista eikä auto-merge toimi.

Repo on julkinen, joten GitHub Pages, rulesetit ja Actions-minuutit ovat ilmaisia (Free-tilaus riittää). Yksityisenä samat ominaisuudet vaatisivat Team-tilauksen.

## 1. Yleiset asetukset

**Settings → General → Pull Requests**

- [ ] *Allow squash merging* päällä (CI käyttää squash-mergeä).
- [ ] *Allow auto-merge* päällä.
- [ ] *Automatically delete head branches* päällä.

## 2. GitHub Pages

**Settings → Pages**

- [ ] *Build and deployment → Source*: **GitHub Actions**.

Sivuston osoite on `https://mkaivanto.github.io/reseptit/`. Ensimmäinen julkaisu käynnistyy seuraavasta pushista mainiin. Voit käynnistää sen myös käsin: *Actions → Deploy → Run workflow*.

**Oma domain myöhemmin:** lisää domain kohtaan *Settings → Pages → Custom domain*. `deploy.yml` lukee osoitteen ja base-polun `actions/configure-pages`-actionilta, joten koodia ei tarvitse muuttaa. Paikallisen buildin oletukset ovat `astro.config.mjs`:ssä.

## 3. Ruleset mainille

**Settings → Rules → Rulesets → New ruleset → New branch ruleset**

- [ ] Nimi: `main`, *Enforcement status*: **Active**.
- [ ] *Target branches*: **Include default branch**.
- [ ] *Restrict deletions* päällä.
- [ ] *Block force pushes* päällä.
- [ ] *Require a pull request before merging* päällä:
  - *Required approvals*: **0** (sisältö-PR:t mergetään automaattisesti).
  - *Allowed merge methods*: vähintään **Squash**.
- [ ] *Require status checks to pass* päällä:
  - Lisää check **`verify`** (lähde: GitHub Actions). Se näkyy listassa vasta, kun CI on ajettu kerran jossain PR:ssä.
  - *Require branches to be up to date before merging* päällä.
- [ ] *Bypass list*: lisää itsesi (*Repository admin*), jos haluat voida mergetä omat koodi-PR:si ilman toista hyväksyjää (ks. kohta 6).

Ruleset estää suorat pushit mainiin, koska jokainen muutos vaatii PR:n.

## 4. Secret `AUTOMERGE_TOKEN`

Auto-merge kytketään erillisellä tokenilla. Jos se kytkettäisiin oletus-`GITHUB_TOKEN`:lla, mergen synnyttämä push ei käynnistäisi `deploy.yml`:ää, eikä muutos koskaan päätyisi sivustolle.

1. [ ] Luo fine-grained token: **GitHub → Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
   - *Resource owner*: oma tilisi.
   - *Repository access*: **Only select repositories** → `mkaivanto/reseptit`.
   - *Permissions → Repository permissions*:
     - **Contents: Read and write**
     - **Pull requests: Read and write**
   - *Expiration*: valitse pisin sallittu aika ja merkitse uusimispäivä kalenteriin.
2. [ ] Tallenna token repoon: **Settings → Secrets and variables → Actions → New repository secret**, nimi `AUTOMERGE_TOKEN`.

Jos token puuttuu tai on vanhentunut, CI:n `automerge`-job epäonnistuu viestillä *Secret AUTOMERGE_TOKEN puuttuu*. Sisältö-PR jää silloin mergeämättä, mutta mitään ei mene rikki.

Vaihtoehto PAT:lle on oma GitHub App, jolla on samat oikeudet. Sen token haetaan workflow'ssa `actions/create-github-app-token`-actionilla. Se on raskaampi pystyttää, mutta ei vanhene.

## 5. CODEOWNERS

`.github/CODEOWNERS` merkitsee kaiken koodin omistajaksi `@mkaivanto` ja jättää `content/`-kansion ilman omistajaa.

- [ ] Jos haluat CODEOWNERSin varsinaiseksi suojaksi, laita rulesetin PR-säännössä päälle *Require review from Code Owners*. **Huomio:** GitHub ei anna PR:n tekijän hyväksyä omaa PR:ään. Jos Claude Code toimii sinun tunnuksellasi, myös sinun omat koodi-PR:si jäävät silloin odottamaan, kunnes ohitat säännön bypass-listan kautta.
- [ ] Testaa ennen kuin luotat siihen, että sisältö-PR menee läpi ilman hyväksyntää myös tämän asetuksen kanssa (kohta 8).

Varsinainen suoja on CI:n polkutarkistus: auto-merge kytketään vain, jos PR muuttaa pelkästään `content/`-kansiota. Muut PR:t saavat labelin `needs-review`.

## 6. Koodimuutosten tarkistus

- Koodi-PR (mikä tahansa muutos `content/`-kansion ulkopuolella) saa labelin `needs-review`, eikä sitä mergetä automaattisesti.
- Tarkista diff ja mergeä PR itse (*Squash and merge*), kun `verify` on vihreä.

## 7. Julkinen repo: ulkopuolisten PR:t

Kuka tahansa voi forkata julkisen repon ja avata PR:n. Nykyiset asetukset suojaavat siltä näin:

- Forkista tuleva PR ei koskaan mergeydy automaattisesti: `automerge`-job ajetaan vain, kun PR:n haara on tässä repossa, eikä forkin PR saa secretejä (`AUTOMERGE_TOKEN`) käyttöönsä.
- Vain sinulla on kirjoitusoikeus, joten ulkopuolinen ei voi pushata haaroja tai mergetä.
- [ ] Tarkista *Settings → Actions → General → Approval for running fork pull request workflows from contributors*: valitse **Require approval for all external contributors**, jolloin forkin PR:n CI käynnistyy vasta, kun hyväksyt sen.

## 8. Käyttöönoton testaus

- [ ] **Rikkinäinen sisältö estyy:** tee PR, jossa reseptin `summary` on alle 20 merkkiä. `verify` epäonnistuu, eikä *Merge*-nappi ole käytettävissä.
- [ ] **Sisältö-PR mergeytyy itsestään:** tee PR, joka muuttaa vain yhtä reseptiä (esim. `updated`-päivä). `verify` menee läpi, `automerge` kytkee auto-mergen, PR mergeytyy ja *Deploy*-workflow julkaisee sivuston.
- [ ] **Koodi-PR jää odottamaan:** tee PR, joka muuttaa esim. `README`:tä. PR saa labelin `needs-review`, eikä sitä mergetä.

## Tunnetut rajoitukset

- **Samanaikaiset sisältö-PR:t:** kun *Require branches to be up to date* on päällä ja kaksi sisältö-PR:ää on auki yhtä aikaa, jälkimmäinen jää odottamaan päivitystä ensimmäisen mergen jälkeen. Paina PR:ssä *Update branch*, jolloin CI ajetaan uudelleen ja auto-merge jatkaa. Vaihtoehtoisesti ota käyttöön *merge queue* tai poista up-to-date-vaatimus.
