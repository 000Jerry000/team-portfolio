/**
 * The logo's flight. It leaves the nickname, sweeps right along the word (each letter lifts
 * as it passes), then curves up into the header, which is drawn out from where it lands.
 */
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => v * v * (3 - 2 * v);

export function createFlight() {
  const hero = document.querySelector<HTMLElement>('#top')!;
  const from = document.querySelector<HTMLElement>('[data-hero-slot]')!;
  const to = document.querySelector<HTMLElement>('[data-logo-slot]')!;
  const mark = document.querySelector<HTMLElement>('[data-mark]')!;
  const header = document.querySelector<HTMLElement>('[data-header]')!;
  const letters = [...document.querySelectorAll<HTMLElement>('[data-letter]')];

  let a = { x: 0, y: 0, h: 1 };
  let b = { x: 0, y: 0, h: 1 };
  let run = 1;
  let xs: number[] = [];

  const box = (el: HTMLElement, offsetY = 0) => {
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 + offsetY, h: r.height };
  };

  return {
    measure() {
      letters.forEach((l) => (l.style.transform = ''));
      run = Math.max(1, hero.offsetHeight - innerHeight);
      // Where the slot sits while the hero is pinned, whatever the current scroll position.
      a = box(from, -from.closest('.stick')!.getBoundingClientRect().top);
      b = box(to);
      xs = letters.map((l) => box(l).x);
      mark.style.height = `${a.h}px`;
      mark.style.width = `${(a.h * 882) / 1018}px`;
    },
    /** @returns 0 at the nickname, 1 in the header */
    target: () => clamp(scrollY / (run * 0.92)),
    draw(p: number) {
      const t = smooth(p);
      const u = 1 - t;
      // Cubic path: out along the word first, then up.
      const cx1 = a.x + (b.x - a.x) * 0.5;
      const cx2 = b.x + (b.x - a.x) * 0.06;
      const x = u ** 3 * a.x + 3 * u * u * t * cx1 + 3 * u * t * t * cx2 + t ** 3 * b.x;
      const y = u ** 3 * a.y + 3 * u * u * t * (a.y + a.h * 0.12) + 3 * u * t * t * a.y + t ** 3 * b.y;
      const s = 1 + (b.h / a.h - 1) * smooth(t ** 1.35);
      const lean = Math.sin(p * Math.PI) * 14;
      mark.style.transform = `translate(${x - (a.h * 882) / 2036}px, ${y - a.h / 2}px) rotate(${lean}deg) scale(${s})`;

      const reach = x + a.h * s * 0.3;
      letters.forEach((l, i) => {
        const k = p === 0 ? 0 : smooth(clamp((reach - xs[i]) / (a.h * 0.55) + 0.25));
        l.style.opacity = String(1 - k);
        l.style.transform = k ? `translate(${k * 0.12}em, ${-k * 0.42}em) rotate(${-k * 16}deg)` : '';
      });
      header.classList.toggle('landed', p > 0.86);
    },
  };
}
