# Caelestia for KDE: showcase site

A design showcase for [caelestia-kde/caelestia](https://github.com/caelestia-kde/caelestia),
the KDE Plasma 6 port of the Caelestia Quickshell desktop.

The site does what the desktop does: **the color scheme comes from the wallpaper**. Selecting a
wallpaper in the scheme picker applies that wallpaper's Material 3 scheme to the whole page:
panels, text, accents, the hero backdrop and the browser theme color.

## Stack

- Astro 7, static output
- Tailwind v4 (via `@tailwindcss/vite`) plus a hand-written design system in
  `src/styles/global.css`
- Native scrolling, untouched: nothing listens to the wheel or writes the scroll position. Reveals,
  pointer specular, the spring-driven drag reel and the clock are hand-rolled. The script bundle is
  24 kB raw, 7 kB gzipped, with no animation library.
- `@material/material-color-utilities` + `sharp` for the palette pipeline
- Self-hosted Rubik (variable), Cascadia Code and Material Symbols

## Commands

```bash
npm install
npm run dev       # http://localhost:4321/website/
npm run build     # static output in dist/
npm run preview   # serve the build at the same prefix
npm run check     # astro check (types, a11y hints)
npm run palette   # regenerate wallpapers, crops and color tokens
```

Node 22.23.4 or newer, which is Astro 7's floor.

## Deployment

Pushes to `main` publish the site to GitHub Pages. `.github/workflows/deploy.yml` runs
`npm ci`, `npm run check` and `npm run build`, then hands `dist` to `actions/deploy-pages`.
Live at <https://caelestia-kde.github.io/website/>.

The site is a project page, so `astro.config.mjs` pairs `site` with `base: '/website/'` and every
internal path runs through `withBase()` in `src/lib/paths.ts`. Dev and preview serve that same
prefix, so a missing base shows up before it ships. Moving to a custom domain means editing those
two values in `astro.config.mjs`.

## How the color pipeline works

`scripts/shell-scheme.py` computes each scheme the way the shell does. It reproduces the
Caelestia CLI step for step, with the same `materialyoucolor` library:

1. Downscale the wallpaper to fit 128px with nearest-neighbor resampling, and save it as JPEG.
   That thumbnail is what `utils/wallpaper.py` scores.
2. Read the thumbnail's colorfulness to choose the scheme variant (`neutral` / `content` /
   `tonalspot`), and its average tone to choose light or dark. This is the CLI's "smart" mode,
   the one that runs when you set a wallpaper.
3. Quantize with Celebi, run Material's Score to pick the source color, then build the variant
   scheme at Material 3's default contrast level (0.0).
4. Write `scripts/shell-schemes.json`. Requires `pip install materialyoucolor pillow`; re-run it
   only when the wallpaper set changes.

`scripts/palette.mjs` does the site's half:

1. Map the shell's scheme roles onto this site's tokens (`primary`, `tertiary`, `surface-*`,
   `outline-*`, `glow`), nudging any role that misses a contrast floor until it passes. Text
   tokens are measured against the lightest surface they can sit on, not the page background.
2. Render the four wallpapers to AVIF/WebP at 1600×900 with film grain and a vignette, plus a
   420×236 thumb and a 24×14 LQIP for the scheme picker.
3. Write `src/lib/palettes.generated.json`. The layout puts the default wallpaper's tokens on
   `<html style>` so they paint with the document, and a head script reinstates the visitor's
   saved choice before the first frame.
4. Emit the four gallery detail crops in `public/shots/`, each cropped to 3:2 so the detail row
   lines up.

The four wallpapers are from the dharmx/walls `digital` pack, the one
`scripts/03a-wallpapers.sh` installs. `mountain` is the CLI's default image; the site opens on
`forest`.

To add a wallpaper: drop the image in `src/assets/wallpapers/`, add it to `WALLPAPERS` in both
scripts, run `python scripts/shell-scheme.py`, then `npm run palette`.

## Structure

```
src/
  assets/          project screenshots, logo, wallpaper sources
  components/      section components (Hero, SchemeLab, Showcase, Motion, …)
  layouts/Base     document shell, palette injection, nav, footer, scripts
  lib/             palette data + helpers, site copy and links
  pages/           /, /features, /gallery, /install, 404
  scripts/         motion, copy-to-clipboard, clock, scheme switcher (TS, bundled by Astro)
  styles/          global.css — tokens, glass, type scale, motion primitives
scripts/palette.mjs  build-time wallpaper + token generation
scripts/shell-scheme.py  reproduces the CLI's scheme generation (dev only)
public/            wallpaper derivatives, gallery crops, demo video and poster
```

## Assets and licensing

- Screenshots in `src/assets/shots/` are published assets of the GPL-3.0 project this site
  showcases, used unmodified apart from cropping and AVIF encoding.
- `public/media/caelestia-demo.mp4` is the project's own demo clip, re-encoded at 1280 px
  (2.8 MB) for the web. Poster frame is `public/media/poster.jpg`.
- Wallpaper art inside those screenshots, and the four wallpapers in `src/assets/wallpapers/`,
  belong to their original authors. See the
  [wallpaper collection](https://github.com/ladybug-me/wallpaper-collection) and
  [dharmx/walls](https://github.com/dharmx/walls).
- The site code itself is released under the same GPL-3.0-or-later terms as the project.
