/** Reseptilistan apufunktiot. Pidetty erillään astro:contentista, jotta niitä voi testata Vitestillä. */

export interface RecipeLike {
  id: string;
  data: { title: string; tags: string[]; created: Date; updated: Date };
}

export interface TagCount {
  tag: string;
  count: number;
}

/** Uusin ensin (`created` laskevasti); tasatilanteessa otsikon mukaan aakkosjärjestyksessä. */
export function sortByNewest<T extends RecipeLike>(recipes: readonly T[]): T[] {
  return [...recipes].sort(
    (a, b) =>
      b.data.created.getTime() - a.data.created.getTime() || a.data.title.localeCompare(b.data.title, 'fi'),
  );
}

/** Kaikki tagit ja reseptien määrä per tagi, aakkosjärjestyksessä. */
export function collectTags(recipes: readonly RecipeLike[]): TagCount[] {
  const counts = new Map<string, number>();
  for (const r of recipes) {
    for (const tag of new Set(r.data.tags)) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  }
  return [...counts]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => a.tag.localeCompare(b.tag, 'fi'));
}

/** Reseptit, joilla on annettu tagi, uusin ensin. */
export function recipesWithTag<T extends RecipeLike>(recipes: readonly T[], tag: string): T[] {
  return sortByNewest(recipes.filter((r) => r.data.tags.includes(tag)));
}

/**
 * Muuttaa otsikon slugiksi: pienet kirjaimet, ä→a, ö→o, å→a, muut erikoismerkit pois,
 * välit → väliviiva. Sama sääntö on kirjattu AGENTS.md:hen.
 */
export function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[äå]/g, 'a')
    .replace(/ö/g, 'o')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Liittää polun sivuston base-polkuun (esim. /reseptit/). */
export function withBase(path: string, base: string): string {
  const b = base.endsWith('/') ? base : `${base}/`;
  return b + path.replace(/^\/+/, '');
}

export const formatDate = (d: Date): string =>
  new Intl.DateTimeFormat('fi-FI', { day: 'numeric', month: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(d);
