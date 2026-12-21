import { useEffect } from 'react';
import { Footer } from './components/layout/Footer';
import { Header } from './components/layout/Header';
import { NotFound } from './components/NotFound';
import { ServicePage } from './components/ServicePage';
import { Home } from './pages/Home';
import { I18nContext, type Bundle } from './i18n';
import { initReveal } from './lib/reveal';
import type { Route } from './lib/routes';

/* Одна сторінка сайту. Однаково рендериться на сервері (prerender) і в браузері (гідрація). */
export default function App({ route, bundle }: { route: Route; bundle: Bundle }) {
  const { lang, page } = route;

  /* Після гідрації: плавна поява блоків при скролі */
  useEffect(() => initReveal(), []);

  return (
    <I18nContext.Provider
      value={{ lang, page, t: bundle.dict, pages: bundle.pages }}
    >
      <Header />
      <main>
        {page.kind === 'home' && <Home />}
        {page.kind === 'service' && <ServicePage id={page.id} />}
        {page.kind === 'notFound' && <NotFound />}
      </main>
      <Footer />
    </I18nContext.Provider>
  );
}
