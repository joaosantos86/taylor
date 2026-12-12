# Fitting checklist

Use it for the audit (what to look for) and for verification (what must be done). If `audit.mjs` cannot run, do each search with Grep, ignoring `node_modules`, `dist`, `build`, `.next`, `.nuxt`, `.svelte-kit`, `vendor`.

## Search: controls in use

| Control | Patterns |
|---|---|
| select | `<select`, `<Select`, `v-select`, `mat-select`, `ion-select` |
| checkbox | `type="checkbox"`, `type='checkbox'`, `<Checkbox`, `v-checkbox`, `mat-checkbox` |
| radio | `type="radio"`, `<RadioGroup`, `<Radio` |
| switch | `role="switch"`, `<Switch`, `v-switch`, `mat-slide-toggle` |
| range | `type="range"`, `<Slider` |
| file | `type="file"` |
| date/time | `type="date"`, `type="time"`, `type="datetime-local"`, `type="month"`, `type="week"` |
| number | `type="number"` |
| search | `type="search"` |
| color | `type="color"` |
| textarea | `<textarea`, `<Textarea` |
| progress/meter | `<progress`, `<meter`, `<Progress` |
| details | `<details`, `<summary` |
| inner scroll | `overflow-y-auto`, `overflow-auto`, `overflow-x-auto`, `overflow: auto`, `overflow-y: auto`, `overflow: scroll` |

## Search: existing customization

| Item | Patterns |
|---|---|
| accent | `accent-color`, `accent-` class |
| appearance | `appearance: none`, `appearance-none`, `base-select` |
| select open list | `::picker(select)`, `::picker-icon`, `option::checkmark` |
| scrollbar | `::-webkit-scrollbar`, `scrollbar-color`, `scrollbar-width`, `scrollbar-gutter` |
| selection | `::selection`, `selection:` |
| caret | `caret-color`, `caret-` |
| focus | `:focus-visible`, `focus-visible:` |
| color scheme | `color-scheme`, `scheme-`, `name="color-scheme"`, `colorScheme` |
| tap | `-webkit-tap-highlight-color` |
| placeholder | `::placeholder`, `placeholder:` |
| autofill | `-webkit-autofill`, `autofill:` |
| file button | `::file-selector-button`, `file:` |
| summary | `::-webkit-details-marker`, `::marker` |

## Search: icons and head

- Files: `favicon.ico`, `favicon.svg`, `icon.svg`, `icon.png`, `apple-touch-icon*`, `apple-icon.*`, `manifest.json`, `*.webmanifest`, `app/manifest.ts`.
- Template defaults: `vite.svg`, `react.svg`, `logo192.png`, `logo512.png`, `next.svg`, `vercel.svg`, `nuxt.svg`, Astro favicon, `svelte.svg`, Angular favicon.
- Head: `rel="icon"`, `rel="apple-touch-icon"`, `rel="manifest"`, `name="theme-color"`, `themeColor`.
- Template titles: `Vite + React`, `Vite + Vue`, `Create Next App`, `React App`, `SvelteKit`, `Nuxt`.

## Final verification

- [ ] `color-scheme` declared and consistent with the theme (light, dark or both).
- [ ] `accent-color` points to the brand color.
- [ ] `::selection` and `caret-color` use the brand color.
- [ ] Visible focus on every control, using the system's ring.
- [ ] Page and container scrollbars match the theme, light and dark.
- [ ] Checkbox: checked, indeterminate, disabled, hover, focus, invalid.
- [ ] Radio: checked, disabled, hover, focus.
- [ ] Select closed: custom chevron, padding, disabled, RTL if the project has it.
- [ ] Select open: `::picker(select)` popup, `option` hover/focus/checked and `option::checkmark` use the tokens; checked by opening it. Readable `option` fallback in dark mode.
- [ ] Special inputs used in the project (file, date, number, search, color, range, progress, details) covered.
- [ ] Autofill does not paint fields yellow/blue.
- [ ] Placeholder contrast ≥ 4.5:1 (it is text).
- [ ] No control disappears under `forced-colors: active`.
- [ ] `prefers-reduced-motion` disables transitions.
- [ ] Favicon (`.ico` + `.svg`), apple-touch-icon, manifest and `theme-color` wired and reachable (opening the path in a browser returns the file).
- [ ] Template icons and references removed.
- [ ] Project build and lint pass.
