// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  // TODO: set `site` to the custom domain once it is purchased (brief section 6),
  // e.g. site: 'https://example.com'. It is used for canonical URLs, the sitemap and OG images.
  vite: {
    plugins: [tailwindcss()],
  },
});
