import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { recipeSchema } from './lib/schema';

const recipes = defineCollection({
  loader: glob({ pattern: '*.md', base: './content/recipes' }),
  schema: ({ image }) => recipeSchema(image()),
});

export const collections = { recipes };
