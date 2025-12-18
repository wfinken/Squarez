PRD: Squarez

1. Executive Summary

Squarez is a web-based, incremental, rogue-lite clicker game. Players collect "Squarez" to purchase upgrades and buildings. Unlike traditional clickers, progression relies on a "Prestige" loop that introduces rogue-lite elements: players reset their progress to gain randomized artifacts for the current run and a permanent currency ("Deep Squarez") for permanent meta-progression.

The project is built using the Antigravity SaaS starter kit (Python/JS) and deployed to Cloudflare Workers.

2. Technical Stack

Frontend Framework: HTML5, Vanilla JavaScript (ES6+).

Styling: Tailwind CSS (Dark Mode/Neon Palette).

Visualization: Three.js (WebGL) - Cyberpunk aesthetic.

Backend/Infrastructure: Antigravity (SaaS Starter), Cloudflare Workers.

Data Persistence:

Primary: localStorage (Guest play, high frequency auto-save).

Secondary: Cloudflare KV/D1 (Optional authenticated cloud backup/Leaderboard sync).

3. Game Mechanics

3.1 The Core Loop (The Run)

Click: Player clicks anywhere on the center visualization canvas to generate Squarez.

Interaction: Similar to Cookie Clicker (large hit area).

Purchase: Spend Squarez on:

Manual Upgrades: Increase Squarez per click.

Auto-Generators: Buildings that generate Squarez per second (SPS).

Visual Feedback: The 3D center object reacts to clicks (pulses, emits particles) and grows in complexity as Squarez accumulate.

3.2 The Prestige Loop (The Roguelite Layer)

Trigger: Available after reaching a specific threshold (Default: 1 Million Squarez).

Reset: Squarez, Buildings, and Manual Upgrades are reset to 0.

Rewards:

Artifacts (Temporary): Player selects 1 of 3 random cards/artifacts that apply powerful modifiers only for the next run.

Deep Squarez (Permanent): A meta-currency earned based on total lifetime Squarez generated.

The Meta-Shop (The Deep):

Spend Deep Squarez on permanent stat boosts.

Offline Progress: Initially 0%. Players must unlock "Offline Computing" in the Meta-Shop to earn Squarez while the tab is closed.

3.3 Math & Formulas

Building Cost Scaling: Standard exponential growth.

Cost_Next = Base_Cost * (1.15 ^ Quantity_Owned)

Prestige Currency Calculation: Diminishing returns.

Deep_Squarez_Earned = CubeRoot(Total_Run_Squarez / 1,000,000)

Click Damage:

Click_Power = (Base_Click * Multipliers) + (SPS * X%) (if upgrades allow SPS to buff clicks).

4. Data Dictionary (Content)

4.1 Buildings (The Generators)

Name

Base Cost

Base SPS

Flavor Text

Script Kiddie

15

0.1

"Copies code from Stack Overflow."

Logic Gate

40

0.4

"Simple ANDs and ORs."

GPU Miner

100

1

"It creates heat and coins."

Blockchain Node

350

3

"Verifying transactions for fun."

Server Rack

1,100

8

"Loud, blinky, and efficient."

Cloud Partition

4,500

22

"Someone else's computer."

Data Center

12,000

47

"Cooling bills are astronomical."

Neural Network

45,000

110

"It's learning... slowly."

Quantum Processor

130,000

260

"Calculates the answer before you ask."

Silicon Consciousness

500,000

650

"I think, therefore I compute."

AI Hive Mind

1.4M

1,400

"We are one. We are square."

Nanotech Swarm

6.5M

3,200

"Grey goo scenario imminent."

Reality Glitch

20M

7,800

"Harvesting pixels from the fabric of space."

Dark Matter Reactor

85M

18,000

"Fueling the unknown."

Void Harvester

330M

44,000

"It stares back."

Wormhole Stabilizer

1.5B

110,000

"Shortcuts through spacetime."

Dyson Sphere

5.1B

260,000

"Harnessing a star for simple geometry."

Galactic Core Tap

20B

600,000

"Draining the galaxy's heart."

Multiverse Sim

75B

1.6M

"Running simulations of other Squarez players."

Dimensional Rift

300B

4.5M

"Peeking into next door."

Time Dilator

1.2T

11M

"Production happens yesterday."

Chronos Siphon

5T

28M

"Stealing seconds from the future."

Entropy Reverser

14T

65M

"Order from chaos. Squarez from nothing."

Universal Constant

100T

220M

"Changing the value of Pi."

Creation Engine

5Q

900M

"Let there be light."

The Final Shape

999Q

5B

"Perfection."

4.2 Artifacts (Roguelite Modifiers)

The engine must support these types. "Cursed" items offer high risk/reward.

Common & Rare

Overclock (Passive): All Buildings produce +50% SPS.

Nano-Clicker (Active): +5% of current SPS added to Click Power.

Compound Interest (Interest): Gain 1% of current Squarez every 60 seconds (Cap: 10% of total production).

Discount Code (Economy): Buildings cost 15% less.

Crit Chip (Luck): +10% Critical Click Chance.

Heavy Mouse (Physics): Clicks shake the screen and generate +20% more, but click cooldown is increased slightly.

Auto-Tapper (Automation): Clicks automatically 5 times per second.

Loyalty Card (Synergy): +10% SPS for every "Script Kiddie" owned.

Legendary & Cursed

Glitch Gremlin (Cursed): +200% SPS, but manual clicking is disabled.

Speed Run (Time): +300% SPS for the first 5 minutes of a run, then -50%.

Critical Mass (Luck): 1% Chance for clicks to produce 1000x current SPS.

Blood Pact (Cursed): Buildings are 50% cheaper, but you lose 1% of your current Squarez every second.

The Monolith (Passive): +1000% SPS to your highest tier building only.

Golden Ratio (Math): Every 100th click grants 1 minute of time-warped production.

Deep Resonance (Meta): Gain +0.5% SPS for every Unspent Deep Squarez you have.

Reset Button (Special): Triggering Prestige grants +20% more Deep Squarez this run.

4.3 Meta-Upgrades (Deep Shop)

Deep Knowledge: +10% Permanent SPS per level (Max 100 levels).

Starter Pack: Start every run with +1 Free "Script Kiddie" per level.

Offline Computing: Unlock offline gains (Level 1: 25%, Level 2: 50%, Level 3: 100%).

Artifact Reroll: Unlock the ability to reroll artifact choices once per prestige (Max 3 rerolls).

Legacy Protocol: Keep 1 random Artifact after prestige (One-time purchase).

Corporate Tax Cut: Permanently reduce all building costs by 1% per level (Max 20 levels).

Click Synergy: Permanently add 1% of SPS to Click Power.

Deep Pocket: Start every run with 1,000 Squarez (Scale: x10 per level).

5. User Interface (UI) Requirements

5.1 Layout (Cyberpunk Grid)

Theme: Dark backgrounds (bg-gray-900 or darker), Neon accents (Cyan #00f3ff, Magenta #ff00ff, Lime #ccff00). Glitch text effects on headers. Font: 'Courier Prime' or similar monospace/terminal font.

Left Panel (Systems):

Tabs: Upgrades (Run), Artifacts (Current Buffs), The Deep (Meta Shop).

Stats: Run time, Total Clicks, Prestige Count.

Center Panel (The Visualizer - Three.js):

Evolution Logic:

Phase 1: Simple Wireframe Cube.

Phase 2: Solid Neon Cube (glowing edges).

Phase 3: Cube grows slightly in scale and gains "Satellite" cubes orbiting it.

Phase 4: Main cube becomes fractal/complex; satellites multiply into a swarm.

Interaction: Raycasting not required. Clicking anywhere on canvas triggers the click event.

Feedback: Particle explosion at click location (screen space mapped to 3D space).

Right Panel (Production):

List of buildings from Data Dictionary.

Buy Multipliers: [1x], [10x], [Max].

Cost display turns Red if unaffordable, Green if affordable.

5.2 Audio Settings

Master Volume slider.

Toggles for Music and SFX.

Note: Audio files will be loaded asynchronously.

6. Antigravity & Deployment Specifics

Auth Strategy:

Default: Guest Mode (localStorage).

Optional: "Sync to Cloud" button using Antigravity Auth.

Leaderboard Strategy:

Security: MVP Level (Trust the client). No complex server-side verification initially.

Metrics: Max SPS, Total Deep Squarez, Highest Single Run.

7. Development Roadmap (AI-Driven)

Since this project is being developed using Gemini in Antimatter, the roadmap is designed for prompt-based iteration.

Phase 1: The Core Engine (Prompt 1)

GoalOutput: Generate `index.html` (HTML/CSS) and `game.js` (Logic) files.

Prompt to Gemini: "Create the skeleton for 'Squarez' using HTML, Tailwind, and Three.js. Implement the 'Core Loop' mechanics defined in the PRD. Create a dark cyberpunk UI layout with a left panel, right panel, and center canvas. Implement the click handler on the canvas."

Phase 2: Data Injection (Prompt 2)

Goal: Populate the game with the full list of Buildings and Math.

Prompt to Gemini: "Take the 'Buildings' table from the PRD Data Dictionary and implement the purchase logic, cost scaling (1.15x), and SPS calculation. Update the UI to render the building list dynamically."

Phase 3: The Rogue-lite Layer (Prompt 3)

Goal: Implement Prestige, Artifacts, and Deep Squarez.

Prompt to Gemini: "Implement the 'Prestige Loop' and 'Artifacts' system from the PRD. When the user resets, calculate Deep Squarez rewards, reset run progress, and present 3 random artifacts from the 'Artifacts' list to choose from."

Phase 4: Visuals & Deployment (Prompt 4)

Goal: Polish the Three.js scene and prepare for Cloudflare.

Prompt to Gemini: "Upgrade the Three.js scene to have neon glowing edges and particle effects on click. Prepare the final build assets for deployment to Cloudflare Workers using the Antigravity configuration."