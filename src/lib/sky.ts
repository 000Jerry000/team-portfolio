/**
 * The page is one continuous sky: polar night, dawn, daylight, dusk, and finally the logo's red.
 * Each section owns a flat colour, so its text always sits on a known background.
 * Between sections a "horizon" carries one colour into the next.
 */
import { type Lab, type Lch, type Rgb, css, labToRgb, lchToLab, mixLab } from './color';

export interface Sky {
  bg: Lch;
  ink: 'light' | 'dark';
  /** Aurora curtain colours: lower edge, middle, upper fade. */
  aurora: readonly [Lch, Lch, Lch];
  /** Peak opacity of the curtains. */
  strength: number;
  /** Colour and opacity of the ribbon that follows the scroll. */
  ribbon: Lch;
  ribbonAlpha: number;
}

export const skies = {
  hero: {
    bg: [0.165, 0.06, 278], ink: 'light', strength: 0.7,
    aurora: [[0.82, 0.09, 215], [0.58, 0.17, 285], [0.5, 0.19, 345]],
    ribbon: [0.82, 0.07, 250], ribbonAlpha: 0.2,
  },
  profile: {
    bg: [0.205, 0.075, 312], ink: 'light', strength: 0.34,
    aurora: [[0.68, 0.17, 350], [0.55, 0.18, 310], [0.45, 0.14, 280]],
    ribbon: [0.8, 0.1, 340], ribbonAlpha: 0.18,
  },
  vision: {
    bg: [0.945, 0.026, 25], ink: 'dark', strength: 0.5,
    aurora: [[0.86, 0.1, 45], [0.84, 0.1, 5], [0.86, 0.07, 320]],
    ribbon: [0.6, 0.16, 15], ribbonAlpha: 0.26,
  },
  services: {
    bg: [0.968, 0.013, 230], ink: 'dark', strength: 0.42,
    aurora: [[0.87, 0.08, 215], [0.87, 0.07, 250], [0.9, 0.05, 300]],
    ribbon: [0.58, 0.11, 240], ribbonAlpha: 0.2,
  },
  career: {
    bg: [0.925, 0.042, 172], ink: 'dark', strength: 0.5,
    aurora: [[0.83, 0.1, 165], [0.85, 0.08, 200], [0.88, 0.06, 240]],
    ribbon: [0.5, 0.09, 180], ribbonAlpha: 0.24,
  },
  skills: {
    bg: [0.235, 0.05, 208], ink: 'light', strength: 0.34,
    aurora: [[0.72, 0.11, 185], [0.56, 0.11, 225], [0.48, 0.12, 265]],
    ribbon: [0.82, 0.08, 195], ribbonAlpha: 0.14,
  },
  works: {
    bg: [0.185, 0.062, 268], ink: 'light', strength: 0.34,
    aurora: [[0.62, 0.16, 265], [0.54, 0.18, 300], [0.5, 0.18, 345]],
    ribbon: [0.78, 0.09, 285], ribbonAlpha: 0.18,
  },
  contact: {
    bg: [0.45, 0.18, 22], ink: 'light', strength: 0.3,
    aurora: [[0.54, 0.2, 28], [0.48, 0.19, 10], [0.4, 0.17, 350]],
    ribbon: [0.92, 0.05, 25], ribbonAlpha: 0.13,
  },
} as const satisfies Record<string, Sky>;

export type SkyName = keyof typeof skies;

/** Colours the horizon passes through on its way from one section to the next. */
export const horizons: { from: SkyName; to: SkyName; via: Lch[] }[] = [
  { from: 'hero', to: 'profile', via: [] },
  { from: 'profile', to: 'vision', via: [[0.36, 0.14, 335], [0.6, 0.19, 10], [0.82, 0.11, 45]] },
  { from: 'vision', to: 'services', via: [] },
  { from: 'services', to: 'career', via: [] },
  { from: 'career', to: 'skills', via: [[0.75, 0.09, 185], [0.45, 0.09, 200]] },
  { from: 'skills', to: 'works', via: [] },
  { from: 'works', to: 'contact', via: [[0.26, 0.13, 310], [0.38, 0.17, 355]] },
];

/** Point on a Bezier through colour space. Doubled end points make it arrive without a visible edge. */
export const horizonAt = (from: SkyName, to: SkyName, t: number): Lab => {
  const via = horizons.find((h) => h.from === from && h.to === to)?.via ?? [];
  const a = lchToLab(skies[from].bg);
  const b = lchToLab(skies[to].bg);
  let pts: Lab[] = [a, a, ...via.map(lchToLab), b, b];
  while (pts.length > 1) pts = pts.slice(1).map((p, i) => mixLab(pts[i], p, t));
  return pts[0];
};

export const horizonGradient = (from: SkyName, to: SkyName, steps = 20) =>
  `linear-gradient(${Array.from({ length: steps + 1 }, (_, i) =>
    css(labToRgb(horizonAt(from, to, i / steps))),
  ).join(',')})`;

export const skyRgb = (name: SkyName): Rgb => labToRgb(lchToLab(skies[name].bg));
