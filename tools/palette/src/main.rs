//! Regenerates everything under `static/` that is derived from artwork, plus the
//! palette data the pages retint from: `data/palettes.json`.
//!
//! The scheme each wallpaper produces is the shell's own — the same steps as
//! `caelestia-dots/cli` (128px thumbnail, colorfulness-voted variant, Celebi
//! quantization, Material Score) — so the site and the desktop agree on what a
//! wallpaper looks like.
//!
//!     cargo run --release -- wallpapers
//!     cargo run --release -- shots

mod render;
mod scheme;
mod shots;
mod tokens;

use std::{
    fs,
    io::{ErrorKind, Write},
    path::Path,
};

use anyhow::{bail, Context, Result};

pub struct Wallpaper {
    pub id: &'static str,
    pub label: &'static str,
    pub mood: &'static str,
    pub credit: &'static str,
}

pub const WALLPAPERS: [Wallpaper; 4] = [
    Wallpaper {
        id: "forest",
        label: "Forest",
        mood: "Sage light through fog",
        credit: "dharmx/walls (digital) - a_foggy_forest_with_trees_and_bushes.png",
    },
    Wallpaper {
        id: "mountain",
        label: "Mountain",
        mood: "Rose light on the ridge",
        credit: "dharmx/walls (digital) - a_couple_of_people_standing_on_a_mountain.png",
    },
    Wallpaper {
        id: "night",
        label: "Night",
        mood: "Street light through cloud",
        credit: "dharmx/walls (digital) - a_night_sky_with_clouds_and_a_street_light.png",
    },
    Wallpaper {
        id: "moon",
        label: "Moon",
        mood: "Amber over a cold sky",
        credit: "dharmx/walls (digital) - a_yellow_moon_in_the_sky.png",
    },
];

/// The wallpaper the pages render before anyone picks another one.
pub const DEFAULT_WALLPAPER: &str = "forest";

fn main() -> Result<()> {
    let root = Path::new(env!("CARGO_MANIFEST_DIR"))
        .ancestors()
        .nth(2)
        .context("tools/palette is not two levels below the site root")?
        .to_path_buf();

    let command = std::env::args().nth(1).unwrap_or_else(|| "all".into());
    match command.as_str() {
        "wallpapers" => wallpapers(&root),
        "shots" => shots::run(&root),
        "all" => {
            wallpapers(&root)?;
            shots::run(&root)
        }
        "help" | "--help" | "-h" => {
            println!("usage: palette [wallpapers|shots|all]");
            Ok(())
        }
        other => bail!("unknown command {other:?}; try: wallpapers, shots, all"),
    }
}

/// Wallpaper derivatives and the palette data the site is built from.
fn wallpapers(root: &Path) -> Result<()> {
    let out_dir = root.join("static/wallpapers");
    fs::create_dir_all(&out_dir).with_context(|| format!("creating {}", out_dir.display()))?;

    let mut entries = Vec::new();
    for wallpaper in &WALLPAPERS {
        let source = root
            .join("assets/wallpapers")
            .join(format!("{}.png", wallpaper.id));
        let tokens = scheme::tokens_for(&source)?;

        render::wallpaper(&source, &out_dir, wallpaper.id)?;

        let checks = [
            "on-surface",
            "on-surface-variant",
            "on-surface-faint",
            "outline",
            "primary",
        ]
        .iter()
        .map(|key| {
            format!(
                "{key} {:.1}",
                tokens::ratio(&tokens[*key], &tokens["surface-low"])
            )
        })
        .collect::<Vec<_>>()
        .join("  ");
        println!("{:<9} {}", wallpaper.id, checks);

        entries.push(serde_json::json!({
            "id": wallpaper.id,
            "label": wallpaper.label,
            "mood": wallpaper.mood,
            "credit": wallpaper.credit,
            "wallpaper": format!("wallpapers/{}.avif", wallpaper.id),
            "thumb": format!("wallpapers/{}-thumb.avif", wallpaper.id),
            "og": format!("wallpapers/{}.jpg", wallpaper.id),
            "accent": tokens["primary"],
            "tokens": tokens,
        }));
    }

    let default = entries
        .iter()
        .find(|entry| entry["id"] == DEFAULT_WALLPAPER)
        .cloned()
        .expect("the default wallpaper is generated");

    let payload = serde_json::json!({
        "defaultWallpaper": DEFAULT_WALLPAPER,
        "default": default,
        "wallpapers": entries,
    });

    let data = root.join("data/palettes.json");
    write_if_changed(&data, format!("{}\n", serde_json::to_string_pretty(&payload)?))?;
    println!("\nwrote {}", relative(root, &data));
    Ok(())
}

/// Writes only when the bytes differ, so a no-op regeneration leaves the tree clean.
pub fn write_if_changed(path: &Path, contents: impl AsRef<[u8]>) -> Result<()> {
    let contents = contents.as_ref();
    match fs::read(path) {
        Ok(existing) if existing == contents => return Ok(()),
        Ok(_) => {}
        Err(error) if error.kind() == ErrorKind::NotFound => {}
        Err(error) => return Err(error).with_context(|| format!("reading {}", path.display())),
    }

    if let Some(parent) = path.parent() {
        fs::create_dir_all(parent).with_context(|| format!("creating {}", parent.display()))?;
    }
    let mut file = fs::File::create(path).with_context(|| format!("writing {}", path.display()))?;
    file.write_all(contents)
        .with_context(|| format!("writing {}", path.display()))
}

pub fn relative(root: &Path, path: &Path) -> String {
    path.strip_prefix(root)
        .unwrap_or(path)
        .display()
        .to_string()
        .replace('\\', "/")
}




