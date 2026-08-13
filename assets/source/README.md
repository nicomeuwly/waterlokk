# Icon sources

`app-icon.svg` is the master for the iOS/App Store icon; `app-icon-foreground.svg`
is the Android adaptive foreground (transparent, droplet kept inside Android's
66% safe zone so no launcher mask crops it).

Both reuse the in-app droplet-with-keyhole mark from `DropletIcon`
(`src/app/onboarding/welcome.tsx`) — the same path, so the icon and the app
never drift apart.

## Regenerating

There is no SVG toolchain in this repo; the PNGs were rendered through WebKit
and flattened with CoreGraphics. If you change the SVG, re-export:

- `assets/images/icon.png` — 1024×1024, **no alpha** (the App Store rejects an
  alpha channel), composited on `#062A3F`.
- `assets/images/android-icon-foreground.png` — 1024×1024, alpha kept.
- `assets/images/android-icon-background.png` — 1024×1024, no alpha.
- `assets/images/splash-icon.png` — same as the Android foreground.
- `assets/images/favicon.png` — 48×48.

Any design tool will do; the constraints above are what matters.
