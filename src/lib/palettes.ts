import generated from './palettes.generated.json';
import { withBase } from './paths';

export type Wallpaper = {
  id: string;
  label: string;
  mood: string;
  credit?: string;
  src: string;
  fallback: string;
  thumb: string;
  lqip: string;
  accent: string;
  tokens: Record<string, string>;
};

export const wallpapers: Wallpaper[] = generated.wallpapers.map((wallpaper) => ({
  ...wallpaper,
  src: withBase(wallpaper.src),
  fallback: withBase(wallpaper.fallback),
  thumb: withBase(wallpaper.thumb),
})) as Wallpaper[];

export const defaultWallpaper =
  wallpapers.find((wallpaper) => wallpaper.id === generated.defaultWallpaper) ?? wallpapers[0];

/** Tokens map one-to-one onto CSS custom properties (`on-surface` → `--on-surface`). */
export function tokenStyle(wallpaper: Wallpaper): string {
  return Object.entries(wallpaper.tokens)
    .map(([key, value]) => `--${key}:${value}`)
    .join(';');
}

/** The five dots Caelestia shows above its status bar. */
export function swatches(wallpaper: Wallpaper): string[] {
  const { tokens } = wallpaper;
  return [tokens.primary, tokens.secondary, tokens.tertiary, tokens.glow, tokens['primary-container']];
}

export function palettePayload(): string {
  return JSON.stringify(
    Object.fromEntries(
      wallpapers.map((wallpaper) => [
        wallpaper.id,
        { tokens: wallpaper.tokens, accent: wallpaper.accent, hero: wallpaper.fallback },
      ]),
    ),
  );
}

/** The same payload as `palettePayload`, ready to embed on `<html style>`. */
export function heroStyle(wallpaper: Wallpaper): string {
  return `${tokenStyle(wallpaper)};--hero-wallpaper:url(${wallpaper.fallback})`;
}

function channel(value: number): number {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function relativeLuminance(hex: string): number {
  const value = hex.replace('#', '');
  const r = channel(parseInt(value.slice(0, 2), 16));
  const g = channel(parseInt(value.slice(2, 4), 16));
  const b = channel(parseInt(value.slice(4, 6), 16));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast between two hex colors, to one decimal. */
export function contrastRatio(a: string, b: string): number {
  const [light, dark] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
  return Math.round(((light + 0.05) / (dark + 0.05)) * 10) / 10;
}

/** A token map as copy-pasteable custom properties. */
export function tokenBlock(wallpaper: Wallpaper): string {
  return Object.entries(wallpaper.tokens)
    .map(([key, value]) => `  --${key}: ${value};`)
    .join('\n');
}
