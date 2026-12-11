//! Wallpaper derivatives: one 1600x900 frame, the grain and vignette that make
//! it read as a photograph rather than a flat fill, then AVIF for the page, a
//! matching thumbnail for the picker and a JPEG for social previews.

use std::path::Path;

use anyhow::{Context, Result};
use image::{imageops::FilterType, ImageReader, RgbImage};
use ravif::{Encoder, Img, RGB8};

use crate::write_if_changed;

const WIDTH: u32 = 1600;
const HEIGHT: u32 = 900;

pub fn wallpaper(source: &Path, out_dir: &Path, id: &str) -> Result<()> {
    let flat = ImageReader::open(source)
        .with_context(|| format!("opening {}", source.display()))?
        .with_guessed_format()?
        .decode()
        .with_context(|| format!("decoding {}", source.display()))?
        .resize_to_fill(WIDTH, HEIGHT, FilterType::Lanczos3)
        .to_rgb8();

    let full = vignette(grain(flat));

    write_if_changed(&out_dir.join(format!("{id}.avif")), avif(&full, 48.0)?)?;
    write_if_changed(
        &out_dir.join(format!("{id}-thumb.avif")),
        avif(
            &image::DynamicImage::ImageRgb8(full.clone())
                .resize_exact(420, 236, FilterType::Lanczos3)
                .to_rgb8(),
            38.0,
        )?,
    )?;

    let mut jpeg = Vec::new();
    image::codecs::jpeg::JpegEncoder::new_with_quality(&mut jpeg, 85).encode_image(
        &image::DynamicImage::ImageRgb8(full),
    )?;
    write_if_changed(&out_dir.join(format!("{id}.jpg")), jpeg)
}

/// A fixed-seed grain, so repeated runs produce identical files.
fn grain(mut image: RgbImage) -> RgbImage {
    const ALPHA: f64 = 22.0 / 255.0;
    let mut seed: u32 = 0x9e37_79b9;

    for pixel in image.pixels_mut() {
        seed = seed.wrapping_mul(1_664_525).wrapping_add(1_013_904_223);
        let value = 110.0 + ((seed >> 16) & 0xff) as f64 * 0.35;
        for channel in 0..3 {
            let base = pixel.0[channel] as f64;
            let overlaid = if base < 128.0 {
                2.0 * base * value / 255.0
            } else {
                255.0 - 2.0 * (255.0 - base) * (255.0 - value) / 255.0
            };
            pixel.0[channel] = (base * (1.0 - ALPHA) + overlaid * ALPHA).round() as u8;
        }
    }

    image
}

/// A radial fall-off centred slightly above the middle, multiplied in.
fn vignette(mut image: RgbImage) -> RgbImage {
    let (width, height) = (image.width() as f64, image.height() as f64);

    for (x, y, pixel) in image.enumerate_pixels_mut() {
        let u = (x as f64 + 0.5) / width;
        let v = (y as f64 + 0.5) / height;
        let distance = ((u - 0.5).powi(2) + (v - 0.45).powi(2)).sqrt() / 0.78;
        let t = ((distance - 0.45) / 0.55).clamp(0.0, 1.0);
        let mask = 255.0 - (255.0 - 112.0) * t;
        for channel in 0..3 {
            let base = pixel.0[channel] as f64;
            pixel.0[channel] = (base * mask / 255.0).round() as u8;
        }
    }

    image
}

/// Encodes an RGB frame as a still AVIF.
pub fn avif(image: &RgbImage, quality: f32) -> Result<Vec<u8>> {
    let pixels = image
        .pixels()
        .map(|pixel| RGB8::new(pixel.0[0], pixel.0[1], pixel.0[2]))
        .collect::<Vec<_>>();

    let encoded = Encoder::new()
        .with_quality(quality)
        .with_speed(6)
        .encode_rgb(Img::new(&pixels, image.width() as usize, image.height() as usize))
        .context("encoding AVIF")?;

    Ok(encoded.avif_file)
}
