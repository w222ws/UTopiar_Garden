import { useEffect, useState } from 'react';
import {
  PiArrowRightBold,
  PiCaretDownBold,
  PiPhoneCallFill,
} from 'react-icons/pi';
import { FaTelegram, FaViber, FaWhatsapp } from 'react-icons/fa6';
import {
  SERVICE_IDS,
  money,
  serviceById,
  servicesInGroup,
  type ServiceId,
} from '../config/services';
import { MIN_ORDER, contacts, linkProps } from '../config/site';
import { gallery, type Photo, type PhotoTag } from '../data/works';
import { useI18n } from '../i18n';
import { priceText } from '../lib/price';
import { homePath, servicePath, type Page } from '../lib/routes';

const wrap = 'mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8';

const messengerButtons = [
  { c: contacts.telegram, Icon: FaTelegram },
  { c: contacts.viber, Icon: FaViber },
  { c: contacts.whatsapp, Icon: FaWhatsapp },
];

/*
  Які фото з галереї підходять послузі, від найточнішої теми до найближчої.
  Спершу беруться ВСІ фото першої теми, потім наступної і так до 4 штук.
  Послуги без запису (щомісячний догляд, мийка плитки) показують мікс з усієї галереї.
*/
const THEME: Partial<Record<ServiceId, PhotoTag[]>> = {
  niwaki: ['niwaki', 'topiary'],
  topiary: ['topiary', 'niwaki'],
  trees: ['niwaki', 'topiary'],
  shrubs: ['topiary', 'niwaki'],
  thuja: ['thuja', 'topiary'],
  hedge: ['thuja', 'topiary'],
  spraying: ['thuja', 'topiary'],
  mowing: ['lawn', 'thuja'],
  scarify: ['lawn', 'thuja'],
  feeding: ['lawn', 'thuja'],
  seeding: ['lawn', 'thuja'],
  weeds: ['lawn', 'thuja'],
  cleanup: ['lawn', 'thuja'],
};

/* Детермінований генератор: сервер (prerender) і перший кліентський рендер дають однаковий HTML */
const seeded = (seed: number) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const shuffle = <T,>(items: T[], rnd: () => number) => {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
};

/*
  4 фото робіт з галереї. Усередині теми порядок випадковий, тож щоразу різні фото,
  але тема не губиться: на сторінці нівакі спочатку всі нівакі, потім найближче (топіарні форми).
*/
function pickPhotos(id: ServiceId, rnd: () => number, count = 4) {
  const total = Math.min(count, gallery.length);
  const chosen: Photo[] = [];
  for (const tag of THEME[id] ?? []) {
    const group = shuffle(
      gallery.filter((p) => p.tags.includes(tag) && !chosen.includes(p)),
      rnd,
    );
    chosen.push(...group.slice(0, total - chosen.length));
  }
  if (chosen.length < total) {
    chosen.push(
      ...shuffle(
        gallery.filter((p) => !chosen.includes(p)),
        rnd,
      ).slice(0, total - chosen.length),
    );
  }
  return shuffle(chosen, rnd);
}

/*
  Сторінка однієї послуги: заголовок з містом, ціна «від…» з кнопками запису,
  текст, як замовити, FAQ саме про цю послугу, фото робіт, інші послуги.
  Без анімацій появи: увесь текст видно одразу, навіть без JS.
*/
export function ServicePage({ id }: { id: ServiceId }) {
  const { lang, t, pages } = useI18n();
  const service = serviceById(id);
  const text = pages[id];
  const name = t.serviceNames[id];
  const sp = t.servicePage;
  /* HTML збирається з фіксованим набором (SEO, без стрибка при гідрації), а в браузері
     після завантаження набір міняється на випадковий: щоразу інші фото */
  const [photos, setPhotos] = useState(() =>
    pickPhotos(id, seeded(SERVICE_IDS.indexOf(id) + 1)),
  );
  useEffect(() => {
    const frame = requestAnimationFrame(() => setPhotos(pickPhotos(id, Math.random)));
    return () => cancelAnimationFrame(frame);
  }, [id]);
  const related = servicesInGroup(service.group).filter((s) => s.id !== id);

  return (
    <>
      <section className="bg-grain pt-4 pb-14 sm:pt-6 lg:pb-20">
        <div className={wrap}>
          <nav aria-label={sp.breadcrumbAria}>
            <ol className="flex flex-wrap items-center gap-x-2 text-sm text-ink-500">
              <li>
                <a
                  href={homePath(lang)}
                  className="underline decoration-forest-900/20 underline-offset-4 transition-colors hover:text-forest-900"
                >
                  {sp.breadcrumbHome}
                </a>
              </li>
              <li aria-hidden>/</li>
              <li aria-current="page" className="text-ink-700">
                {name.name}
              </li>
            </ol>
          </nav>

          <div className="mt-6 grid gap-8 lg:mt-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-x-14 lg:gap-y-10">
            {/* 1. Заголовок */}
            <header>
              <h1 className="text-[clamp(1.75rem,7vw,3.25rem)] leading-[1.08] font-extrabold tracking-[-0.03em]">
                {text.h1}
              </h1>
              <p className="text-lead mt-5 max-w-2xl">{text.lead}</p>
            </header>

            {/* 2. Ціна й запис. На телефоні одразу під заголовком, на десктопі праворуч і липка */}
            <aside
              aria-labelledby="price-title"
              className="rounded-leaf relative overflow-hidden bg-forest-900 p-6 text-cream-50 shadow-lift sm:p-7 lg:sticky lg:top-24 lg:row-span-2 lg:self-start"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute -top-16 -right-16 size-48"
                style={{
                  backgroundImage:
                    'radial-gradient(closest-side, rgb(185 224 74 / 0.25), transparent)',
                }}
              />
              <p
                id="price-title"
                className="relative font-display text-xs font-semibold tracking-widest text-lime-400 uppercase"
              >
                {sp.priceTitle}
              </p>
              <p className="relative mt-2 font-display leading-tight">
                {service.price ? (
                  <>
                    {service.from && (
                      <span className="mr-1.5 text-base text-cream-100/70">
                        {t.common.from}
                      </span>
                    )}
                    <span className="text-4xl font-extrabold tracking-tight">
                      {money(service.price)}
                    </span>
                    <span className="ml-1.5 text-base whitespace-nowrap text-cream-100/70">
                      {t.common.currency}
                      {service.unit && ` / ${t.units[service.unit]}`}
                    </span>
                  </>
                ) : (
                  <span className="text-3xl font-extrabold tracking-tight">
                    {t.common.priceOnRequest}
                  </span>
                )}
              </p>
              {name.note && (
                <p className="relative mt-1 text-sm text-cream-100/70">
                  {name.note}
                </p>
              )}
              <p className="relative mt-4 text-sm text-cream-100/85">
                {sp.priceHint}
              </p>
              {/* Мінімальне замовлення лише там, де послуга сама дешевша за нього
                  (на абонементі від 4 000 грн рядок «від 2 000» нічого не означає) */}
              {(service.price ?? 0) < MIN_ORDER && (
                <p className="relative mt-3 inline-block rounded-full bg-cream-50/10 px-3 py-1 text-xs text-cream-100/80">
                  {sp.minOrder}: {t.common.from} {money(MIN_ORDER)}{' '}
                  {t.common.currency}
                </p>
              )}

              <p className="relative mt-6 font-display text-sm font-semibold">
                {sp.bookTitle}
              </p>
              <a
                href={contacts.phone.href}
                className="relative mt-3 flex h-14 items-center justify-center gap-2.5 rounded-full bg-lime-400 px-6 font-display text-base font-semibold text-forest-950 shadow-cta transition-[translate,scale,background-color] duration-200 hover:-translate-y-0.5 hover:bg-lime-300 active:scale-[0.97]"
              >
                <PiPhoneCallFill aria-hidden className="size-5" />
                {contacts.phone.display}
              </a>
              <div className="relative mt-3 grid grid-cols-3 gap-2">
                {messengerButtons.map(({ c, Icon }) => (
                  <a
                    key={c.id}
                    href={c.href}
                    {...linkProps(c)}
                    aria-label={`${t.common.writeTo} ${c.name}`}
                    className="flex flex-col items-center gap-1 rounded-2xl border-2 border-cream-50/20 px-1 py-2.5 font-display text-xs font-semibold text-cream-50 transition-[scale,background-color,border-color] duration-200 hover:border-lime-400 active:scale-95"
                  >
                    <Icon aria-hidden className="size-5 text-lime-400" />
                    {c.name}
                  </a>
                ))}
              </div>
            </aside>

            {/* 3. Текст, кроки, FAQ */}
            <div className="min-w-0">
              <h2 className="text-h2">{sp.aboutTitle}</h2>
              <div className="mt-4 grid max-w-2xl gap-4 text-[1.0625rem] text-ink-700">
                {text.about.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>

              <h2 className="text-h2 mt-12">{sp.stepsTitle}</h2>
              <ol className="mt-5 grid gap-3 sm:grid-cols-3">
                {sp.steps.map((step, index) => (
                  <li
                    key={step}
                    className="flex gap-3 rounded-3xl border border-forest-900/10 bg-cream-50 p-4 sm:flex-col"
                  >
                    <span className="grid size-10 shrink-0 place-items-center rounded-full bg-forest-900 font-display text-sm font-bold text-lime-400">
                      {index + 1}
                    </span>
                    <span className="pt-2 text-[0.9375rem] leading-snug text-ink-900 sm:pt-0">
                      {step}
                    </span>
                  </li>
                ))}
              </ol>

              <h2 id="faq" className="text-h2 mt-12">
                {sp.faqTitle}
              </h2>
              <div className="mt-5 grid gap-3">
                {text.faq.map((item) => (
                  <details
                    key={item.q}
                    className="group rounded-3xl border border-forest-900/10 bg-cream-50 open:bg-white"
                  >
                    <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 font-display font-semibold text-forest-900 [&::-webkit-details-marker]:hidden">
                      {item.q}
                      <PiCaretDownBold
                        aria-hidden
                        className="size-4 shrink-0 text-forest-600 transition-transform duration-200 group-open:rotate-180"
                      />
                    </summary>
                    <p className="px-5 pb-5 leading-relaxed text-ink-700">
                      {item.a}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {photos.length > 0 && (
        <section className="bg-forest-900 py-14 text-cream-50 lg:py-20">
          <div className={wrap}>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 className="text-h2 text-cream-50">{sp.worksTitle}</h2>
              <a
                href={`${homePath(lang)}#works`}
                className="group inline-flex min-h-11 items-center gap-2 font-display text-sm font-semibold text-lime-400"
              >
                {sp.worksLink}
                <PiArrowRightBold
                  aria-hidden
                  className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </a>
            </div>
            <ul className="mt-8 grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-4">
              {photos.map((photo, index) => (
                <li
                  key={photo.thumb}
                  className="aspect-square overflow-hidden rounded-2xl bg-forest-800 sm:rounded-3xl"
                >
                  <img
                    src={photo.thumb}
                    srcSet={`${photo.small} 320w, ${photo.thumb} 480w`}
                    sizes="(min-width: 1152px) 270px, (min-width: 768px) 24vw, 48vw"
                    alt={`${t.works.photoAlt} ${index + 1}`}
                    width={480}
                    height={480}
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover"
                  />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="bg-grain py-14 lg:py-20">
        <div className={wrap}>
          <h2 className="text-h2">{sp.otherTitle}</h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((s) => (
              <li key={s.id}>
                <a
                  href={servicePath(lang, s.id)}
                  className="group flex h-full items-center justify-between gap-4 rounded-3xl border border-forest-900/10 bg-cream-50 p-5 transition-[translate,border-color] duration-200 hover:-translate-y-0.5 hover:border-forest-600"
                >
                  <span>
                    <span className="block font-display font-semibold text-forest-900">
                      {t.serviceNames[s.id].name}
                    </span>
                    <span className="mt-1 block text-sm text-ink-500">
                      {priceText(s, t)}
                    </span>
                  </span>
                  <PiArrowRightBold
                    aria-hidden
                    className="size-5 shrink-0 text-forest-600 transition-transform duration-200 group-hover:translate-x-0.5"
                  />
                </a>
              </li>
            ))}
            <li>
              <a
                href={`${homePath(lang)}#services`}
                className='flex h-full min-h-20 items-center justify-between gap-4 rounded-3xl bg-lime-400 p-5 font-display font-semibold text-forest-950 shadow-cta transition-[translate,background-color] duration-200 hover:-translate-y-0.5 hover:bg-lime-300'
              >
                {sp.allServices}
                <PiArrowRightBold aria-hidden className="size-5" />
              </a>
            </li>
          </ul>
        </div>
      </section>
    </>
  );
}

/** Для завантажувача сторінок (src/pages/index.ts) */
export function ServicePageView({ page }: { page: Page }) {
  return page.kind === 'service' ? <ServicePage id={page.id} /> : null;
}
