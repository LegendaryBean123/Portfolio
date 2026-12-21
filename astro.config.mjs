// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  // Used for canonical URLs, the sitemap and Open Graph images.
  // TODO: switch to the custom domain once it is purchased (brief section 6).
  site: 'https://portfolio-two-kappa-qc87dzqhcv.vercel.app',
  vite: {
    plugins: [tailwindcss()],
  },
});
