import { opening } from '../lib/motion';

/**
 * The opening. A point falls, breaks into points, the points gather into a line,
 * and the line unfolds into a plane: the page itself.
 */
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const out = (v: number) => 1 - (1 - v) ** 3;
const inOut = (v: number) => (v < 0.5 ? 4 * v ** 3 : 1 - (2 - 2 * v) ** 3 / 2);
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/* Each step runs from 0 to 1 and starts when the one before it ends. */
let end = opening.dark;
const step = (ms: number) => {
  const from = end;
  end += ms;
  return (t: number) => clamp((t - from) / ms);
};
const fall = step(opening.fall);
const gather = step(opening.gather);
step(opening.rest);
const turn = step(opening.turn);
const stretch = step(opening.stretch);
const opensAt = end;
const unfold = step(opening.unfold);

/** Random numbers that come out the same on every visit, so the burst is always the one that was designed. */
let seed = 7;
const random = () => {
  seed = (seed * 48271) % 2147483647;
  return seed / 2147483647;
};

/** The points the droplet breaks into: where each is thrown, its place on the line (-1 to 1), and when it gets there. */
const COUNT = 130;
const POINTS = Array.from({ length: COUNT }, (_, i) => {
  const angle = random() * Math.PI * 2;
  const force = 0.12 + 0.88 * random();
  return {
    x: Math.cos(angle) * force * 115,
    y: Math.sin(angle) * force * 95,
    place: ((i + random()) / COUNT) * 2 - 1,
    // Mostly dust, with a few larger drops.
    size: 0.5 + 1.9 * random() ** 3,
    back: 0.55 + 0.35 * random(),
  };
});

type Ctx = CanvasRenderingContext2D;
const white = (alpha: number) => `rgb(255 255 255 / ${clamp(alpha)})`;

function glow(ctx: Ctx, x: number, y: number, r: number, alpha: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, white(alpha));
  g.addColorStop(0.35, white(alpha * 0.25));
  g.addColorStop(1, white(0));
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

/** It comes out of the distance: small and faint at first, then faster, larger and brighter. */
function droplet(ctx: Ctx, x: number, floor: number, p: number) {
  const r = mix(1.8, 9, p);
  const y = mix(-20, floor - r, p * p);
  const tail = r * 1.2 + p * 30;
  glow(ctx, x, y, r * 8, 0.22 * p);
  ctx.fillStyle = white(mix(0.3, 1, p));
  ctx.beginPath();
  ctx.moveTo(x, y - r - tail);
  ctx.bezierCurveTo(x + r * 0.3, y - r * 1.7, x + r, y - r * 0.8, x + r, y);
  ctx.arc(x, y, r, 0, Math.PI);
  ctx.bezierCurveTo(x - r, y - r * 0.8, x - r * 0.3, y - r * 1.7, x, y - r - tail);
  ctx.fill();
}

/** taper: 1 is a brush stroke with fine ends, 0 is even from end to end. */
function line(ctx: Ctx, half: number, thick: number, taper: number) {
  const tip = (thick / 2) * (1 - taper * 0.75);
  const belly = thick - tip; // the curve passes halfway between the tip and this
  ctx.beginPath();
  ctx.moveTo(-half, -tip);
  ctx.quadraticCurveTo(0, -belly, half, -tip);
  ctx.lineTo(half, tip);
  ctx.quadraticCurveTo(0, belly, -half, tip);
  ctx.fill();
}

function burst(ctx: Ctx, half: number, p: number) {
  const hit = clamp(p / 0.12);
  if (hit < 1) {
    ctx.fillStyle = white(1 - hit);
    ctx.beginPath();
    ctx.ellipse(0, 0, mix(9, 30, out(hit)), mix(9, 1, out(hit)), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  glow(ctx, 0, 0, 90, 0.6 * (1 - clamp(p / 0.35)));
  const ring = clamp(p / 0.55);
  ctx.strokeStyle = white(0.4 * (1 - ring) ** 2);
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, mix(6, 130, out(ring)), 0, Math.PI * 2);
  ctx.stroke();

  // Thrown out, then drawn back onto the line.
  const length = half * (1 - (1 - p) ** 2.4);
  ctx.fillStyle = white(1 - clamp((p - 0.75) / 0.2));
  for (const d of POINTS) {
    const q = clamp(p / d.back) ** 0.45;
    const thrown = 4 * q * (1 - q);
    ctx.beginPath();
    ctx.arc(d.x * thrown, d.place * length + d.y * thrown, d.size, 0, Math.PI * 2);
    ctx.fill();
  }
  const joined = clamp((p - 0.22) / 0.45);
  ctx.fillStyle = white(joined);
  ctx.rotate(Math.PI / 2);
  line(ctx, length, 3 * joined, 1);
}

/** Draws the moment t (ms). It depends on nothing but t and the window size. */
export function paint(ctx: Ctx, w: number, h: number, t: number) {
  const cx = w / 2;
  const cy = h / 2;
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#000';

  if (t >= opensAt) {
    const k = inOut(unfold(t));
    const gap = 1 + k * (cy + 4);
    ctx.fillRect(0, 0, w, cy - gap);
    ctx.fillRect(0, cy + gap, w, h);
    // The line's own light thins out as it widens, and the page shows through.
    ctx.fillStyle = white((1 - clamp(k / 0.22)) ** 1.5);
    ctx.fillRect(0, cy - gap, w, gap * 2);
    ctx.fillStyle = white(1 - k * 0.8);
    ctx.fillRect(0, cy - gap - 1, w, 2);
    ctx.fillRect(0, cy + gap - 1, w, 2);
    return;
  }

  ctx.fillRect(0, 0, w, h);
  if (t < opening.dark) return;
  if (fall(t) < 1) return droplet(ctx, cx, cy, fall(t));

  const half = Math.min(opening.length, h * 0.7, w * 0.8) / 2;
  ctx.save();
  ctx.translate(cx, cy);
  if (gather(t) < 1) burst(ctx, half, gather(t));
  else {
    const angle = (at: number) => (Math.PI / 2) * (1 + inOut(turn(at)));
    const s = inOut(stretch(t));
    // Fading copies of where the line has just been.
    for (let i = turn(t) > 0 && s < 0.02 ? 12 : 0; i >= 0; i--) {
      ctx.save();
      ctx.rotate(angle(t - i * 9));
      ctx.fillStyle = white(i ? 0.16 * (1 - i / 13) : 1);
      line(ctx, mix(half, cx + 4, s), mix(3, 2, s), 1 - s);
      ctx.restore();
    }
  }
  ctx.restore();
}

/**
 * Plays the opening once over the page.
 * @param onOpen called when the page starts to show, whether the opening ran or was skipped
 */
export function playOpening(canvas: HTMLCanvasElement, onOpen: () => void) {
  const ctx = canvas.getContext('2d');
  // The page took so long to load that the style sheet has already lifted the cover.
  if (!ctx || getComputedStyle(canvas).visibility === 'hidden') {
    canvas.remove();
    onOpen();
    return;
  }
  canvas.style.animation = 'none';

  let t = 0;
  let last = 0;
  let opened = false;
  const input = new AbortController();

  const show = () => {
    if (opened) return;
    opened = true;
    input.abort();
    canvas.style.pointerEvents = 'none';
    onOpen();
  };
  const skip = () => {
    show();
    canvas.style.transition = 'opacity .3s';
    canvas.style.opacity = '0';
    setTimeout(() => canvas.remove(), 320);
  };
  for (const type of ['pointerdown', 'wheel', 'touchmove'])
    addEventListener(type, skip, { signal: input.signal, passive: true });
  addEventListener('keydown', (e) => e.ctrlKey || e.metaKey || e.altKey || skip(), { signal: input.signal });

  const frame = (now: number) => {
    if (!canvas.isConnected || canvas.style.opacity === '0') return;
    // A slow frame stretches the opening a little instead of cutting a piece out of it.
    if (last) t += Math.min(50, now - last);
    last = now;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    paint(ctx, w, h, t);
    canvas.style.background = 'none';
    if (t >= opensAt) show();
    t < end ? requestAnimationFrame(frame) : canvas.remove();
  };
  requestAnimationFrame(frame);
}
