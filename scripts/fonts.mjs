/*
  Готує шрифти сайту: по одному файлу на шрифт замість 4 шматків від fontsource.
  Запускати лише після зміни набору символів чи товщин:  npm run fonts
  Результат (src/assets/fonts/*.woff2) комітиться, тож збиранню інтернет не потрібен.

  Що робить:
    1. Бере оригінальні змінні шрифти з Google Fonts (OFL), кешує в node_modules/.cache/fonts.
    2. Лишає тільки символи з font-charset.mjs (кирилиця + латиниця + знаки).
    3. Обрізає вісь товщини до тих, що реально є на сайті:
       Onest 400–600 (текст), Unbounded 500–800 (заголовки).
  Разом ~85 КБ замість ~130 КБ і 2 запити замість 4.
*/
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import subsetFont from 'subset-font';
import { charsetText } from './font-charset.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = path.join(ROOT, 'node_modules', '.cache', 'fonts');
const OUT = path.join(ROOT, 'src', 'assets', 'fonts');

const FONTS = [
  {
    name: 'onest',
    url: 'https://github.com/google/fonts/raw/main/ofl/onest/Onest%5Bwght%5D.ttf',
    wght: { min: 400, max: 600 },
  },
  {
    name: 'unbounded',
    url: 'https://github.com/google/fonts/raw/main/ofl/unbounded/Unbounded%5Bwght%5D.ttf',
    wght: { min: 500, max: 800 },
  },
];

async function source({ name, url }) {
  const file = path.join(CACHE, `${name}.ttf`);
  try {
    return await fs.readFile(file);
  } catch {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${name}: ${res.status} ${url}`);
    const buf = Buffer.from(await res.arrayBuffer());
    await fs.mkdir(CACHE, { recursive: true });
    await fs.writeFile(file, buf);
    return buf;
  }
}

await fs.mkdir(OUT, { recursive: true });
const text = charsetText();
for (const font of FONTS) {
  const out = await subsetFont(await source(font), text, {
    targetFormat: 'woff2',
    variationAxes: { wght: font.wght },
  });
  const dest = path.join(OUT, `${font.name}.woff2`);
  await fs.writeFile(dest, out);
  console.log(`${path.relative(ROOT, dest)}  ${font.wght.min}–${font.wght.max}  ${Math.round(out.length / 1024)} КБ`);
}
