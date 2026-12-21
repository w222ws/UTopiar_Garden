/*
  Послуги: єдиний список. З нього беруться сторінки /<slug>/ і /ru/<slug>/,
  прайс на головній, меню, sitemap, llms.txt і schema.org.

  Додати послугу:
    1. рядок тут (id, slug, group, ціна);
    2. назва в src/i18n/uk.ts і ru.ts → serviceNames;
    3. текст сторінки в src/i18n/service-pages.uk.ts і .ru.ts.
  TypeScript не збере проєкт, якщо чогось із цього бракує.

  Поля:
    slug   адреса сторінки латиницею, однакова для обох мов. Не міняйте після запуску:
           зміна slug = нова сторінка для Google.
    price  число, грн; без price показується «Договірна»
    from   true → «від 200 грн»
    unit   одиниця з units у словнику
  Порядок рядків = порядок на сайті.
*/

export const SERVICE_IDS = [
  'monthly',
  'topiary',
  'niwaki',
  'thuja',
  'hedge',
  'trees',
  'shrubs',
  'spraying',
  'mowing',
  'scarify',
  'feeding',
  'seeding',
  'cleanup',
  'weeds',
  'washing',
] as const;

export type ServiceId = (typeof SERVICE_IDS)[number];

export type GroupId = 'monthly' | 'plants' | 'lawn' | 'territory';
export type Unit = 'lm' | 'm2' | 'sotka' | 'month';
export type IconName = 'plant' | 'grass' | 'broom' | 'calendar';

export interface Service {
  id: ServiceId;
  slug: string;
  group: GroupId;
  price?: number;
  from?: boolean;
  unit?: Unit;
}

export const services: Service[] = [
  { id: 'monthly', slug: 'dohliad-za-sadom', group: 'monthly', price: 4000, from: true, unit: 'month' },

  { id: 'topiary', slug: 'topiarna-stryzhka', group: 'plants', price: 200, from: true },
  { id: 'niwaki', slug: 'nivaki', group: 'plants' },
  { id: 'thuja', slug: 'stryzhka-tui', group: 'plants', price: 200, from: true, unit: 'lm' },
  { id: 'hedge', slug: 'stryzhka-zhyvoi-ohorozhi', group: 'plants', price: 80, from: true, unit: 'm2' },
  { id: 'trees', slug: 'obrizka-derev', group: 'plants', price: 150, from: true, unit: 'lm' },
  { id: 'shrubs', slug: 'obrizka-troiand-i-kushiv', group: 'plants', price: 100, from: true },
  { id: 'spraying', slug: 'obrobka-sadu-vid-shkidnykiv', group: 'plants', price: 500, unit: 'sotka' },

  { id: 'mowing', slug: 'stryzhka-hazonu', group: 'lawn', price: 400, from: true, unit: 'sotka' },
  { id: 'scarify', slug: 'skaryfikatsiia-aeratsiia-hazonu', group: 'lawn', price: 1000, from: true, unit: 'sotka' },
  { id: 'feeding', slug: 'pidzhyvlennia-hazonu-i-roslyn', group: 'lawn', price: 200, from: true, unit: 'sotka' },
  { id: 'seeding', slug: 'posiv-hazonu', group: 'lawn', price: 250, from: true, unit: 'm2' },

  { id: 'cleanup', slug: 'prybyrannia-dilianky', group: 'territory', price: 600, from: true, unit: 'sotka' },
  { id: 'weeds', slug: 'pokis-burianiv', group: 'territory', price: 200, from: true, unit: 'sotka' },
  { id: 'washing', slug: 'myttia-plytky', group: 'territory', price: 30, from: true, unit: 'm2' },
];

export const groups: { id: GroupId; icon: IconName }[] = [
  { id: 'monthly', icon: 'calendar' },
  { id: 'plants', icon: 'plant' },
  { id: 'lawn', icon: 'grass' },
  { id: 'territory', icon: 'broom' },
];

export const serviceById = (id: ServiceId) =>
  services.find((s) => s.id === id)!;

export const serviceBySlug = (slug: string) =>
  services.find((s) => s.slug === slug);

export const servicesInGroup = (group: GroupId) =>
  services.filter((s) => s.group === group);

/** 4000 → «4 000» (нерозривний пробіл; однаково на сервері й у браузері) */
export const money = (value: number) =>
  String(value).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');

/* Перевірка під час збирання: slug унікальні й без зайвих символів */
const seen = new Set<string>();
for (const s of services) {
  if (!/^[a-z0-9-]+$/.test(s.slug) || seen.has(s.slug)) {
    throw new Error(`services.ts: поганий або повторний slug «${s.slug}»`);
  }
  seen.add(s.slug);
}
