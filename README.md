# AuroraDev portfolio

One-page portfolio site built with [Astro](https://astro.build). The output is static HTML, CSS and a small amount of JavaScript.

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # writes the site to dist/
npm run check    # type check
```

## Editing the content

All text is in `src/data/site.ts`. Before publishing, replace the parts that are still examples:

| What | Where in `site.ts` |
| --- | --- |
| Projects | `works.items`: fill in the real project, then delete `draft: true` |
| Contact link | `contact.href`: `mailto:` address or form URL |
| University name | `XX大学` in `profile.facts` and `career.items` |
| Portrait illustration | put the file in `public/`, set `profile.portrait.src` (4:5) |

Items with `draft: true` show a「記入例」label on the page.

The technologies are in `src/data/skills.json`. To add one, put its icon in `public/skills/` and add a line such as `{ "name": "React", "icon": "/skills/react.svg" }`. With an empty `icon`, the first letter is shown.

## Where things are

- `src/lib/sky.ts`: background colour, aurora and ribbon colours for each section
- `src/scripts/flight.ts`: the logo's move from the nickname into the header
- `src/lib/motion.ts`: speeds and timings, in four separate groups: the opening, moves by itself, moves with scrolling, service demos. `idle.swing` is how far the background lines swing; `idle.lines` is the speed of each of the three sets
- `src/scripts/opening.ts`: the opening, from droplet to line to page
- `src/scripts/aurora.ts`, `src/scripts/ribbon.ts`: the moving backgrounds
- `src/components/ServiceRail.astro`, `src/scripts/slide.ts`: the services of one field (AI, systems, apps), which move sideways while the page is scrolled down
- `src/scripts/place.ts`: keeps the same content in view when the window changes size or a phone is turned
- `src/components/Demo*.astro`: one looping demo per service. Each arranges itself by the room it has (`@container scene`), not by the size of the window; `src/scripts/demos.ts` plays them
- `src/components/`: one file per section
