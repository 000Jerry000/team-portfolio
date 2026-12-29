import { css } from '../lib/color';
import { idle, scroll } from '../lib/motion';
import type { Weather } from './page-sky';

/**
 * A dancer's ribbon made of fine lines. Its two edges cross as it twists,
 * pinching together like the strokes of the logo.
 */
interface Strand {
  lines: number;
  width: number;
  /** Relative to the section's ribbon opacity in sky.ts. */
  alpha: number;
  /** Half-width of the ribbon as a share of the window height. */
  size: number;
  seed: number;
  /** Pace of the sway, the ripple and the twist. Different in every set, so no two share a rhythm. */
  rates: [number, number, number];
  speed: number;
  breath: number;
  /** Extra travel per 1000 px of scrolling. */
  scroll: number;
}

const STRANDS: Strand[] = [
  { lines: 24, width: 1, alpha: 0.85, size: 0.15, seed: 0.4, rates: [0.9, 1.5, 1.35], scroll: 0, ...idle.lines.wide },
  { lines: 18, width: 1, alpha: 0.55, size: 0.1, seed: 3.1, rates: [1.1, 1.3, 1.6], scroll: 0, ...idle.lines.fine },
  // Fewer, heavier lines. The only set that also answers the scroll.
  { lines: 7, width: 1.8, alpha: 0.75, size: 0.075, seed: 5.2, rates: [0.8, 1.7, 1.2], scroll: scroll.lines, ...idle.lines.bold },
];

/** The set's own time. It gathers and releases, like a dancer's breath, instead of sliding at one speed. */
function clock({ speed, breath, seed }: Strand, time: number) {
  const turn = (Math.PI * 2) / breath;
  return speed * (time + (0.3 / turn) * Math.sin(time * turn + seed));
}

export function createRibbons(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  let w = 0;
  let h = 0;

  const draw = ({ lines, size, seed, rates: [sway, ripple, twist] }: Strand, t: number) => {
    const steps = Math.round(Math.min(96, Math.max(48, w / 15)));
    for (let i = 0; i < lines; i++) {
      const k = (i / (lines - 1)) * 2 - 1;
      ctx.beginPath();
      for (let j = 0; j <= steps; j++) {
        const u = j / steps;
        const wave = 0.27 * Math.sin(u * 3.3 + t * sway + seed) + 0.09 * Math.sin(u * 7.1 - t * ripple + seed * 2);
        const half = size * Math.sin(u * 5.4 + t * twist + seed * 1.7 + k * 0.1);
        const x = (u * 1.16 - 0.08 + k * half * 0.35) * w;
        const y = (0.5 + wave * idle.swing + k * half) * h;
        j ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    }
  };

  return {
    resize(width: number, height: number) {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      w = width;
      h = height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    },
    /** time: seconds the page has been moving. scrolled: distance in px. */
    draw(time: number, scrolled: number, weather: Weather) {
      // On a phone the ribbon is steep and sits right behind small text, so it is drawn lighter.
      const phone = w < 700;
      ctx.clearRect(0, 0, w, h);
      for (const s of STRANDS) {
        ctx.lineWidth = s.width;
        ctx.strokeStyle = css(weather.ribbon, weather.ribbonAlpha * s.alpha * (phone ? 0.6 : 1));
        draw(phone ? { ...s, lines: Math.ceil(s.lines * 0.67) } : s, clock(s, time) + (scrolled / 1000) * s.scroll);
      }
    },
  };
}
