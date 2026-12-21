# Portfolio Project Brief

This file is the source of truth for building the portfolio site. AI agents working in this repo
should read it before starting any task. Do not invent facts, numbers, or experience that are not
in this file or in the linked repositories.

---

## 1. Who I am

- **Name:** Ishaan Bhakta
- **School / program:** Texas A&M University (Galveston): B.S. General Engineering, intended
  major Computer Science. GPA 3.5/4.0.
- **Graduation:** Expected May 2030
- **Location:** Galveston, TX (home: Frisco, TX). <!-- TODO: open to relocation / remote? -->
- **Looking for:** Software engineering, AI and ML internships. <!-- TODO: add the season, e.g. "Summer 2027" -->
- **Short bio:** Computer science-track freshman at Texas A&M who has shipped C#/.NET code at an
  Azure startup since high school, starting each feature by talking to its users. Builds ML models
  and web tools; took two Harvard courses in one summer.
- **Links:** GitHub: https://github.com/LegendaryBean123 · LinkedIn:
  https://linkedin.com/in/ishaan-bhakta · Email: ishaan1601@outlook.com · Resume: `/resume.pdf`
  (Ishaan_Bhakta_Resume.pdf). Do not publish the phone number on the site.

### Education
- **Texas A&M University**, B.S. General Engineering (intended CS), expected May 2030, GPA 3.5.
- **Harvard Summer School** (Jun – Aug 2024, while in high school), 2 credit courses in one summer:
  - AI with Python (CSCI S-80): 7 projects in search, probability, optimization, ML, neural
    networks and NLP.
  - Game Development (CSCI S-23a): built 7 2D games in Lua/LÖVE, from Pong to a Pokémon-style RPG.

### Experience
- **eCommuny LLC**, Software Development Intern (remote, part-time), Jan 2025 – present
  - Owned the member communications feature from first conversation to release on a multi-tenant
    HOA platform (C#, .NET 10, Blazor, EF Core, Azure SQL); admins use it to message specific
    groups of residents.
  - Met with HOA board members and admins in requirement-gathering sessions and turned their needs
    into wireframes.
  - Designed and shipped multiple features through senior-engineer code review.
- **Texas A&M University, Smart Vent Project**, Undergraduate Research Assistant (faculty advisor:
  Dr. Guanyu Tian), Galveston, TX, Aug 2026 – present
  - Learned KiCad to design one board that merges the prototype's motor driver, power and wireless
    modules.
  - Wrote the project plan (scope, deliverables, timeline) as a freshman; now scoping a cloud
    backend for remote control.

### Skills (group them this way on the site)
- **Languages:** Python, C#, Java, SQL, C++, TypeScript, Lua
- **Data & ML:** scikit-learn, LightGBM, TensorFlow/Keras, pandas, DuckDB; neural networks,
  reinforcement learning, NLP
- **Tools & platforms:** .NET, Blazor, React, Tailwind CSS, Azure, Git/GitHub, pytest, KiCad,
  GitHub Copilot, Claude Code
- **Spoken languages:** English, Hindi, Gujarati, Spanish

### Work and activities (for the About page, keep short)
- **Chuy's**, To-Go Specialist, Frisco, TX (school breaks), Apr 2026 – present: main contact for
  to-go customers at rush hour.
- **Desi Nakhre** (Etsy retail shop), Retail & Operations Associate, Jan 2025 – present:
  coordinated an 8-person team through 3 pop-up events.
- **Texas A&M Galveston:** Aquatic Robotics programmer (Python); Chess Club treasurer; Big Event
  volunteer.
- **High school:** Debate extemp captain, district qualifier (2022–2026).

### Resume wording for the projects (use these headline results)
- **Flight Delay Cascade Analysis:** 7.0 million 2025 U.S. domestic flights; about 35% of
  departure-delay minutes came from the same plane arriving late on its previous flight; date-based
  train/test split to avoid leakage; incoming-aircraft features raised ROC AUC from 0.65 to 0.81.
- **Houston Ship Channel Vessel Screening:** routes for 1,680 ships from 14.4M position reports;
  three physics-based rules flagged 4,288 events; cut false alarms 94% by masking berths located
  from where ship traffic clusters. (Tech: Python, NumPy, SQLite, Shapely, Leaflet.)
- **Chess Opening Stats Analyzer:** CLI and web app that pulls a player's full chess.com history
  and shows win/draw/loss rates by opening; mobile-friendly offline report with a clickable opening
  tree; ETag caching cuts repeat runs to about 2 API calls.

---

## 2. Goal and audience

**Goal:** get recruiters and engineers to understand, within 30 seconds, what roles I want, what I
can do, and which project to look at first, and then make it easy to contact me.

**Target roles:** Computer Science, Software Engineering (SWE), Artificial Intelligence (AI),
Machine Learning (ML).

**Audience, in order of priority:**
1. Recruiters skimming quickly, often on a phone. They need the headline, the role, and the best
   project immediately.
2. Engineers and hiring managers who click into a project and want to see methods, tradeoffs,
   results and code.

---

## 3. Site sections

| Route | Content |
|---|---|
| `/` | Hero (name, role sought, one-line pitch), featured projects, section tiles, contact links |
| `/ai` | AI / ML and data science projects |
| `/games` | Games and game-related projects |
| `/quant` | Quantitative finance projects |
| `/misc` | Everything else |
| `/projects/[slug]` | One case-study page per project |
| `/blog` | Technical write-ups |
| `/about` | Bio, resume PDF download, contact |

---

## 4. Projects

All four repos are by **LegendaryBean123**. Pull README text, figures and numbers from the repos;
link to the repo and any live demo on every project page. Each project page follows this order:
**Problem → Approach → Results → What I learned → Tech → Links**.

### 4.1 Houston Ship Channel AIS candidate anomaly detection
- **Repo:** https://github.com/LegendaryBean123/houston-ais-anomaly-detection
- **Live demo:** interactive map at https://legendarybean123.github.io/houston-ais-anomaly-detection/
  (requires GitHub Pages to be enabled on the repo; confirm it loads before embedding)
- **Proposed section:** AI (featured)
- **One-liner:** A reproducible, rule-based pipeline that rebuilds vessel trajectories from one
  month of public AIS data and flags candidate anomalies in three physically interpretable categories.
- **Key facts (from README):** 14,358,527 Class A position reports from 1,680 vessels (January
  2023, NOAA Marine Cadastre); 4,288 candidate events across 700 vessels; an empirical berth mask
  removed 94% of false loitering events; 85% of transmission-gap candidates traced to likely
  receiver outages; synthetic anomaly injection and threshold-sensitivity validation.
- **Tech:** Python, geospatial processing, pytest, GitHub Pages interactive map.
- **Assets in repo:** `reports/figures/hero.png`, `reports/figures/berth_mask.png`.
- **Important wording rules:** this project is deliberately **not** machine learning, and the README
  explains why. Do not call it ML. Never describe outputs as "suspicious", "dark ships",
  "spoofing" or confirmed anomalies. Always say **candidate** events.

### 4.2 U.S. domestic flight delay cascade analysis
- **Repo:** https://github.com/LegendaryBean123/AirlineSQLProject
- **Live demo:** none (static figures and the generated findings report)
- **Proposed section:** AI (data + modeling)
- **One-liner:** How much of U.S. flight delay is genuine disruption, and how much is cascade delay
  inherited from the aircraft's previous leg?
- **Key facts (from README):** a full year of BTS on-time data (2025); about 35% of departure-delay
  minutes were inherited from the previous leg (40.6M of 116.6M minutes), ranging 31.8%–39.9%
  across 28 parameter settings; aircraft rotation reconstruction; baseline + LightGBM models with a
  leakage allowlist; every number in the report is generated by a script.
- **Tech:** Python, SQL, DuckDB, Polars, Parquet, scikit-learn, LightGBM, matplotlib, pytest.
- **Assets in repo:** `reports/findings.md`, `reports/figures/`, `DECISIONS.md` (good material for
  a "how I made judgment calls" write-up).

### 4.3 Financial market & risk dashboard
- **Repo:** https://github.com/LegendaryBean123/Quant
- **Live demo:** not yet deployed (Streamlit app). Candidate host: Streamlit Community Cloud.
- **Proposed section:** Quant (featured)
- **One-liner:** An interactive dashboard comparing the return and risk of six ETFs with the S&P 500
  over the past decade.
- **Key facts (from README, data Jan 2016 – Dec 2026):** QQQ had the highest return and best Sharpe
  ratio (0.78); TLT, the long-bond fund, had the worst drawdown (−48%); average correlation rose
  from 0.34 to 0.44 in market stress; bonds stopped hedging stocks in 2022.
- **Tech:** Python, pandas, NumPy, yfinance, Streamlit, Plotly, pytest.
- **Repo cleanup needed first:** README still has `<your-username>` / `<repo-name>` placeholders,
  no screenshot, a referenced LICENSE file that may be missing, and a committed `__pycache__/`.
- **Note:** numbers change as data refreshes. On the site, label them with the date range they
  were computed for. Keep the "not financial advice" note.

### 4.4 chessstats: chess.com player statistics
- **Repo:** https://github.com/LegendaryBean123/ChessProject
- **Live demo:** https://legendarybean123.github.io/ChessProject/ (runs Python in the browser via
  Pyodide; first load downloads about 10 MB)
- **Proposed section:** Games
- **One-liner:** Statistics for any chess.com player (openings, how games end, clock use, rating
  trends), available as a CLI, a web report, a desktop app, and a static site.
- **Key facts (from README):** opening tree with an interactive board, Elo-expected score
  comparison, terminal and classic themes, a keyboard command bar, incremental game downloads.
- **Tech:** Python, Pyodide/WebAssembly, pywebview, GitHub Pages, pytest.
- **Embed note:** link out or embed behind a click-to-load button because of the 10 MB first load.

### Gaps to fill
- **Games:** chessstats is analytics, not a playable game. Add a playable game when one exists
  (web export, click-to-play).
- **Misc:** no project yet. Leave the section hidden or show a "coming soon" state until it has one.

---

## 5. Portfolio sites I like

| Site | What to take from it |
|---|---|
| https://www.anav.dev/ | Built with Astro, with page view transitions. Clean hero ("Hi, I'm …" + one-line role). "Top projects" as a short list of linked titles with one-line summaries. Skills grouped by area (e.g. AI & ML, Architecture, Cloud & DevOps). Latest blog posts with dates. Auto-generated Open Graph share images. |
| https://www.jonrodz.com/ | Single scroll that tells a story. Project rows with year + one-line summary + arrow to a full case study. Different icons for internal links versus external links. A short "how I work" principles section. Footer repeats the nav and contact. |
| https://squidwardcodes.web.app/ | Developer/terminal personality (blinking cursor, `$ ./download_resume.sh` resume button). A **"Recruiter Mode" toggle**. Project cards with image, description, Visit and GitHub links. A per-project build timeline with an impact snapshot and "What I'd build next." Short hobbies section for personality. |

**Direction:** combine anav.dev's clean structure and Astro setup, jonrodz.com's case-study
presentation, and a light terminal touch inspired by squidwardcodes. The terminal theme ties in
naturally with chessstats, which already has a terminal theme and a `>` command bar.

**Feature ideas to adopt:**
- Recruiter Mode toggle: a condensed one-screen view with role sought, top 3 projects with headline
  results, skills, resume download and contact.
- "What I'd build next" on each project page.
- Internal versus external link icons.
- Generated Open Graph images per page.
- Dark mode default with a light mode toggle.

**Avoid:** auto-playing music or sound, heavy animation that slows first load, and long walls of
text on section pages.

---

## 6. Technical decisions

**Principle:** keep v1 simple. Ship a static site that is good enough to show recruiters, then add
features one small issue at a time. Ask before adding anything not listed here (see section 8).

### Stack

| Layer | Decision | Why |
|---|---|---|
| **Framework** | Astro (latest stable), static output, TypeScript | Pages are plain HTML and ship no JavaScript by default, so Lighthouse 90+ is easy. File-based routing matches the route table in section 3. |
| **Content** | Astro content collections in plain Markdown (`.md`) | One file per project, validated against a schema, so a missing field fails the build. Switch to MDX only when a page needs an embedded component (e.g. the blog). |
| **Styling** | Tailwind CSS + CSS variables for color tokens | A small set of design tokens (colors, type scale, spacing). CSS variables make dark/light mode a single class swap. Monospace accent font for the light terminal touch. No animation library. |
| **Interactivity** | Small plain-JS scripts inside Astro components | Theme toggle and click-to-load demo buttons. No React or other UI framework in v1. |
| **Hosting** | Vercel (Hobby plan), connected to the GitHub repo | Automatic preview deploy on every pull request, zero config for Astro, one-line analytics, simple custom-domain setup. |
| **Domain** | Custom domain on Vercel; set `site` in `astro.config` to it | <!-- TODO: add the domain name and registrar once purchased. --> Until then, use the default `*.vercel.app` URL. |
| **Contact** | `mailto:` link + resume at `/resume.pdf` (in `public/`) | No form service or spam handling. |
| **Checks** | `astro check` (types + content schema) and Prettier | Together these are the "lint" step in section 7. Add ESLint later only if needed. |

**v1 dependencies:** `astro`, `tailwindcss` (with the Tailwind integration or Vite plugin that the
current Astro docs recommend), `typescript`, `prettier`, `prettier-plugin-astro`.

**Alternatives considered:** Next.js (more JavaScript and concepts than a static portfolio needs);
plain HTML (duplicated layouts, no validated content); GitHub Pages (no pull-request previews);
Azure Static Web Apps (more setup and plan limits for no benefit to this site).

### Rules

- **Demos:** embed only behind click-to-load; every demo has a screenshot or short video fallback.
  No API keys in client code.
- **Images:** store covers next to their content and load them through Astro's image pipeline so
  they are resized and lazy-loaded. Every image needs alt text.
- **Hidden sections:** `/misc` and `/blog` are not linked until they have content (section 4,
  "Gaps to fill").
- **Dated numbers:** quant metrics show the date range they were computed for (section 4.3).

### Project content schema

One file per project in `src/content/projects/`, defined with Zod in `src/content.config.ts`
(`cover` uses Astro's `image()` helper so a missing image fails the build):

```yaml
title: string
slug: string
category: ai | games | quant | misc
summary: string          # one line
featured: boolean
role: string             # e.g. "Solo project"
dates: string
tech: [string]
metrics: [string]        # headline results, copied from the repo
repo: url
demo: url | null
video: url | null
cover: image             # path relative to the content file
coverAlt: string         # alt text for the cover
status: complete | in-progress
next: [string]           # "What I'd build next"
```

### Build order

**v1 (recruiter-ready):**
1. Astro + Tailwind scaffold, base layout, header/footer, dark mode default with light toggle.
2. Content collection and schema; the four project files with numbers from the repos.
3. `/projects/[slug]` pages in the order Problem → Approach → Results → What I learned → Tech → Links.
4. `/` (hero, featured projects with headline results, grouped skills, contact links).
5. `/ai`, `/quant`, `/games` category pages and `/about` with the resume download.
6. Connect to Vercel and confirm a preview deploy works on a pull request.

**Later (one issue each, in rough priority order):**
1. "What I'd build next" section on project pages (schema field exists from v1).
2. Internal versus external link icons.
3. Recruiter Mode toggle.
4. Click-to-load embeds for the AIS map and chessstats.
5. Blog collection (switch to MDX here).
6. Generated Open Graph images per page.
7. Vercel Analytics.
8. Page view transitions.

---

## 7. Quality bar (definition of done)

- Lighthouse 90+ for Performance, Accessibility, Best Practices and SEO on every page.
- Works at 375 px wide (phone) and in Safari, Chrome and Firefox.
- Every image has alt text; the whole site works with keyboard navigation.
- `npm run build` and lint pass with no errors before any task is called finished.
- Every number on the site traces back to a repo README or report.

---

## 8. Rules for AI agents

1. Work on one GitHub issue at a time and keep changes small.
2. Never invent experience, metrics, employers or testimonials. Leave a `TODO:` comment instead.
3. Follow the wording rules in section 4.1 for the AIS project.
4. Ask before adding a new dependency or service.
5. Explain non-obvious code in the pull request description so I can understand and defend it in
   an interview.
