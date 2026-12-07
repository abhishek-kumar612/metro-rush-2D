# Metro Rush 2D

![Jax racing alongside a metro train at sunset](assets/metro-cover.webp)

Dodge trains, jump barriers, and collect coins as you run through six city districts. Spend your coins on new runners and outfits. Your browser saves your progress.

## Play locally

Install Node.js 22 or newer. Download the project, open a terminal in its folder, and run:

```sh
npm ci
npm start
```

Open [localhost:5173](http://localhost:5173) and select **Play Now**. The first run teaches you the controls.

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Change lanes | ← / → or A / D | Swipe left or right |
| Jump | ↑, W, or Space | Swipe up |
| Slide | ↓ or S | Swipe down |
| Pause or resume | Esc or P | Tap Pause or Resume |

<img src="docs/images/downtown-gameplay.png" width="300" alt="Jax following a trail of coins along the center track in Downtown Metro.">

## Production build

Run `npm run build`, then upload the contents of `dist` to your static host.

## Licenses

A license for the original game code and art is pending. Bundled licenses are included for [Phaser](assets/PHASER-LICENSE.md), [Barlow](assets/BARLOW-LICENSE.txt), and [Barlow Condensed](assets/BARLOW-CONDENSED-LICENSE.txt).
