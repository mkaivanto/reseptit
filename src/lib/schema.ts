import { z } from 'astro/zod';

// Zodin omat (muokkaamattomat) virheilmoitukset suomeksi.
z.config(z.locales.fi());

/** Tagin sallittu muoto: pienet kirjaimet, numerot ja väliviiva. */
export const TAG_PATTERN = /^[a-zåäö0-9-]+$/;

/**
 * Reseptin frontmatter-skeema. `imageSchema` annetaan ulkopuolelta, jotta sama
 * skeema toimii sekä Astron content collectionissa (image()) että testeissä.
 */
export function recipeSchema<T extends z.ZodType>(imageSchema: T) {
  return z
    .strictObject(
      {
      title: z
        .string({ error: 'title puuttuu' })
        .min(3, 'title on liian lyhyt, vähintään 3 merkkiä')
        .max(100, 'title on liian pitkä, enintään 100 merkkiä'),
      summary: z
        .string({ error: 'summary puuttuu' })
        .min(20, 'summary on liian lyhyt, vähintään 20 merkkiä')
        .max(200, 'summary on liian pitkä, enintään 200 merkkiä'),
      image: imageSchema.optional(),
      imageAlt: z.string().min(1, 'imageAlt ei voi olla tyhjä').optional(),
      servings: z.union([z.string().min(1), z.number().positive()]).optional(),
      ingredientGroups: z
        .array(
          z.object({
            title: z.string().min(1).optional(),
            items: z
              .array(
                z.object({
                  name: z.string({ error: 'ainesosan name puuttuu' }).min(1, 'ainesosan name ei voi olla tyhjä'),
                  amount: z.union([z.string(), z.number()]).transform(String).optional(),
                }),
              )
              .min(1, 'ainesosaryhmässä on oltava vähintään 1 ainesosa'),
          }),
          { error: 'ingredientGroups puuttuu' },
        )
        .min(1, 'ingredientGroups: vähintään 1 ainesosaryhmä vaaditaan'),
      notes: z.array(z.string().min(1)).optional(),
      links: z
        .array(
          z.object({
            title: z.string().min(1, 'linkin title puuttuu').max(80, 'linkin title on liian pitkä, enintään 80 merkkiä'),
            url: z.url({ protocol: /^https$/, error: 'linkin url:n on oltava https://-osoite' }),
          }),
        )
        .max(5, 'links: enintään 5 linkkiä')
        .optional(),
      tags: z
        .array(z.string().regex(TAG_PATTERN, 'tagissa saa olla vain pieniä kirjaimia, numeroita ja väliviivoja'), {
          error: 'tags puuttuu',
        })
        .min(1, 'tags: vähintään 1 tagi vaaditaan')
        .max(8, 'tags: enintään 8 tagia'),
      created: z.coerce.date({ error: 'created puuttuu tai ei ole päivämäärä (YYYY-MM-DD)' }),
      updated: z.coerce.date({ error: 'updated puuttuu tai ei ole päivämäärä (YYYY-MM-DD)' }),
      },
      {
        error: (iss) =>
          iss.code === 'unrecognized_keys'
            ? `tuntematon kenttä: ${iss.keys.join(', ')} (tarkista kirjoitusasu, ks. content/_template.md)`
            : undefined,
      },
    )
    .refine((d) => d.updated >= d.created, {
      message: 'updated ei voi olla ennen created-päivää',
      path: ['updated'],
    })
    .refine((d) => !d.image || !!d.imageAlt, {
      message: 'imageAlt vaaditaan, kun kuva on annettu',
      path: ['imageAlt'],
    });
}
