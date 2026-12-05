# Scrollbars

The default scrollbar is the detail that most gives away autopilot UI: a thick light bar on a dark theme, or the gray Windows bar inside a rounded card.

## Default recipe

Use both APIs. `scrollbar-color`/`scrollbar-width` is the standard (Firefox, Chromium 121+). `::-webkit-scrollbar` covers Safari and older Chromium. In Chromium 121+, if `scrollbar-color` or `scrollbar-width` is set on an element, the `::-webkit-scrollbar` pseudo-elements are **ignored** for it. So the standard block goes inside `@supports not selector(::-webkit-scrollbar)`:

```css
/* Firefox and any browser without ::-webkit-scrollbar */
@supports not selector(::-webkit-scrollbar) {
  html, .taylor-scroll {
    scrollbar-width: thin;
    scrollbar-color: var(--taylor-scrollbar-thumb) var(--taylor-scrollbar-track);
  }
}

/* Chromium and Safari */
::-webkit-scrollbar {
  width: var(--taylor-scrollbar-size);
  height: var(--taylor-scrollbar-size);
}
::-webkit-scrollbar-track { background: var(--taylor-scrollbar-track); }
::-webkit-scrollbar-thumb {
  background-color: var(--taylor-scrollbar-thumb);
  border-radius: 999px;
  border: 2px solid transparent;
  background-clip: padding-box;          /* breathing room around the thumb */
}
::-webkit-scrollbar-thumb:hover { background-color: var(--taylor-scrollbar-thumb-hover); }
::-webkit-scrollbar-corner { background: transparent; }
::-webkit-scrollbar-button { display: none; }
```

Good values: `--taylor-scrollbar-size: 10px` for the page, `8px` for inner containers. Thumb at 25–30% of text color in light mode, 35–40% in dark.

## Dark mode

```css
.dark {
  color-scheme: dark;
  --taylor-scrollbar-thumb: color-mix(in oklab, var(--taylor-text) 38%, transparent);
  --taylor-scrollbar-thumb-hover: color-mix(in oklab, var(--taylor-text) 55%, transparent);
}
```

`color-scheme: dark` alone already makes native scrollbars dark in every browser. If the project has a dark theme but never declared `color-scheme`, that is fix number one.

## Scrollable containers

Search for `overflow: auto|scroll`, `overflow-y-auto`, `overflow-x-auto`, `overflow-auto` (Tailwind) and virtual lists. For each one:

- **Sidebar, modal, dropdown, table**: thin scrollbar (`8px`), transparent track.
- **Horizontal list of cards/chips**: consider hiding the bar while keeping scroll, but only if there is another visual cue (edge fade, arrows):

  ```css
  .taylor-scroll-hidden { scrollbar-width: none; }
  .taylor-scroll-hidden::-webkit-scrollbar { display: none; }
  ```

  Never hide the page scrollbar or the scrollbar of long vertical content.

- **Container inside a rounded card**: add `padding-inline-end` or keep the transparent thumb border so the bar does not touch the radius.

## Behaviors that come with it

```css
html { scrollbar-gutter: stable; }                       /* no layout jump when a modal locks scroll */
.modal-body, .drawer { overscroll-behavior: contain; }   /* scroll does not leak to the page */
@media (prefers-reduced-motion: no-preference) {
  html { scroll-behavior: smooth; }                      /* only if the project uses in-page anchors */
}
:target { scroll-margin-block-start: var(--header-height, 4rem); } /* if there is a fixed header */
```

Use `scrollbar-gutter: stable` only if it does not break a full-bleed layout; check.

## Limitations to mention in the report

- iOS Safari and macOS with "show scroll bars: automatically" use overlay scrollbars; customization shows little or not at all.
- Firefox accepts no radius or pixel width: only `auto | thin | none` and the two colors.
- Custom scroll libraries (OverlayScrollbars, SimpleBar, Radix ScrollArea) have their own API: style through it and do not apply the CSS above inside them.
