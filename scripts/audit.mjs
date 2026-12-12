#!/usr/bin/env node
// Taylor audit: detects the stack, native controls in use, what is already
// customized, template icons and token sources. No dependencies.
//
// Usage: node audit.mjs [project-root] [--json]

import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const asJson = args.includes('--json');
const root = path.resolve(args.find((a) => !a.startsWith('--')) ?? '.');

const IGNORE_DIRS = new Set([
  'node_modules', '.git', 'dist', 'build', 'out', '.next', '.nuxt', '.output',
  '.svelte-kit', '.angular', '.astro', '.vercel', '.turbo', '.cache', 'coverage',
  'vendor', 'target', 'bin', 'obj', '.venv', 'venv', '__pycache__', 'storybook-static',
]);
const CODE_EXT = new Set([
  '.html', '.htm', '.jsx', '.tsx', '.js', '.ts', '.mjs', '.cjs', '.vue', '.svelte',
  '.astro', '.css', '.scss', '.sass', '.less', '.styl', '.erb', '.blade.php', '.php',
  '.jinja', '.j2', '.njk', '.hbs', '.cshtml', '.razor', '.twig', '.liquid', '.mdx',
]);
const STYLE_EXT = new Set(['.css', '.scss', '.sass', '.less', '.styl']);
const ICON_NAMES = /^(favicon\.(ico|svg|png)|icon\.(svg|png|ico)|icon-\d+.*\.png|icon-maskable.*\.png|apple-(touch-)?icon.*\.png|android-chrome.*\.png|manifest\.json|site\.webmanifest|manifest\.webmanifest|manifest\.(ts|js))$/i;
const TEMPLATE_ICONS = /^(vite\.svg|react\.svg|logo192\.png|logo512\.png|next\.svg|vercel\.svg|nuxt\.svg|svelte\.svg|angular\.svg|astro\.svg|tauri\.svg|electron\.svg|window\.svg|globe\.svg|file\.svg)$/i;
const MAX_FILE = 1_000_000;

function ext(file) {
  if (file.endsWith('.blade.php')) return '.blade.php';
  return path.extname(file).toLowerCase();
}

function walk(dir, out = []) {
  let entries;
  try { entries = fs.readdirSync(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    if (e.isDirectory() && e.name.startsWith('.') && e.name !== '.storybook') continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (!IGNORE_DIRS.has(e.name)) walk(full, out);
    } else {
      out.push(full);
    }
  }
  return out;
}

const rel = (f) => path.relative(root, f).split(path.sep).join('/');

const files = walk(root);
const codeFiles = files.filter((f) => CODE_EXT.has(ext(f)));

// ---------- stack ----------
function readJson(f) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } }

const pkgFiles = files.filter((f) => path.basename(f) === 'package.json');
const deps = {};
for (const p of pkgFiles) {
  const j = readJson(p);
  if (!j) continue;
  Object.assign(deps, j.dependencies, j.devDependencies, j.peerDependencies);
}
const has = (name) => Object.prototype.hasOwnProperty.call(deps, name);
const hasPrefix = (prefix) => Object.keys(deps).some((d) => d.startsWith(prefix));
const fileExists = (re) => files.some((f) => re.test(rel(f)));

const stack = [];
const add = (cond, label) => { if (cond) stack.push(label); };
add(has('next'), 'Next.js' + (fileExists(/(^|\/)app\/layout\.(t|j)sx?$/) ? ' (App Router)' : fileExists(/(^|\/)pages\/_app\./) ? ' (Pages Router)' : ''));
add(has('@remix-run/react') || (has('react-router') && fileExists(/app\/root\.(t|j)sx$/)), 'Remix / React Router');
add(has('gatsby'), 'Gatsby');
add(has('react') && !has('next') && !has('gatsby'), 'React');
add(has('nuxt'), 'Nuxt');
add(has('vue') && !has('nuxt'), 'Vue');
add(has('@sveltejs/kit'), 'SvelteKit');
add(has('svelte') && !has('@sveltejs/kit'), 'Svelte');
add(has('@angular/core'), 'Angular');
add(has('astro'), 'Astro');
add(has('solid-js'), 'Solid');
add(has('vite'), 'Vite');
add(has('electron'), 'Electron');
add(has('@tauri-apps/api') || fileExists(/src-tauri\//), 'Tauri');
add(has('@ionic/react') || has('@ionic/vue') || has('@ionic/angular'), 'Ionic');

const twMajor = deps.tailwindcss ? (String(deps.tailwindcss).match(/\d+/)?.[0] ?? '') : null;
add(twMajor !== null, `Tailwind ${twMajor === '3' ? 'v3' : twMajor ? `v${twMajor}` : ''}`.trim());
add(has('@tailwindcss/forms'), '@tailwindcss/forms');
add(has('tailwind-scrollbar'), 'tailwind-scrollbar');
add(fileExists(/(^|\/)components\.json$/) && hasPrefix('@radix-ui/'), 'shadcn/ui');
add(hasPrefix('@radix-ui/') && !fileExists(/(^|\/)components\.json$/), 'Radix UI');
add(has('@mui/material'), 'MUI');
add(has('@chakra-ui/react'), 'Chakra UI');
add(has('@mantine/core'), 'Mantine');
add(has('antd'), 'Ant Design');
add(has('@headlessui/react') || has('@headlessui/vue'), 'Headless UI');
add(has('react-aria-components'), 'React Aria');
add(has('vuetify'), 'Vuetify');
add(has('primevue') || has('primereact'), 'PrimeVue/PrimeReact');
add(has('@nuxt/ui'), 'Nuxt UI');
add(has('@angular/material'), 'Angular Material');
add(has('bootstrap'), 'Bootstrap');
add(has('bits-ui'), 'bits-ui');
add(has('styled-components'), 'styled-components');
add(has('@emotion/react'), 'Emotion');
add(has('sass') || has('node-sass'), 'Sass');
add(has('overlayscrollbars') || has('simplebar') || has('simplebar-react') || has('@radix-ui/react-scroll-area'), 'custom scroll library');
add(has('sharp'), 'sharp (PNG/ICO generation available)');

add(fileExists(/(^|\/)manage\.py$/), 'Django');
add(fileExists(/(^|\/)Gemfile$/), 'Ruby (Rails)');
add(fileExists(/(^|\/)composer\.json$/), 'PHP (Laravel/other)');
add(fileExists(/\.csproj$/), '.NET');
add(!pkgFiles.length && codeFiles.some((f) => ['.html', '.htm'].includes(ext(f))), 'HTML/CSS');

// ---------- scan ----------
const CONTROLS = {
  'select': [/<select[\s>]/i, /<Select[\s>]/, /<v-select/, /<mat-select/, /<ion-select/],
  'checkbox': [/type=\{?["']checkbox/i, /<Checkbox[\s>/]/, /<v-checkbox/, /<mat-checkbox/],
  'radio': [/type=\{?["']radio/i, /<RadioGroup/, /<Radio[\s>/]/, /<mat-radio/],
  'switch': [/role=["']switch/, /<Switch[\s>/]/, /<v-switch/, /<mat-slide-toggle/],
  'range': [/type=\{?["']range/i, /<Slider[\s>/]/, /<mat-slider/],
  'file': [/type=\{?["']file/i],
  'date/time': [/type=\{?["'](date|time|datetime-local|month|week)["']/i],
  'number': [/type=\{?["']number/i],
  'search': [/type=\{?["']search/i],
  'color': [/type=\{?["']color/i],
  'textarea': [/<textarea[\s>]/i, /<Textarea[\s>/]/],
  'progress/meter': [/<progress[\s>]/i, /<meter[\s>]/i, /<Progress[\s>/]/],
  'details/summary': [/<details[\s>]/i, /<summary[\s>]/i],
  'inner scroll': [/overflow(-[xy])?-(auto|scroll)\b/, /overflow(-[xy])?\s*:\s*(auto|scroll)/],
};

const STYLED = {
  'accent-color': [/accent-color\s*:/, /\baccent-(\[|[a-z]+-\d|primary|brand)/],
  'appearance none': [/appearance\s*:\s*none/, /\bappearance-none\b/],
  'select base-select': [/base-select/],
  'select picker (open list)': [/::picker\(select\)/],
  'select arrow': [/<select[^>]*\bappearance-none\b/, /::picker-icon/, /\bform-select\b/],
  'scrollbar (webkit)': [/::-webkit-scrollbar/],
  'scrollbar (standard)': [/scrollbar-color\s*:/, /scrollbar-width\s*:/],
  'scrollbar-gutter': [/scrollbar-gutter/],
  '::selection': [/::selection/, /\bselection:/],
  'caret-color': [/caret-color\s*:/, /\bcaret-(\[|[a-z]+-\d|primary)/],
  ':focus-visible': [/:focus-visible/, /\bfocus-visible:/],
  'color-scheme': [/color-scheme/, /\bscheme-(dark|light|normal)/, /colorScheme/],
  'tap-highlight': [/-webkit-tap-highlight-color/],
  '::placeholder': [/::placeholder/, /\bplaceholder:/],
  'autofill': [/-webkit-autofill/, /\bautofill:/],
  '::file-selector-button': [/::file-selector-button/, /::-webkit-file-upload-button/, /\bfile:/],
  'summary marker': [/::-webkit-details-marker/, /summary::marker/],
  'number spin buttons': [/::-webkit-(inner|outer)-spin-button/],
  'calendar picker': [/::-webkit-calendar-picker-indicator/],
  'range thumb': [/::-webkit-slider-thumb/, /::-moz-range-thumb/],
  'progress value': [/::-webkit-progress-value/, /::-moz-progress-bar/],
  'forced-colors': [/forced-colors/],
  'prefers-reduced-motion': [/prefers-reduced-motion/, /\bmotion-(safe|reduce):/],
};

const HEAD = {
  'link rel=icon': [/rel=["'](shortcut )?icon["']/, /\bicons\s*:\s*\{/],
  'apple-touch-icon': [/apple-touch-icon/],
  'link rel=manifest': [/rel=["']manifest["']/],
  'theme-color': [/name=["']theme-color["']/, /themeColor/, /theme_color/],
  'meta color-scheme': [/name=["']color-scheme["']/, /colorScheme\s*:/],
};
const TEMPLATE_TITLES = [/Vite \+ (React|Vue|Svelte|TS|Preact|Lit)/, /Create Next App/, /React App<\/title>/, /<title>Vite App<\/title>/, /<title>SvelteKit/, /<title>Astro<\/title>/];
const TEMPLATE_ICON_REFS = /(href|src)=\{?["'][^"']*(vite\.svg|react\.svg|logo192\.png|next\.svg|vercel\.svg)["']/;

const nativeSelects = [];
const found = Object.fromEntries(Object.keys(CONTROLS).map((k) => [k, []]));
const styled = Object.fromEntries(Object.keys(STYLED).map((k) => [k, []]));
const head = Object.fromEntries(Object.keys(HEAD).map((k) => [k, []]));
const templateTitles = [];
const templateIconRefs = [];
const tokenSources = [];
const globalCssCandidates = [];
const darkMode = new Set();

for (const f of codeFiles) {
  let text;
  try {
    if (fs.statSync(f).size > MAX_FILE) continue;
    text = fs.readFileSync(f, 'utf8');
  } catch { continue; }
  const lines = text.split(/\r?\n/);
  const r = rel(f);
  const e = ext(f);

  lines.forEach((line, i) => {
    const loc = `${r}:${i + 1}`;
    for (const [k, res] of Object.entries(CONTROLS)) if (res.some((re) => re.test(line))) found[k].push(loc);
    if (/<select[\s>]/.test(line)) nativeSelects.push(loc);
    for (const [k, res] of Object.entries(STYLED)) if (res.some((re) => re.test(line))) styled[k].push(loc);
    for (const [k, res] of Object.entries(HEAD)) if (res.some((re) => re.test(line))) head[k].push(loc);
    if (TEMPLATE_TITLES.some((re) => re.test(line))) templateTitles.push(loc);
    if (TEMPLATE_ICON_REFS.test(line)) templateIconRefs.push(`${loc}  ${line.trim().slice(0, 120)}`);
  });

  if (STYLE_EXT.has(e)) {
    // a select rule with appearance:none usually spans several lines, so match the whole file
    const selRule = text.match(/(^|[\s,}])select\b[^{};]*\{[^}]*appearance\s*:\s*none/m);
    if (selRule) styled['select arrow'].push(`${r}:${text.slice(0, selRule.index).split(/\r?\n/).length}`);
    const vars = (text.match(/--[\w-]+\s*:/g) || []).length;
    const theme = /@theme\b/.test(text);
    const base = /@import\s+["']tailwindcss["']|@tailwind\s+base|^\s*(html|body|:root)\s*[,{]/m.test(text);
    if (vars >= 5 || theme) tokenSources.push(`${r} (${vars} variables${theme ? ', @theme' : ''})`);
    if (base) globalCssCandidates.push(r);
    if (/\.dark\b/.test(text)) darkMode.add('.dark class');
    if (/\[data-theme/.test(text)) darkMode.add('[data-theme] attribute');
    if (/prefers-color-scheme:\s*dark/.test(text)) darkMode.add('prefers-color-scheme media query');
    if (/@custom-variant\s+dark/.test(text)) darkMode.add('Tailwind @custom-variant dark');
  }
  if (/tailwind\.config\.(js|ts|cjs|mjs)$/.test(r)) {
    tokenSources.push(`${r} (Tailwind config)`);
    if (/darkMode\s*:\s*\[?\s*["'](class|selector)/.test(text)) darkMode.add('Tailwind darkMode class');
  }
  if (!STYLE_EXT.has(e) && /createTheme|extendTheme|createSystem|createVuetify|definePreset|ConfigProvider/.test(text)) {
    tokenSources.push(`${r} (library theme)`);
  }
  if (/from ["']next-themes["']|useColorMode|useDark\(/.test(text)) darkMode.add('JS toggle (next-themes / color mode)');
}

const iconFiles = files.map(rel).filter((r) => ICON_NAMES.test(path.basename(r)));
const templateIcons = files.map(rel).filter((r) => TEMPLATE_ICONS.test(path.basename(r)));
const nextAppFavicon = files.map(rel).find((r) => /(^|\/)app\/favicon\.ico$/.test(r));

// ---------- gaps ----------
const used = (k) => found[k].length > 0;
const isStyled = (k) => styled[k].length > 0;
const anyControl = Object.entries(found).some(([k, v]) => k !== 'inner scroll' && v.length);
const gaps = [];
const gap = (cond, msg) => { if (cond) gaps.push(msg); };

gap(!isStyled('color-scheme'), 'color-scheme not declared (native controls and scrollbars ignore the theme).');
gap(!isStyled('accent-color') && (used('checkbox') || used('radio') || used('range') || used('progress/meter')), 'No accent-color: checkbox/radio/range/progress use the browser blue.');
gap(!isStyled('scrollbar (webkit)') && !isStyled('scrollbar (standard)') && !stack.includes('custom scroll library'), 'Scrollbars not customized.');
gap(isStyled('scrollbar (webkit)') !== isStyled('scrollbar (standard)'), 'Scrollbar customized with only one API (webkit or standard): add the other.');
gap(!isStyled('::selection'), 'Default ::selection (system blue).');
gap(!isStyled('caret-color'), 'Default caret-color.');
gap(!isStyled(':focus-visible'), 'No :focus-visible: generic or removed focus ring.');
gap(!isStyled('tap-highlight'), 'Default -webkit-tap-highlight-color (gray flash on mobile tap).');
gap(nativeSelects.length > 0 && !isStyled('select arrow') && !isStyled('select base-select'), 'Closed <select> uses the system arrow and look.');
gap(nativeSelects.length > 0 && !isStyled('select picker (open list)'), `Open <select> list (options popup) still at browser default: add appearance: base-select with ::picker(select) and option styles (${nativeSelects.length} native select${nativeSelects.length > 1 ? 's' : ''}).`);
gap(used('checkbox') && !isStyled('appearance none') && !isStyled('accent-color'), 'Unstyled native checkbox.');
gap(used('file') && !isStyled('::file-selector-button'), 'File input with default "Choose file" button.');
gap(used('number') && !isStyled('number spin buttons'), 'Number input with native spinners (review).');
gap(used('date/time') && !isStyled('calendar picker') && !isStyled('color-scheme'), 'Date/time input with default calendar icon.');
gap(used('range') && !isStyled('range thumb'), 'Range with default track/thumb.');
gap(used('progress/meter') && !isStyled('progress value'), 'Default progress/meter.');
gap(used('details/summary') && !isStyled('summary marker'), 'summary with default triangle marker.');
gap(anyControl && !isStyled('autofill'), 'Autofill not handled (Chrome yellow/blue background).');
gap(anyControl && !isStyled('::placeholder'), '::placeholder color not set.');
gap(isStyled('appearance none') && !isStyled('forced-colors'), 'Controls with appearance:none but no forced-colors rule.');
gap(!isStyled('prefers-reduced-motion'), 'No prefers-reduced-motion handling.');
gap(!iconFiles.some((r) => /(favicon\.(ico|svg|png)|icon\.(svg|png|ico))$/.test(r)), 'No custom favicon found.');
gap(templateIcons.length > 0, `Template icons present: ${templateIcons.join(', ')}`);
gap(templateIconRefs.length > 0, 'References to template icons in head/code.');
gap(!!nextAppFavicon, `Check whether ${nextAppFavicon} is the create-next-app default favicon.`);
gap(!iconFiles.some((r) => /apple-(touch-)?icon/.test(r)), 'No apple-touch-icon.');
gap(!iconFiles.some((r) => /manifest/.test(r)) && !head['link rel=manifest'].length, 'No web manifest.');
gap(!head['theme-color'].length, 'No theme-color (mobile browser bar).');
gap(templateTitles.length > 0, `Template <title>: ${templateTitles.join(', ')}`);

const report = {
  root,
  stack: stack.length ? stack : ['not identified'],
  globalCss: [...new Set(globalCssCandidates)],
  tokenSources: [...new Set(tokenSources)],
  darkMode: darkMode.size ? [...darkMode] : ['not detected'],
  controls: Object.fromEntries(Object.entries(found).filter(([, v]) => v.length)),
  styled: Object.fromEntries(Object.entries(styled).filter(([, v]) => v.length)),
  head: Object.fromEntries(Object.entries(head).filter(([, v]) => v.length)),
  iconFiles,
  templateIcons,
  templateIconRefs,
  gaps,
};

if (asJson) {
  console.log(JSON.stringify(report, null, 2));
  process.exit(0);
}

const list = (arr, n = 6) => arr.slice(0, n).join(', ') + (arr.length > n ? ` … (+${arr.length - n})` : '');
const out = [];
out.push(`# Taylor audit — ${root}`, '');
out.push(`Stack: ${report.stack.join(', ')}`);
out.push(`Global CSS (candidates): ${report.globalCss.length ? report.globalCss.join(', ') : 'none found'}`);
out.push(`Token sources: ${report.tokenSources.length ? report.tokenSources.join('; ') : 'none — derive or ask the user'}`);
out.push(`Dark mode: ${report.darkMode.join(', ')}`, '');
out.push('## Controls in use');
const ctrl = Object.entries(report.controls);
if (!ctrl.length) out.push('- no native controls found');
for (const [k, v] of ctrl) out.push(`- ${k} (${v.length}): ${list(v)}`);
out.push('', '## Already customized');
const st = Object.entries(report.styled);
if (!st.length) out.push('- nothing');
for (const [k, v] of st) out.push(`- ${k}: ${list(v, 3)}`);
out.push('', '## Head and icons');
for (const [k, v] of Object.entries(report.head)) out.push(`- ${k}: ${list(v, 3)}`);
out.push(`- icon files: ${iconFiles.length ? list(iconFiles, 10) : 'none'}`);
for (const x of templateIconRefs) out.push(`- template ref: ${x}`);
out.push('', '## Missing');
if (!gaps.length) out.push('- nothing: all covered');
for (const g of gaps) out.push(`- [ ] ${g}`);
console.log(out.join('\n'));
