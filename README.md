# Squarez

**Squarez** is a modular, incremental clicker game built with Vanilla JavaScript and Three.js.

## Features
- **Incremental Gameplay**: Click the cube, buy buildings, and generate massive amounts of "Squarez".
- **3D Visuals**: A reactive 3D scene powered by Three.js that evolves as you progress.
- **Deep Progression**: Prestige system, Roguelite Artifacts, and a Meta-Progression shop ("Deep Shop").
- **Anomalies**: Random dynamic events that provide temporary buffs or instant rewards.
- **Save System**: Automatically persists progress to LocalStorage.

## Development

The codebase is modularized into:
- `game.js`: Main entry point and game loop.
- `engine.js`: Core game logic, state management, and math.
- `ui.js`: DOM manipulation, rendering, and modal management.
- `visuals.js`: Three.js rendering and visual effects.
- `data.js`: Configuration data for buildings, upgrades, and anomalies.
- `achievements.js`: Achievement definitions and checking logic.

## Deployment

This project is a static web application.

To deploy on **Cloudflare Pages**:
1. Connect your Git repository.
2. Select **None / Static HTML** as the framework.
3. Set the **Build Output Directory** to `/` (blank or root).
4. Deploy!
