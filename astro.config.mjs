// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  // Used for canonical URLs, the sitemap and Open Graph images.
  // The custom domain on Azure Static Web Apps is the main address; Vercel also serves a copy.
  site: 'https://ibhakta.com',
  vite: {
    plugins: [tailwindcss()],
  },
});
