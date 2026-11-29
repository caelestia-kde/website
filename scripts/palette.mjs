// Generates wallpaper derivatives and the Material 3 palette tokens the whole
// site retints from. Run with `npm run palette`; output is committed.
//
// The tokens are not invented here: each wallpaper's scheme is computed by the
// shell's own algorithm (see scripts/shell-scheme.py, which writes
// scripts/shell-schemes.json) and then mapped onto this site's role names. The
// only local adjustment is the contrast guard: a token this site uses as text
// or as a hairline gets nudged one tone at a time until it clears its floor.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { Contrast, Hct, argbFromHex, hexFromArgb } from '@material/material-color-utilities';

const root = path.resolve(import.meta.dirname, '..');
const outDir = path.join(root, 'public', 'wallpapers');
const generated = path.join(root, 'src', 'lib', 'palettes.generated.json');

// Every wallpaper is from the dharmx/walls "digital" pack, which is what
// scripts/03a-wallpapers.sh installs; `mountain` is the CLI's default image.
const WALLPAPERS = [
  {
    id: 'forest',
    label: 'Forest',
    mood: 'Sage light through fog',
    source: path.join(root, 'src/assets/wallpapers/forest.png'),
    credit: 'dharmx/walls (digital) · a_foggy_forest_with_trees_and_bushes.png',
  },
  {
    id: 'mountain',
    label: 'Mountain',
    mood: 'Rose light on the ridge',
    source: path.join(root, 'src/assets/wallpapers/mountain.png'),
    credit: 'dharmx/walls (digital) · a_couple_of_people_standing_on_a_mountain.png',
  },
  {
    id: 'night',
    label: 'Night',
    mood: 'Street light through cloud',
    source: path.join(root, 'src/assets/wallpapers/night.png'),
    credit: 'dharmx/walls (digital) · a_night_sky_with_clouds_and_a_street_light.png',
  },
  {
    id: 'moon',
    label: 'Moon',
    mood: 'Amber over a cold sky',
    source: path.join(root, 'src/assets/wallpapers/moon.png'),
    credit: 'dharmx/walls (digital) · a_yellow_moon_in_the_sky.png',
  },
];

const DEFAULT_WALLPAPER = 'forest';

const shellSchemes = JSON.parse(
  await readFile(path.join(root, 'scripts', 'shell-schemes.json'), 'utf8'),
).wallpapers;

const WIDTH = 1600;
const HEIGHT = 900;

/** Deterministic film grain so repeated builds produce identical files. */
function grain(width, height, alpha) {
  let seed = 0x9e3779b9;
  const rgba = Buffer.alloc(width * height * 4);
  for (let i = 0; i < width * height; i += 1) {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const value = 110 + ((seed >>> 16) & 0xff) * 0.35;
    rgba[i * 4] = value;
    rgba[i * 4 + 1] = value;
    rgba[i * 4 + 2] = value;
    rgba[i * 4 + 3] = alpha;
  }
  return { input: rgba, raw: { width, height, channels: 4 }, blend: 'overlay' };
}

function vignette() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="${HEIGHT}">
    <defs><radialGradient id="v" cx="0.5" cy="0.45" r="0.78">
      <stop offset="0.45" stop-color="#ffffff"/>
      <stop offset="1" stop-color="#707070"/>
    </radialGradient></defs>
    <rect width="${WIDTH}" height="${HEIGHT}" fill="url(#v)"/>
  </svg>`;
  return { input: Buffer.from(svg), blend: 'multiply' };
}

function ratio(a, b) {
  return Contrast.ratioOfTones(
    Hct.fromInt(argbFromHex(a)).tone,
    Hct.fromInt(argbFromHex(b)).tone,
  );
}

/** Nudges a tone until it clears the contrast floor against its background. */
function ensure(hex, against, min, direction) {
  let tone = Hct.fromInt(argbFromHex(hex)).tone;
  let value = hex;
  for (let step = 0; step < 60 && ratio(value, against) < min; step += 1) {
    tone = Math.max(0, Math.min(100, tone + direction));
    const hct = Hct.fromInt(argbFromHex(hex));
    value = hexFromArgb(Hct.from(hct.hue, hct.chroma, tone).toInt());
  }
  return value;
}

/**
 * Maps the shell's scheme roles onto this site's tokens. The guards only move a
 * role's tone, and only where the role is used as text or a hairline here.
 */
function buildTokens(scheme) {
  const role = (name) => scheme.roles[name];

  const backgrounds = {
    surface: role('surface'),
    'surface-dim': role('surfaceDim'),
    'surface-lowest': role('surfaceContainerLowest'),
    'surface-low': role('surfaceContainerLow'),
    'surface-container': role('surfaceContainer'),
    'surface-high': role('surfaceContainerHigh'),
    'surface-highest': role('surfaceContainerHighest'),
  };

  const surface = backgrounds['surface-low'];

  return {
    ...backgrounds,
    'on-surface': ensure(role('onSurface'), surface, 12, 1),
    'on-surface-variant': ensure(role('onSurfaceVariant'), surface, 5.5, 1),
    // Faint text and hairlines sit on raised panels, not the page background,
    // so they have to clear their floor against the lightest surface tone.
    'on-surface-faint': ensure(scheme.tones.neutralVariant58, backgrounds['surface-highest'], 4.5, 1),
    outline: ensure(role('outline'), backgrounds['surface-highest'], 3, 1),
    'outline-variant': role('outlineVariant'),
    primary: ensure(role('primary'), surface, 5, 1),
    'on-primary': ensure(role('onPrimary'), role('primary'), 9, -1),
    'primary-container': role('primaryContainer'),
    'on-primary-container': ensure(role('onPrimaryContainer'), role('primaryContainer'), 7, 1),
    secondary: ensure(role('secondary'), surface, 4.5, 1),
    tertiary: ensure(role('tertiary'), surface, 4.5, 1),
    glow: scheme.tones.primary88,
    'glow-deep': scheme.tones.primary38,
    shadow: '#05050a',
  };
}

async function renderWallpaper({ source, id }) {
  const flat = await sharp(source)
    .resize(WIDTH, HEIGHT, { fit: 'cover', position: 'centre' })
    .toBuffer();

  const full = await sharp(flat)
    .composite([grain(WIDTH, HEIGHT, 22), vignette()])
    .png()
    .toBuffer();

  // libvips 8.18 encodes AVIF at roughly the fidelity of the old encoder one step
  // higher, so these qualities keep the byte budget while raising PSNR.
  await sharp(full)
    .avif({ quality: 48, effort: 6 })
    .toFile(path.join(outDir, `${id}.avif`));
  await sharp(full)
    .webp({ quality: 80 })
    .toFile(path.join(outDir, `${id}.webp`));
  await sharp(full)
    .resize(420, 236, { fit: 'cover' })
    .avif({ quality: 38, effort: 6 })
    .toFile(path.join(outDir, `${id}-thumb.avif`));

  const lqip = await sharp(full)
    .resize(24, 14, { fit: 'cover' })
    .webp({ quality: 40 })
    .toBuffer();

  return { lqip: `data:image/webp;base64,${lqip.toString('base64')}` };
}

await mkdir(outDir, { recursive: true });

const entries = [];
for (const wallpaper of WALLPAPERS) {
  const scheme = shellSchemes[wallpaper.id];
  if (!scheme) throw new Error(`no shell scheme for ${wallpaper.id} — run scripts/shell-scheme.py`);

  const { lqip } = await renderWallpaper(wallpaper);
  const tokens = buildTokens(scheme);
  entries.push({
    id: wallpaper.id,
    label: wallpaper.label,
    mood: wallpaper.mood,
    credit: wallpaper.credit,
    src: `/wallpapers/${wallpaper.id}.avif`,
    fallback: `/wallpapers/${wallpaper.id}.webp`,
    thumb: `/wallpapers/${wallpaper.id}-thumb.avif`,
    lqip,
    accent: scheme.roles.primary,
    source: scheme.source,
    variant: scheme.variant,
    tokens,
  });
  const checks = ['on-surface', 'on-surface-variant', 'on-surface-faint', 'outline', 'primary', 'tertiary'].map(
    (key) => `${key} ${ratio(tokens[key], tokens['surface-low']).toFixed(1)}`,
  );
  console.log(`${wallpaper.id.padEnd(9)} primary ${scheme.roles.primary}  ${checks.join('  ')}`);
}

const payload = {
  generatedAt: new Date().toISOString(),
  defaultWallpaper: DEFAULT_WALLPAPER,
  wallpapers: entries,
};

await writeFile(generated, `${JSON.stringify(payload, null, 2)}\n`);
console.log(`\nWrote ${path.relative(root, generated)}`);

/* Detail crops used by the gallery. All four share a 3:2 ratio so the row lines up. */
const CROPS = [
  { id: 'clock', file: 'shell.png', region: { left: 1220, top: 620, width: 640, height: 427 } },
  { id: 'fetch', file: 'lockscreen.png', region: { left: 315, top: 300, width: 390, height: 260 } },
  {
    id: 'notifications',
    file: 'lockscreen.png',
    region: { left: 1215, top: 520, width: 390, height: 260 },
  },
  { id: 'media', file: 'lockscreen.png', region: { left: 315, top: 585, width: 390, height: 260 } },
];

await mkdir(path.join(root, 'public', 'shots'), { recursive: true });
for (const crop of CROPS) {
  const source = path.join(root, 'src/assets/shots', crop.file);
  await sharp(source)
    .extract(crop.region)
    .avif({ quality: 65, effort: 5 })
    .toFile(path.join(root, 'public', 'shots', `${crop.id}.avif`));
}
console.log(`Wrote ${CROPS.length} gallery crops`);
