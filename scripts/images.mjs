/*
  Нарізає зменшені копії фото, щоб телефон не качав зайві мегабайти.
  Запускати після заміни фото:  npm run images
  Результат комітиться разом з оригіналами.

    src/assets/hero.avif               → src/assets/hero/480.avif, 720.avif, 960.avif
    src/assets/works/NN.avif           → src/assets/works/thumbs/NN.avif       (квадратні плитки 480×480)
                                       → src/assets/works/thumbs/320/NN.avif   (320×320 для телефонів)
    src/assets/works/before|after.avif → src/assets/works/compare/<назва>-<ширина>.avif
                                         (оригінал + 720px, якщо вона помітно легша)
*/
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ASSETS = path.join(ROOT, 'src', 'assets');
/* 4:2:0 і помірна якість: на фото різниці не видно, а файл у 2–3 рази легший */
const AVIF = { quality: 45, effort: 6, chromaSubsampling: '4:2:0' };

const kb = (n) => `${Math.round(n / 1024)} КБ`;

/**
 * Зменшує фото до width (квадрат, якщо square) і пише AVIF.
 * dest — шлях або функція від фактичної ширини (оригінал може бути вужчим за width).
 */
async function resize(src, dest, width, { square = false, avif = AVIF } = {}) {
  const { data, info } = await sharp(src)
    .resize(
      square
        ? { width, height: width, fit: 'cover' }
        : { width, withoutEnlargement: true },
    )
    .avif(avif)
    .toBuffer({ resolveWithObject: true });
  const file = typeof dest === 'function' ? dest(info.width) : dest;
  await fs.mkdir(path.dirname(file), { recursive: true });
  await fs.writeFile(file, data);
  const before = (await fs.stat(src)).size;
  console.log(`${path.relative(ROOT, file)}  ${info.width}×${info.height}  ${kb(before)} → ${kb(info.size)}`);
}

/* Hero: перший екран, тут вага важливіша за все. 960px вистачає і для десктопа (колонка ~510px × 2).
   720px: більшість телефонів з екраном ×2, 480px: маленькі й прості телефони */
await fs.rm(path.join(ASSETS, 'hero'), { recursive: true, force: true });
for (const w of [480, 720, 960]) {
  await resize(path.join(ASSETS, 'hero.avif'), path.join(ASSETS, 'hero', `${w}.avif`), w, {
    avif: { ...AVIF, quality: 38 },
  });
}

/* Галерея: плитки 480 і 320 */
const worksDir = path.join(ASSETS, 'works');
const thumbsDir = path.join(worksDir, 'thumbs');
await fs.rm(thumbsDir, { recursive: true, force: true });
for (const file of await fs.readdir(worksDir)) {
  if (/^\d+\.avif$/.test(file)) {
    const src = path.join(worksDir, file);
    await resize(src, path.join(thumbsDir, file), 480, { square: true });
    await resize(src, path.join(thumbsDir, '320', file), 320, { square: true });
  }
}

/* До / після: ширина у назві файлу, з неї будується srcset (src/data/works.ts) */
const compareDir = path.join(worksDir, 'compare');
await fs.rm(compareDir, { recursive: true, force: true });
for (const name of ['before', 'after']) {
  const src = path.join(worksDir, `${name}.avif`);
  try {
    await fs.access(src);
  } catch {
    continue;
  }
  /* Повний розмір: оригінал як є (перекодування робить файл лише важчим) */
  const { width, size } = await sharp(src).metadata().then(async (m) => ({
    width: m.width,
    size: (await fs.stat(src)).size,
  }));
  await fs.mkdir(compareDir, { recursive: true });
  await fs.copyFile(src, path.join(compareDir, `${name}-${width}.avif`));
  console.log(`${path.relative(ROOT, path.join(compareDir, `${name}-${width}.avif`))}  оригінал  ${kb(size)}`);
  /* 720px для телефонів — лише якщо вона справді помітно легша */
  if (width > 720) {
    const small = await sharp(src).resize({ width: 720 }).avif(AVIF).toBuffer();
    if (small.length < size * 0.8) {
      await fs.writeFile(path.join(compareDir, `${name}-720.avif`), small);
      console.log(`${path.relative(ROOT, path.join(compareDir, `${name}-720.avif`))}  720  ${kb(size)} → ${kb(small.length)}`);
    }
  }
}
