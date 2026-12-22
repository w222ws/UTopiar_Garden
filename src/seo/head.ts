/*
  SEO: усе, що йде в <head>, плюс sitemap.xml і llms.txt.
  Працює лише під час збирання (prerender) і в dev-режимі. У клієнтський бандл не потрапляє.
  Тексти приходять параметром (Bundle), тож модуль не тягне за собою жодну мову.
*/
import {
  BRAND,
  BRAND_SHORT,
  GOOGLE_SITE_VERIFICATION,
  OPENING_HOURS,
  PHONE,
  REVIEW_LINK,
  SITE_URL,
  contacts,
  MIN_ORDER,
} from '../config/site';
import { money, services, serviceById, type Service } from '../config/services';
import {
  DEFAULT_LANG,
  HREFLANG,
  INDEXED_ROUTES,
  LANGS,
  OG_LOCALE,
  homePath,
  routePath,
  type Lang,
  type Route,
} from '../lib/routes';
import type { Bundle, Dict, FaqItem } from '../i18n';
import { priceText } from '../lib/price';

const OG_IMAGE = { url: `${SITE_URL}/og.jpg`, width: 1200, height: 630 };
const LOGO = `${SITE_URL}/logo.png`;

export const absUrl = (path: string) => `${SITE_URL}${path}`;

const esc = (value: string) =>
  value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

export interface PageMeta {
  title: string;
  description: string;
  /** Відносний шлях сторінки, null для 404 */
  path: string | null;
  indexable: boolean;
}

export function pageMeta({ lang, page }: Route, { dict, pages }: Bundle): PageMeta {
  if (page.kind === 'service') {
    const text = pages[page.id];
    return {
      title: `${text.title} | ${BRAND_SHORT}`,
      description: text.description,
      path: routePath(lang, page),
      indexable: true,
    };
  }
  if (page.kind === 'home') {
    return {
      title: dict.meta.title,
      description: dict.meta.description,
      path: homePath(lang),
      indexable: true,
    };
  }
  return {
    title: dict.meta.notFoundTitle,
    description: dict.notFound.text,
    path: null,
    indexable: false,
  };
}

/* ---------------------------------- JSON-LD ---------------------------------- */

const BUSINESS_ID = `${SITE_URL}/#business`;
const WEBSITE_ID = `${SITE_URL}/#website`;

const faqText = (item: FaqItem) =>
  item.list ? `${item.a} ${item.list.join('; ')}.` : item.a;

const faqPage = (id: string, items: FaqItem[]) => ({
  '@type': 'FAQPage',
  '@id': id,
  mainEntity: items.map((item) => ({
    '@type': 'Question',
    name: item.q,
    acceptedAnswer: { '@type': 'Answer', text: faqText(item) },
  })),
});

function offer(service: Service, lang: Lang, t: Dict) {
  const url = absUrl(routePath(lang, { kind: 'service', id: service.id }));
  return {
    '@type': 'Offer',
    url,
    priceCurrency: 'UAH',
    ...(service.price
      ? {
          priceSpecification: {
            '@type': 'UnitPriceSpecification',
            ...(service.from
              ? { minPrice: service.price }
              : { price: service.price }),
            priceCurrency: 'UAH',
            ...(service.unit ? { unitText: t.units[service.unit] } : {}),
          },
        }
      : {}),
  };
}

function business(lang: Lang, dict: Dict, withCatalog: boolean) {
  return {
    '@type': 'HomeAndConstructionBusiness',
    '@id': BUSINESS_ID,
    name: BRAND,
    alternateName: BRAND_SHORT,
    url: absUrl(homePath(lang)),
    description: dict.meta.description,
    image: OG_IMAGE.url,
    logo: LOGO,
    telephone: PHONE,
    priceRange: '₴₴',
    address: {
      '@type': 'PostalAddress',
      addressLocality: dict.meta.city,
      addressRegion: dict.meta.region,
      addressCountry: 'UA',
    },
    areaServed: [
      { '@type': 'City', name: dict.meta.city },
      { '@type': 'AdministrativeArea', name: dict.meta.region },
    ],
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: [
        'Monday',
        'Tuesday',
        'Wednesday',
        'Thursday',
        'Friday',
        'Saturday',
        'Sunday',
      ],
      opens: OPENING_HOURS.opens,
      closes: OPENING_HOURS.closes,
    },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: PHONE,
      contactType: 'customer service',
      areaServed: 'UA',
      availableLanguage: ['uk', 'ru'],
    },
    sameAs: [contacts.telegram.href, REVIEW_LINK],
    hasMap: REVIEW_LINK,
    ...(withCatalog
      ? {
          hasOfferCatalog: {
            '@type': 'OfferCatalog',
            name: dict.services.heading.before + ' ' + dict.services.heading.accent,
            itemListElement: services.map((s) => ({
              ...offer(s, lang, dict),
              itemOffered: {
                '@type': 'Service',
                name: dict.serviceNames[s.id].name,
                ...(dict.serviceNames[s.id].note
                  ? { description: dict.serviceNames[s.id].note }
                  : {}),
              },
            })),
          },
        }
      : {}),
  };
}

export function jsonLd({ lang, page }: Route, { dict, pages }: Bundle): object | null {
  if (page.kind === 'home') {
    const url = absUrl(homePath(lang));
    return {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          '@id': WEBSITE_ID,
          url: absUrl(homePath(DEFAULT_LANG)),
          name: BRAND,
          alternateName: BRAND_SHORT,
          inLanguage: LANGS.map((l) => HREFLANG[l]),
          publisher: { '@id': BUSINESS_ID },
        },
        business(lang, dict, true),
        faqPage(`${url}#faq`, dict.faq.items),
      ],
    };
  }

  if (page.kind === 'service') {
    const service = serviceById(page.id);
    const text = pages[page.id];
    const url = absUrl(routePath(lang, page));
    const name = dict.serviceNames[page.id].name;
    return {
      '@context': 'https://schema.org',
      '@graph': [
        business(lang, dict, false),
        {
          '@type': 'Service',
          '@id': `${url}#service`,
          name,
          serviceType: name,
          description: text.description,
          url,
          inLanguage: HREFLANG[lang],
          provider: { '@id': BUSINESS_ID },
          areaServed: [
            { '@type': 'City', name: dict.meta.city },
            { '@type': 'AdministrativeArea', name: dict.meta.region },
          ],
          offers: offer(service, lang, dict),
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: dict.servicePage.breadcrumbHome,
              item: absUrl(homePath(lang)),
            },
            { '@type': 'ListItem', position: 2, name: text.h1, item: url },
          ],
        },
        faqPage(`${url}#faq`, text.faq),
      ],
    };
  }

  return null;
}

/* ----------------------------------- <head> ---------------------------------- */

/** Теги для <head> сторінки: title, description, canonical, hreflang, OG, JSON-LD */
export function renderHead(route: Route, bundle: Bundle): string {
  const { lang, page } = route;
  const { dict } = bundle;
  const meta = pageMeta(route, bundle);
  const tags: string[] = [
    `<title>${esc(meta.title)}</title>`,
    `<meta name="description" content="${esc(meta.description)}" />`,
  ];

  if (meta.indexable && meta.path) {
    const url = absUrl(meta.path);
    tags.push(
      `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />`,
      `<link rel="canonical" href="${url}" />`,
      ...LANGS.map(
        (l) =>
          `<link rel="alternate" hreflang="${HREFLANG[l]}" href="${absUrl(routePath(l, page))}" />`,
      ),
      `<link rel="alternate" hreflang="x-default" href="${absUrl(routePath(DEFAULT_LANG, page))}" />`,
      `<meta property="og:type" content="website" />`,
      `<meta property="og:url" content="${url}" />`,
    );
  } else {
    tags.push(`<meta name="robots" content="noindex, follow" />`);
  }

  /* Превью ссылки: без цін. Головна має свій текст, послуга: h1 + «оцінка за фото за 15 хв» */
  const { ogTitle, ogDescription } =
    page.kind === 'home'
      ? { ogTitle: dict.meta.ogTitle, ogDescription: dict.meta.ogDescription }
      : page.kind === 'service'
        ? {
            ogTitle: `${bundle.pages[page.id].h1} | ${BRAND_SHORT}`,
            ogDescription: `${bundle.pages[page.id].lead} ${dict.meta.ogCta}`,
          }
        : { ogTitle: meta.title, ogDescription: meta.description };
  tags.push(
    `<meta property="og:site_name" content="${BRAND}" />`,
    `<meta property="og:locale" content="${OG_LOCALE[lang]}" />`,
    ...LANGS.filter((l) => l !== lang).map(
      (l) => `<meta property="og:locale:alternate" content="${OG_LOCALE[l]}" />`,
    ),
    `<meta property="og:title" content="${esc(ogTitle)}" />`,
    `<meta property="og:description" content="${esc(ogDescription)}" />`,
    `<meta property="og:image" content="${OG_IMAGE.url}" />`,
    `<meta property="og:image:width" content="${OG_IMAGE.width}" />`,
    `<meta property="og:image:height" content="${OG_IMAGE.height}" />`,
    `<meta property="og:image:type" content="image/jpeg" />`,
    `<meta property="og:image:alt" content="${esc(dict.meta.ogImageAlt)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(ogTitle)}" />`,
    `<meta name="twitter:description" content="${esc(ogDescription)}" />`,
    `<meta name="twitter:image" content="${OG_IMAGE.url}" />`,
    `<meta name="geo.region" content="UA-12" />`,
    `<meta name="geo.placename" content="${esc(dict.meta.city)}" />`,
  );

  if (GOOGLE_SITE_VERIFICATION) {
    tags.push(
      `<meta name="google-site-verification" content="${esc(GOOGLE_SITE_VERIFICATION)}" />`,
    );
  }

  const ld = jsonLd(route, bundle);
  if (ld) {
    /* «<» екрануємо, щоб текст не міг закрити тег script */
    const json = JSON.stringify(ld).replace(/</g, '\\u003c');
    tags.push(`<script type="application/ld+json">${json}</script>`);
  }

  return tags.join('\n    ');
}

/* ---------------------------------- sitemap ---------------------------------- */

export function renderSitemap(): string {
  const urls = INDEXED_ROUTES.map(({ lang, page }) => {
    const alternates = [
      ...LANGS.map(
        (l) =>
          `    <xhtml:link rel="alternate" hreflang="${HREFLANG[l]}" href="${absUrl(routePath(l, page))}"/>`,
      ),
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${absUrl(routePath(DEFAULT_LANG, page))}"/>`,
    ].join('\n');
    return `  <url>\n    <loc>${absUrl(routePath(lang, page))}</loc>\n${alternates}\n  </url>`;
  });
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls.join('\n')}
</urlset>
`;
}

/* --------------------------------- llms.txt ---------------------------------- */

/** Короткий опис сайту для ІІ-пошуку (https://llmstxt.org) */
export function renderLlms(bundles: Record<Lang, Bundle>): string {
  const lines: string[] = [];
  const uk = bundles.uk.dict;
  lines.push(`# ${BRAND}`, '', `> ${uk.meta.description}`, '');
  lines.push(
    `- Телефон: ${contacts.phone.display}`,
    `- Telegram: ${contacts.telegram.href}`,
    `- WhatsApp: ${contacts.whatsapp.href}`,
    `- Viber: ${contacts.phone.display}`,
    `- Регіон: ${uk.business.serviceArea}`,
    `- Графік: ${uk.business.workHours}`,
    `- Мінімальне замовлення: ${money(MIN_ORDER)} грн`,
    `- Відгуки: ${REVIEW_LINK}`,
    '',
  );

  for (const lang of LANGS) {
    const { dict, pages } = bundles[lang];
    lines.push(
      `## ${lang === 'uk' ? 'Послуги (українською)' : 'Услуги (на русском)'}`,
      '',
      `- [${dict.meta.title}](${absUrl(homePath(lang))})`,
    );
    for (const s of services) {
      lines.push(
        `- [${dict.serviceNames[s.id].name}](${absUrl(routePath(lang, { kind: 'service', id: s.id }))}): ${priceText(s, dict)}. ${pages[s.id].lead}`,
      );
    }
    lines.push('');
  }

  lines.push('## Optional', '', `- [Sitemap](${SITE_URL}/sitemap.xml)`, '');
  return lines.join('\n');
}
