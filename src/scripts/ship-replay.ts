// Draws the ship replay on the Houston AIS project page (markup in components/ShipReplay.astro).
// Data and its units are described in scripts/build_ship_replay.py.

type Rule = 'A' | 'B' | 'C';
interface ReplayEvent {
  rule: Rule;
  start: number;
  end: number;
  x: number;
  y: number;
  why: string;
}
interface Track {
  t: number[];
  x: number[];
  y: number[];
}

/** A loitering event the berth mask removed: start, end, x, y. */
type MaskedEvent = [number, number, number, number];

const DAY = 8640; // one day in 10-second steps
const STEPS_PER_SECOND = 120; // playback speed: 20 minutes of traffic per second
const TRAIL = 120; // 20 minutes
const MOTION_SHOWN = 120; // motion events last about a minute, so keep them up for 20
const WIDTH = 8000; // study area in 0.0001-degree steps
const HEIGHT = 6500;
/** Below about 1 knot a ship counts as stationary. Metres per 10-second step. */
const MOVING = 5;
const M_X = 9.68; // metres per 0.0001 degree of longitude at this latitude
const M_Y = 11.12;

const ruleName: Record<Rule, string> = {
  A: 'transmission gap',
  B: 'loitering',
  C: 'implausible motion',
};
// Approximate positions, for orientation only.
const places: [string, number, number][] = [
  ['Houston', 850, 250],
  ['Baytown', 3500, 480],
  ['Texas City', 3700, 4150],
  ['Galveston', 5400, 5300],
  ['Gulf of Mexico', 6500, 6000],
];

function decode(flat: number[]): Track {
  const track: Track = { t: [flat[0]], x: [flat[1]], y: [flat[2]] };
  for (let i = 3, n = 0; i < flat.length; i += 3, n++) {
    track.t.push(track.t[n] + flat[i]);
    track.x.push(track.x[n] + flat[i + 1]);
    track.y.push(track.y[n] + flat[i + 2]);
  }
  return track;
}

/** Index of the last point at or before `time` (binary search). */
function indexAt(times: number[], time: number) {
  let low = 0;
  let high = times.length - 1;
  while (low < high) {
    const mid = (low + high + 1) >> 1;
    if (times[mid] <= time) low = mid;
    else high = mid - 1;
  }
  return low;
}

function pointAt(track: Track, i: number, time: number): [number, number] {
  if (i >= track.t.length - 1) return [track.x[i], track.y[i]];
  const span = track.t[i + 1] - track.t[i];
  const f = span ? (time - track.t[i]) / span : 0;
  return [
    track.x[i] + f * (track.x[i + 1] - track.x[i]),
    track.y[i] + f * (track.y[i + 1] - track.y[i]),
  ];
}

function isMoving(track: Track, i: number) {
  const a = Math.min(i, track.t.length - 2);
  const dx = (track.x[a + 1] - track.x[a]) * M_X;
  const dy = (track.y[a + 1] - track.y[a]) * M_Y;
  return Math.hypot(dx, dy) > MOVING * Math.max(1, track.t[a + 1] - track.t[a]);
}

const clock = (time: number) => {
  const minutes = Math.min(Math.floor(time / 6), 1439);
  const two = (n: number) => String(n).padStart(2, '0');
  return `${two(Math.floor(minutes / 60))}:${two(minutes % 60)}`;
};

export function setupShipReplay(root: HTMLElement) {
  const load = root.querySelector<HTMLButtonElement>('[data-load]')!;
  const status = root.querySelector<HTMLElement>('[data-load-status]')!;
  load.addEventListener('click', async () => {
    load.disabled = true;
    status.textContent = 'Loading...';
    try {
      const response = await fetch(root.dataset.src!);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data: { ships: number[][][]; events: ReplayEvent[]; masked: MaskedEvent[] } =
        await response.json();
      root.querySelector<HTMLElement>('[data-intro]')!.hidden = true;
      root.querySelector<HTMLElement>('[data-player]')!.hidden = false;
      play(
        root,
        data.ships.map((ship) => ship.map(decode)),
        data.events,
        data.masked,
      );
    } catch {
      status.textContent = 'The replay could not be loaded. Please try again.';
      load.disabled = false;
    }
  });
}

function play(root: HTMLElement, ships: Track[][], events: ReplayEvent[], masked: MaskedEvent[]) {
  const canvas = root.querySelector('canvas')!;
  const ctx = canvas.getContext('2d')!;
  const button = root.querySelector<HTMLButtonElement>('[data-play]')!;
  const slider = root.querySelector<HTMLInputElement>('[data-time]')!;
  const clockText = root.querySelector<HTMLElement>('[data-clock]')!;
  const movingText = root.querySelector<HTMLElement>('[data-moving]')!;
  const latest = root.querySelector<HTMLElement>('[data-latest]')!;
  const maskBox = root.querySelector<HTMLInputElement>('[data-mask]')!;
  const maskNote = root.querySelector<HTMLElement>('[data-mask-note]')!;
  const boxes = [...root.querySelectorAll<HTMLInputElement>('[data-rule]')];

  let time = 0;
  let playing = false;
  let visible = true;
  let frame = 0;
  let last = 0;
  let scale = 1; // device pixels per CSS pixel
  let colors = { muted: '', accent: '', late: '', bg: '' };
  const backdrop = document.createElement('canvas');

  const px = (x: number) => (x / WIDTH) * canvas.width;
  const py = (y: number) => (y / HEIGHT) * canvas.height;

  // Every track of the day drawn faintly once: the traffic itself shows where the channel is, so
  // no map tiles (or outside service) are needed.
  function drawBackdrop() {
    backdrop.width = canvas.width;
    backdrop.height = canvas.height;
    const b = backdrop.getContext('2d')!;
    b.strokeStyle = colors.muted;
    b.lineWidth = scale;
    b.globalAlpha = 0.12;
    for (const track of ships.flat()) {
      b.beginPath();
      track.t.forEach((_, i) => b.lineTo(px(track.x[i]), py(track.y[i])));
      b.stroke();
    }
    b.globalAlpha = 1;
    b.fillStyle = colors.muted;
    b.font = `${11 * scale}px ui-monospace, Consolas, monospace`;
    b.textAlign = 'center';
    b.strokeStyle = colors.bg;
    b.lineWidth = 4 * scale;
    for (const [name, x, y] of places) {
      b.strokeText(name, px(x), py(y));
      b.fillText(name, px(x), py(y));
    }
  }

  function drawEvent(e: ReplayEvent) {
    const x = px(e.x);
    const y = py(e.y);
    const r = 7 * scale;
    ctx.beginPath();
    if (e.rule === 'A') ctx.arc(x, y, r, 0, Math.PI * 2);
    else if (e.rule === 'B') ctx.rect(x - r, y - r, r * 2, r * 2);
    else {
      ctx.moveTo(x, y - r * 1.2);
      ctx.lineTo(x + r * 1.1, y + r * 0.8);
      ctx.lineTo(x - r * 1.1, y + r * 0.8);
      ctx.closePath();
    }
    ctx.stroke();
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(backdrop, 0, 0);

    let moving = 0;
    ctx.lineWidth = 1.5 * scale;
    ctx.strokeStyle = colors.accent;
    for (const ship of ships) {
      const track = ship.find((s) => time >= s.t[0] && time <= s.t[s.t.length - 1]);
      if (!track) continue;
      const i = indexAt(track.t, time);
      const [x, y] = pointAt(track, i, time);
      const underWay = isMoving(track, i);
      if (underWay) {
        moving++;
        const from = Math.max(time - TRAIL, track.t[0]);
        const j = indexAt(track.t, from);
        ctx.globalAlpha = 0.5;
        ctx.beginPath();
        const [tx, ty] = pointAt(track, j, from);
        ctx.moveTo(px(tx), py(ty));
        for (let k = j + 1; k <= i; k++) ctx.lineTo(px(track.x[k]), py(track.y[k]));
        ctx.lineTo(px(x), py(y));
        ctx.stroke();
      }
      ctx.globalAlpha = underWay ? 1 : 0.6;
      ctx.fillStyle = underWay ? colors.accent : colors.muted;
      ctx.beginPath();
      ctx.arc(px(x), py(y), (underWay ? 2.5 : 1.5) * scale, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    const shown = new Set(boxes.filter((b) => b.checked).map((b) => b.dataset.rule));
    const active = events.filter((e) => {
      const end = e.rule === 'C' ? Math.max(e.end, e.start + MOTION_SHOWN) : e.end;
      return shown.has(e.rule) && time >= e.start && time <= end;
    });
    // With the mask off, add back the events it removed: smaller, so the kept ones still stand out.
    const atBerth =
      maskBox.checked || !shown.has('B') ? [] : masked.filter((m) => time >= m[0] && time <= m[1]);
    ctx.strokeStyle = colors.late;
    ctx.lineWidth = scale;
    const half = 3.5 * scale;
    for (const [, , x, y] of atBerth)
      ctx.strokeRect(px(x) - half, py(y) - half, half * 2, half * 2);

    // A background-coloured outline first keeps the markers readable over busy traffic.
    ctx.strokeStyle = colors.bg;
    ctx.lineWidth = 4 * scale;
    active.forEach(drawEvent);
    ctx.strokeStyle = colors.late;
    ctx.lineWidth = 2 * scale;
    active.forEach(drawEvent);

    // Events are sorted by start time, so the last active one is the newest.
    const newest = active.at(-1);
    const now = `${clock(time)} UTC`;
    const note = newest
      ? `${clock(newest.start)} candidate ${ruleName[newest.rule]}: ${newest.why}`
      : 'No candidate events showing at this moment.';
    if (clockText.textContent !== now) clockText.textContent = now;
    if (latest.textContent !== note) latest.textContent = note;
    movingText.textContent = `${moving} ships moving · ${active.length + atBerth.length} events showing`;
    slider.value = String(Math.round(time));
    slider.setAttribute('aria-valuetext', now);
  }

  function tick(now: number) {
    // Cap the step so returning to a background tab does not skip ahead.
    time += (Math.min(now - last, 100) / 1000) * STEPS_PER_SECOND;
    last = now;
    if (time >= DAY) {
      time = DAY;
      setPlaying(false);
    }
    draw();
    if (playing && visible) frame = requestAnimationFrame(tick);
  }

  function schedule() {
    cancelAnimationFrame(frame);
    if (!playing || !visible) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function setPlaying(next: boolean) {
    playing = next;
    button.textContent = playing ? 'pause' : time >= DAY ? 'replay' : 'play';
    schedule();
  }

  function restyle() {
    const css = getComputedStyle(document.documentElement);
    const read = (name: string) => css.getPropertyValue(`--${name}`).trim();
    colors = {
      muted: read('muted'),
      accent: read('accent'),
      late: read('late'),
      bg: read('bg'),
    };
    drawBackdrop();
    draw();
  }

  button.addEventListener('click', () => {
    if (!playing && time >= DAY) time = 0;
    setPlaying(!playing);
  });
  slider.addEventListener('input', () => {
    time = slider.valueAsNumber;
    if (!playing) setPlaying(false); // refresh the button label
    draw();
  });
  function updateRules() {
    // The mask only affects loitering events, so it has nothing to do while they are hidden.
    maskBox.disabled = !boxes.some((b) => b.dataset.rule === 'B' && b.checked);
    maskNote.textContent = maskNote.dataset[maskBox.checked ? 'on' : 'off']!;
    draw();
  }
  [...boxes, maskBox].forEach((box) => box.addEventListener('change', updateRules));
  document.addEventListener('themechange', restyle);

  new ResizeObserver(() => {
    scale = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.round(canvas.clientWidth * scale);
    const height = Math.round(canvas.clientHeight * scale);
    if (!width || (width === canvas.width && height === canvas.height)) return;
    canvas.width = width;
    canvas.height = height;
    restyle();
  }).observe(canvas);

  // Stop drawing while the map is scrolled out of view.
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(canvas);

  button.focus();
  setPlaying(!matchMedia('(prefers-reduced-motion: reduce)').matches);
}
