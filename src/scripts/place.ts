/**
 * Keeps the same content in view when the window changes size. The height of most sections depends on
 * the window, so without this the page would jump to another section.
 */
type Slide = { keep(line: number): (() => void) | undefined };

export function createPlace(slides: Slide[]) {
  const root = document.documentElement;
  const blocks = [...document.querySelectorAll<HTMLElement>('main > *, main :is(h2, h3, h4, p, li, figure, article, dl > div, footer)')]
    .filter((el) => !el.closest('[data-rail]'));
  let back = () => {};
  let width = 0;
  let height = 0;
  let restored = -1;
  let timer = 0;

  /** The smallest piece of content at two fifths of the window, and how far into it that is. */
  const note = () => {
    const line = innerHeight * 0.4;
    if (scrollY < 2) return () => scrollTo({ top: 0, behavior: 'instant' });
    for (const s of slides) {
      const b = s.keep(line);
      if (b) return b;
    }
    let best: { el: HTMLElement; size: number; part: number } | undefined;
    for (const el of blocks) {
      const r = el.getBoundingClientRect();
      if (r.top <= line && r.bottom > line && (!best || r.height <= best.size)) best = { el, size: r.height, part: (line - r.top) / r.height };
    }
    return () => {
      if (!best) return;
      const r = best.el.getBoundingClientRect();
      scrollTo({ top: scrollY + r.top + best.part * r.height - innerHeight * 0.4, behavior: 'instant' });
    };
  };
  const keep = () => {
    [width, height] = [root.clientWidth, root.scrollHeight];
    // Still where the last change of size put us: the first note is the exact one.
    if (Math.abs(scrollY - restored) < 2) return;
    restored = -1;
    back = note();
  };

  addEventListener('scroll', () => {
    clearTimeout(timer);
    timer = window.setTimeout(keep, 120);
  }, { passive: true });

  return {
    /** Call after everything has been measured again. */
    restore() {
      const [w, h] = [root.clientWidth, root.scrollHeight];
      // On phones the browser's bar slides away while scrolling. That changes the window, but not the page.
      const changed = width && (w !== width || h !== height);
      [width, height] = [w, h];
      if (!changed) return;
      clearTimeout(timer);
      back();
      restored = scrollY;
    },
  };
}
