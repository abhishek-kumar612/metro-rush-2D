# Metro Rush 2D

![Metro Rush 2D cover art showing Jax racing alongside a train at sunset](assets/metro-cover.webp)

**Metro Rush 2D** is a three-lane endless runner for desktop and mobile browsers. Start as Jax on the Downtown Line, follow trails of gold coins, and switch tracks before the next express train reaches you. Every run gets faster as the route takes you through six illustrated districts, from a sunlit railway station to neon streets and underground tunnels.

Play for a new high score, or bank coins to unlock five playable runners and customize their jackets, boards, and backpacks. The game uses Phaser 4.2.0, vanilla JavaScript, and Web Audio. All game assets ship with the project, and progress stays in your browser.

## Play locally

Clone or download this repository. With Node.js 22 or newer installed, open a terminal in the project directory and run:

```sh
npm ci
npm start
```

Open [localhost:5173](http://localhost:5173) and select **Play Now**. The first run offers a short interactive tutorial. Press `Ctrl+C` in the terminal to stop the server.

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Change lanes | Left / Right or A / D | Swipe left / right |
| Jump | Up, W, or Space | Swipe up |
| Slide | Down or S | Swipe down |
| Pause or resume | Esc or P | Tap the pause or resume button |

Move to another track to avoid trains. Jump low obstacles and slide through overhead gates. Pick up power-ups to attract coins, protect your runner, double scoring, boost jumps, ride a hoverboard, or earn a coin bonus.

<img src="docs/images/downtown-gameplay.png" width="300" alt="Jax collecting coins on the center track in Downtown Metro at sunset. The HUD shows 198 points, 2 coins, and 24 meters traveled.">

## Progress

Coins earned on a run are banked when that run ends, including a restart or return home. Lifetime collected coins, mission rewards, and spendable balance are tracked separately. Missions award a claimable one-time bonus. The crew and shop screens show prices and equipped items. Settings, statistics, completed training, rewards, and purchases are saved in browser local storage. When storage is blocked, the game retains progress in memory for the current page session.

## Static hosting

Run `npm run build` and publish the contents of **dist** to a static host. The entry point is **index.html**. All shipped asset paths are relative, including for deployments under a GitHub Pages repository path. The build needs no environment variables, CDN connection, backend service, or authentication. Serve over HTTP or HTTPS for browser ES-module support.

## Contributing

For a gameplay bug, include your browser, device, control method, and the steps that triggered it. For a pull request, describe the change and how you tested it. A screenshot or short clip helps reviewers assess changes to artwork, animation, or controls.

The game lives in [src](src), illustrations and sprites in [assets](assets), and automated checks in [tests](tests). Start with [the run simulation](src/run.js) for movement and collisions or [the track generator](src/track.js) for obstacle and coin patterns.

### Development and verification

- `npm ci` restores the pinned dependencies.
- `npm test` exercises the simulation, obstacle generator, pickups, score integration, purchases, mission claims, and storage recovery.
- `node tests/browser.mjs` runs the desktop browser flow against a running local server. Pass `--mobile` for Chromium touch emulation.
- `node tests/progression.mjs` exercises the complete tutorial, seeded purchases, persisted equipment, every environment, and reset in an isolated browser profile.
- Set **TEST_URL** to the running game's address. Browser tests default to installed Windows Chrome. **BROWSER_PATH** selects a different Chromium executable. Set **TEST_ENGINE** to **firefox** or **webkit** to run the desktop flow with the corresponding Playwright browser installed.
- `node scripts/assets.mjs` regenerates the original vector pickup, obstacle, and default runner animation assets.

The time-based simulation is independent of rendering. Rows reserve a reachable lane and scale their spacing with speed. Phaser reuses world sprites and particle objects between spawns. The game reduces track rendering detail when automatic graphics quality detects sustained slow frames.

## Art and licenses

The title illustration, five crew portraits, and six environment illustrations were generated for Metro Rush 2D. Runner animation paths, obstacles, pickups, interface icons, procedural music, and sound effects are original project assets. A project-wide license for the original game code and assets is pending.

Bundled third-party components carry their own licenses:

- Phaser 4.2.0 — [MIT License](assets/PHASER-LICENSE.md)
- Barlow — [SIL Open Font License](assets/BARLOW-LICENSE.txt)
- Barlow Condensed — [SIL Open Font License](assets/BARLOW-CONDENSED-LICENSE.txt)

