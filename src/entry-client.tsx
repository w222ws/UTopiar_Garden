/*
  Браузерний вхід. Сторінка вже прийшла готовим HTML (prerender),
  тут React лише «оживляє» її (hydrateRoot).
  Мова й сторінка беруться з data-lang / data-page на #root, а не з URL:
  так 404.html, відданий за будь-якою адресою, гідрується правильно.
  У dev-режимі HTML порожній: рендеримо з нуля за адресою.
*/
import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { loadBundle } from './i18n';
import { loadPage } from './pages';
import { isLang, pageFromKey, parsePath, type Route } from './lib/routes';
import { initGoals } from './lib/track';

const root = document.getElementById('root')!;
const { lang, page } = root.dataset;
const prerendered = Boolean(page && lang && isLang(lang));

const route: Route = prerendered
  ? { lang: lang as Route['lang'], page: pageFromKey(page) }
  : parsePath(location.pathname);

initGoals();

/* Мова й вміст сторінки — окремі чанки, вантажаться паралельно (prerender ставить на них modulepreload) */
Promise.all([loadBundle(route.lang), loadPage(route.page)]).then(([bundle, View]) => {
  /* Лише dev: заголовок вкладки й мова, бо <head> заповнює prerender */
  if (import.meta.env.DEV) {
    import('./seo/head').then(({ pageMeta }) => {
      document.title = pageMeta(route, bundle).title;
      document.documentElement.lang = route.lang;
    });
  }

  const app = (
    <StrictMode>
      <App route={route} bundle={bundle} View={View} />
    </StrictMode>
  );

  if (prerendered) {
    hydrateRoot(root, app);
  } else {
    createRoot(root).render(app);
  }
});
