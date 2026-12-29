import { type Lab, type Rgb, labToRgb, lchToLab, mixLab } from '../lib/color';
import { type SkyName, horizonAt, skies } from '../lib/sky';

type Block = { top: number; bottom: number; from: SkyName; to: SkyName };

export interface Weather {
  aurora: [Rgb, Rgb, Rgb];
  strength: number;
  ribbon: Rgb;
  ribbonAlpha: number;
}

/** Answers "what colour is the page at this height?" for the header and the canvases. */
export class PageSky {
  private blocks: Block[] = [];

  measure() {
    this.blocks = [...document.querySelectorAll<HTMLElement>('[data-sky], .horizon')].map((el) => {
      const r = el.getBoundingClientRect();
      const from = (el.dataset.sky ?? el.dataset.from) as SkyName;
      return { top: r.top + scrollY, bottom: r.bottom + scrollY, from, to: (el.dataset.to ?? from) as SkyName };
    });
  }

  private at(y: number) {
    const b = this.blocks.find((k) => y < k.bottom) ?? this.blocks[this.blocks.length - 1];
    return { ...b, t: Math.min(1, Math.max(0, (y - b.top) / (b.bottom - b.top))) };
  }

  colour(y: number): Lab {
    const { from, to, t } = this.at(y);
    return from === to ? lchToLab(skies[from].bg) : horizonAt(from, to, t);
  }

  weather(y: number): Weather {
    const { from, to, t } = this.at(y);
    const a = skies[from];
    const b = skies[to];
    const k = t * t * (3 - 2 * t);
    const mix = (p: readonly [number, number, number], q: readonly [number, number, number]) =>
      labToRgb(mixLab(lchToLab(p), lchToLab(q), k));
    return {
      aurora: [0, 1, 2].map((i) => mix(a.aurora[i], b.aurora[i])) as [Rgb, Rgb, Rgb],
      strength: a.strength + (b.strength - a.strength) * k,
      ribbon: mix(a.ribbon, b.ribbon),
      ribbonAlpha: a.ribbonAlpha + (b.ribbonAlpha - a.ribbonAlpha) * k,
    };
  }
}
