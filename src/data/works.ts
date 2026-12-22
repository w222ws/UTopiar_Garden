/*
  Роботи. Заглушок немає: що лежить у src/assets/works/, те й показується.

  Формат усіх файлів: AVIF.

  До / після (один слайдер):
    src/assets/works/before.avif
    src/assets/works/after.avif
  Обидва фото в одному кадрі й одного розміру, щоб лінія збігалася.

  Галерея (до 10 фото, порядок за номером). Після додавання фото: npm run images
    src/assets/works/01.avif
    src/assets/works/02.avif
    ...
    src/assets/works/10.avif

  Немає before/after: слайдера в секції не буде.
  Немає фото галереї: галереї не буде. Секція сама зникне, якщо порожня.
*/

const files = import.meta.glob('../assets/works/*.avif', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

/* Зменшені квадратні плитки (npm run images): 480 і 320 (телефони). Немає плитки — береться оригінал. */
const thumbs = import.meta.glob('../assets/works/thumbs/*.avif', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const smallThumbs = import.meta.glob('../assets/works/thumbs/320/*.avif', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

const find = (urls: Record<string, string>, n: string) =>
  Object.entries(urls).find(([path]) => path.endsWith(`/${n}.avif`))?.[1];

const byName = (name: string) =>
  Object.entries(files).find(([path]) => path.endsWith(`/${name}.avif`))?.[1];

/* До / після у кількох ширинах (npm run images): src/assets/works/compare/<назва>-<ширина>.avif */
const compareFiles = import.meta.glob('../assets/works/compare/*.avif', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

export interface ResponsiveImage {
  src: string;
  /** Порожньо, якщо є лише оригінал */
  srcSet: string;
}

function responsive(name: string): ResponsiveImage | null {
  const original = byName(name);
  if (!original) return null;
  const sizes = Object.entries(compareFiles)
    .map(([path, url]) => ({ w: Number(path.match(new RegExp(`/${name}-(\\d+)\\.avif$`))?.[1]), url }))
    .filter((item) => item.w > 0)
    .sort((a, b) => a.w - b.w);
  if (sizes.length === 0) return { src: original, srcSet: '' };
  return {
    src: sizes[sizes.length - 1].url,
    srcSet: sizes.map(({ w, url }) => `${url} ${w}w`).join(', '),
  };
}

const before = responsive('before');
const after = responsive('after');

export const compare = before && after ? { before, after } : null;

/** Що на фото: за цим тегом сторінка послуги підбирає свої роботи */
export type PhotoTag = 'niwaki' | 'topiary' | 'thuja' | 'lawn';

/* Теги за номером файлу. Додали фото в галерею: допишіть тут рядок (немає рядка = тільки випадкові слоти). */
const TAGS: Record<string, PhotoTag[]> = {
  '01': ['niwaki', 'topiary'],
  '02': ['topiary', 'thuja'],
  '03': ['niwaki'],
  '04': ['lawn'],
  '05': ['topiary'],
  '06': ['niwaki', 'topiary'],
  '07': ['lawn'],
  '08': ['lawn', 'thuja'],
  '09': ['thuja'],
  '10': ['thuja'],
};

export interface Photo {
  /** Повне фото (перегляд на весь екран) */
  full: string;
  /** Плитка 480×480 */
  thumb: string;
  /** Плитка 320×320 (телефони) */
  small: string;
  tags: PhotoTag[];
}

export const gallery: Photo[] = Object.entries(files)
  .map(([path, url]) => ({ n: path.match(/\/(\d+)\.avif$/)?.[1], url }))
  .filter((item): item is { n: string; url: string } => Boolean(item.n))
  .sort((a, b) => Number(a.n) - Number(b.n))
  .map(({ n, url }) => ({
    full: url,
    thumb: find(thumbs, n) ?? url,
    small: find(smallThumbs, n) ?? find(thumbs, n) ?? url,
    tags: TAGS[n] ?? [],
  }));
