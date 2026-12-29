/**
 * All motion settings, in four independent groups.
 * Changing one group never affects the others.
 */

/** The opening: a point becomes a line, and the line becomes the page. Times are in milliseconds. */
export const opening = {
  /** Plain black before anything happens. */
  dark: 350,
  /** The droplet falls to the centre. */
  fall: 1100,
  /** It bursts, and its points gather into a vertical line. */
  gather: 1150,
  /** The finished line stands still. */
  rest: 150,
  /** It turns 90 degrees. */
  turn: 700,
  /** It reaches out to the left and right edges. */
  stretch: 600,
  /** It opens up and down, and the page appears. */
  unfold: 1100,
  /** How long after the page starts to appear the logo begins to write itself. */
  logo: 350,
  /** Length of the vertical line in px. */
  length: 300,
};

/** Moves by itself, all the time, whether or not the page is scrolled. */
export const idle = {
  /** Speed of the aurora curtains. 1 is very slow. */
  aurora: 2.4,
  /** How far the three sets of lines swing up and down. 1 is a third of the window either way. */
  swing: 0.75,
  /**
   * The three sets of lines. Each keeps its own time, so none of them follows another.
   * speed: how fast it moves; a minus sign reverses it.
   * breath: seconds it takes to gather and release once.
   */
  lines: {
    wide: { speed: 0.12, breath: 19 },
    fine: { speed: -0.105, breath: 13 },
    bold: { speed: 0.135, breath: 29 },
  },
};

/** Added while the page is being scrolled, and stops with it. */
export const scroll = {
  /** Extra travel of the bold lines per 1000 px of scrolling. The other two sets ignore the scroll. */
  lines: 1.9,
  /**
   * The services pass sideways while the page is scrolled down.
   * move: how far to scroll to bring in the next one; hold: how far each one stands still. 1 is one window height.
   * follow: how closely they follow the scroll. Higher is tighter.
   */
  services: { move: 0.9, hold: 0.35, follow: 9 },
  /** How closely the logo follows the scroll on its way to the header. Higher is tighter. */
  logoFollow: 11,
};

/** The service demos. Times are in milliseconds. */
export const demo = {
  /** When each step starts, counted from the beginning of a run. */
  steps: [1100, 3300, 5000],
  /** Demos that need longer, by service: there is more to read before the first step. */
  own: {
    chat: [3000, 4300, 7000], payment: [2700, 4300, 5700],
  } as Record<string, number[]>,
  /** Time the last step needs to finish moving. */
  settle: 900,
  /** Rest on the finished result before starting again. */
  pause: 2500,
  /** Fade between the finished result and the first step. */
  fade: 300,
};
