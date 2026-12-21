# Portfolio

Personal portfolio site for Ishaan Bhakta. Built with Astro, TypeScript and Tailwind CSS;
hosted on Azure Static Web Apps (main address, deployed by GitHub Actions) and Vercel. See `PROJECT_BRIEF (1).md` for content, decisions and the definition of done.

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
  components/   Header, Footer, ThemeToggle
  data/site.ts  Name, pitch, contact links and nav (single source)
  layouts/      BaseLayout: <head>, theme script, skip link, header/footer
  pages/        One file per route
  styles/       global.css: Tailwind + color tokens for dark/light themes
public/         Static files served as-is (favicon, resume.pdf)
```
