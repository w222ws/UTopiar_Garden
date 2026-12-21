import { createContext, useContext } from 'react';
import type { Lang, Page } from '../lib/routes';
import type { Dict } from './uk';
import type { ServicePages } from './types';

export type { Dict } from './uk';
export type * from './types';

export interface Bundle {
  dict: Dict;
  pages: ServicePages;
}

/** Шляхи чанків мов: prerender за ними ставить <link rel="modulepreload"> */
export const BUNDLE_SOURCES: Record<Lang, string> = {
  uk: 'src/i18n/bundle.uk.ts',
  ru: 'src/i18n/bundle.ru.ts',
};

/** Мова вантажиться окремим чанком. Нова мова = рядок тут + bundle.<lang>.ts */
const loaders: Record<Lang, () => Promise<{ bundle: Bundle }>> = {
  uk: () => import('./bundle.uk'),
  ru: () => import('./bundle.ru'),
};

export const loadBundle = (lang: Lang) => loaders[lang]().then((m) => m.bundle);

export interface I18n {
  lang: Lang;
  page: Page;
  /** Словник інтерфейсу */
  t: Dict;
  /** Тексти сторінок послуг */
  pages: ServicePages;
}

export const I18nContext = createContext<I18n | null>(null);

/** Мова, поточна сторінка й тексти */
export function useI18n(): I18n {
  const value = useContext(I18nContext);
  if (!value) throw new Error('useI18n: немає I18nContext.Provider');
  return value;
}
