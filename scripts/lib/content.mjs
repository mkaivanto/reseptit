// Yhteiset apufunktiot sisältöskripteille (lint-content, list-tags, add-image) ja testeille.
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse as parseYaml } from 'yaml';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const RECIPES_DIR = path.join(ROOT, 'content', 'recipes');
export const IMAGES_DIR = path.join(RECIPES_DIR, 'images');
export const INBOX_DIR = path.join(ROOT, 'content', 'inbox');

/** Slug: pienet kirjaimet, numerot ja väliviivat, ei alkavaa/loppuvaa/tuplaviivaa. */
export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Jakaa Markdown-tiedoston frontmatteriin ja bodyyn. Heittää suomenkielisen virheen, jos rakenne on rikki. */
export function parseRecipeFile(source, fileName = 'resepti.md') {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(source);
  if (!match) throw new Error(`${fileName}: frontmatter puuttuu (tiedoston pitää alkaa rivillä ---)`);
  let data;
  try {
    data = parseYaml(match[1]) ?? {};
  } catch (err) {
    throw new Error(`${fileName}: frontmatterin YAML on rikki: ${err.message.split('\n')[0]}`);
  }
  if (typeof data !== 'object' || Array.isArray(data)) {
    throw new Error(`${fileName}: frontmatterin pitää olla kenttä: arvo -pareja`);
  }
  return { data, body: match[2] };
}

/** Lukee kaikki reseptit kansiosta. Palauttaa myös jäsennysvirheet erikseen. */
export function readRecipes(dir = RECIPES_DIR) {
  const recipes = [];
  const errors = [];
  if (!existsSync(dir)) return { recipes, errors };
  for (const file of readdirSync(dir).sort()) {
    if (!file.endsWith('.md')) continue;
    try {
      const { data, body } = parseRecipeFile(readFileSync(path.join(dir, file), 'utf8'), file);
      recipes.push({ file, slug: file.replace(/\.md$/, ''), data, body });
    } catch (err) {
      errors.push(err.message);
    }
  }
  return { recipes, errors };
}
