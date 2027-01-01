import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// One Markdown file per project (brief section 6, "Project content schema").
// Any missing or mistyped field fails `astro build` / `astro check`, so a half-filled project
// can never reach the live site. `cover` uses image(), so a missing image also fails the build.
const projects = defineCollection({
  // `slug` in each file's frontmatter becomes the entry id, so URLs are /projects/<slug>.
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      // The main finding in one line; project cards lead with it.
      headline: z.string(),
      slug: z.string(),
      category: z.enum(['ai', 'games', 'quant', 'misc']),
      summary: z.string(),
      featured: z.boolean(),
      // Lower numbers show first in lists. Not in the brief's schema; added so the home page
      // can lead with the strongest project instead of depending on file-name order.
      order: z.number().default(100),
      role: z.string(),
      dates: z.string(),
      tech: z.array(z.string()).min(1),
      // Put the result that `headline` states first: cards skip it to avoid repeating themselves.
      metrics: z.array(z.string()).min(1),
      repo: z.url(),
      demo: z.url().nullable(),
      // Says what the demo button opens, e.g. "Play Cards".
      demoLabel: z.string().default('Open the demo'),
      video: z.url().nullable(),
      cover: image(),
      coverAlt: z.string().min(1),
      status: z.enum(['complete', 'in-progress']),
      next: z.array(z.string()),
    }),
});

export const collections = { projects };
