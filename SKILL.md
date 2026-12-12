---
name: taylor
description: Audits a project's UI and tailors the details AI-generated interfaces leave at browser defaults — select, checkbox, radio, switch, range, file, date, number, search, color, textarea, progress, details/summary, scrollbars, text selection, caret, focus ring, autofill, placeholder, favicon, app icons (apple-touch, PWA manifest) and the browser theme-color. Detects the stack in use (plain CSS, Tailwind, React/Next, Vue/Nuxt, Svelte, Angular, Astro, server templates, etc.) and dresses every control with the design tokens the project already has. Use when the user asks to "run Taylor", tailor or polish native controls, style scrollbars/selects/checkboxes, replace a template favicon (vite.svg, the Next.js or React default), or when a UI shows controls that still look like the browser default.
license: MIT
metadata:
  author: joaosantos86
  version: 0.1.0
---

# Taylor

Taylor is the UI tailor. AI is good at cards, buttons and layout, but leaves the "underwear" at browser defaults: the gray OS select, Chrome's blue checkbox, a light scrollbar on a dark theme, a generic blue focus ring and the Vite logo in the browser tab. Taylor finds each of those spots and fits them with the project's own measurements.

Core principle: **Taylor never invents a style, it inherits one.** Colors, radius, font, border width, shadows and motion timing come from the system that already exists. A well-tailored control looks like it was always there.

## Rules that never break

1. **Never replace a native control with a `div` imitation.** Style the real element (`<select>`, `<input type="checkbox">`). Keyboard, screen readers, autofill and mobile pickers keep working for free. Library components already in use (Radix, shadcn, Headless UI, MUI, Vuetify, PrimeVue, Angular Material, bits-ui) are styled through that library's API, never swapped out.
2. **Accessibility is part of the fit.** Always a visible focus state, at least 3:1 contrast for control borders and 4.5:1 for text, minimum 24×24px hit area (44×44px on touch), and every state covered: `:disabled`, `:invalid`/`aria-invalid`, `:checked`, `:indeterminate`.
3. **Respect system modes.** Light/dark (`color-scheme`, `prefers-color-scheme`, or the project's theme class/attribute), `prefers-reduced-motion`, `forced-colors: active` (Windows High Contrast) and `prefers-contrast`.
4. **One source of truth.** Everything goes through tokens (CSS variables, Tailwind theme, library theme). No loose hex values repeated across ten files.
5. **Touch as few files as possible.** Prefer one global layer in the project's base CSS over editing every component. Edit components only when the stack requires it.
6. **Do not change what is not a control.** Layout, copy, section colors, cards and buttons stay as they are. If you notice another problem, mention it in the report; do not fix it.

## How to run

### 1. Measure the client (detection)

Run the auditor from the user's project root:

```bash
node <skill-dir>/scripts/audit.mjs [project-path]
```

It detects the stack, lists native controls in use (with file and line), what is already customized, what is missing, template icons and token sources. Add `--json` for machine-readable output.

No Node available? Run the same sweep with Grep using the patterns in [references/checklist.md](references/checklist.md).

Then confirm by reading the code:
- Which file is the global stylesheet (e.g. `src/index.css`, `app/globals.css`, `src/styles.scss`, `src/app.css`, `assets/main.css`).
- How dark mode is toggled (`.dark` class, `[data-theme]`, media query, or not at all).
- Whether there is a component library and which controls it already provides.

If you can open the app and take a screenshot, do it. Native controls differ a lot between Chrome, Firefox and Safari; judge what people actually see.

### 2. Take the measurements (tokens)

Read [references/tokens.md](references/tokens.md). Extract from the project:

- `accent` (brand/primary color) and `accent-contrast` (text on top of it)
- `surface` (field background), `border`, `text`, `muted`
- `radius` of existing inputs/buttons
- `ring` (focus color and width already in use, if any)
- `font` and `font-size` of inputs
- `duration`/`easing` of existing transitions

If a needed token is missing, derive it from existing ones (e.g. `border` from `text` with transparency) and note it in the report. If there is no brand color at all, **ask the user** before picking one.

### 3. Cut and sew (apply)

Apply in this order. Each item has a recipe in [references/controls.md](references/controls.md), [references/scrollbar.md](references/scrollbar.md) and [references/browser-chrome.md](references/browser-chrome.md). To fit a recipe into the detected stack, use [references/stacks.md](references/stacks.md).

1. **Global base**: `color-scheme`, `accent-color`, `::selection`, `caret-color`, `:focus-visible`, `-webkit-tap-highlight-color`, `::placeholder`, autofill.
2. **Scrollbars**: page and scrollable containers, light and dark, `scrollbar-gutter`.
3. **Checkbox and radio** (including `indeterminate`), plus **switch** if `role="switch"` exists.
4. **Select: both states.** A select has two parts that are styled separately: the closed field and the open list of options. Styling the field leaves the open list at browser default, so always do both:
   - Closed field: custom chevron, padding, border, disabled, RTL.
   - Open list: the `@supports (appearance: base-select)` block from the recipe is required, not optional. It styles `::picker(select)` (popup surface, border, radius, shadow), `option` (padding, hover, focus, checked) and `option::checkmark` with the project's tokens. Match the popup to the site's existing menus, dropdowns or popovers if it has any. Keep the `select option { background; color }` fallback for Firefox and Safari, where the OS draws the list.
5. **Text, number, search, date/time, file, color inputs and textarea** — only the ones the project uses.
6. **Range, progress, meter, details/summary** — only the ones the project uses.
7. **Favicon, app icons, manifest and theme-color.** Only when the project has its own logo. Look for it in the code: an SVG/PNG named `logo*`, `brand*` or `mark*` in `public/`, `static/`, `assets/` or `src/`, or the image/inline SVG used in the header/navbar. Template logos (`vite.svg`, `react.svg`, `next.svg`, `vercel.svg`, etc.) do not count.

   **No logo found?** Leave the favicon and icons exactly as they are, including template icons. Do not generate a letter icon and do not ask. Say in the report that no logo was found and the favicon was kept. `theme-color` can still be set.

   **Logo found?** Use the generator with it:

   ```bash
   node <skill-dir>/scripts/favicon.mjs --out <public-dir> --from path/to/logo.svg --bg "#0f766e"
   ```

   It writes `icon.svg` (with dark-mode variant), `manifest.webmanifest` and, if `sharp` is installed in the project, `favicon.ico`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png` and `icon-maskable-512.png`. Then wire them into `<head>` the way the stack expects (see [references/browser-chrome.md](references/browser-chrome.md)). Remove template icons (`vite.svg`, `react.svg`, `logo192.png`, the default Next/Nuxt/Angular/Astro favicon) and their references.

   Background color comes from the project's brand color.

Skip whatever the project does not use. Do not write CSS for controls that do not exist.

### 4. Fitting (verify)

- Run the auditor again; applied items must show as covered.
- Run the project's build/lint if available (`npm run build`, `npm run lint`, `ng build`, etc.).
- If you can open it in a browser: test with the keyboard (Tab, Space, arrows), light and dark theme, and 200% zoom.
- **Open every select** (click it, or focus it and press Alt+Down) and screenshot the open list in a Chromium browser. Options with the system font, system highlight or a white popup on a dark site mean the open list was missed. Without a browser, confirm that `::picker(select)` and `option` rules exist for every native `<select>`.
- Walk through [references/checklist.md](references/checklist.md) item by item.

### 5. Delivery (report)

Reply to the user with:

- Detected stack and where the Taylor layer was placed.
- Short table: control → before → after (file).
- Tokens used, and which ones were derived.
- Icons generated and references replaced/removed.
- Relevant browser limitations (e.g. styled `option` only in Chromium with `base-select`; iOS Safari scrollbars are always overlay).
- What was not done and why.

## When to ask the user

- The project has no brand color and no tokens.
- Two component libraries compete, or an external design system (private package) must not be edited.
- The change would require swapping or adding a dependency (e.g. `@tailwindcss/forms`, `sharp`). Ask before installing.
