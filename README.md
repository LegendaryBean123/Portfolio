# Portfolio

Personal portfolio site for Ishaan Bhakta. Built with Astro, TypeScript and Tailwind CSS;
hosted on Azure Static Web Apps (main address) and Vercel.

- Live site: https://ibhakta.com
- Secondary copy: https://portfolio-two-kappa-qc87dzqhcv.vercel.app

## Commands

| Command           | What it does                                          |
| ----------------- | ----------------------------------------------------- |
| `npm install`     | Install dependencies                                  |
| `npm run dev`     | Start the dev server at `localhost:4321`              |
| `npm run build`   | Build the static site into `dist/`                    |
| `npm run preview` | Serve the built site locally                          |
| `npm run lint`    | Type and content checks (`astro check`) + Prettier    |
| `npm run format`  | Format all files with Prettier                        |

## Layout

```
src/
  components/          Header, Footer, ThemeToggle, ProjectCard, CategoryPage
  content/projects/    One folder per project: index.md (frontmatter + case study) and its cover image
  content.config.ts    Schema for the projects collection (a missing field fails the build)
  data/site.ts         Name, pitch, contact links, nav, skills, experience (single source)
  layouts/             BaseLayout: <head>, canonical link, theme script, skip link, header/footer
  lib/projects.ts      Load and sort projects
  pages/               One file per route; [review].astro is a dev-only design review board
  styles/              global.css: Tailwind, color tokens for dark/light themes, prose styles
  assets/share/        Link-preview pictures, one per page, made by scripts/build_share_images.mjs
  assets/background/   Day and night pixel art, made by scripts/build_background.mjs
  assets/fonts/        VT323, the site's font, and its licence
public/                Static files served as-is (favicon, resume.pdf, staticwebapp.config.json)
.github/workflows/     CI/CD for Azure Static Web Apps
```

## Deployment

- **Azure Static Web Apps (main address).** `.github/workflows/azure-static-web-apps.yml` runs
  `npm ci`, `npm run lint` and `npm run build` on every pull request and deploys a preview
  environment, whose URL is posted on the PR and deleted when the PR closes. Every push to `main`
  runs the same checks and deploys to production. It needs the repo secret
  `AZURE_STATIC_WEB_APPS_API_TOKEN` (the Static Web App's deployment token).
  `public/staticwebapp.config.json` sets the 404 page, caching and headers.
- **Vercel (secondary copy).** Connected to the repo; deploys every push and pull request
  automatically. Pages carry a canonical link to the Azure address.
- **Share images.** After adding a project or changing a title, headline or cover, run
  `node scripts/build_share_images.mjs` and commit the result. The home page, and any page
  without its own image, uses `public/og.png`, which the same script draws.
- **Background.** `node scripts/build_background.mjs` draws the day and night pixel art. Run the share
  image script after it, because those pictures use the night background.
- **Design review.** With `npm run dev` running, open http://localhost:4321/design-review to see
  every page at phone and desktop widths in both themes. It is never built for production.
