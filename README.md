# Taylor

A Claude Code skill that tailors the parts of a UI that AI leaves at browser defaults: select, checkbox, radio, switch, range, file/date/number/search/color inputs, textarea, progress, details/summary, scrollbars, text selection, caret, focus ring, autofill, placeholder, favicon, app icons, web manifest and theme-color.

Taylor detects the project's stack and reuses its existing design tokens. It never invents a style and never replaces native controls with `div` imitations.

The helper scripts need Node.js 18+ (optional).

## Use

In Claude Code, inside your project:

```
/taylor
```

or ask in plain words: "run Taylor on this app", "style the native selects and scrollbars", "replace the Vite favicon".

## Layout

```
SKILL.md                  workflow and rules
references/tokens.md      reading the project's design tokens
references/controls.md    recipes for every native control
references/scrollbar.md   scrollbar recipes and limits
references/browser-chrome.md  favicon, app icons, manifest, theme-color
references/stacks.md      where the layer goes in each stack
references/checklist.md   audit patterns and final verification
scripts/audit.mjs         stack + controls + gaps report (no deps)
scripts/favicon.mjs       icon.svg, manifest, ICO/PNGs (PNG/ICO need sharp)
```

## Helper scripts

```bash
node scripts/audit.mjs path/to/project            # human-readable report
node scripts/audit.mjs path/to/project --json     # JSON

node scripts/favicon.mjs --out path/to/project/public --text "A" --bg "#0f766e" --name "Acme"
node scripts/favicon.mjs --out path/to/project/public --from logo.svg --bg "#0f766e"
```

## License

MIT. See [LICENSE](LICENSE).
