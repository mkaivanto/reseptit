# Reseptit

Suomenkielinen reseptisivusto: https://mkaivanto.github.io/reseptit/

Reseptejä lisätään, muokataan ja poistetaan pyytämällä Claude Codea, esim. *"Lisää mummon lihapullat, tässä ohje: …"*. Agentin ohjeet ovat tiedostossa [AGENTS.md](AGENTS.md).

- Reseptit: [`content/recipes/`](content/recipes/), pohja: [`content/_template.md`](content/_template.md)
- Käyttöohje reseptien ylläpitäjälle: [`docs/KAYTTOOHJE.md`](docs/KAYTTOOHJE.md)
- Repon asetukset omistajalle: [`docs/SETUP.md`](docs/SETUP.md)
- Alkuperäinen suunnitelma: [`PLAN.md`](PLAN.md)

## Kehitys

```bash
npm ci
npm run dev      # kehityspalvelin
npm run verify   # kaikki tarkistukset ja build (ajetaan myös CI:ssä)
```

Node-versio on tiedostossa `.nvmrc`.
