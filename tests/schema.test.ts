import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseRecipeFile, readRecipes, RECIPES_DIR, ROOT } from '../scripts/lib/content.mjs';
import { validateRecipe } from '../scripts/lint-content.mjs';

const INVALID_DIR = path.join(ROOT, 'tests', 'fixtures', 'invalid');

describe('skeema hyväksyy oikeat reseptit', () => {
  const { recipes, errors } = readRecipes(RECIPES_DIR);

  it('kaikki reseptit jäsentyvät', () => {
    expect(errors).toEqual([]);
    expect(recipes.length).toBeGreaterThan(0);
  });

  it.each(recipes.map((r) => [r.file, r] as const))('%s on validi', (_file, recipe) => {
    expect(validateRecipe(recipe.data, recipe.body)).toEqual([]);
  });

  it('reseptipohja _template.md on validi', () => {
    const { data, body } = parseRecipeFile(readFileSync(path.join(ROOT, 'content', '_template.md'), 'utf8'));
    expect(validateRecipe(data, body)).toEqual([]);
  });
});

describe('skeema hylkää rikkinäiset esimerkit', () => {
  const files = readdirSync(INVALID_DIR).filter((f) => f.endsWith('.md'));

  it('fixtureja on olemassa', () => expect(files.length).toBeGreaterThan(5));

  it.each(files)('%s hylätään odotetulla virheellä', (file) => {
    const source = readFileSync(path.join(INVALID_DIR, file), 'utf8');
    const expected = /^# odotettu: (.+)$/m.exec(source)?.[1];
    expect(expected, `${file}: lisää fixtureen rivi "# odotettu: <virheen osa>"`).toBeTruthy();
    const { data, body } = parseRecipeFile(source, file);
    const problems: string[] = validateRecipe(data, body);
    expect(problems.length).toBeGreaterThan(0);
    expect(problems.join('\n')).toContain(expected);
  });
});
