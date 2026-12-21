// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  // Used for canonical URLs, the sitemap and Open Graph images.
  // TODO: switch to the custom domain once it is purchased (brief section 6).
  // Azure Static Web Apps is the main address; Vercel also serves the site but pages point here.
  site: 'https://yellow-rock-01d7e8110.3.azurestaticapps.net',
  vite: {
    plugins: [tailwindcss()],
  },
});
