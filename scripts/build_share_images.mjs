/*
  Draws the picture shown when a page's link is shared (LinkedIn, Slack, iMessage...), one per page,
  into src/assets/share/. BaseLayout.astro picks them up by file name; the home page, and any page
  without its own, uses public/og.png. They use the site's font, colors and night background.

  Run it by hand after adding a project or changing a title, headline or cover:

      node scripts/build_share_images.mjs

  It needs Edge or Chrome; set BROWSER to its path if it is not found. The images are committed
  instead of being made during the build so that they look the same whatever fonts the build
  machine has.
*/
import { execFile } from 'node:child_process';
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
import { promisify } from 'node:util';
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

const asset = (file) => pathToFileURL(path.join(root, 'src/assets', file)).href;

// Colors are the dark theme's, from src/styles/global.css. The background is drawn at exactly three
// times its size so its pixels stay even, and is placed so the Ferris wheel shows beside the text.
const page = (body) => `<!doctype html><meta charset="utf-8"><style>
  @font-face { font-family: VT323; src: url('${asset('fonts/VT323.woff2')}'); font-display: block; }
  * { box-sizing: border-box; margin: 0; }
  body { width: 1200px; height: 630px; overflow: hidden; padding: 40px;
    background: #0f1629 url('${asset('background/night.png')}') right bottom / 1440px 810px;
    image-rendering: pixelated; color: #e6edf3;
    font: 36px/1.15 VT323; font-synthesis: none; font-variant-ligatures: none; }
  .panel { height: 100%; background: #0f1629; border: 6px solid #6475a3; padding: 0 44px;
    display: flex; flex-direction: column; justify-content: center; gap: 24px; }
  .narrow { width: 750px; }
  .row { flex-direction: row; align-items: center; justify-content: space-between; gap: 40px; }
  .row > div { flex: 1; display: flex; flex-direction: column; gap: 24px; }
  h1 { font-weight: 400; line-height: 0.95; }
  .headline { font-size: 50px; line-height: 1.08; }
  .sub { font-size: 44px; line-height: 1.1; }
  .muted { color: #a9b5cf; }
  .accent { color: #56c96a; }
  img { width: 500px; max-height: 450px; object-fit: contain; image-rendering: auto;
    border: 4px solid #6475a3; background: #fff; }
</style>${body}`;

// Every VT323 letter is 0.4em wide, so this is the largest size that keeps a title on one line.
const titleSize = (text) => Math.min(128, Math.floor(640 / (text.length * 0.4)));

const textCard = ({ title, sub, small }) =>
  page(`<div class="panel narrow"><h1 style="font-size: ${titleSize(title)}px">${escape(title)}</h1>
    <p class="sub">${escape(sub)}</p>${small ? `<p class="muted">${escape(small)}</p>` : ''}
    <p class="accent">ibhakta.com</p></div>`);

const projectCard = ({ title, headline, cover }) =>
  page(`<div class="panel row"><div><h1 class="accent" style="font-size: 40px">${escape(title)}</h1>
    <p class="headline">${escape(headline)}</p>
    <p class="muted">${escape(site.name)}<br>ibhakta.com</p></div>
    <img src="${pathToFileURL(cover)}"></div>`);

// File name -> page. The name is the page's path with slashes turned into dashes.
const cards = {
  home: textCard({
    title: site.name,
    sub: `Looking for ${site.lookingFor}`,
    small: 'Freshman at Texas A&M, planning to major in computer science',
  }),
  recruiter: textCard({
    title: site.name,
    sub: `Looking for ${site.lookingFor}`,
    small: site.availability,
  }),
  about: textCard({
    title: `About ${site.name.split(' ')[0]}`,
    sub: 'Experience, education and resume',
  }),
};
for (const s of sections) {
  cards[s.category] = textCard({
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
const run = promisify(execFile);
async function draw([name, html]) {
  const source = path.join(temp, `${name}.html`);
  const out = name === 'home' ? path.join(root, 'public/og.png') : path.join(outDir, `${name}.png`);
  writeFileSync(source, html);
  rmSync(out, { force: true });
  await run(
    browser,
    [
      '--headless=new',
      `--user-data-dir=${path.join(temp, `profile-${name}`)}`,
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      '--window-size=1200,630',
      '--allow-file-access-from-files',
      `--screenshot=${out}`,
      pathToFileURL(source).href,
    ],
    { timeout: 30_000 },
  );
  if (!existsSync(out)) throw new Error(`${name}: the browser did not write an image`);
  console.log(name);
}
// A few at a time: each one starts its own browser.
const queue = Object.entries(cards);
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (queue.length) await draw(queue.shift());
  }),
);
rmSync(temp, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 });
