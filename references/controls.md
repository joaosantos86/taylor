# Control recipes

Reference CSS using the tokens from [tokens.md](tokens.md). Fit it to the stack with [stacks.md](stacks.md). Apply only the controls the project uses.

General rule: start with the cheapest fix. `accent-color` handles checkbox, radio, range and progress in one line. Go to `appearance: none` only when the project needs a look `accent-color` cannot deliver (the design system's border, radius or size).

## 0. Global base

```css
:root {
  color-scheme: light;                 /* "light dark" if the theme follows the OS */
  accent-color: var(--taylor-accent);
}
.dark { color-scheme: dark; }          /* match the project's mechanism */

::selection {
  background: color-mix(in oklab, var(--taylor-accent) 28%, transparent);
  color: inherit;
}

input, textarea, [contenteditable] { caret-color: var(--taylor-accent); }

:where(a, button, input, select, textarea, summary, [tabindex]):focus { outline: none; }
:where(a, button, input, select, textarea, summary, [tabindex]):focus-visible {
  outline: var(--taylor-ring-width) solid var(--taylor-ring);
  outline-offset: var(--taylor-ring-offset);
}

* { -webkit-tap-highlight-color: transparent; }

::placeholder { color: var(--taylor-muted); opacity: 1; }

/* Autofill: Chrome's yellow/blue background */
input:-webkit-autofill,
input:-webkit-autofill:hover,
input:-webkit-autofill:focus,
textarea:-webkit-autofill,
select:-webkit-autofill {
  -webkit-text-fill-color: var(--taylor-text);
  -webkit-box-shadow: 0 0 0 1000px var(--taylor-surface) inset;
  caret-color: var(--taylor-accent);
  transition: background-color 9999s ease-out 0s;
}
```

Never remove the outline without putting `:focus-visible` in its place. If the project already has a focus ring (e.g. shadcn's `ring-2 ring-ring`), do not duplicate it: align native controls to it.

## 1. Checkbox

```css
input[type="checkbox"] {
  appearance: none;
  inline-size: 1.125rem; block-size: 1.125rem;
  margin: 0;
  flex: none;
  display: inline-grid; place-content: center;
  border: 1.5px solid var(--taylor-border);
  border-radius: min(var(--taylor-radius-sm), 6px);
  background: var(--taylor-surface);
  cursor: pointer;
  transition: background-color var(--taylor-duration) var(--taylor-ease),
              border-color var(--taylor-duration) var(--taylor-ease);
  vertical-align: middle;
}
input[type="checkbox"]::before {
  content: "";
  inline-size: 0.75rem; block-size: 0.75rem;
  background: var(--taylor-accent-contrast);
  clip-path: polygon(14% 44%, 0 65%, 50% 100%, 100% 16%, 80% 0%, 43% 62%);
  transform: scale(0);
  transition: transform var(--taylor-duration) var(--taylor-ease);
}
input[type="checkbox"]:hover:not(:disabled) { border-color: var(--taylor-accent); }
input[type="checkbox"]:checked,
input[type="checkbox"]:indeterminate {
  background: var(--taylor-accent);
  border-color: var(--taylor-accent);
}
input[type="checkbox"]:checked::before { transform: scale(1); }
input[type="checkbox"]:indeterminate::before {
  clip-path: inset(42% 10% 42% 10%);
  transform: scale(1);
}
input[type="checkbox"]:disabled { opacity: .5; cursor: not-allowed; }
input[type="checkbox"][aria-invalid="true"] { border-color: var(--destructive, #dc2626); }

@media (forced-colors: active) {
  input[type="checkbox"] { border-color: CanvasText; }
  input[type="checkbox"]:checked { background: Highlight; }
  input[type="checkbox"]::before { background: HighlightText; }
}
```

Keep the `<label>` connected (`for`/`id` or wrapping the input) so the click area grows.

## 2. Radio

Same as checkbox, with these differences:

```css
input[type="radio"] {
  appearance: none;
  inline-size: 1.125rem; block-size: 1.125rem;
  margin: 0; flex: none;
  display: inline-grid; place-content: center;
  border: 1.5px solid var(--taylor-border);
  border-radius: 50%;
  background: var(--taylor-surface);
  cursor: pointer;
  transition: border-color var(--taylor-duration) var(--taylor-ease);
}
input[type="radio"]::before {
  content: "";
  inline-size: .5rem; block-size: .5rem;
  border-radius: 50%;
  background: var(--taylor-accent);
  transform: scale(0);
  transition: transform var(--taylor-duration) var(--taylor-ease);
}
input[type="radio"]:hover:not(:disabled),
input[type="radio"]:checked { border-color: var(--taylor-accent); }
input[type="radio"]:checked::before { transform: scale(1); }
input[type="radio"]:disabled { opacity: .5; cursor: not-allowed; }
@media (forced-colors: active) {
  input[type="radio"]:checked::before { background: Highlight; }
}
```

## 3. Switch

Only if the project already has toggles. Use a real checkbox with `role="switch"`:

```html
<input type="checkbox" role="switch" />
```

```css
input[type="checkbox"][role="switch"] {
  appearance: none;
  inline-size: 2.25rem; block-size: 1.25rem;
  border-radius: 999px;
  border: none;
  background: color-mix(in oklab, var(--taylor-text) 22%, transparent);
  position: relative; cursor: pointer;
  display: inline-block;
  transition: background-color var(--taylor-duration) var(--taylor-ease);
}
input[type="checkbox"][role="switch"]::before {
  content: "";
  position: absolute; inset-block-start: 2px; inset-inline-start: 2px;
  inline-size: 1rem; block-size: 1rem;
  border-radius: 50%;
  background: #fff;
  clip-path: none;
  box-shadow: 0 1px 2px rgb(0 0 0 / .25);
  transform: none;
  transition: translate var(--taylor-duration) var(--taylor-ease);
}
input[type="checkbox"][role="switch"]:checked { background: var(--taylor-accent); }
input[type="checkbox"][role="switch"]:checked::before { translate: 1rem 0; }
[dir="rtl"] input[type="checkbox"][role="switch"]:checked::before { translate: -1rem 0; }
```

## 4. Select

```css
:root { --taylor-chevron: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%236b7280' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E"); }
/* Replace %236b7280 with the encoded --taylor-muted color (# becomes %23). Repeat in dark mode with the dark color. */

select {
  appearance: none;
  font: inherit;
  color: var(--taylor-text);
  background-color: var(--taylor-surface);
  border: 1px solid var(--taylor-border);
  border-radius: var(--taylor-radius);
  padding-block: .5rem;
  padding-inline: .75rem 2.25rem;
  min-block-size: 2.5rem;
  cursor: pointer;
  /* a data-URI SVG cannot inherit currentColor, so the color is written into the SVG token */
  background-image: var(--taylor-chevron);
  background-repeat: no-repeat;
  background-position: right .75rem center;
  background-size: 1rem;
}
[dir="rtl"] select { background-position: left .75rem center; padding-inline: 2.25rem .75rem; }
select:hover:not(:disabled) { border-color: color-mix(in oklab, var(--taylor-border), var(--taylor-text) 25%); }
select:disabled { opacity: .5; cursor: not-allowed; }
select[multiple], select[size]:not([size="1"]) {
  background-image: none; padding-inline-end: .75rem;
}
select option { background: var(--taylor-surface); color: var(--taylor-text); }

/* Required: the open list of options. Without this block the popup stays at browser default. Chromium 135+;
   Firefox and Safari draw the list with the OS and only take the option background/color above. */
@supports (appearance: base-select) {
  select, ::picker(select) { appearance: base-select; }
  select { background-image: none; }
  select::picker-icon {
    content: "";
    inline-size: 1rem; block-size: 1rem;
    background: var(--taylor-chevron) center / contain no-repeat;
    transition: rotate var(--taylor-duration) var(--taylor-ease);
  }
  select:open::picker-icon { rotate: 180deg; }
  ::picker(select) {
    border: 1px solid var(--taylor-border);
    border-radius: var(--taylor-radius);
    background: var(--taylor-surface);
    padding: .25rem;
    box-shadow: 0 8px 24px rgb(0 0 0 / .12);
  }
  select option { padding: .5rem .75rem; border-radius: var(--taylor-radius-sm); }
  select option:hover, select option:focus-visible {
    background: color-mix(in oklab, var(--taylor-accent) 12%, transparent);
  }
  select option:checked { font-weight: 600; }
  select option::checkmark { color: var(--taylor-accent); }
}
```

If the project uses a library Select (Radix/shadcn, Headless UI, MUI), style that component; do not touch the hidden `<select>` it renders underneath.

## 5. Text fields

```css
:where(input:not([type="checkbox"], [type="radio"], [type="range"], [type="color"], [type="file"], [type="submit"], [type="button"], [type="reset"], [type="image"], [type="hidden"]), textarea) {
  font: inherit;
  color: var(--taylor-text);
  background: var(--taylor-surface);
  border: 1px solid var(--taylor-border);
  border-radius: var(--taylor-radius);
}
```

Apply this block only if the project's inputs are raw. If they already have styling classes, do not override them.

### Number: spin buttons

```css
input[type="number"] { -moz-appearance: textfield; appearance: textfield; }
input[type="number"]::-webkit-inner-spin-button,
input[type="number"]::-webkit-outer-spin-button { -webkit-appearance: none; margin: 0; }
```

Remove the spinners only if the project does not rely on them (e.g. a quantity field with its own +/- buttons). Otherwise leave them.

### Search: native clear button

```css
input[type="search"]::-webkit-search-cancel-button {
  -webkit-appearance: none;
  inline-size: 1rem; block-size: 1rem;
  background: var(--taylor-muted);
  mask: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2.5' stroke-linecap='round'%3E%3Cpath d='M18 6 6 18M6 6l12 12'/%3E%3C/svg%3E") center / contain no-repeat;
  cursor: pointer;
}
input[type="search"]::-webkit-search-decoration { -webkit-appearance: none; }
```

### Date / time

```css
input[type="date"], input[type="time"], input[type="datetime-local"], input[type="month"], input[type="week"] {
  font: inherit; min-block-size: 2.5rem;
}
::-webkit-calendar-picker-indicator {
  cursor: pointer;
  opacity: .6;
  border-radius: var(--taylor-radius-sm);
}
::-webkit-calendar-picker-indicator:hover { opacity: 1; }
.dark ::-webkit-calendar-picker-indicator { filter: invert(1); } /* only if color-scheme does not fix it */
```

The calendar popup itself cannot be styled; `color-scheme` is what makes it dark.

### File

```css
input[type="file"] { font: inherit; color: var(--taylor-muted); }
input[type="file"]::file-selector-button {
  font: inherit;
  margin-inline-end: .75rem;
  padding: .375rem .875rem;
  border: 1px solid var(--taylor-border);
  border-radius: var(--taylor-radius);
  background: var(--taylor-surface);
  color: var(--taylor-text);
  cursor: pointer;
  transition: background-color var(--taylor-duration) var(--taylor-ease);
}
input[type="file"]::file-selector-button:hover {
  background: color-mix(in oklab, var(--taylor-text) 6%, var(--taylor-surface));
}
```

### Color

```css
input[type="color"] {
  appearance: none; padding: 0; border: 1px solid var(--taylor-border);
  inline-size: 2.5rem; block-size: 2.5rem;
  border-radius: var(--taylor-radius); background: none; cursor: pointer;
}
input[type="color"]::-webkit-color-swatch-wrapper { padding: 3px; }
input[type="color"]::-webkit-color-swatch { border: none; border-radius: var(--taylor-radius-sm); }
input[type="color"]::-moz-color-swatch { border: none; border-radius: var(--taylor-radius-sm); }
```

### Textarea

```css
textarea {
  resize: vertical;               /* never horizontal: breaks layout */
  min-block-size: 5rem;
  field-sizing: content;          /* grows with content (Chromium); ignored elsewhere */
  max-block-size: 20rem;
}
```

## 6. Range

```css
input[type="range"] {
  appearance: none; background: transparent;
  inline-size: 100%; block-size: 1.25rem; cursor: pointer;
  --taylor-range-track: color-mix(in oklab, var(--taylor-text) 15%, transparent);
}
input[type="range"]::-webkit-slider-runnable-track {
  block-size: .375rem; border-radius: 999px; background: var(--taylor-range-track);
}
input[type="range"]::-moz-range-track {
  block-size: .375rem; border-radius: 999px; background: var(--taylor-range-track);
}
input[type="range"]::-moz-range-progress {
  block-size: .375rem; border-radius: 999px; background: var(--taylor-accent);
}
input[type="range"]::-webkit-slider-thumb {
  appearance: none;
  inline-size: 1.125rem; block-size: 1.125rem; border-radius: 50%;
  margin-block-start: calc((.375rem - 1.125rem) / 2);
  background: var(--taylor-surface);
  border: 2px solid var(--taylor-accent);
  box-shadow: 0 1px 2px rgb(0 0 0 / .2);
}
input[type="range"]::-moz-range-thumb {
  inline-size: 1.125rem; block-size: 1.125rem; border-radius: 50%;
  background: var(--taylor-surface); border: 2px solid var(--taylor-accent);
}
input[type="range"]:focus-visible { outline: none; }
input[type="range"]:focus-visible::-webkit-slider-thumb { outline: var(--taylor-ring-width) solid var(--taylor-ring); outline-offset: 2px; }
input[type="range"]:focus-visible::-moz-range-thumb { outline: var(--taylor-ring-width) solid var(--taylor-ring); outline-offset: 2px; }
```

A filled track up to the thumb in WebKit needs JS: update `--taylor-range-pct` on the `input` and use
`background: linear-gradient(to right, var(--taylor-accent) var(--taylor-range-pct), var(--taylor-range-track) 0)` on the track.

## 7. Progress and meter

```css
progress, meter {
  appearance: none; border: none;
  inline-size: 100%; block-size: .5rem;
  border-radius: 999px; overflow: hidden;
  background: color-mix(in oklab, var(--taylor-text) 12%, transparent);
}
progress::-webkit-progress-bar { background: transparent; }
progress::-webkit-progress-value { background: var(--taylor-accent); border-radius: 999px; transition: inline-size var(--taylor-duration) var(--taylor-ease); }
progress::-moz-progress-bar { background: var(--taylor-accent); border-radius: 999px; }
meter::-webkit-meter-bar { background: transparent; border: none; }
meter::-webkit-meter-optimum-value { background: var(--success, #16a34a); }
meter::-webkit-meter-suboptimum-value { background: var(--warning, #d97706); }
meter::-webkit-meter-even-less-good-value { background: var(--destructive, #dc2626); }
```

## 8. Details / summary

```css
summary { cursor: pointer; list-style: none; display: flex; align-items: center; gap: .5rem; }
summary::-webkit-details-marker { display: none; }
summary::marker { content: ""; }
summary::after {
  content: ""; margin-inline-start: auto;
  inline-size: 1rem; block-size: 1rem;
  background: var(--taylor-muted);
  mask: var(--taylor-chevron) center / contain no-repeat;
  transition: rotate var(--taylor-duration) var(--taylor-ease);
}
details[open] > summary::after { rotate: 180deg; }

/* open animation (Chromium 131+), ignored elsewhere */
@supports (interpolate-size: allow-keywords) {
  :root { interpolate-size: allow-keywords; }
  details::details-content {
    block-size: 0; overflow: clip;
    transition: block-size var(--taylor-duration) var(--taylor-ease), content-visibility var(--taylor-duration) allow-discrete;
  }
  details[open]::details-content { block-size: auto; }
}
```

## 9. Reduced motion

Always close the layer with:

```css
@media (prefers-reduced-motion: reduce) {
  :where(input, select, textarea, summary, progress, details),
  :where(input, select, textarea, summary, progress, details)::before,
  :where(input, select, textarea, summary, progress, details)::after {
    transition: none !important;
  }
}
```
