/*
  Draws the picture shown when a page's link is shared (LinkedIn, Slack, iMessage...), one per page,
  into src/assets/share/. BaseLayout.astro picks them up by file name; a page without one uses
  public/og.png.

  Run it by hand after adding a project or changing a title, headline or cover:

      node scripts/build_share_images.mjs

  It needs Edge or Chrome; set BROWSER to its path if it is not found. The images are committed
  instead of being made during the build so that they look the same whatever fonts the build
  machine has.
*/
import { execFileSync } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { sections, site } from '../src/data/site.ts';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const projectsDir = path.join(root, 'src/content/projects');
const outDir = path.join(root, 'src/assets/share');
const browser = [
  process.env.BROWSER,
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find((p) => p && existsSync(p));
if (!browser) throw new Error('No browser found. Set BROWSER to the path of Edge or Chrome.');

const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;');

// Colors are the dark theme's, from src/styles/global.css.
const page = (body) => `<!doctype html><meta charset="utf-8"><style>
  * { box-sizing: border-box; margin: 0; }
  body { width: 1200px; height: 630px; overflow: hidden; background: #0d1117; color: #e6edf3;
    border-top: 10px solid #3fb950; font-family: 'Segoe UI', system-ui, sans-serif;
    display: flex; align-items: center; gap: 48px; padding: 0 64px; }
  .text { flex: 1; min-width: 0; }
  .mono { font-family: Consolas, ui-monospace, monospace; color: #3fb950; font-size: 30px; }
  h1 { font-size: 88px; line-height: 1.1; margin: 28px 0 20px; }
  h1.headline { font-size: 46px; line-height: 1.2; margin: 24px 0; }
  .sub { font-size: 40px; line-height: 1.3; }
  .small { color: #9da7b3; font-size: 30px; line-height: 1.4; margin: 14px 0 44px; }
  img { width: 500px; max-height: 500px; object-fit: contain; border-radius: 12px; border: 1px solid #30363d; background: #fff; }
</style>${body}`;

const textCard = ({ prompt, title, sub, small }) =>
  page(`<div class="text"><p class="mono">$ ${escape(prompt)}</p><h1>${escape(title)}</h1>
    <p class="sub">${escape(sub)}</p><p class="small">${escape(small)}</p><p class="mono">ibhakta.com</p></div>`);

const projectCard = ({ title, headline, cover }) =>
  page(`<div class="text"><p class="mono">${escape(title)}</p><h1 class="headline">${escape(headline)}</h1>
    <p class="small">${escape(site.name)}</p><p class="mono">ibhakta.com</p></div>
    <img src="${pathToFileURL(cover)}">`);

// File name -> page. The name is the page's path with slashes turned into dashes.
const cards = {
  recruiter: textCard({
    prompt: 'whoami --short',
    title: site.name,
    sub: `Looking for ${site.lookingFor}`,
    small: site.availability,
  }),
  about: textCard({
    prompt: 'cat about.md',
    title: `About ${site.name.split(' ')[0]}`,
    sub: 'Experience, education and resume',
    small: site.role,
  }),
};
for (const s of sections) {
  cards[s.category] = textCard({
    prompt: `ls ~/${s.category}`,
    title: s.title,
    sub: s.blurb,
    small: `Projects by ${site.name}`,
  });
}
for (const dir of readdirSync(projectsDir)) {
  const file = readFileSync(path.join(projectsDir, dir, 'index.md'), 'utf8');
  // Enough for the one-line fields used here, without adding a YAML dependency.
  const field = (name) => {
    const value = file.match(new RegExp(`^${name}: (.+)$`, 'm'))?.[1].trim();
    if (!value) throw new Error(`${dir}: no "${name}" in the frontmatter`);
    return value.replace(/^(['"])(.*)\1$/, '$2');
  };
  cards[`projects-${field('slug')}`] = projectCard({
    title: field('title'),
    headline: field('headline'),
    cover: path.join(projectsDir, dir, field('cover')),
  });
}

mkdirSync(outDir, { recursive: true });
const temp = mkdtempSync(path.join(tmpdir(), 'share-'));
for (const [name, html] of Object.entries(cards)) {
  const source = path.join(temp, 'card.html');
  const out = path.join(outDir, `${name}.png`);
  writeFileSync(source, html);
  rmSync(out, { force: true });
  execFileSync(
    browser,
    [
      '--headless=new',
      `--user-data-dir=${path.join(temp, 'profile')}`,
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      '--window-size=1200,630',
      '--allow-file-access-from-files',
      `--screenshot=${out}`,
      pathToFileURL(source).href,
    ],
    { stdio: 'ignore', timeout: 30_000 },
  );
  if (!existsSync(out)) throw new Error(`${name}: the browser did not write an image`);
  console.log(name);
}
rmSync(temp, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
