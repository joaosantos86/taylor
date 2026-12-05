# Fitting into the stack

Taylor uses whatever stack the project already uses. Detect it first (`audit.mjs` does this), then follow the matching section. Golden rule: **one global layer** with the recipes, plus targeted tweaks only where the stack forces them.

## Where the layer goes

Create a `taylor.css` (or `_taylor.scss`) next to the global CSS and import it **after** the project's reset/base, or paste the rules into the existing base layer. Wrap everything in `@layer` when the project uses cascade layers:

```css
@layer base { /* Taylor recipes */ }
```

This keeps component classes winning over global styles.

## Plain CSS / SCSS / Less

- Import `taylor.css` in the main stylesheet or add a `<link>` after the base CSS.
- SCSS: create `_taylor.scss` and `@use 'taylor';` in the entry file. Tokens may come from `$variables`, but expose them as `--taylor-*` so dark mode works at runtime.

## Tailwind v4

Entry CSS (has `@import "tailwindcss";`):

```css
@import "tailwindcss";
@import "./taylor.css" layer(base);
```

- Tokens: point `--taylor-*` at the `@theme` variables (`--color-primary`, etc.).
- v4 Preflight already resets borders/appearance on some controls; check the result.
- Custom dark variant (`@custom-variant dark (&:where(.dark, .dark *))`): mirror that selector in the tokens.
- Useful utilities for targeted tweaks: `accent-*`, `caret-*`, `selection:*`, `scheme-dark`, `appearance-none`, `file:*`, `placeholder:*`. There is no native scrollbar utility: use the CSS from [scrollbar.md](scrollbar.md).

## Tailwind v3

- Put the recipes inside `@layer base { ... }` in the CSS that has `@tailwind base;`.
- Use `theme('colors.primary.600')` or the project's CSS variables for tokens.
- `@tailwindcss/forms` plugin: if already installed, it does the reset; tune it with `strategy: 'class'` or override only color/radius. **Do not install it without asking.**
- `tailwind-scrollbar` plugin: if present, use its classes instead of the scrollbar CSS.

## React / Next.js / Remix / Vite

- Global CSS: `src/index.css`, `src/main.css`, `app/globals.css`, `app/root.css`, `styles/globals.css`.
- **shadcn/ui**: `Checkbox`, `Switch`, `Select`, `RadioGroup`, `Slider`, `Progress`, `ScrollArea` are Radix, not native. They already follow the tokens. Edit files in `components/ui/` only if something is off. The leftover native controls (raw inputs, `<select>` in older forms, page scrollbar, `::selection`, favicon) get the global layer.
- **MUI**: customize in `createTheme({ components: { MuiCheckbox: { styleOverrides } } })`. Global scrollbar via `MuiCssBaseline.styleOverrides`.
- **Chakra / Mantine / Ant Design**: use the library theme (Chakra `globalCss`/`recipes`, Mantine `theme.components`, Ant `ConfigProvider theme.token`). Scrollbar and `::selection` stay in global CSS.
- **Headless UI / React Aria**: styles live in the component classes (`data-[checked]`, `data-selected`).
- CSS Modules / styled-components / Emotion: the global layer goes in the global file (`createGlobalStyle`, `<Global styles>`); do not spread it across modules.

## Vue / Nuxt

- Global CSS: `src/assets/main.css`, `src/style.css`, `assets/css/main.css` (Nuxt: `css: ['~/assets/css/main.css']` in `nuxt.config.ts`).
- Do not put the layer in `<style scoped>`: global pseudo-elements (`::selection`, scrollbars) do not work there.
- **Vuetify**: theme in `createVuetify`, `color` props on components; `v-checkbox` etc. are already custom.
- **PrimeVue**: theme preset (`definePreset`) or unstyled mode + pass-through.
- **Nuxt UI**: `app.config.ts → ui`.

## Svelte / SvelteKit

- Global CSS in `src/app.css`, imported in `+layout.svelte`. Inside a component `<style>`, use `:global(...)` when needed.
- Icons and manifest: `static/` folder, `<link>` tags in `src/app.html`.

## Angular

- Global CSS: `src/styles.css`/`styles.scss` (listed in `angular.json → styles`).
- Component styles are encapsulated: the Taylor layer goes in the global file, not in components.
- **Angular Material**: use system tokens (`--mat-sys-primary`) and override mixins (`mat.checkbox-overrides(...)`, `mat.select-overrides(...)`) in `styles.scss`.
- Icons: `src/favicon.ico` or `public/` (Angular 17+), `<link>` tags in `src/index.html`.

## Astro

- Global CSS imported in the layout (`src/layouts/Layout.astro`) or `<style is:global>`.
- Icons in `public/`, `<link>` tags in the layout. Remove Astro's default `favicon.svg`.

## Bootstrap

- Bootstrap already styles checkbox/radio/switch/select/range via `.form-check-input`, `.form-select`, `.form-range`. Tune them through SCSS variables (`$form-check-input-checked-bg-color`, `$form-select-indicator`, `$primary`) or `--bs-*`. Use the recipes only on controls without Bootstrap classes.

## No front-end framework (server templates)

Django, Rails, Laravel/Blade, Flask/Jinja, PHP, .NET Razor: find the base template (`base.html`, `application.html.erb`, `app.blade.php`, `_Layout.cshtml`) and the CSS it loads. Global layer in that CSS, icon `<link>` tags in the base `<head>`, files in `static/`, `public/` or `wwwroot/`.

## Web-based desktop / mobile

- **Electron / Tauri**: same CSS. The window/app icon is a separate file (`build/icon.*`, `src-tauri/icons/`); mention it in the report, do not replace it without asking.
- **Capacitor / Ionic**: Ionic has its own components (`ion-checkbox`, `ion-select`) with `--ion-color-primary` variables; use their CSS parts.
