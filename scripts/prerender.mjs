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

const { render, STATIC_PAGES, BUNDLE_SOURCES, SITE_URL, renderSitemap, renderLlms } =
  await import(pathToFileURL(path.join(SSR, 'entry-server.js')).href);

/* <link rel="modulepreload"> для чанка мови: браузер тягне його паралельно з основним JS */
function preloadTags(lang) {
  const files = new Set();
  const walk = (key) => {
    const chunk = manifest[key];
    if (!chunk || chunk.isEntry || files.has(chunk.file)) return;
    files.add(chunk.file);
    for (const dep of chunk.imports ?? []) walk(dep);
  };
  walk(BUNDLE_SOURCES[lang]);
  if (files.size === 0) fail(`у manifest немає чанка мови ${lang} (${BUNDLE_SOURCES[lang]})`);
  return [...files].map((file) => `<link rel="modulepreload" crossorigin href="/${file}" />`);
}

/* Шрифти Onest і Unbounded (кирилиця + латиниця: у латиниці пробіл і цифри, тож вона потрібна завжди)
   вантажимо одразу, а не після CSS. Усі 4 файли приходять разом, і текст верстається один раз,
   а не перебудовується після кожного шрифту. */
const fontFiles = (await fs.readdir(path.join(DIST, 'assets'))).filter((f) =>
  /^(onest|unbounded)-(cyrillic|latin)-wght-normal-[\w-]+\.woff2$/.test(f),
);
if (fontFiles.length !== 4) fail(`очікував 4 шрифти (кирилиця і латиниця) в dist/assets, знайшов ${fontFiles.length}`);
const fontTags = fontFiles
  .map((f) => `<link rel="preload" as="font" type="font/woff2" crossorigin href="/assets/${f}" />`)
  .join('\n    ');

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

  out = put(out, '<!--app-head-->', [head, ...preloadTags(lang)].join('\n    '));
  out = put(out, '<!--app-fonts-->', fontTags);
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

console.log(`✓ prerender: ${count} сторінок, sitemap.xml, robots.txt, llms.txt`);
