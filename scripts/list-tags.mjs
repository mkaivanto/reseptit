#!/usr/bin/env node
// Tulostaa käytössä olevat tagit ja reseptien määrän, yleisin ensin.
// Käyttö: npm run tags
import { readRecipes } from './lib/content.mjs';

const { recipes } = readRecipes();
const counts = new Map();
for (const r of recipes) {
  for (const tag of new Set(Array.isArray(r.data.tags) ? r.data.tags : [])) {
    counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
}
const rows = [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'fi'));
if (rows.length === 0) {
  console.log('Tageja ei ole vielä käytössä.');
} else {
  console.log(`Käytössä olevat tagit (${rows.length}):`);
  for (const [tag, count] of rows) console.log(`  ${tag} (${count})`);
}
