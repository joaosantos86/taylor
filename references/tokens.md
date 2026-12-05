# Tokens: taking the project's measurements

Taylor dresses controls with what the project already has. This page says where to look for each measurement and how to build the Taylor token layer.

## Where tokens live, per stack

| Stack | Where to look |
|---|---|
| Plain CSS / SCSS | `:root { --... }` in the global CSS; files like `_variables.scss`, `tokens.css`, `theme.css` |
| Tailwind v4 | `@theme { --color-... }` block in the entry CSS (`@import "tailwindcss"`) |
| Tailwind v3 | `tailwind.config.{js,ts,cjs,mjs}` → `theme.extend.colors`, `borderRadius`, `fontFamily` |
| shadcn/ui | `:root` and `.dark` in `globals.css`/`index.css`: `--primary`, `--primary-foreground`, `--background`, `--input`, `--border`, `--ring`, `--radius`, `--muted-foreground` |
| MUI | `createTheme({ palette, shape.borderRadius, typography })` |
| Chakra | `extendTheme` / `createSystem` → `tokens`, `semanticTokens` |
| Vuetify | `createVuetify({ theme: { themes: { light, dark } } })` |
| PrimeVue / PrimeReact | preset (`definePreset`) or `--p-primary-color` variables |
| Angular Material | `mat.theme(...)` / `mat.define-theme` in `styles.scss`, `--mat-sys-*` variables |
| Bootstrap | `$primary`, `$border-radius`, `$input-*` in SCSS, or `--bs-*` |
| None of the above | Colors repeated across components: primary button, links, input borders. Count occurrences and use the most frequent. |

## Taylor token map

Create these variables, or map them to existing ones. If the project already has an equivalent, **point to it** instead of copying the value.

```css
:root {
  --taylor-accent: var(--primary, #0f766e);          /* brand color */
  --taylor-accent-contrast: var(--primary-foreground, #fff);
  --taylor-surface: var(--background, #fff);         /* field background */
  --taylor-text: var(--foreground, #111);
  --taylor-muted: var(--muted-foreground, #6b7280);  /* placeholder, secondary icons */
  --taylor-border: var(--input, color-mix(in oklab, var(--taylor-text) 22%, transparent));
  --taylor-ring: var(--ring, var(--taylor-accent));
  --taylor-radius: var(--radius, 6px);
  --taylor-radius-sm: calc(var(--taylor-radius) * 0.5);
  --taylor-ring-width: 2px;
  --taylor-ring-offset: 2px;
  --taylor-duration: 150ms;
  --taylor-ease: cubic-bezier(.2, 0, 0, 1);
  --taylor-scrollbar-size: 10px;
  --taylor-scrollbar-thumb: color-mix(in oklab, var(--taylor-text) 28%, transparent);
  --taylor-scrollbar-thumb-hover: color-mix(in oklab, var(--taylor-text) 45%, transparent);
  --taylor-scrollbar-track: transparent;
}
```

The fallbacks above are examples only: replace them with the project's real values. If the project uses other names (`--brand`, `--color-primary`, `$primary`), use those names.

### Watch the color format

Older shadcn stores bare HSL channels: `--primary: 222 47% 11%`. In that case use `hsl(var(--primary))`. Newer shadcn uses full `oklch(...)` values, so `var(--primary)` is enough. Check before referencing.

## Dark mode

Find the mechanism and repeat only the tokens that change:

```css
/* class */       .dark { ... }
/* attribute */   [data-theme="dark"] { ... }
/* system */      @media (prefers-color-scheme: dark) { :root { ... } }
```

Typical dark adjustments: `--taylor-scrollbar-thumb` with more opacity (35–40%), `--taylor-border` slightly lighter, and `color-scheme: dark` in the same selector (this darkens every native part you did not style: select popup, date calendar, leftover scrollbars).

## Deriving what is missing

- **Field border**: `color-mix(in oklab, var(--taylor-text) 20–25%, var(--taylor-surface))`. Check ≥ 3:1 contrast against the background; raise the percentage if it fails.
- **Contrast on accent**: compute luminance; if the accent is light (yellow, light cyan), use dark text.
- **Radius**: use the radius of existing buttons. Checkboxes get about 1/3 of the input radius (max 6px); radios are always circles.
- **Duration**: copy the duration of existing hovers; if none, 150ms.

Note every derived (not found) token in the report.
