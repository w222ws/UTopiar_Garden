# UTopiar Garden

Сайт студии ухода за садом. React 19 + Vite + Tailwind 4, без Next.js.
Каждая страница на этапе сборки рендерится в готовый HTML (свой SSG), браузер «оживляет» её через `hydrateRoot`.

## Команды

```bash
npm run dev      # разработка (страница рендерится в браузере)
npm run build    # tsc → клиент → SSR → prerender в dist/
npm run preview  # посмотреть готовый dist/
npm run lint
npm run images   # после замены фото: нарезает лёгкие версии (hero, плитки галереи, до/после)
npm run fonts    # шрифты: один файл на шрифт, только нужные символы и толщины
```

## Страницы

| Адрес | Что |
| --- | --- |
| `/` · `/ru/` | главная (uk в корне, ru под `/ru/`) |
| `/<slug>/` · `/ru/<slug>/` | страница услуги (15 штук) |
| `404.html` | не найдено, `noindex` |

Плюс `sitemap.xml` (с hreflang), `robots.txt`, `llms.txt` — генерируются при сборке.

## Где что лежит

| Файл | Что делает |
| --- | --- |
| `src/config/site.ts` | адрес сайта, телефон, мессенджеры, код Search Console |
| `src/config/services.ts` | услуги: id, slug, группа, цена, единица |
| `src/i18n/uk.ts`, `ru.ts` | тексты интерфейса. Тип `Dict` задаёт `uk.ts`: `ru.ts` не соберётся, если чего-то не хватает |
| `src/i18n/service-pages.uk.ts`, `.ru.ts` | тексты страниц услуг: title, description, h1, lead, about, faq |
| `src/lib/routes.ts` | маршруты: `parsePath`, `routePath`, `INDEXED_ROUTES`, `STATIC_PAGES` |
| `src/seo/head.ts` | `<head>`: title, canonical, hreflang, OG, JSON-LD; sitemap и llms.txt |
| `src/entry-server.tsx` + `scripts/prerender.mjs` | рендер каждой страницы в `dist/<путь>/index.html` |
| `src/entry-client.tsx` | гидрация; язык и страница берутся из `data-lang` / `data-page` на `#root` |
| `src/pages/index.ts` | содержимое страницы — отдельный чанк по типу (главная / услуга / 404): страница услуги не грузит код главной |
| `scripts/fonts.mjs`, `font-charset.mjs` | шрифты Onest и Unbounded: символы и диапазон толщин. prerender предупредит, если в тексте символ, которого нет в шрифте |
| `src/lib/track.ts` | цель `contact_click` (телефон / Telegram / Viber / WhatsApp) для GA4 или GTM |

## Частые правки

**Цена услуги** — `src/config/services.ts`.

**Фото** — заменить файл в `src/assets/` (hero.avif, works/NN.avif), затем `npm run images`: сайт показывает уменьшенные копии, оригинал открывается только в полноэкранном просмотре.

**Фото на страницах услуг** — подбираются по теме из галереи: теги фото в `TAGS` (`src/data/works.ts`), темы услуг в `THEME` (`src/components/ServicePage.tsx`).

**Скорость** — CSS встраивается прямо в HTML (prerender), шрифты и чанки языка/страницы получают preload. Экран загрузки только на главной и не дольше 1,2 с.

**Анимации появления** — без библиотек: `{...reveal(0.1)}` на блоке (`src/lib/reveal.ts`), сама анимация в `src/index.css`.

**Новая услуга** — строка в `services.ts` → название в `serviceNames` в `uk.ts` и `ru.ts` → текст страницы в `service-pages.uk.ts` и `.ru.ts`. Страница, меню, прайс, sitemap и schema подхватятся сами. TypeScript не даст собрать, если текст забыли.

**Slug** после запуска не менять: для Google это новая страница.

**Новый язык** — добавить в `LANGS`, `HREFLANG`, `OG_LOCALE` (`routes.ts`), создать словари и `bundle.<lang>.ts`, дописать загрузчик и `BUNDLE_SOURCES` в `src/i18n/index.ts`, подпись в `LangSwitch.tsx`.

**Search Console** — код в `GOOGLE_SITE_VERIFICATION` (`src/config/site.ts`).

**Аналитика** — подключить GA4 (gtag) или GTM в `index.html`; событие `contact_click` уже отправляется.

## Хостинг

`netlify.toml`: сборка `npm run build`, публикация `dist`, вечный кеш для `/assets/*`.
Редиректов на `index.html` нет: неизвестный адрес отдаёт `404.html` с кодом 404.
