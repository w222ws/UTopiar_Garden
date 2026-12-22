/*
  Вміст сторінки вантажиться окремим чанком за її типом.
  Сторінка послуги не тягне код секцій головної (Hero, галерея, відгуки…), і навпаки.
  Шапка й підвал спільні: вони в основному JS (App.tsx).
  prerender ставить <link rel="modulepreload"> на потрібний чанк, тож він іде паралельно з основним.
*/
import type { ComponentType } from 'react';
import type { Page } from '../lib/routes';

export type PageView = ComponentType<{ page: Page }>;
type Kind = Page['kind'];

/** Шляхи чанків (ключі Vite manifest): prerender за ними ставить modulepreload */
export const PAGE_SOURCES: Record<Kind, string> = {
  home: 'src/pages/Home.tsx',
  service: 'src/components/ServicePage.tsx',
  notFound: 'src/components/NotFound.tsx',
};

const loaders: Record<Kind, () => Promise<PageView>> = {
  home: () => import('./Home').then((m) => m.Home),
  service: () => import('../components/ServicePage').then((m) => m.ServicePageView),
  notFound: () => import('../components/NotFound').then((m) => m.NotFound),
};

export const loadPage = (page: Page) => loaders[page.kind]();
