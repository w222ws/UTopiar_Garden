import { useEffect, useState, type CSSProperties } from 'react';
import { PiArrowDownBold, PiMapPinFill } from 'react-icons/pi';
import hero480 from '../../assets/hero/480.avif';
import hero720 from '../../assets/hero/720.avif';
import hero960 from '../../assets/hero/960.avif';
import { useI18n } from '../../i18n';
import { cn } from '../../lib/cn';

/*
  Кадр фото на телефоне.
  TREE_TOP: на скільки відсотків зверху фото (0 = край неба, 100 = низ) знаходиться
  верхівка фіолетово-червоного дерева. Кадр на телефоні починається саме з цієї точки,
  тож нижче дерева видно кущі й газон. Більше число = фото ще нижче, видно менше неба.
  Максимум корисного значення 40: це вже самий низ фото.
*/
const TREE_TOP = 25;
const MOBILE_FOCUS_Y = Math.min(100, (TREE_TOP / 40) * 100);

/*
  Анімація тексту — чистий CSS (index.css, «Hero»): стартує, коли екран
  завантаження знімає з <html> клас is-loading. Затримки задаються в --d.
*/
const delay = (seconds: number) => ({ '--d': `${seconds}s` }) as CSSProperties;

/* ==========================================================================
   Экран загрузки (см. index.html) шлёт событие "app:ready", когда поднимается.
   Нужно только для фото: на десктопе оно становится цветным после этого.
   ========================================================================== */

const isLoading = () =>
  typeof document !== 'undefined' &&
  document.documentElement.classList.contains('is-loading');

function useAppReady() {
  /* На сервері й під час гідрації завжди false, щоб розмітка збігалася */
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (ready) return;
    const onReady = () => setReady(true);
    window.addEventListener('app:ready', onReady, { once: true });
    // на случай, если событие прилетело между рендером и подпиской
    const frame = requestAnimationFrame(() => {
      if (!isLoading()) onReady();
    });
    return () => {
      window.removeEventListener('app:ready', onReady);
      cancelAnimationFrame(frame);
    };
  }, [ready]);

  return ready;
}

/* ==========================================================================
   Фото: при заході майже чорно-біле (не на 100%), з першим скролом
   (колесо, палець, клавіші) плавно стає яскравим. Тільки CSS-перехід filter.
   ========================================================================== */

function useFirstScroll(ready: boolean) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const opts = { passive: true } as const;
    const events = ['scroll', 'wheel', 'touchmove', 'keydown'] as const;
    const done = () => {
      setScrolled(true);
      events.forEach((e) => window.removeEventListener(e, done));
    };
    /* Сторінку відкрили вже прокрученою (оновлення посередині) — одразу яскраво */
    const frame = requestAnimationFrame(() => {
      if (window.scrollY > 4) done();
    });
    events.forEach((e) => window.addEventListener(e, done, opts));
    return () => {
      cancelAnimationFrame(frame);
      events.forEach((e) => window.removeEventListener(e, done));
    };
  }, []);

  /* Только десктоп: через 0,5 с после появления страницы фото само становится цветным */
  useEffect(() => {
    if (!ready || !window.matchMedia('(min-width: 1024px)').matches) return;
    const id = window.setTimeout(() => setScrolled(true), 700);
    return () => window.clearTimeout(id);
  }, [ready]);

  return scrolled;
}

function HeroPhoto({ bright, alt }: { bright: boolean; alt: string }) {
  return (
    <div className="rounded-leaf relative aspect-[4/3] overflow-hidden bg-forest-100 shadow-[0_1px_2px_rgb(23_32_27/0.18),0_12px_24px_-8px_rgb(31_61_43/0.35),0_40px_70px_-24px_rgb(31_61_43/0.55)] lg:aspect-[4/5]">
      {/* 640px для телефонів, 960px для решти. Оригінал (1920px) у бандл не йде */}
      <img
        src={hero960}
        srcSet={`${hero480} 480w, ${hero720} 720w, ${hero960} 960w`}
        sizes="(min-width: 1024px) 510px, calc(100vw - 2rem)"
        alt={alt}
        width={960}
        height={1280}
        fetchPriority="high"
        decoding="async"
        className={cn(
          'size-full object-cover object-[50%_var(--focus-y)] transition-[filter] duration-[1600ms] will-change-[filter] ease-out motion-reduce:transition-none lg:object-center',
          /* will-change: шар фото готується ще під прелоадером, а не на першому скролі
             (інакше ~5 МБ текстури вантажаться у відеокарту посеред прокрутки = ривок).
             «Нульовий» фільтр, а не none: інакше в кінці переходу шар зникає і фото перемальовується. */
          bright
            ? '[filter:grayscale(0)_brightness(1)]'
            : '[filter:grayscale(0.85)_brightness(0.8)]',
        )}
        style={{ '--focus-y': `${MOBILE_FOCUS_Y}%` } as CSSProperties}
      />
    </div>
  );
}

export function Hero() {
  const { t } = useI18n();
  const ready = useAppReady();
  const bright = useFirstScroll(ready);

  return (
    <section id="top" className="relative overflow-hidden">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 pt-6 pb-16 sm:px-6 lg:grid lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-16 lg:px-8 lg:pt-10 lg:pb-24">
        {/* На мобильном обёртка «растворяется», и блоки встают в порядок через order */}
        <div className="contents lg:block">
          <div className="order-1 text-center lg:text-left">
            {/* H1 з головним ключем; великий слоган нижче — оформлення */}
            <h1
              style={delay(0.05)}
              className="hero-rise inline-flex items-center gap-2.5 rounded-full bg-forest-900 py-1.5 pr-4 pl-1.5 text-left font-sans text-sm leading-snug font-medium tracking-normal text-cream-50 shadow-soft"
            >
              <span
                aria-hidden
                className="grid size-7 place-items-center rounded-full bg-lime-400 text-forest-950"
              >
                <PiMapPinFill className="size-4" />
              </span>
              {t.hero.h1}
            </h1>

            <p className="mt-5 font-display text-balance text-forest-900 text-[clamp(1.9rem,10vw,4.5rem)] leading-[1.04] font-extrabold tracking-[-0.035em] lg:mt-6 lg:text-[3.1rem] xl:text-[3.6rem]">
              {t.hero.lines.map((line, index) => (
                <span key={line} className="hero-line">
                  <span
                    style={delay(0.15 + index * 0.09)}
                    className={cn(index === t.hero.accentLine && 'text-forest-600')}
                  >
                    {line}
                  </span>
                </span>
              ))}
            </p>
          </div>

          <div className="order-3 text-center lg:mt-7 lg:text-left">
            <p
              style={delay(0.35)}
              className="hero-rise text-lead mx-auto max-w-md lg:mx-0"
            >
              {t.hero.lead}
            </p>

            <div
              style={delay(0.45)}
              className="hero-rise mt-7 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center sm:gap-x-7 sm:gap-y-3 lg:justify-start"
            >
              <a
                href="#steps"
                className="inline-flex min-h-14 items-center justify-center gap-2.5 rounded-full bg-lime-400 px-8 py-3 text-center font-display text-base font-semibold text-forest-950 sm:whitespace-nowrap shadow-cta transition-[translate,scale,background-color] duration-200 hover:-translate-y-0.5 hover:bg-lime-300 active:scale-[0.97]"
              >
                {t.hero.ctaPrimary}
              </a>
              <a
                href="#services"
                className="group inline-flex items-center justify-center gap-2 py-2 font-display text-sm font-semibold whitespace-nowrap text-forest-900"
              >
                <span className="border-b-2 border-forest-900/20 pb-0.5 transition-colors group-hover:border-forest-900">
                  {t.hero.ctaSecondary}
                </span>
                <PiArrowDownBold
                  aria-hidden
                  className="size-4 transition-transform duration-200 group-hover:translate-y-0.5"
                />
              </a>
            </div>
          </div>
        </div>

        {/* Фото: ч/б → яркое с первым скроллом */}
        <div className="relative order-2">
          <HeroPhoto bright={bright} alt={t.hero.imageAlt} />
        </div>
      </div>
    </section>
  );
}
