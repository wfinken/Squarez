# Squarez

A brick showed up. It has a note on it. The squad is hitting it.

Squarez is an incremental game in exactly three colours. Tiny squares run at, pew at, bomb and sue increasingly large problems until those problems are dust, then carry the dust home to hire more tiny squares. Play it at [squarez.williamfinken.com](https://squarez.williamfinken.com).

## How it works

- **Poke** the target. Then hire people to do it for you.
- Damage turns into **dust on the floor**. Somebody has to carry it before you can spend it.
- Every target **hates** one kind of attack (bonk, pew, boom or zap) and most **laugh** at another.
- 10 of anyone makes them all twice as good. So does 25, 50, 75, 100 and so on.
- **HYPE** fills up as you go. Press it.
- **Go back to square one** to trade your run for corners, and spend those in the **Skill Square**: 146 skills, 15 of them keystones that change how you play. Unlearning is free.
- There are 55 targets, then the **Circle**. Break it and things gain a dimension.

A first Circle takes around 6 hours of play. The squad keeps working for up to 12 hours while you're away.

| Input | Does |
| --- | --- |
| Click, tap or Space | Poke |
| H | HYPE |
| Arrow keys, Enter | Walk the Skill Square, choose a skill |

## Changing the game

Everything worth changing is data, in `src/data`. The names, jokes, numbers and drawings all live there, and the game picks up new entries by itself.

| File | What's in it |
| --- | --- |
| `config.js` | The big dials, and the starting value of every number that upgrades can change |
| `units.js` | The squad: stats, prices, and two frames of art drawn with `#`, `o` and `.` |
| `targets.js` | Things to break, their health and weaknesses, and the shapes that draw them |
| `upgrades.js` | What dust buys |
| `tree.js` | The Skill Square. A chain says where it starts and which way it goes, and nodes place, price and describe themselves |
| `perks.js` | The Cube Shop and the gold squares |
| `achievements.js` | Achievements |
| `chatter.js` | The ticker, and what the squad shouts |
| `palettes.js` | Sets of three colours |

A new skill is one line:

```js
['Harder Head', [x('bonk', 1.25)], { text: 'It was already pretty hard.' }],
```

After changing numbers, run the bot. It plays the whole game in seconds and prints when it got to what, and the longest time it had nothing to buy:

```bash
npm run balance -- 8
```

## Running it

```bash
npm install
npm run dev
```

| Command | Does |
| --- | --- |
| `npm test` | Tests the rules, and checks the data for typos and overlapping skills |
| `npm run lint` | ESLint |
| `npm run build` | Builds to `dist` |

`src/game/engine.js` holds the rules and knows nothing about drawing. `scene.js` draws the fight on a small canvas, knocking off pixels to match the target's real health. React does the panels. Saves stay in the browser, and nothing is loaded from other sites.

Pushing to `main` deploys to Cloudflare.
