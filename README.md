# Caelestia for KDE: showcase site

A design showcase for [caelestia-kde/caelestia](https://github.com/caelestia-kde/caelestia),
the KDE Plasma 6 port of the Caelestia Quickshell desktop.

Built with [Zola](https://www.getzola.org): templates in Tera, one stylesheet per surface,
a handful of ES modules, no Node in the build.

    zola serve    # http://127.0.0.1:1111
    zola build    # writes public/

The deployed site lives under `/website/`, a GitHub Pages project path, so `base_url` in
`zola.toml` is that path. `zola serve` swaps it for the local address, so links resolve in
development without a second config.

## Where things live

    content/       one stub per route (front matter only; the markup is in the template)
    templates/     base.html, one template per route, partials/
    data/          site.toml, faq.toml, shots.toml, features_page.toml,
                   palettes.json (generated), stars.json (fallback for the deploy step)
    static/        css, js, fonts, wallpapers, shots, media, favicon, .well-known
    assets/        generator inputs: wallpapers as PNG, captures as WebP
    tools/palette  Rust CLI that derives the artwork and the palettes

## Generated artwork and palettes

Color is data, not a runtime theme: each wallpaper's Material 3 scheme is computed the way
the shell computes it, then mapped onto the site's tokens. The same tool derives the
wallpaper images and the screenshot widths the templates reference.

    cd tools/palette
    cargo run --release -- wallpapers   # static/wallpapers/* and data/palettes.json
    cargo run --release -- shots        # static/shots/*, one AVIF per width

Requires Rust 1.97 or newer. Outputs are committed, so building the site needs only Zola.
