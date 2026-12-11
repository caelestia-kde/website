//! Wallpaper → Material scheme, following the Caelestia CLI step for step:
//! a 128px thumbnail, a colorfulness vote that picks the variant, Celebi
//! quantization, then Material Score for the source color.

use std::{collections::BTreeMap, path::Path};

use anyhow::{Context, Result};
use image::{imageops::FilterType, ImageReader};
use material_colors::{
    color::Rgb,
    dislike::fix_if_disliked,
    dynamic_color::{DynamicScheme, MaterialDynamicColors, Platform, SpecVersion},
    hct::Hct,
    quantize::{Quantizer, QuantizerCelebi},
    scheme::variant::{SchemeContent, SchemeNeutral, SchemeTonalSpot},
};

use crate::tokens;

const TARGET_CHROMA: f64 = 48.0;
const WEIGHT_PROPORTION: f64 = 0.7;
const WEIGHT_CHROMA_ABOVE: f64 = 0.3;
const WEIGHT_CHROMA_BELOW: f64 = 0.1;

/// The site's tokens for one wallpaper.
pub fn tokens_for(source: &Path) -> Result<BTreeMap<String, String>> {
    let (scheme, ..) = diagnose(source)?;
    Ok(tokens::build(roles(&scheme), tones(&scheme)))
}

/// The scheme a wallpaper produces, with the source color and the vote that
/// picked it.
pub fn diagnose(source: &Path) -> Result<(DynamicScheme, Hct, &'static str, bool)> {
    let thumb = thumbnail(source)?;
    let (variant, is_dark) = smart_opts(&thumb);
    let primary = score(quantize(&thumb));

    // The shell asks the 2025 spec for its surfaces, where the neutral ramp
    // gains a little chroma as it lightens; 2021 leaves them flat.
    let spec = SpecVersion::Spec2025;
    let scheme = match variant {
        "content" => {
            SchemeContent::with_spec(primary, is_dark, Some(0.0), spec, Platform::Phone).scheme
        }
        "neutral" => {
            SchemeNeutral::with_spec(primary, is_dark, Some(0.0), spec, Platform::Phone).scheme
        }
        _ => SchemeTonalSpot::with_spec(primary, is_dark, Some(0.0), spec, Platform::Phone).scheme,
    };

    Ok((scheme, primary, variant, is_dark))
}

/// PIL's `thumbnail((128, 128), NEAREST)` followed by a JPEG round trip, which
/// is what the CLI's quantizer sees.
fn thumbnail(source: &Path) -> Result<image::RgbImage> {
    let image = ImageReader::open(source)
        .with_context(|| format!("opening {}", source.display()))?
        .with_guessed_format()?
        .decode()
        .with_context(|| format!("decoding {}", source.display()))?
        .to_rgb8();

    let scale = (128.0 / image.width() as f64).min(128.0 / image.height() as f64);
    let width = ((image.width() as f64 * scale).round() as u32).max(1);
    let height = ((image.height() as f64 * scale).round() as u32).max(1);

    let mut jpeg = Vec::new();
    let resized = image::imageops::resize(&image, width, height, FilterType::Nearest);
    image::codecs::jpeg::JpegEncoder::new(&mut jpeg)
        .encode_image(&image::DynamicImage::ImageRgb8(resized))?;

    Ok(image::load_from_memory_with_format(&jpeg, image::ImageFormat::Jpeg)?.to_rgb8())
}

/// Variant and mode chosen from how colorful and how bright the thumbnail is.
fn smart_opts(thumb: &image::RgbImage) -> (&'static str, bool) {
    let value = colorfulness(thumb);
    let variant = if value < 10.0 {
        "neutral"
    } else if value < 20.0 {
        "content"
    } else {
        "tonalspot"
    };

    let mean = image::DynamicImage::ImageRgb8(thumb.clone())
        .resize_exact(1, 1, FilterType::Lanczos3)
        .to_rgb8();
    let pixel = mean.get_pixel(0, 0);
    let tone = Hct::new(Rgb::new(pixel[0], pixel[1], pixel[2])).get_tone();

    (variant, tone <= 60.0)
}

/// Hasler–Süsstrunk colorfulness, as the CLI computes it.
fn colorfulness(image: &image::RgbImage) -> f64 {
    let mut rg = Vec::with_capacity(image.len());
    let mut yb = Vec::with_capacity(image.len());
    for pixel in image.pixels() {
        let [r, g, b] = pixel.0;
        let (r, g, b) = (r as f64, g as f64, b as f64);
        rg.push((r - g).abs());
        yb.push((0.5 * (r + g) - b).abs());
    }

    let mean = |values: &[f64]| values.iter().sum::<f64>() / values.len() as f64;
    let stddev = |values: &[f64], mean: f64| {
        (values.iter().map(|value| (value - mean).powi(2)).sum::<f64>() / values.len() as f64).sqrt()
    };

    let rg_mean = mean(&rg);
    let yb_mean = mean(&yb);

    (stddev(&rg, rg_mean).powi(2) + stddev(&yb, yb_mean).powi(2)).sqrt()
        + 0.3 * (rg_mean.powi(2) + yb_mean.powi(2)).sqrt()
}

fn quantize(thumb: &image::RgbImage) -> Vec<(Rgb, u32)> {
    let pixels = thumb
        .pixels()
        .map(|pixel| Rgb::new(pixel.0[0], pixel.0[1], pixel.0[2]))
        .collect::<Vec<_>>();

    QuantizerCelebi::quantize(&pixels, 128)
        .color_to_count
        .into_iter()
        .collect()
}

/// Material Score: weight each cluster by how much of its hue neighborhood the
/// image occupies, then pick the first color that is chromatic and mid-tone.
fn score(colors_to_population: Vec<(Rgb, u32)>) -> Hct {
    let mut colors = Vec::with_capacity(colors_to_population.len());
    let mut hue_population = [0u64; 360];
    let mut population_sum = 0u64;

    for (rgb, population) in &colors_to_population {
        let hct = Hct::new(*rgb);
        colors.push(hct);
        hue_population[hct.get_hue() as usize % 360] += u64::from(*population);
        population_sum += u64::from(*population);
    }

    let mut hue_excited = [0.0f64; 360];
    for hue in 0..360 {
        let proportion = hue_population[hue] as f64 / population_sum as f64;
        for offset in -14i32..=15 {
            hue_excited[((hue as i32 + offset).rem_euclid(360)) as usize] += proportion;
        }
    }

    let mut scored = colors
        .into_iter()
        .map(|hct| {
            let proportion = hue_excited[hct.get_hue().round() as usize % 360];
            let weight = if hct.get_chroma() < TARGET_CHROMA {
                WEIGHT_CHROMA_BELOW
            } else {
                WEIGHT_CHROMA_ABOVE
            };
            let score =
                proportion * 100.0 * WEIGHT_PROPORTION + (hct.get_chroma() - TARGET_CHROMA) * weight;
            (hct, score)
        })
        .collect::<Vec<_>>();

    scored.sort_by(|a, b| b.1.total_cmp(&a.1));

    for cutoff in (0..=20).rev() {
        for (hct, _) in &scored {
            if hct.get_chroma() > cutoff as f64 && hct.get_tone() > cutoff as f64 * 3.0 {
                return fix_if_disliked(*hct);
            }
        }
    }

    fix_if_disliked(scored[0].0)
}

/// The shell's roles, read off the scheme the same way the CLI prints them.
fn roles(scheme: &DynamicScheme) -> BTreeMap<&'static str, String> {
    let mut out = BTreeMap::new();
    macro_rules! role {
        ($name:literal, $color:path) => {{
            let hct = $color().get_hct(scheme);
            out.insert($name, tokens::hex(Rgb::from(hct)));
        }};
    }

    role!("surface", MaterialDynamicColors::surface);
    role!("surfaceDim", MaterialDynamicColors::surface_dim);
    role!(
        "surfaceContainerLowest",
        MaterialDynamicColors::surface_container_lowest
    );
    role!(
        "surfaceContainerLow",
        MaterialDynamicColors::surface_container_low
    );
    role!("surfaceContainer", MaterialDynamicColors::surface_container);
    role!(
        "surfaceContainerHigh",
        MaterialDynamicColors::surface_container_high
    );
    role!(
        "surfaceContainerHighest",
        MaterialDynamicColors::surface_container_highest
    );
    role!("onSurface", MaterialDynamicColors::on_surface);
    role!(
        "onSurfaceVariant",
        MaterialDynamicColors::on_surface_variant
    );
    role!("outline", MaterialDynamicColors::outline);
    role!("outlineVariant", MaterialDynamicColors::outline_variant);
    role!("primary", MaterialDynamicColors::primary);
    role!("onPrimary", MaterialDynamicColors::on_primary);
    role!("primaryContainer", MaterialDynamicColors::primary_container);
    role!(
        "onPrimaryContainer",
        MaterialDynamicColors::on_primary_container
    );
    role!("secondary", MaterialDynamicColors::secondary);
    role!("tertiary", MaterialDynamicColors::tertiary);

    out
}

/// The two palette tones the site uses for the glow, plus the faint neutral.
fn tones(scheme: &DynamicScheme) -> BTreeMap<&'static str, String> {
    BTreeMap::from([
        (
            "neutralVariant58",
            tokens::hex(scheme.neutral_variant_palette.tone(58)),
        ),
        ("primary88", tokens::hex(scheme.primary_palette.tone(88))),
        ("primary38", tokens::hex(scheme.primary_palette.tone(38))),
    ])
}


