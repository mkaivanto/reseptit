// Savutesti valmiille buildille. Aja vasta komennon `npm run build` jälkeen:
//   npx vitest run tests/dist.test.ts
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { readRecipes, ROOT } from '../scripts/lib/content.mjs';

const DIST = path.join(ROOT, 'dist');
const { recipes } = readRecipes() as { recipes: { slug: string; data: { tags: string[] } }[] };
const tags = [...new Set(recipes.flatMap((r) => r.data.tags))];
const read = (p: string) => readFileSync(path.join(DIST, p), 'utf8');

describe('dist/', () => {
  it('build on olemassa', () => {
    expect(existsSync(path.join(DIST, 'index.html')), 'aja ensin npm run build').toBe(true);
  });

  it.each(recipes.map((r) => r.slug))('reseptillä %s on sivu', (slug) => {
    const html = read(`reseptit/${slug}/index.html`);
    expect(html).toContain('data-pagefind-body');
  });

  it.each(tags)('tagilla %s on sivu', (tag) => {
    expect(existsSync(path.join(DIST, 'tagit', tag, 'index.html'))).toBe(true);
  });

  it('etusivulla on yhtä monta korttia kuin reseptejä', () => {
    const cards = read('index.html').match(/data-recipe-card/g) ?? [];
    expect(cards.length).toBe(recipes.length);
  });

  it('tagisivu, haku, 404 ja sitemap ovat olemassa', () => {
    for (const p of ['tagit/index.html', 'haku/index.html', '404.html', 'sitemap-index.xml']) {
      expect(existsSync(path.join(DIST, p)), p).toBe(true);
    }
  });

  it('Pagefind-indeksi on olemassa ja sisältää kaikki reseptit', () => {
    expect(existsSync(path.join(DIST, 'pagefind', 'pagefind.js'))).toBe(true);
    const entry = JSON.parse(read('pagefind/pagefind-entry.json'));
    const pages = Object.values(entry.languages as Record<string, { page_count: number }>).reduce(
      (sum, l) => sum + l.page_count,
      0,
    );
    expect(pages).toBe(recipes.length);
  });
});
