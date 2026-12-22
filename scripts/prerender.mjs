/*
  Пререндер: кожна сторінка стає готовим HTML-файлом.
  Запускається після двох збирань (див. "build" у package.json):
    dist/          клієнтське збирання (index.html = шаблон, assets/)
    dist-ssr/      серверне збирання (entry-server.js)
  Пише:
    dist/index.html, dist/ru/index.html, dist/<slug>/index.html, dist/ru/<slug>/index.html,
    dist/404.html, dist/sitemap.xml, dist/robots.txt, dist/llms.txt
*/
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { inCharset } from './font-charset.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const SSR = path.join(ROOT, 'dist-ssr');

const fail = (message) => {
  console.error(`\n✗ prerender: ${message}\n`);
  process.exit(1);
};

const template = await fs.readFile(path.join(DIST, 'index.html'), 'utf8');
for (const marker of ['<!--app-head-->', '<!--app-fonts-->', '<div id="root"><!--app-html--></div>', '<!--preloader-->']) {
  if (!template.includes(marker)) fail(`у dist/index.html немає «${marker}»`);
}

const manifest = JSON.parse(
  await fs.readFile(path.join(DIST, '.vite', 'manifest.json'), 'utf8'),
);

const { render, STATIC_PAGES, BUNDLE_SOURCES, PAGE_SOURCES, SITE_URL, renderSitemap, renderLlms } =
  await import(pathToFileURL(path.join(SSR, 'entry-server.js')).href);

/* <link rel="modulepreload"> для чанків мови й виду сторінки (з їхніми залежностями):
   браузер тягне їх паралельно з основним JS, а не після нього */
function preloadTags(lang, kind) {
  const files = new Set();
  const walk = (key) => {
    const chunk = manifest[key];
    if (!chunk || chunk.isEntry || files.has(chunk.file)) return;
    files.add(chunk.file);
    for (const dep of chunk.imports ?? []) walk(dep);
  };
  for (const [what, key] of [['мови ' + lang, BUNDLE_SOURCES[lang]], ['сторінки ' + kind, PAGE_SOURCES[kind]]]) {
    const before = files.size;
    walk(key);
    if (!manifest[key]) fail(`у manifest немає чанка ${what} (${key})`);
    if (files.size === before && !manifest[key].isEntry && !files.has(manifest[key].file)) fail(`порожній чанк ${what}`);
  }
  return [...files].map((file) => `<link rel="modulepreload" crossorigin href="/${file}" />`);
}

/* Шрифти Onest і Unbounded (по одному файлу, npm run fonts) вантажимо одразу, а не після CSS:
   обидва приходять разом, і текст верстається один раз. */
const fontFiles = (await fs.readdir(path.join(DIST, 'assets'))).filter((f) =>
  /^(onest|unbounded)-[\w-]+\.woff2$/.test(f),
);
if (fontFiles.length !== 2) fail(`очікував 2 шрифти (onest, unbounded) в dist/assets, знайшов ${fontFiles.length}`);
const fontTags = fontFiles
  .map((f) => `<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/${f}" />`)
  .join('\n    ');

/*
  CSS сайту (~17 КБ gzip) вбудовуємо прямо в HTML: сторінка малюється без окремого запиту,
  який блокує показ. Відвідувач з пошуку зазвичай дивиться 1–2 сторінки, тож кеш файлу майже нічого не дає.
*/
const cssLinks = [...template.matchAll(/<link rel="stylesheet"[^>]*href="\/(assets\/[^"]+\.css)"[^>]*>/g)];
if (cssLinks.length !== 1) fail(`очікував 1 CSS у шаблоні, знайшов ${cssLinks.length}`);
const css = await fs.readFile(path.join(DIST, cssLinks[0][1]), 'utf8');
if (css.includes('</style')) fail('у CSS є «</style», вбудувати не можна');
const inlineCss = (html) => html.replace(cssLinks[0][0], () => `<style>${css}</style>`);

/* Символи, яких немає у шрифтах (scripts/font-charset.mjs): покажуться системним шрифтом */
const missingChars = new Map();
const checkChars = (html, file) => {
  const text = html
    .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, ' ')
    .replace(/&[a-z]+;|&#\d+;/g, ' ');
  for (const ch of text) {
    if (/\s/.test(ch) || /\p{Extended_Pictographic}|\uFE0F/u.test(ch) || inCharset(ch)) continue;
    if (!missingChars.has(ch)) missingChars.set(ch, file);
  }
};

/* Підстановки рядками-функціями: «$» у тексті не зламає replace */
const put = (html, search, value) => html.replace(search, () => value);

let count = 0;
for (const entry of STATIC_PAGES) {
  const { html, head, lang, pageKey } = render(entry);
  const isHome = entry.page.kind === 'home';

  let out = template;
  out = put(out, /<html[^>]*>/, `<html lang="${lang}"${isHome ? ' class="is-loading"' : ''}>`);

  /* Екран завантаження лише на головній: на внутрішніх сторінках він лише заважає */
  out = isHome
    ? out.replace(/<!--\/?preloader-->\n?/g, '')
    : out.replace(/[ \t]*<!--preloader-->[\s\S]*?<!--\/preloader-->\n?/g, '');
  if (lang === 'ru') out = out.replace('Завантаження…', 'Загрузка…');

  out = put(out, '<!--app-head-->', [head, ...preloadTags(lang, entry.page.kind)].join('\n    '));
  out = put(out, '<!--app-fonts-->', fontTags);
  out = inlineCss(out);
  checkChars(html, entry.file);
  out = put(
    out,
    '<div id="root"><!--app-html--></div>',
    `<div id="root" data-lang="${lang}" data-page="${pageKey}">${html}</div>`,
  );

  if (out.includes('<!--app-') || out.includes('preloader-->')) {
    fail(`${entry.file}: лишилися незамінені маркери`);
  }

  const file = path.join(DIST, entry.file);
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, out);
  count++;
}

await fs.writeFile(path.join(DIST, 'sitemap.xml'), renderSitemap());
await fs.writeFile(path.join(DIST, 'llms.txt'), renderLlms());
await fs.writeFile(
  path.join(DIST, 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`,
);

/* Службове більше не потрібне */
await fs.rm(path.join(DIST, '.vite'), { recursive: true, force: true });
await fs.rm(SSR, { recursive: true, force: true });

for (const [ch, file] of missingChars) {
  console.warn(`! символу «${ch}» (U+${ch.codePointAt(0).toString(16)}, ${file}) немає у шрифтах: додайте його в scripts/font-charset.mjs і запустіть npm run fonts`);
}
console.log(`✓ prerender: ${count} сторінок, sitemap.xml, robots.txt, llms.txt`);
