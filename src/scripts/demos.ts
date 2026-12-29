import { demo } from '../lib/motion';

/**
 * Each service demo plays from the start when it comes into view, rests on the result,
 * then starts over, for as long as it stays on screen.
 */
/** s0 is there as soon as a run begins, for what moves before the first step. */
const STEPS = ['s0', 's1', 's2', 's3'];

export function setupDemos(still: () => boolean) {
  const stages = [...document.querySelectorAll<HTMLElement>('[data-demo]')];
  const timers = new Map<HTMLElement, number[]>();
  const inView = new Set<HTMLElement>();

  const cancel = (el: HTMLElement) => {
    timers.get(el)?.forEach(clearTimeout);
    timers.delete(el);
    el.classList.remove('rewind');
  };

  const play = (el: HTMLElement) => {
    cancel(el);
    const queue: number[] = [];
    const at = (ms: number, run: () => void) => queue.push(window.setTimeout(run, ms));
    timers.set(el, queue);
    const steps = [0, ...(demo.own[el.dataset.demo!] ?? demo.steps)];

    // Coming from a later step: fade out, reset unseen, fade back in on the first step.
    let start = 0;
    if (el.classList.contains(STEPS[0])) {
      start = demo.fade + 50;
      el.classList.add('rewind');
      at(demo.fade, () => el.classList.remove(...STEPS));
      at(start, () => el.classList.remove('rewind'));
    }
    steps.forEach((ms, i) => at(start + ms, () => el.classList.add(STEPS[i])));
    const again = () => {
      if (still() || !inView.has(el)) timers.delete(el);
      else play(el);
    };
    at(start + steps[steps.length - 1] + demo.settle + demo.pause, again);
  };

  /** Start when well inside the window. The side margins are for the services, which come in from the right. */
  const near = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const el = e.target as HTMLElement;
        if (!e.isIntersecting) continue;
        inView.add(el);
        if (!still() && !timers.has(el)) play(el);
      }
    },
    { rootMargin: '-25% -35% -30% -35%' },
  );
  /** Stop only once it has left the window, apart from the edge of a neighbouring service. */
  const gone = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) continue;
      const el = e.target as HTMLElement;
      inView.delete(el);
      cancel(el);
      if (!still()) el.classList.remove(...STEPS);
    }
  }, { rootMargin: '0px -12%' });

  for (const el of stages) {
    if (!still()) el.classList.remove(...STEPS);
    near.observe(el);
    gone.observe(el);
    el.querySelector('[data-replay]')?.addEventListener('click', () => play(el));
  }

  /** Call when motion is switched off or on. Off shows the finished result. */
  return () => {
    for (const el of stages) {
      cancel(el);
      if (still()) el.classList.add(...STEPS);
      else if (inView.has(el)) play(el);
      else el.classList.remove(...STEPS);
    }
  };
}
