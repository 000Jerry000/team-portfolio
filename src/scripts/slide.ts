import { scroll } from '../lib/motion';

/**
 * The services of one field stay pinned to the window and pass sideways while the page is scrolled down.
 * Each one stands still for a moment, then makes room for the next.
 */
const { move, hold, follow } = scroll.services;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => v * v * (3 - 2 * v);

export function createSlide(rail: HTMLElement) {
  const $ = <T extends HTMLElement>(s: string) => rail.querySelector<T>(s)!;
  const pin = $('[data-pin]');
  const track = $('[data-track]');
  const marker = $('[data-marker]');
  const panels = [...rail.querySelectorAll<HTMLElement>('[data-panel]')];
  const scenes = [...rail.querySelectorAll<HTMLElement>('[data-scene]')];
  const links = [...rail.querySelectorAll<HTMLAnchorElement>('[data-panel-link]')];

  let on = false;
  let top = 0;
  let unit = 1; // px of scrolling per window height of travel
  let step = 0; // px from one service to the next
  let at: number | undefined; // 0 is the first service, 1 the second

  /** Which service belongs at this scroll position, with fractions in between. */
  const target = () => {
    let s = (scrollY - top) / unit;
    for (let i = 0; i < panels.length - 1; i++) {
      s -= hold;
      if (s < move) return i + smooth(clamp(s / move));
      s -= move;
    }
    return panels.length - 1;
  };
  /** Scrolls the page to where a service stands still. */
  const go = (i: number, behavior: ScrollBehavior = 'auto') => scrollTo({ top: top + (i * (move + hold) + hold / 2) * unit, behavior });

  links.forEach((a, i) => a.addEventListener('click', (e) => {
    if (!on || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    go(i);
  }));
  // Reaching a service with the keyboard brings it into view.
  panels.forEach((el, i) => el.addEventListener('focusin', (e) => {
    if (on && (e.target as Element).matches(':focus-visible') && Math.round(target()) !== i) go(i);
  }));

  /**
   * Draws a demo as large as its scene allows. A compact demo says in its styles how wide it needs to be
   * (--need, in px) and how much larger it may become (--grow). The others only become smaller.
   */
  const fit = (scene: HTMLElement) => {
    const demo = scene.firstElementChild as HTMLElement;
    demo.style.zoom = '';
    if (!on) return;
    const style = getComputedStyle(demo);
    const need = Number(style.getPropertyValue('--need'));
    let z = need ? Math.min(Number(style.getPropertyValue('--grow')), scene.clientWidth / need) : 1;
    if (z !== 1) demo.style.zoom = z.toFixed(2);
    while (z > 0.5 && demo.getBoundingClientRect().height > scene.clientHeight) demo.style.zoom = (z -= 0.03).toFixed(2);
  };

  return {
    measure() {
      on = document.documentElement.classList.contains('slide');
      scenes.forEach(fit);
      if (!on) {
        track.style.transform = '';
        at = undefined;
        return;
      }
      top = rail.getBoundingClientRect().top + scrollY;
      unit = (rail.offsetHeight - pin.offsetHeight) / (panels.length * hold + (panels.length - 1) * move);
      step = panels[1].offsetLeft - panels[0].offsetLeft;
      // Opened through a link to one of the services.
      const linked = at === undefined ? panels.findIndex((el) => `#${el.id}` === location.hash) : -1;
      if (linked >= 0) go(linked, 'instant');
      at ??= target();
    },
    /** Remembers the service in view. The function it returns brings that service back after the window has changed size. */
    keep(line: number) {
      const r = rail.getBoundingClientRect();
      if (r.top > line || r.bottom < line) return;
      const s = on ? (scrollY - top) / unit : undefined;
      let i = on ? Math.round(target()) : panels.findIndex((el) => el.getBoundingClientRect().bottom >= line);
      if (i < 0) i = panels.length - 1;
      const p = panels[i].getBoundingClientRect();
      const part = on ? 0 : (line - p.top) / p.height;
      return () => {
        if (!on) scrollTo({ top: scrollY + panels[i].getBoundingClientRect().top + part * panels[i].offsetHeight - (s === undefined ? innerHeight * 0.4 : 100), behavior: 'instant' });
        else if (s === undefined) go(i, 'instant');
        else scrollTo({ top: top + s * unit, behavior: 'instant' });
        at = on ? target() : undefined;
      };
    },
    /** @returns whether the services are still catching up with the scroll */
    draw(elapsed: number) {
      if (!on || at === undefined) return false;
      const gap = target() - at;
      const moving = Math.abs(gap) > 0.0005;
      at = moving ? at + gap * (1 - Math.exp(-Math.min(0.05, elapsed) * follow)) : target();
      track.style.transform = `translate3d(${-at * step}px, 0, 0)`;
      marker.style.transform = `translateX(${at * 100}%)`;
      const current = Math.round(at);
      links.forEach((a, i) => (i === current ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
      return moving;
    },
  };
}
