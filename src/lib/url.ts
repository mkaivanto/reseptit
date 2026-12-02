import { withBase } from './recipes';

/** Sisäinen linkki, joka huomioi base-polun (GitHub Pages -projektisivu). */
export const url = (path = ''): string => withBase(path, import.meta.env.BASE_URL);
export const recipeUrl = (slug: string): string => url(`reseptit/${slug}/`);
export const tagUrl = (tag: string): string => url(`tagit/${tag}/`);
