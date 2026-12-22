import { useEffect } from 'react';
import { Footer } from './components/layout/Footer';
import { Header } from './components/layout/Header';
import { I18nContext, type Bundle } from './i18n';
import type { PageView } from './pages';
import { initReveal } from './lib/reveal';
import type { Route } from './lib/routes';

/*
  Одна сторінка сайту. Однаково рендериться на сервері (prerender) і в браузері (гідрація).
  View — вміст сторінки, вже завантажений окремим чанком (src/pages/index.ts).
*/
export default function App({
  route,
  bundle,
  View,
}: {
  route: Route;
  bundle: Bundle;
  View: PageView;
}) {
  const { lang, page } = route;

  /* Після гідрації: плавна поява блоків при скролі */
  useEffect(() => initReveal(), []);

  return (
    <I18nContext.Provider
      value={{ lang, page, t: bundle.dict, pages: bundle.pages }}
    >
      <Header />
      <main>
        <View page={page} />
      </main>
      <Footer />
    </I18nContext.Provider>
  );
}
