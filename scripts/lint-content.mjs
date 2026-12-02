#!/usr/bin/env node
// Sisältölinttaus: säännöt, joita Zod-skeema ei kata, sekä skeeman tarkistus suomenkielisin virhein.
// Käyttö: npm run lint:content
import { existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'astro/zod';
import { recipeSchema } from '../src/lib/schema.ts';
import { INBOX_DIR, RECIPES_DIR, SLUG_PATTERN, readRecipes } from './lib/content.mjs';

export const MAX_IMAGE_BYTES = 400 * 1024;
const schema = recipeSchema(z.string());

/** Muotoilee Zod-polun luettavaksi, esim. ingredientGroups[0].items[1].name */
function formatPath(segments) {
  return segments.reduce((acc, seg) => (typeof seg === 'number' ? `${acc}[${seg}]` : acc ? `${acc}.${seg}` : String(seg)), '');
}

/** Tarkistaa yhden reseptin frontmatterin ja bodyn. Palauttaa virheilmoitukset ilman tiedostonimeä. */
export function validateRecipe(data, body) {
  const problems = [];
  const result = schema.safeParse(data);
  if (!result.success) {
    for (const issue of result.error.issues) {
      const field = formatPath(issue.path);
      problems.push(field && !issue.message.startsWith(field.split(/[.[]/)[0]) ? `${field}: ${issue.message}` : issue.message);
    }
  }
  if (!body || !body.replace(/<!--[\s\S]*?-->/g, '').trim()) {
    problems.push('valmistusohjeet puuttuvat (tiedoston loppuosa --- -rivin jälkeen on tyhjä)');
  }
  return problems;
}

const normalizeTitle = (t) => String(t).toLocaleLowerCase('fi').replace(/\s+/g, ' ').trim();

/** Levenshtein-etäisyys, jolla tunnistetaan lähes samat tagit (pulla / pullat). */
function distance(a, b) {
  const dp = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return dp[a.length][b.length];
}

export function similarTags(tags) {
  const pairs = [];
  const sorted = [...new Set(tags)].sort();
  for (let i = 0; i < sorted.length; i++) {
    for (let j = i + 1; j < sorted.length; j++) {
      const [a, b] = [sorted[i], sorted[j]];
      const shorter = Math.min(a.length, b.length);
      // Taivutusmuoto (pulla / pullat) tai kirjoitusvirhe (keito / keitto). Lyhyet sanat ohitetaan,
      // koska esim. kala / kana ovat eri asioita.
      const inflection = shorter >= 4 && (a.startsWith(b) || b.startsWith(a)) && Math.abs(a.length - b.length) <= 2;
      const typo = shorter >= 5 && distance(a, b) <= 1;
      const close = inflection || typo;
      if (close) pairs.push([a, b]);
    }
  }
  return pairs;
}

/**
 * Ajaa kaikki sisältötarkistukset. Palauttaa { errors, warnings } – virheet kaatavat CI:n, varoitukset eivät.
 * @param {{ recipesDir?: string, inboxDir?: string }} [options]
 */
export function lintContent({ recipesDir = RECIPES_DIR, inboxDir = INBOX_DIR } = {}) {
  const imagesDir = path.join(recipesDir, 'images');
  const { recipes, errors: parseErrors } = readRecipes(recipesDir);
  const errors = [...parseErrors];
  const warnings = [];

  // Muut kuin .md-tiedostot reseptikansiossa
  for (const entry of existsSync(recipesDir) ? readdirSync(recipesDir) : []) {
    const full = path.join(recipesDir, entry);
    if (entry === 'images' || entry.startsWith('.') || entry.endsWith('.md')) continue;
    if (statSync(full).isFile()) errors.push(`${entry}: content/recipes/-kansiossa saa olla vain .md-reseptejä ja images/-kansio`);
  }

  const titles = new Map();
  const referencedImages = new Set();

  for (const { file, slug, data, body } of recipes) {
    if (!SLUG_PATTERN.test(slug)) {
      errors.push(`${file}: tiedostonimen pitää olla kebab-case, esim. mummon-lihapullat.md (pienet kirjaimet a–z, numerot, väliviivat)`);
    }

    for (const problem of validateRecipe(data, body)) errors.push(`${file}: ${problem}`);

    if (typeof data.title === 'string') {
      const key = normalizeTitle(data.title);
      if (titles.has(key)) errors.push(`${file}: sama otsikko "${data.title}" on jo reseptillä ${titles.get(key)}`);
      else titles.set(key, file);
    }

    if (typeof data.image === 'string') {
      const expected = `./images/${slug}.webp`;
      if (data.image !== expected) {
        errors.push(`${file}: image pitää olla muotoa ${expected} (lisää kuva komennolla npm run image:add -- <kuva> ${slug})`);
      }
      const imagePath = path.resolve(recipesDir, data.image);
      referencedImages.add(imagePath);
      if (!existsSync(imagePath)) {
        errors.push(`${file}: image-kuvaa ${data.image} ei löydy`);
      } else {
        const size = statSync(imagePath).size;
        if (size > MAX_IMAGE_BYTES) {
          errors.push(`${file}: kuva ${data.image} on ${Math.round(size / 1024)} kt, enintään 400 kt (käytä npm run image:add)`);
        }
      }
    }

    if (Array.isArray(data.links)) {
      const seen = new Set();
      for (const link of data.links) {
        const url = link?.url;
        if (typeof url !== 'string') continue;
        if (seen.has(url)) errors.push(`${file}: links sisältää saman linkin kahdesti: ${url}`);
        seen.add(url);
      }
    }
  }

  // Päällekkäiset slugit (esim. kaksi tiedostoa, joiden otsikko tuottaisi saman osoitteen)
  const slugs = new Map();
  for (const { file, slug } of recipes) {
    const key = slug.toLowerCase();
    if (slugs.has(key)) errors.push(`${file}: sama osoite (slug) kuin tiedostolla ${slugs.get(key)}`);
    else slugs.set(key, file);
  }

  // Orpokuvat ja väärät tiedostotyypit images/-kansiossa
  if (existsSync(imagesDir)) {
    for (const img of readdirSync(imagesDir)) {
      if (img.startsWith('.')) continue;
      const full = path.join(imagesDir, img);
      if (!img.endsWith('.webp')) {
        errors.push(`images/${img}: kuvien pitää olla .webp-muodossa (käytä npm run image:add)`);
      } else if (!referencedImages.has(full)) {
        errors.push(`images/${img}: orpokuva, mikään resepti ei käytä sitä (poista kuva tai lisää se reseptin image-kenttään)`);
      }
    }
  }

  // Lähes samat tagit
  const allTags = recipes.flatMap((r) => (Array.isArray(r.data.tags) ? r.data.tags.filter((t) => typeof t === 'string') : []));
  for (const [a, b] of similarTags(allTags)) {
    warnings.push(`tagit "${a}" ja "${b}" ovat lähes samat – kannattaako käyttää vain toista?`);
  }

  // Käsittelemättömät kuvat inboxissa
  if (existsSync(inboxDir)) {
    const pending = readdirSync(inboxDir).filter((f) => !f.startsWith('.'));
    if (pending.length) warnings.push(`content/inbox/ sisältää käsittelemättömiä tiedostoja: ${pending.join(', ')}`);
  }

  return { errors, warnings, count: recipes.length };
}

function main() {
  const { errors, warnings, count } = lintContent();
  for (const w of warnings) console.warn(`VAROITUS: ${w}`);
  for (const e of errors) console.error(`VIRHE: ${e}`);
  if (errors.length) {
    console.error(`\nSisältölinttaus epäonnistui: ${errors.length} virhettä.`);
    process.exit(1);
  }
  console.log(`Sisältölinttaus OK: ${count} reseptiä${warnings.length ? `, ${warnings.length} varoitusta` : ''}.`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
