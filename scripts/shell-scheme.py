"""The color scheme the caelestia CLI generates for each showcase wallpaper.

Writes scripts/shell-schemes.json. Run with:

    pip install materialyoucolor pillow
    python scripts/shell-scheme.py

Mirrors caelestia-dots/cli:
    utils/wallpaper.py       get_thumb() (128px NEAREST, JPEG) and
                             get_smart_opts() (variant by colorfulness,
                             mode by mean tone)
    utils/colourfulness.py   get_variant()
    utils/material/score.py  Score.score(ImageQuantizeCelebi(thumb, 1, 128))
    utils/material/generator.py  variant scheme at contrast_level 0.0
"""

import json
import math
import sys
from pathlib import Path

from PIL import Image
from materialyoucolor.dislike.dislike_analyzer import DislikeAnalyzer
from materialyoucolor.dynamiccolor.material_dynamic_colors import MaterialDynamicColors
from materialyoucolor.hct import Hct
from materialyoucolor.quantize import ImageQuantizeCelebi
from materialyoucolor.scheme.scheme_content import SchemeContent
from materialyoucolor.scheme.scheme_neutral import SchemeNeutral
from materialyoucolor.scheme.scheme_tonal_spot import SchemeTonalSpot
from materialyoucolor.utils.color_utils import argb_from_rgb

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "src" / "assets" / "wallpapers"
OUT = ROOT / "scripts" / "shell-schemes.json"
CACHE = ROOT / ".cache" / "shell-schemes"

WALLPAPERS = ["forest", "mountain", "night", "moon"]

TARGET_CHROMA = 48.0
WEIGHT_PROPORTION = 0.7
WEIGHT_CHROMA_ABOVE = 0.3
WEIGHT_CHROMA_BELOW = 0.1

ROLES = [
    "surface",
    "surfaceDim",
    "surfaceContainerLowest",
    "surfaceContainerLow",
    "surfaceContainer",
    "surfaceContainerHigh",
    "surfaceContainerHighest",
    "onSurface",
    "onSurfaceVariant",
    "outline",
    "outlineVariant",
    "primary",
    "onPrimary",
    "primaryContainer",
    "onPrimaryContainer",
    "secondary",
    "tertiary",
]


def mean(values):
    return sum(values) / len(values) if values else 0


def stddev(values, mean_val):
    return math.sqrt(sum((x - mean_val) ** 2 for x in values) / len(values)) if values else 0


def colorfulness(image):
    pixels = image.get_flattened_data()
    rg, yb = [], []
    for r, g, b in pixels:
        rg.append(abs(r - g))
        yb.append(abs(0.5 * (r + g) - b))
    mean_rg, mean_yb = mean(rg), mean(yb)
    return math.sqrt(stddev(rg, mean_rg) ** 2 + stddev(yb, mean_yb) ** 2) + 0.3 * math.sqrt(
        mean_rg**2 + mean_yb**2
    )


def get_thumb(wall, cache):
    thumb = cache / "thumbnail.jpg"
    if not thumb.exists():
        with Image.open(wall) as img:
            img = img.convert("RGB")
            img.thumbnail((128, 128), Image.Resampling.NEAREST)
            cache.mkdir(parents=True, exist_ok=True)
            img.save(thumb, "JPEG")
    return thumb


def get_smart_opts(thumb):
    with Image.open(thumb) as img:
        value = colorfulness(img)
        variant = "neutral" if value < 10 else "content" if value < 20 else "tonalspot"
        small = img.copy()
        small.thumbnail((1, 1), Image.Resampling.LANCZOS)
        tone = Hct.from_int(argb_from_rgb(*small.getpixel((0, 0)))).tone
    return {"variant": variant, "mode": "light" if tone > 60 else "dark", "colorfulness": round(value, 2)}


def score(colors_to_population):
    colors_hct = []
    hue_population = [0] * 360
    population_sum = 0
    for rgb, population in colors_to_population.items():
        hct = Hct.from_int(rgb)
        colors_hct.append(hct)
        hue_population[int(hct.hue)] += population
        population_sum += population

    hue_excited = [0.0] * 360
    for hue in range(360):
        proportion = hue_population[hue] / population_sum
        for i in range(hue - 14, hue + 16):
            hue_excited[int(i % 360)] += proportion

    scored = []
    for hct in colors_hct:
        proportion = hue_excited[int(round(hct.hue)) % 360]
        chroma_weight = WEIGHT_CHROMA_BELOW if hct.chroma < TARGET_CHROMA else WEIGHT_CHROMA_ABOVE
        scored.append(
            {
                "hct": hct,
                "score": proportion * 100.0 * WEIGHT_PROPORTION + (hct.chroma - TARGET_CHROMA) * chroma_weight,
            }
        )
    scored.sort(key=lambda item: item["score"], reverse=True)

    for cutoff in range(20, -1, -1):
        for item in scored:
            if item["hct"].chroma > cutoff and item["hct"].tone > cutoff * 3:
                return DislikeAnalyzer.fix_if_disliked(item["hct"])
    return DislikeAnalyzer.fix_if_disliked(scored[0]["hct"])


SCHEMES = {"tonalspot": SchemeTonalSpot, "content": SchemeContent, "neutral": SchemeNeutral}


def hex_of(argb):
    return "#%06x" % (argb & 0xFFFFFF)


def main():
    result = {"generator": "materialyoucolor (same library as caelestia-dots/cli)", "wallpapers": {}}

    for name in WALLPAPERS:
        wall = SRC / f"{name}.png"
        if not wall.exists():
            sys.exit(f"missing wallpaper: {wall}")

        cache = CACHE / name
        thumb = get_thumb(wall, cache)
        opts = get_smart_opts(thumb)
        primary = score(ImageQuantizeCelebi(str(thumb), 1, 128))
        scheme = SCHEMES[opts["variant"]](
            source_color_hct=primary, is_dark=opts["mode"] == "dark", contrast_level=0.0
        )

        dynamic = MaterialDynamicColors()
        roles = {color.name: hex_of(color.get_hct(scheme).to_int()) for color in dynamic.all_colors}

        result["wallpapers"][name] = {
            "variant": opts["variant"],
            "mode": opts["mode"],
            "colorfulness": opts["colorfulness"],
            "source": hex_of(primary.to_int()),
            "roles": {role: roles[role] for role in ROLES},
            "tones": {
                "neutralVariant58": hex_of(scheme.neutral_variant_palette.tone(58)),
                "primary88": hex_of(scheme.primary_palette.tone(88)),
                "primary38": hex_of(scheme.primary_palette.tone(38)),
            },
        }
        entry = result["wallpapers"][name]
        print(f"{name:9} {opts['variant']:9} {opts['mode']:5} source {entry['source']}  primary {entry['roles']['primary']}")

    OUT.write_text(json.dumps(result, indent=2) + "\n", encoding="utf-8")
    print(f"wrote {OUT.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
