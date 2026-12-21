/*
  Серверний вхід: рендерить одну сторінку в HTML під час збирання.
  Викликається зі scripts/prerender.mjs для кожного маршруту зі STATIC_PAGES.
*/
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import App from './App';
import { loadBundle, type Bundle } from './i18n';
import { LANGS, pageKey, type Lang, type Route } from './lib/routes';
import { renderHead, renderLlms as llms } from './seo/head';

export { STATIC_PAGES } from './lib/routes';
export { BUNDLE_SOURCES } from './i18n';
export { SITE_URL } from './config/site';
export { renderSitemap } from './seo/head';

const BUNDLES = Object.fromEntries(
  await Promise.all(LANGS.map(async (lang) => [lang, await loadBundle(lang)])),
) as Record<Lang, Bundle>;

export const renderLlms = () => llms(BUNDLES);

export function render(route: Route) {
  const bundle = BUNDLES[route.lang];
  const html = renderToString(
    <StrictMode>
      <App route={route} bundle={bundle} />
    </StrictMode>,
  );
  return {
    html,
    head: renderHead(route, bundle),
    lang: route.lang,
    pageKey: pageKey(route.page),
  };
}
