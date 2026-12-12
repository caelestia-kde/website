//! Screenshot variants. Zola has no image pipeline, so the widths the templates
//! need are generated once and committed.

use std::path::Path;

use anyhow::{Context, Result};
use image::{imageops::FilterType, ImageReader};

use crate::{relative, render::avif, write_if_changed};

/// 1695x1130 captures, served from one file per width.
const WIDTHS: [u32; 5] = [480, 760, 900, 1320, 1695];

pub fn run(root: &Path) -> Result<()> {
    let source_dir = root.join("assets/shots");
    let out_dir = root.join("static/shots");

    let mut sources = std::fs::read_dir(&source_dir)
        .with_context(|| format!("reading {}", source_dir.display()))?
        .collect::<std::io::Result<Vec<_>>>()
        .with_context(|| format!("reading an entry in {}", source_dir.display()))?
        .into_iter()
        .map(|entry| entry.path())
        .filter(|path| path.extension().is_some_and(|ext| ext == "webp"))
        .collect::<Vec<_>>();
    sources.sort();

    for source in sources {
        let id = source
            .file_stem()
            .and_then(|stem| stem.to_str())
            .with_context(|| format!("naming {}", source.display()))?
            .to_owned();

        let image = ImageReader::open(&source)
            .with_context(|| format!("opening {}", source.display()))?
            .with_guessed_format()?
            .decode()
            .with_context(|| format!("decoding {}", source.display()))?;
        let ratio = image.height() as f64 / image.width() as f64;

        for width in WIDTHS {
            let height = (width as f64 * ratio).round() as u32;
            let resized = image.resize_exact(width, height, FilterType::Lanczos3).to_rgb8();
            let path = out_dir.join(format!("{id}-{width}.avif"));
            write_if_changed(&path, avif(&resized, 60.0)?)?;
            println!("{}", relative(root, &path));
        }
    }

    Ok(())
}
