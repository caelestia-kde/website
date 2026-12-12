# Security policy

This repository holds the marketing site for Caelestia, the community port of
the Caelestia Quickshell desktop to KDE Plasma 6. It is a static Zola build
deployed to GitHub Pages: no accounts, no database, no server-side code.

## Reporting a vulnerability

Open a private report through GitHub's advisory flow:

<https://github.com/caelestia-kde/website/security/advisories/new>

Please do not open a public issue for a suspected vulnerability. Include what
you did, what happened, and what you expected, plus the browser and viewport if
the issue is visual or client-side.

## Scope

In scope:

- the site build, Zola, and the palette generator and its Rust dependencies
  (`tools/palette/Cargo.toml` and `tools/palette/Cargo.lock`);
- the deploy workflow in `.github/workflows/`;
- client-side behavior: wallpaper selection and persistence, the clipboard
  control, the video control, the mobile menu;
- content that misrepresents the product.

Out of scope:

- the desktop shell itself. Report those to
  [caelestia-kde/caelestia](https://github.com/caelestia-kde/caelestia/security/advisories/new);
- findings that require a compromised browser, extension or network;
- response headers that GitHub Pages cannot send. The site ships a
  Content-Security-Policy in a `<meta>` tag, which is the only delivery GitHub
  Pages allows, so `X-Frame-Options`, `X-Content-Type-Options`,
  `Referrer-Policy` and `Permissions-Policy` are absent and framing is possible.
  That is a known hosting limitation, fixed only by serving from an origin with
  header control.

## What to expect

We aim to acknowledge a report within five working days and to ship a fix or a
written decision within thirty days. Advisories are published once a fix has
deployed.

## Supported versions

The site is deployed from `main`; there are no versioned releases to patch. A
fix lands as a normal commit and deploys on merge.
