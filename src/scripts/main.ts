import { css, labToRgb, luminance } from '../lib/color';
import { idle, opening, scroll } from '../lib/motion';
import { createAurora } from './aurora';
import { setupDemos } from './demos';
import { createFlight } from './flight';
import { playOpening } from './opening';
import { PageSky } from './page-sky';
import { createPlace } from './place';
import { createRibbons } from './ribbon';
import { createSlide } from './slide';

const root = document.documentElement;
const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
const $$ = <T extends HTMLElement>(s: string) => [...document.querySelectorAll<T>(s)];
const clamp = (v: number) => Math.min(1, Math.max(0, v));

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const header = $('[data-header]');
const sky = new PageSky();
const flight = createFlight();
const slides = $$('[data-rail]').map((rail) => createSlide(rail));
const place = createPlace(slides);
const aurora = createAurora($<HTMLCanvasElement>('[data-aurora]'));
const ribbons = createRibbons($<HTMLCanvasElement>('[data-ribbons]'));

let paused = reduced.matches;
/** The opening hides the whole page, so the background need not be drawn yet. */
let covered = root.classList.contains('intro');
const syncDemos = setupDemos(() => paused);

/* ---------- Header ---------- */
const toggle = $<HTMLButtonElement>('[data-motion]');
const syncPaused = () => {
  toggle.setAttribute('aria-pressed', String(paused));
  root.classList.toggle('still', paused);
};
const setPaused = (next: boolean) => {
  paused = next;
  syncPaused();
  syncDemos();
  dirty = true;
  wake();
};
toggle.addEventListener('click', () => setPaused(!paused));
reduced.addEventListener('change', () => setPaused(reduced.matches));
syncPaused();

const menu = $<HTMLButtonElement>('[data-menu]');
const setMenu = (open: boolean) => {
  header.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.textContent = open ? '閉じる' : 'メニュー';
};
menu.addEventListener('click', () => setMenu(!header.classList.contains('open')));
header.querySelector('nav')!.addEventListener('click', (e) => (e.target as Element).closest('a') && setMenu(false));
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !header.classList.contains('open')) return;
  setMenu(false);
  menu.focus();
});

const links = $$<HTMLAnchorElement>('[data-header] nav a').map((a) => ({ a, el: $(a.hash) }));

function paintHeader(y: number) {
  const rgb = labToRgb(sky.colour(y + header.offsetHeight / 2));
  const lum = luminance(rgb);
  header.style.setProperty('--h-bg', css(rgb));
  // Whichever ink contrasts more with the sky behind the header right now.
  header.style.setProperty('--h-ink', lum > 0.18 ? '#181b30' : '#f5f3fb');
  // On the closing red the logo turns white. 0.16 is the relative luminance of the logo's own red.
  const l2 = 0.16 + 0.05;
  const ratio = Math.max(l2, lum + 0.05) / Math.min(l2, lum + 0.05);
  header.classList.toggle('on-red', ratio < 1.9 && lum < 0.3);

  const line = y + innerHeight * 0.4;
  let current: HTMLAnchorElement | undefined;
  for (const { a, el } of links) if (el.offsetTop <= line) current = a;
  for (const { a } of links) a === current ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current');
}

/* ---------- Scroll-driven details ---------- */
const statement = $('[data-statement]');
const chars = $$('[data-char]');
const careerList = $('[data-career] ol');
const careerItems = $$('[data-career-item]');
const digits = $$('[data-digit]');
const years = $('[data-career]').dataset.years!.split(',');
let year = '';

function paintDetails() {
  const vh = innerHeight;
  const s = statement.getBoundingClientRect();
  if (s.top < vh * 1.2 && s.bottom > -vh) {
    const p = reduced.matches ? 1 : clamp((vh * 0.88 - s.top) / (vh * 0.5));
    chars.forEach((c, i) => (c.style.opacity = String(0.16 + 0.84 * clamp(p * (chars.length + 5) - i) )));
  }
  const c = careerList.getBoundingClientRect();
  if (c.top < vh * 1.2 && c.bottom > -vh) {
    careerList.style.setProperty('--p', String(clamp((vh * 0.6 - c.top) / c.height)));
    let i = 0;
    careerItems.forEach((el, n) => { if (el.getBoundingClientRect().top < vh * 0.55) i = n; });
    if (years[i] !== year) {
      year = years[i];
      digits.forEach((d, n) => d.style.setProperty('--n', year[n]));
    }
  }
}

const entrances = new IntersectionObserver(
  (entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    entrances.unobserve(e.target);
  }),
  { rootMargin: '0px 0px -12% 0px' },
);
$$('.reveal, [data-inview]').forEach((el) => entrances.observe(el));

/* ---------- Loop ---------- */
let raf = 0;
let last = 0;
let time = 40; // start the curtains mid-fold
let lastY = -1;
let p = flight.target();
let dirty = true;
let scale = 0.5; // aurora buffer size relative to the window
let pace = 16; // smoothed frame time, ms

function measure() {
  sky.measure();
  flight.measure();
  slides.forEach((s) => s.measure());
  aurora?.resize(innerWidth, innerHeight, scale);
  ribbons?.resize(innerWidth, innerHeight);
  dirty = true;
  wake();
}

function frame(now: number) {
  raf = 0;
  const elapsed = Math.min(0.5, (now - last) / 1000);
  last = now;
  // Slow device: draw the aurora smaller rather than let scrolling stutter.
  // A gap of half a second is the loop waking up, not a slow frame.
  if (elapsed < 0.5) pace += (elapsed * 1000 - pace) * 0.05;
  if (pace > 30 && scale > 0.13 && !paused) {
    scale *= 0.7;
    pace = 16;
    aurora?.resize(innerWidth, innerHeight, scale);
  }
  const y = scrollY;
  const moved = dirty || y !== lastY;

  const goal = flight.target();
  const gap = goal - p;
  const flying = Math.abs(gap) > 0.0005;
  p = reduced.matches || !flying ? goal : p + gap * (1 - Math.exp(-elapsed * scroll.logoFollow));
  if (moved || flying) flight.draw(p);
  const sliding = slides.map((s) => s.draw(elapsed)).includes(true);

  const weather = sky.weather(y + innerHeight / 2);
  if (moved) {
    paintHeader(y);
    paintDetails();
  }
  // The background moves by itself, scrolled or not.
  if (!paused) time += Math.min(0.1, elapsed);
  if (!covered && (!paused || moved)) {
    aurora?.draw(time * idle.aurora, weather);
    ribbons?.draw(time, reduced.matches ? 0 : y, weather);
  }

  lastY = y;
  dirty = false;
  if (!paused || flying || sliding) wake();
}

function wake() {
  if (!raf && !document.hidden) raf = requestAnimationFrame(frame);
}

addEventListener('scroll', wake, { passive: true });
document.addEventListener('visibilitychange', wake);
new ResizeObserver(measure).observe(document.body);
let resized = 0;
addEventListener('resize', () => {
  cancelAnimationFrame(resized);
  // Not at once: whether the services slide or stack is decided after this event (see index.astro).
  resized = requestAnimationFrame(() => {
    measure();
    place.restore();
  });
});

measure();
place.restore();
const fonts = document.fonts.ready.then(measure);
if (covered)
  playOpening($<HTMLCanvasElement>('[data-opening]'), async () => {
    covered = false;
    dirty = true;
    wake();
    await Promise.all([fonts, new Promise((done) => setTimeout(done, opening.logo))]);
    root.classList.add('go');
    setTimeout(() => root.classList.remove('intro', 'go'), 2700);
  });
