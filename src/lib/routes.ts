/*
  Маршрути: єдине джерело правди.
  Основна мова (uk) живе в корені /, інші під префіксом: /ru/.
    /                 головна uk
    /ru/              головна ru
    /<slug>/          послуга uk
    /ru/<slug>/       послуга ru
    /404.html         сторінка 404 (noindex)
*/
import { SERVICE_IDS, serviceById, serviceBySlug, type ServiceId } from '../config/services';

export const LANGS = ['uk', 'ru'] as const;
export type Lang = (typeof LANGS)[number];
export const DEFAULT_LANG: Lang = 'uk';

/** hreflang і og:locale для кожної мови. Нова мова = дописати сюди. */
export const HREFLANG: Record<Lang, string> = { uk: 'uk', ru: 'ru' };
export const OG_LOCALE: Record<Lang, string> = { uk: 'uk_UA', ru: 'ru_UA' };

export type Page =
  | { kind: 'home' }
  | { kind: 'service'; id: ServiceId }
  | { kind: 'notFound' };

export interface Route {
  lang: Lang;
  page: Page;
}

export const isLang = (value: string): value is Lang =>
  (LANGS as readonly string[]).includes(value);

const prefix = (lang: Lang) => (lang === DEFAULT_LANG ? '' : `/${lang}`);

export const homePath = (lang: Lang) => `${prefix(lang)}/`;

export const servicePath = (lang: Lang, id: ServiceId) =>
  `${prefix(lang)}/${serviceById(id).slug}/`;

/** Шлях сторінки. Для 404 віддаємо головну цієї мови (на 404 посилань не буває). */
export function routePath(lang: Lang, page: Page): string {
  if (page.kind === 'service') return servicePath(lang, page.id);
  return homePath(lang);
}

/** "/ru/stryzhka-tui/" → { lang: 'ru', page: service thuja }. Невідоме → notFound. */
export function parsePath(pathname: string): Route {
  const parts = pathname.split('/').filter(Boolean);
  let lang: Lang = DEFAULT_LANG;
  if (parts[0] && parts[0] !== DEFAULT_LANG && isLang(parts[0])) {
    lang = parts[0];
    parts.shift();
  }
  if (parts.length === 0) return { lang, page: { kind: 'home' } };
  if (parts.length === 1) {
    const service = serviceBySlug(parts[0]);
    if (service) return { lang, page: { kind: 'service', id: service.id } };
  }
  return { lang, page: { kind: 'notFound' } };
}

/** Рядок для data-page на #root і назад */
export const pageKey = (page: Page) =>
  page.kind === 'service' ? `service:${page.id}` : page.kind;

export function pageFromKey(key: string | undefined): Page {
  if (key === 'home') return { kind: 'home' };
  if (key?.startsWith('service:')) {
    const id = key.slice(8) as ServiceId;
    if (SERVICE_IDS.includes(id)) return { kind: 'service', id };
  }
  return { kind: 'notFound' };
}

/** Що йде в індекс і sitemap */
export const INDEXED_ROUTES: Route[] = LANGS.flatMap((lang) => [
  { lang, page: { kind: 'home' } as Page },
  ...SERVICE_IDS.map((id) => ({ lang, page: { kind: 'service', id } as Page })),
]);

/** Що пререндерити: усе індексоване + 404. file = шлях у dist/ */
export const STATIC_PAGES: (Route & { file: string })[] = [
  ...INDEXED_ROUTES.map((r) => ({
    ...r,
    file: `${routePath(r.lang, r.page).slice(1)}index.html`,
  })),
  { lang: DEFAULT_LANG, page: { kind: 'notFound' }, file: '404.html' },
];

/* Slug послуги не може збігатися з кодом мови */
for (const lang of LANGS) {
  if (serviceBySlug(lang)) throw new Error(`routes.ts: slug «${lang}» зайнятий мовою`);
}
