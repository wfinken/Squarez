# Squarez

A square dance, played on a grid. Four matching dancers at the corners of a square start a dance.

**Play it at [squarez.williamfinken.com](https://squarez.williamfinken.com).**

![Squarez: a barnyard band plays above five square dancers](public/og.jpg)

## How it plays

- **Place dancers** from the line onto a 7 by 7 floor. Four in the same outfit at the corners of a square dance, earn applause and leave.
- **Any size, any tilt.** Points go by area, so a wall-to-wall square is worth 36 small ones.
- **Cheer** multiplies points. It goes up when you finish several squares at once, or finish squares on calls in a row.
- **Do-si-do** once a dance to swap two dancers already on the floor.
- **Hire a band.** Reach the target before your calls run out and you can hire one of three musicians. There are 16, and you have five chairs. Each one changes the rules and adds a part to the music.
- **Mind the twist.** Every third dance brings one, such as hay bales, a fussy judge or a loose cow.
- **Nine dances** make a full night. After that, the encore goes on for as long as you do.

Tonight’s hoedown gives everyone the same line of dancers. Any old night is different every time. Games, records and settings stay in your browser.

It works with a mouse, touch or a keyboard. Outfits differ by hat and pattern as well as colour, and animation is off when your system asks for reduced motion.

## Working on it

```bash
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm test` | Tests the game rules |
| `npm run lint` | Lints the code |
| `npm run build` | Builds the site into `dist` |
| `npm run balance` | Plays 200 games with two simple bots, to show how hard the targets are |

It is React and Vite, with the characters drawn in SVG. Sounds are synthesised and fonts are bundled, so the game makes no outside requests.

| Path | What is there |
| --- | --- |
| `src/game/engine.js` | The rules: no drawing, no timers, and fully seeded |
| `src/game/band.js` | The musicians and twists, with their descriptions |
| `src/game/audio.js` | The music, one part for each musician, and the sound effects |
| `src/art` | The dancers, the band and the caller |
| `src/ui` | The floor, menus and dialogs |

Changing the targets, the line of dancers or the seeds changes the daily game. After changing a target or a musician, run `npm run balance`.

## Deployment

The site runs on Cloudflare Workers. `wrangler.toml` sets the build command and domain, and serves `dist` as static assets.

Squarez began as a clicker game. That version is in the Git history, up to commit `b814dd3`.
