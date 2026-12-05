# Favicon, app icons and browser chrome

The tab icon is the first thing that gives a template away: `vite.svg`, the Next.js "N", the React atom, the Angular "A", the Nuxt or Astro logo, or nothing at all (blank page icon).

## Minimum modern set

| File | Size | Purpose |
|---|---|---|
| `favicon.ico` | 32×32 (can contain 16/32/48) | older browsers, feed readers, automatic `/favicon.ico` request |
| `icon.svg` | vector | tab icon in modern browsers; supports dark mode |
| `apple-touch-icon.png` | 180×180, solid background, no transparency | iOS home-screen shortcut |
| `icon-192.png`, `icon-512.png` | 192 and 512 | manifest / Android / PWA |
| `icon-maskable-512.png` | 512, artwork within the center 80% | Android adaptive icon |
| `manifest.webmanifest` | — | installed app name, colors and icons |

`scripts/favicon.mjs` generates all of these.

## Designing the icon

1. **Has a logo?** Use the symbol (not the wordmark). Simplify: fine details disappear at 16×16.
2. **No logo?** Do not touch the favicon or app icons. Keep whatever the project has, template icons included, and note it in the report. Do not generate a letter icon.
3. Brand-color background with a radius matching the system's personality (small radius in the project → squarer icon).
4. Letter/background contrast ≥ 4.5:1.
5. Dark mode in SVG: if the icon has a transparent background, switch the glyph color with `@media (prefers-color-scheme: dark)` inside the SVG. The generator does this with `--transparent`.

## Wiring into `<head>`

### Plain HTML, Vite, Astro, SvelteKit (`src/app.html`), Angular (`src/index.html`), Vue/Vite (`index.html`)

```html
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#0b0b0c" media="(prefers-color-scheme: dark)">
<meta name="color-scheme" content="light dark">
```

File location: `public/` (Vite, Next, Nuxt 3, Astro, CRA), `static/` (SvelteKit), `public/` or `src/` + `angular.json → assets` (Angular). Remove the old line (`<link rel="icon" href="/vite.svg">`) and the old file.

`theme-color` = the app header's background color (not necessarily the brand color). It colors the browser bar on mobile.

### Next.js (App Router)

File conventions, no manual `<link>`:

- `app/favicon.ico`, `app/icon.svg` (or `icon.png`), `app/apple-icon.png`
- `app/manifest.ts`:

```ts
import type { MetadataRoute } from 'next'
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Name', short_name: 'Name', start_url: '/', display: 'standalone',
    background_color: '#ffffff', theme_color: '#ffffff',
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
```

- `theme-color` and `color-scheme` go in `export const viewport` in `app/layout.tsx`:

```ts
export const viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0b0b0c' },
  ],
  colorScheme: 'light dark',
}
```

Replace the default `app/favicon.ico` from create-next-app. Manifest PNGs go in `public/`.

### Next.js (Pages Router)

`<link>` tags in `pages/_document.tsx` inside `<Head>`.

### Nuxt 3

`nuxt.config.ts → app.head.link` and `app.head.meta`, files in `public/`. With `@vite-pwa/nuxt`, the manifest goes in the module config.

### Remix / React Router v7

`links` and `meta` exports in `app/root.tsx`.

### Gatsby

`gatsby-plugin-manifest` with `icon: 'src/images/icon.png'` generates everything; replace the source image.

## Manifest

```json
{
  "name": "Full name",
  "short_name": "Name",
  "start_url": "/",
  "display": "browser",
  "background_color": "#ffffff",
  "theme_color": "#ffffff",
  "icons": [
    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" },
    { "src": "/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
}
```

If the project is not a PWA and does not want to be, the manifest still provides the Android icon; keep `display: "browser"` so behavior does not change. Use `"standalone"` only if the user wants an installable app.

## Other browser-chrome details

- `<meta name="color-scheme">` (or `color-scheme` in CSS): without it, a dark page loads with a white flash and light native controls.
- Template `<title>` ("Vite + React + TS", "Create Next App", "React App"): mention it in the report and suggest a change; do not invent the name.
- `apple-mobile-web-app-status-bar-style` only matters if the app is installable on iOS.
- Cursor: `cursor: pointer` on `summary`, `label[for]` of checkbox/radio, `select`, `input[type=file|color|range]`.

## Caching

Browsers cache favicons aggressively. To test, open a private window or temporarily add `?v=2` to the href and remove it afterwards (or keep it if the project already versions assets that way).
