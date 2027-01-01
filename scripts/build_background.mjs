/*
  Draws the pixel-art background: one Galveston Bay scene, by day for the light theme and by night
  for the dark theme, into src/assets/background/. global.css shows the one that matches the theme.

  Run it by hand after changing the drawing:

      node scripts/build_background.mjs

  The art is small (480x270) and the browser scales it up with hard edges. The page's text column
  covers the middle on wide screens, so the detail is at the sides; phones see only the middle.
*/
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { crc32, deflateSync } from 'node:zlib';

const W = 480;
const H = 270;
const HORIZON = 168;
const SHORE = 226;

const themes = {
  day: {
    sky: ['#5fb4e8', '#7cc5ee', '#9bd5f2', '#bce4f5', '#dcf1f6', '#fbf0d9'],
    sea: ['#58b3cf', '#3f9fc4', '#3089b3', '#2878a3'],
    glint: '#b9e8ee',
    sand: ['#f3dfae', '#e8cd92', '#d9b978'],
    foam: '#ffffff',
    land: '#7fb0b5',
    trunk: ['#8a5a35', '#6d4427'],
    leaf: ['#3f9b4f', '#2b7a42'],
    pier: ['#8d6a4c', '#6b4d36'],
    wheel: '#e4574f',
    spoke: '#f7f3ea',
    cabins: ['#f5c542', '#3f9b4f', '#e4574f', '#4a7fd0'],
    hull: ['#b5443c', '#8c302d'],
    boxes: ['#e0873c', '#4a7fd0', '#3f9b4f', '#f0c64a'],
    bridge: '#f7f3ea',
    window: '#4b7f9e',
    sail: '#ffffff',
  },
  night: {
    sky: ['#0a0e1a', '#0d1324', '#111a30', '#16223e', '#1d2d4d', '#28395c'],
    sea: ['#172a45', '#12223a', '#0e1b30', '#0b1627'],
    glint: '#35527a',
    sand: ['#3a3a4a', '#2f3040', '#262837'],
    foam: '#6d83a3',
    land: '#131d33',
    trunk: ['#231f2b', '#1a1822'],
    leaf: ['#17332f', '#102724'],
    pier: ['#2b2a38', '#1e1e2a'],
    wheel: '#7c3b56',
    spoke: '#39415f',
    cabins: ['#ffd166', '#3fb950', '#ff6b6b', '#6cb6ff'],
    hull: ['#3b2433', '#2a1a27'],
    boxes: ['#5a3d33', '#2c3f66', '#25483a', '#5c5030'],
    bridge: '#4a5168',
    window: '#ffd166',
    sail: '#6f7c98',
  },
};

// The same numbers on every run, so the images only change when the drawing does.
function random(seed) {
  let s = seed;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 2 ** 32;
  };
}

// Mixing two colors in a fixed 4x4 pattern gives smooth gradients without adding colors.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

function draw(name) {
  const c = themes[name];
  const night = name === 'night';
  const px = new Array(W * H).fill('#000000');
  const dot = (x, y, color) => {
    x = Math.round(x);
    y = Math.round(y);
    if (x >= 0 && x < W && y >= 0 && y < H) px[y * W + x] = color;
  };
  const rect = (x, y, w, h, color) => {
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) dot(x + i, y + j, color);
  };
  const disc = (cx, cy, r, color) => {
    for (let y = -r; y <= r; y++)
      for (let x = -r; x <= r; x++)
        if (x * x + y * y <= r * r + r * 0.5) dot(cx + x, cy + y, color);
  };
  const line = (x0, y0, x1, y1, color) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) dot(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, color);
  };
  const gradient = (top, bottom, colors) => {
    for (let y = top; y < bottom; y++) {
      const at = ((y - top) / (bottom - top)) * (colors.length - 1);
      for (let x = 0; x < W; x++) {
        const up = at % 1 > (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16 ? 1 : 0;
        dot(x, y, colors[Math.floor(at) + up]);
      }
    }
  };

  // Sky
  gradient(0, HORIZON, c.sky);
  const rand = random(7);
  if (night) {
    for (let i = 0; i < 170; i++) {
      const x = Math.floor(rand() * W);
      const y = Math.floor(rand() ** 1.4 * (HORIZON - 30));
      dot(x, y, rand() > 0.6 ? '#dfe8ff' : '#7486ad');
      if (i % 24 === 0) {
        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ])
          dot(x + dx, y + dy, '#7486ad');
        dot(x, y, '#ffffff');
      }
    }
    disc(92, 42, 15, '#e9e6d2');
    for (const [x, y, r] of [
      [87, 37, 3],
      [97, 46, 4],
      [90, 50, 2],
      [99, 35, 2],
    ])
      disc(x, y, r, '#cbc8b6');
  } else {
    disc(92, 42, 18, '#fbe9a6');
    disc(92, 42, 14, '#ffd75e');
  }

  // Clouds: overlapping discs cut flat at the base
  const cloud = (x, y, s) => {
    const puffs = [
      [0, 0, 5],
      [8, -4, 7],
      [18, -6, 9],
      [29, -3, 7],
      [37, 0, 5],
    ];
    const layer = (dy, color) => {
      for (const [dx, oy, r] of puffs)
        for (let j = -r; j <= r; j++)
          for (let i = -r; i <= r; i++)
            if (i * i + j * j <= r * r && oy + j + dy <= 3)
              dot(x + (dx + i) * s, y + (oy + j + dy) * s, color);
    };
    layer(0, night ? '#1b2743' : '#d3e6f0');
    layer(-2, night ? '#24335a' : '#ffffff');
  };
  cloud(18, 86, 1);
  cloud(222, 48, 1);
  cloud(352, 30, 1);
  cloud(432, 66, 1);
  cloud(128, 112, 1);

  if (!night)
    for (const [x, y] of [
      [52, 66],
      [64, 60],
      [120, 74],
      [262, 84],
      [344, 74],
      [466, 42],
    ]) {
      for (const [dx, dy] of [
        [-3, -1],
        [-2, -2],
        [-1, -1],
        [0, 0],
        [1, -1],
        [2, -2],
        [3, -1],
      ])
        dot(x + dx, y + dy, '#4f6475');
    }

  // Far shore and sea
  for (let x = 0; x < W; x++) {
    const h = 2 + Math.round(1.5 * Math.sin(x / 23) + 1.2 * Math.sin(x / 9));
    rect(x, HORIZON - h, 1, h, c.land);
    if (night && x % 13 === 4 && h > 1) dot(x, HORIZON - 1, '#ffd166');
  }
  gradient(HORIZON, SHORE + 6, c.sea);
  for (let i = 0; i < 230; i++) {
    const depth = rand();
    const y = HORIZON + 2 + depth * (SHORE - HORIZON - 4);
    rect(Math.floor(rand() * W), y, 2 + Math.floor(depth * 7), 1, c.glint);
  }
  // Light from the sun or moon on the water
  for (let y = HORIZON + 1; y < SHORE - 2; y += 2) {
    const w = 3 + Math.floor(rand() * 5 + (y - HORIZON) / 7);
    rect(92 - w / 2 + (rand() * 6 - 3), y, w, 1, night ? '#aab4c8' : '#fff0b8');
  }

  // Container ship
  const sx = 196;
  const sy = HORIZON + 5;
  for (let y = 0; y < 9; y++) rect(sx + y / 2, sy + y, 82 - y, 1, c.hull[y < 5 ? 0 : 1]);
  for (let col = 0; col < 8; col++) {
    const stack = [2, 3, 3, 4, 3, 4, 3, 2][col];
    for (let k = 0; k < stack; k++) {
      const box = c.boxes[(col * 3 + k * 5 + (col >> 1)) % 4];
      rect(sx + 20 + col * 7, sy - 4 - k * 4, 6, 3, box);
    }
  }
  rect(sx + 5, sy - 19, 11, 19, c.bridge);
  rect(sx + 3, sy - 21, 15, 3, c.bridge);
  for (let y = 0; y < 3; y++)
    for (let x = 0; x < 3; x++) dot(sx + 7 + x * 3, sy - 15 + y * 4, c.window);
  rect(sx + 5, sy - 20, 11, 1, c.window);
  rect(sx + 9, sy - 26, 3, 5, c.hull[0]);
  rect(sx - 3, sy + 9, 84, 1, c.foam);

  // Sailboat
  const bx = 128;
  const by = HORIZON + 22;
  for (let y = 0; y < 17; y++) {
    rect(bx + 1, by - 19 + y, Math.ceil(y * 0.6), 1, c.sail);
    if (y > 4)
      rect(bx - 1 - Math.ceil((y - 4) * 0.4), by - 19 + y, Math.ceil((y - 4) * 0.4), 1, c.sail);
  }
  rect(bx, by - 21, 1, 21, c.trunk[1]);
  rect(bx - 8, by, 20, 2, c.hull[0]);
  rect(bx - 6, by + 2, 16, 2, c.hull[1]);
  if (night) dot(bx, by - 22, '#ffd166');

  // Pier with a Ferris wheel
  const deck = 196;
  for (let x = 346; x < W; x += 12) {
    rect(x, deck, 2, 32, c.pier[1]);
    line(x, deck + 14, x + 12, deck + 4, c.pier[1]);
  }
  rect(340, deck - 3, W - 340, 4, c.pier[0]);
  rect(340, deck + 1, W - 340, 1, c.pier[1]);
  const wx = 406;
  const wy = 140;
  const R = 42;
  for (const d of [-20, -19, 19, 20]) line(wx, wy, wx + d, deck - 4, c.pier[0]);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    line(wx, wy, wx + R * Math.cos(a), wy + R * Math.sin(a), c.spoke);
  }
  for (let i = 0; i < 720; i++) {
    const a = (i * Math.PI) / 360;
    for (const r of [R, R - 1, R - 9]) dot(wx + r * Math.cos(a), wy + r * Math.sin(a), c.wheel);
  }
  disc(wx, wy, 3, c.wheel);
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    const x = Math.round(wx + R * Math.cos(a));
    const y = Math.round(wy + R * Math.sin(a));
    rect(x - 2, y, 5, 4, c.cabins[i % 4]);
    rect(x - 1, y + 1, 3, 1, night ? '#fff3c4' : '#ffffff');
  }
  // Booths
  for (const [x, color] of [
    [352, 0],
    [444, 2],
    [462, 3],
  ]) {
    rect(x, deck - 14, 14, 11, c.bridge);
    rect(x + 3, deck - 10, 8, 5, c.window);
    for (let i = 0; i < 16; i++)
      rect(x - 1 + i, deck - 17, 1, 4, i % 4 < 2 ? c.cabins[color] : c.spoke);
  }
  if (night)
    for (let x = 342; x < W; x += 6) {
      dot(x, deck - 4, '#ffd166');
      for (let y = deck + 6; y < SHORE - 4; y += 5) if (rand() > 0.45) rect(x, y, 2, 1, '#8a7445');
    }

  // Beach
  for (let x = 0; x < W; x++) {
    const top = SHORE + Math.round(2.5 * Math.sin(x / 31) + 1.5 * Math.sin(x / 11));
    for (let y = top; y < H; y++) {
      const at = Math.min(1.99, ((y - top) / (H - top)) * 2);
      const up = at % 1 > (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16 ? 1 : 0;
      dot(x, y, c.sand[Math.floor(at) + up]);
    }
    rect(x, top - 1, 1, 2, c.foam);
    if (x % 9 < 5) dot(x, top - 4, c.foam);
  }
  for (let i = 0; i < 150; i++) dot(rand() * W, SHORE + 8 + rand() * 36, c.sand[2]);

  // Dune grass
  for (let i = 0; i < 90; i++) {
    const x = rand() * W;
    const y = H - 1 - rand() * 12;
    const h = 5 + rand() * 9;
    line(x, y, x + rand() * 8 - 4, y - h, c.leaf[i % 2]);
  }

  // Palm trees
  const palm = (x, base, height, lean) => {
    for (let i = 0; i <= height; i++) {
      const t = i / height;
      const cx = x + lean * t * t;
      rect(cx - 1, base - i, t < 0.15 ? 5 : 3, 1, c.trunk[i % 5 === 0 ? 1 : 0]);
      dot(cx + 2, base - i, c.trunk[1]);
    }
    const tx = x + lean;
    const ty = base - height;
    for (const [dx, drop, rise] of [
      [-27, 15, 9],
      [-21, 3, 12],
      [-10, -9, 9],
      [11, -8, 9],
      [22, 4, 12],
      [28, 16, 9],
      [-15, 21, 5],
      [16, 22, 5],
    ]) {
      const n = Math.abs(dx) * 2;
      for (let i = 0; i <= n; i++) {
        const t = i / n;
        const fx = tx + dx * t;
        const fy = ty + drop * t * t - rise * 4 * t * (1 - t) * 0.5;
        const leaf = Math.round(5 * Math.sin(Math.PI * Math.min(1, t + 0.12)));
        rect(fx, fy, 1, 1 + Math.max(0, leaf - (Math.round(fx) % 2) * 2), c.leaf[1]);
        rect(fx, fy, 1, 2, c.leaf[0]);
      }
    }
    for (const [dx, dy] of [
      [-2, 3],
      [2, 4],
    ])
      disc(tx + dx, ty + dy, 1, c.trunk[1]);
  };
  palm(66, 250, 92, -14);
  palm(20, 258, 72, 10);
  palm(470, 262, 56, -8);

  return px;
}

// A minimal PNG writer (one palette byte per pixel), which saves adding an image dependency.
function png(px) {
  const colors = [...new Set(px)];
  if (colors.length > 256) throw new Error('Too many colors for a palette PNG');
  const index = new Map(colors.map((color, i) => [color, i]));
  const rows = Buffer.alloc((W + 1) * H); // each row starts with a 0: "no filter"
  px.forEach((color, i) => {
    rows[Math.floor(i / W) * (W + 1) + 1 + (i % W)] = index.get(color);
  });
  const chunk = (type, data) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(crc32(body), body.length + 4);
    return out;
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(W, 0);
  header.writeUInt32BE(H, 4);
  header.set([8, 3, 0, 0, 0], 8); // 8 bits per pixel, palette color
  return Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', header),
    chunk('PLTE', Buffer.from(colors.map((color) => color.slice(1)).join(''), 'hex')),
    chunk('IDAT', deflateSync(rows, { level: 9 })),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}

const outDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/assets/background');
mkdirSync(outDir, { recursive: true });
for (const name of Object.keys(themes)) {
  const file = png(draw(name));
  writeFileSync(path.join(outDir, `${name}.png`), file);
  console.log(`${name}.png ${(file.length / 1024).toFixed(1)} KB`);
}
