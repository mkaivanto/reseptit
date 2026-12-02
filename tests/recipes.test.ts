import { describe, expect, it } from 'vitest';
import { collectTags, recipesWithTag, slugify, sortByNewest, withBase } from '../src/lib/recipes';

const r = (id: string, created: string, tags: string[], title = id) => ({
  id,
  data: { title, tags, created: new Date(created), updated: new Date(created) },
});

describe('sortByNewest', () => {
  it('järjestää uusimmasta vanhimpaan created-päivän mukaan', () => {
    const list = [r('a', '2026-01-01', ['x']), r('b', '2026-03-01', ['x']), r('c', '2026-02-01', ['x'])];
    expect(sortByNewest(list).map((x) => x.id)).toEqual(['b', 'c', 'a']);
  });
  it('tasatilanteessa järjestää otsikon mukaan', () => {
    const list = [r('b', '2026-01-01', ['x'], 'Öljy'), r('a', '2026-01-01', ['x'], 'Ahven')];
    expect(sortByNewest(list).map((x) => x.id)).toEqual(['a', 'b']);
  });
  it('ei muuta alkuperäistä listaa', () => {
    const list = [r('a', '2026-01-01', ['x']), r('b', '2026-03-01', ['x'])];
    sortByNewest(list);
    expect(list.map((x) => x.id)).toEqual(['a', 'b']);
  });
});

describe('collectTags', () => {
  it('laskee reseptien määrän per tagi ja järjestää aakkosittain (suomeksi)', () => {
    const list = [r('a', '2026-01-01', ['keitot', 'ärtsy']), r('b', '2026-01-02', ['keitot', 'arki']), r('c', '2026-01-03', ['zeta'])];
    expect(collectTags(list)).toEqual([
      { tag: 'arki', count: 1 },
      { tag: 'keitot', count: 2 },
      { tag: 'zeta', count: 1 },
      { tag: 'ärtsy', count: 1 },
    ]);
  });
  it('laskee saman tagin vain kerran per resepti', () => {
    expect(collectTags([r('a', '2026-01-01', ['x', 'x'])])).toEqual([{ tag: 'x', count: 1 }]);
  });
});

describe('recipesWithTag', () => {
  it('palauttaa vain tagin reseptit uusin ensin', () => {
    const list = [r('a', '2026-01-01', ['x']), r('b', '2026-02-01', ['y']), r('c', '2026-03-01', ['x'])];
    expect(recipesWithTag(list, 'x').map((x) => x.id)).toEqual(['c', 'a']);
  });
});

describe('slugify', () => {
  it.each([
    ['Korvapuustit', 'korvapuustit'],
    ['Mummon lihapullat', 'mummon-lihapullat'],
    ['Äidin pähkinä-öljykakku', 'aidin-pahkina-oljykakku'],
    ['Åland-pannukakku', 'aland-pannukakku'],
    ['  Crème brûlée!  ', 'creme-brulee'],
    ['Pasta  &  pesto (2 hlö)', 'pasta-pesto-2-hlo'],
  ])('%s → %s', (title, slug) => expect(slugify(title)).toBe(slug));
});

describe('withBase', () => {
  it('liittää polun base-polkuun', () => {
    expect(withBase('tagit/', '/reseptit/')).toBe('/reseptit/tagit/');
    expect(withBase('/tagit/', '/reseptit')).toBe('/reseptit/tagit/');
    expect(withBase('', '/')).toBe('/');
  });
});
