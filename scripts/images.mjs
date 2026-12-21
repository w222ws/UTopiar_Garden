/*
  Нарізає зменшені копії фото, щоб телефон не качав зайві мегабайти.
  Запускати після заміни фото:  npm run images
  Результат комітиться разом з оригіналами.

    src/assets/hero.avif            → src/assets/hero/640.avif, 960.avif
    src/assets/works/NN.avif        → src/assets/works/thumbs/NN.avif  (квадратні плитки 480×480)
*/
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ASSETS = path.join(ROOT, 'src', 'assets');
/* 4:2:0 і помірна якість: на фото різниці не видно, а файл у 2–3 рази легший */
const AVIF = { quality: 45, effort: 6, chromaSubsampling: '4:2:0' };

async function resize(src, dest, width, square = false, avif = AVIF) {
  await fs.mkdir(path.dirname(dest), { recursive: true });
  const info = await sharp(src)
    .resize(
      square
        ? { width, height: width, fit: 'cover' }
        : { width, withoutEnlargement: true },
    )
    .avif(avif)
    .toFile(dest);
  const kb = (n) => `${Math.round(n / 1024)} КБ`;
  const before = (await fs.stat(src)).size;
  console.log(`${path.relative(ROOT, dest)}  ${info.width}×${info.height}  ${kb(before)} → ${kb(info.size)}`);
}

/* Hero: перший екран, тут вага важливіша за все. 960px вистачає і для десктопа (колонка ~470px × 2) */
await fs.rm(path.join(ASSETS, 'hero'), { recursive: true, force: true });
for (const w of [640, 960]) {
  await resize(path.join(ASSETS, 'hero.avif'), path.join(ASSETS, 'hero', `${w}.avif`), w, false, { ...AVIF, quality: 38 });
}

/* Галерея: плитки */
const worksDir = path.join(ASSETS, 'works');
const thumbsDir = path.join(worksDir, 'thumbs');
await fs.rm(thumbsDir, { recursive: true, force: true });
for (const file of await fs.readdir(worksDir)) {
  if (/^\d+\.avif$/.test(file)) {
    await resize(path.join(worksDir, file), path.join(thumbsDir, file), 480, true);
  }
}
