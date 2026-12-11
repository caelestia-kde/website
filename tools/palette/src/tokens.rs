//! Maps the shell's scheme roles onto the tokens the stylesheet declares.
//!
//! The contrast guard only moves a role's tone, and only where this site uses
//! the role as text or as a hairline: each token below carries its floor.

use std::collections::BTreeMap;

use material_colors::{color::Rgb, contrast::ratio_of_tones, hct::Hct};

/// `#rrggbb`, the form the stylesheet and the inline JSON payload both take.
pub fn hex(rgb: Rgb) -> String {
    format!("#{:02x}{:02x}{:02x}", rgb.red, rgb.green, rgb.blue)
}

pub fn ratio(a: &str, b: &str) -> f64 {
    ratio_of_tones(Hct::new(parse(a)).get_tone(), Hct::new(parse(b)).get_tone())
}

fn parse(value: &str) -> Rgb {
    value
        .parse()
        .unwrap_or_else(|_| panic!("{value:?} is not a hex color"))
}

/// Nudges a tone one step at a time until it clears its contrast floor.
fn ensure(value: &str, against: &str, floor: f64, direction: f64) -> String {
    let source = Hct::new(parse(value));
    let mut tone = source.get_tone();
    let mut value = value.to_owned();

    for _ in 0..60 {
        if ratio(&value, against) >= floor {
            break;
        }
        tone = (tone + direction).clamp(0.0, 100.0);
        let nudged = Hct::from(source.get_hue(), source.get_chroma(), tone);
        value = hex(Rgb::from(nudged));
    }

    value
}

fn set(tokens: &mut BTreeMap<String, String>, key: &str, value: String) {
    tokens.insert(key.to_owned(), value);
}

pub fn build(
    roles: BTreeMap<&'static str, String>,
    tones: BTreeMap<&'static str, String>,
) -> BTreeMap<String, String> {
    let role = |name: &str| roles[name].clone();

    let mut tokens = BTreeMap::new();
    set(&mut tokens, "surface", role("surface"));
    set(&mut tokens, "surface-dim", role("surfaceDim"));
    set(&mut tokens, "surface-lowest", role("surfaceContainerLowest"));
    set(&mut tokens, "surface-low", role("surfaceContainerLow"));
    set(&mut tokens, "surface-container", role("surfaceContainer"));
    set(&mut tokens, "surface-high", role("surfaceContainerHigh"));
    set(&mut tokens, "surface-highest", role("surfaceContainerHighest"));

    // Everything below is checked against the tone it is actually read on.
    let surface = role("surfaceContainerLow");
    let highest = role("surfaceContainerHighest");

    // Body text, 12:1 on the page background.
    set(
        &mut tokens,
        "on-surface",
        ensure(&role("onSurface"), &surface, 12.0, 1.0),
    );
    // Supporting text, 5.5:1.
    set(
        &mut tokens,
        "on-surface-variant",
        ensure(&role("onSurfaceVariant"), &surface, 5.5, 1.0),
    );
    // Faint text and hairlines sit on raised panels, not the page background,
    // so they clear their floor against the lightest surface tone.
    set(
        &mut tokens,
        "on-surface-faint",
        ensure(&tones["neutralVariant58"], &highest, 4.5, 1.0),
    );
    set(
        &mut tokens,
        "outline",
        ensure(&role("outline"), &highest, 3.0, 1.0),
    );
    set(&mut tokens, "outline-variant", role("outlineVariant"));
    // The accent is text and focus rings, 5:1.
    set(
        &mut tokens,
        "primary",
        ensure(&role("primary"), &surface, 5.0, 1.0),
    );
    set(
        &mut tokens,
        "on-primary",
        ensure(&role("onPrimary"), &role("primary"), 9.0, -1.0),
    );
    set(&mut tokens, "primary-container", role("primaryContainer"));
    set(
        &mut tokens,
        "on-primary-container",
        ensure(&role("onPrimaryContainer"), &role("primaryContainer"), 7.0, 1.0),
    );
    set(
        &mut tokens,
        "secondary",
        ensure(&role("secondary"), &surface, 4.5, 1.0),
    );
    set(
        &mut tokens,
        "tertiary",
        ensure(&role("tertiary"), &surface, 4.5, 1.0),
    );
    set(&mut tokens, "glow", tones["primary88"].clone());
    set(&mut tokens, "glow-deep", tones["primary38"].clone());
    set(&mut tokens, "shadow", "#05050a".to_owned());

    tokens
}
