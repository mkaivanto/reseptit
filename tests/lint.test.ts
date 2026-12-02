import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import sharp from 'sharp';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { lintContent, similarTags } from '../scripts/lint-content.mjs';

let dir: string;
let recipesDir: string;
let inboxDir: string;

const recipe = (fields: Record<string, string> = {}, body = '1. Tee jotain.') => {
  const f = {
    title: 'Testiresepti',
    summary: 'Tämä on riittävän pitkä kuvaus testiä varten.',
    ingredientGroups: '\n  - items:\n      - { name: vesi, amount: 1 dl }',
    tags: '[testi]',
    created: '2026-01-01',
    updated: '2026-01-01',
    ...fields,
  };
  const yaml = Object.entries(f)
    .map(([k, v]) => `${k}: ${v}`)
    .join('\n');
  return `---\n${yaml}\n---\n\n${body}\n`;
};
const write = (name: string, content: string) => writeFileSync(path.join(recipesDir, name), content);
const image = async (name: string, width = 40, height = 30) =>
  sharp({ create: { width, height, channels: 3, background: '#c00' } })
    .webp()
    .toFile(path.join(recipesDir, 'images', name));

beforeEach(() => {
  dir = mkdtempSync(path.join(tmpdir(), 'reseptit-lint-'));
  recipesDir = path.join(dir, 'recipes');
  inboxDir = path.join(dir, 'inbox');
  mkdirSync(path.join(recipesDir, 'images'), { recursive: true });
  mkdirSync(inboxDir);
});
afterEach(() => rmSync(dir, { recursive: true, force: true }));

const lint = () => lintContent({ recipesDir, inboxDir });

describe('lintContent', () => {
  it('hyväksyy siistin sisällön', async () => {
    write('testi.md', recipe({ image: './images/testi.webp', imageAlt: 'Kuva' }));
    await image('testi.webp');
    expect(lint()).toMatchObject({ errors: [], warnings: [], count: 1 });
  });

  it('hylkää tiedostonimen, joka ei ole kebab-case', () => {
    write('Mummon_Pullat.md', recipe());
    expect(lint().errors.join('\n')).toContain('Mummon_Pullat.md: tiedostonimen pitää olla kebab-case');
  });

  it('hylkää päällekkäiset otsikot', () => {
    write('a.md', recipe({ title: 'Lohikeitto' }));
    write('b.md', recipe({ title: 'lohikeitto' }));
    expect(lint().errors.join('\n')).toContain('b.md: sama otsikko "lohikeitto" on jo reseptillä a.md');
  });

  it('hylkää saman linkin kahdesti', () => {
    write('a.md', recipe({ links: '\n  - { title: Yksi, url: https://example.com/x }\n  - { title: Kaksi, url: https://example.com/x }' }));
    expect(lint().errors.join('\n')).toContain('a.md: links sisältää saman linkin kahdesti');
  });

  it('hylkää puuttuvan kuvan ja väärän kuvapolun', () => {
    write('a.md', recipe({ image: './images/toinen.webp', imageAlt: 'Kuva' }));
    const errors = lint().errors.join('\n');
    expect(errors).toContain('a.md: image pitää olla muotoa ./images/a.webp');
    expect(errors).toContain('a.md: image-kuvaa ./images/toinen.webp ei löydy');
  });

  it('hylkää yli 400 kt:n kuvan', async () => {
    write('a.md', recipe({ image: './images/a.webp', imageAlt: 'Kuva' }));
    writeFileSync(path.join(recipesDir, 'images', 'a.webp'), Buffer.alloc(401 * 1024));
    expect(lint().errors.join('\n')).toMatch(/a\.md: kuva \.\/images\/a\.webp on 401 kt, enintään 400 kt/);
  });

  it('hylkää orpokuvat ja muut kuin webp-kuvat', async () => {
    write('a.md', recipe());
    await image('poistettu.webp');
    writeFileSync(path.join(recipesDir, 'images', 'kuva.jpg'), 'x');
    const errors = lint().errors.join('\n');
    expect(errors).toContain('images/poistettu.webp: orpokuva');
    expect(errors).toContain('images/kuva.jpg: kuvien pitää olla .webp-muodossa');
  });

  it('raportoi skeemavirheet tiedostonimen ja kentän kanssa', () => {
    write('a.md', recipe({ summary: 'Lyhyt' }));
    expect(lint().errors).toContain('a.md: summary on liian lyhyt, vähintään 20 merkkiä');
  });

  it('raportoi rikkinäisen YAMLin', () => {
    write('a.md', '---\ntitle: [rikki\n---\n\nTeksti');
    expect(lint().errors.join('\n')).toContain('a.md: frontmatterin YAML on rikki');
  });

  it('varoittaa lähes samoista tageista ja inboxin tiedostoista, mutta ei kaadu', () => {
    write('a.md', recipe({ title: 'Eka resepti', tags: '[pulla]' }));
    write('b.md', recipe({ title: 'Toka resepti', tags: '[pullat]' }));
    writeFileSync(path.join(inboxDir, 'IMG_1.jpg'), 'x');
    const { errors, warnings } = lint();
    expect(errors).toEqual([]);
    expect(warnings.join('\n')).toContain('tagit "pulla" ja "pullat" ovat lähes samat');
    expect(warnings.join('\n')).toContain('IMG_1.jpg');
  });
});

describe('similarTags', () => {
  it('tunnistaa taivutusmuodot ja kirjoitusvirheet, mutta ei lyhyitä tai eri tageja', () => {
    expect(similarTags(['pulla', 'pullat', 'keitto', 'keito', 'kala', 'kana', 'leivonnaiset'])).toEqual([
      ['keito', 'keitto'],
      ['pulla', 'pullat'],
    ]);
  });
});
