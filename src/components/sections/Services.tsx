import {
  useRef,
  useState,
  type CSSProperties,
  type ComponentType,
  type KeyboardEvent,
} from 'react';
import {
  PiArrowRightBold,
  PiBroomBold,
  PiCalendarCheckBold,
  PiCheckCircleFill,
  PiInfoBold,
  PiPlantBold,
  PiWarningCircleBold,
} from 'react-icons/pi';
import {
  groups,
  money,
  servicesInGroup,
  type IconName,
} from '../../config/services';
import { MIN_ORDER } from '../../config/site';
import { useI18n } from '../../i18n';
import { servicePath } from '../../lib/routes';
import { cn } from '../../lib/cn';
import { reveal } from '../../lib/reveal';

const wrap = 'mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8';

type IconProps = {
  className?: string;
  'aria-hidden'?: boolean;
};

/* Газон: широкі смужки трави на лінії землі (а не листок) */
function GrassIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden
    >
      <path d="M12 2.5c2.7 4.6 3.3 10.2 2.2 16.5H9.8C8.7 12.7 9.3 7.1 12 2.5Z" />
      <path d="M4 7.5c3.2 3.2 4.8 7.5 4.5 11.5H4.5C3.7 15.3 3.5 11.3 4 7.5Z" />
      <path d="M20 7.5c-3.2 3.2-4.8 7.5-4.5 11.5h4c.8-3.7 1-7.7.5-11.5Z" />
      <rect x="2" y="19.8" width="20" height="2.4" rx="1.2" />
    </svg>
  );
}

const icons: Record<IconName, ComponentType<IconProps>> = {
  plant: PiPlantBold,
  grass: GrassIcon,
  broom: PiBroomBold,
  calendar: PiCalendarCheckBold,
};

const STEP: Record<string, number> = {
  ArrowRight: 1,
  ArrowDown: 1,
  ArrowLeft: -1,
  ArrowUp: -1,
};

/* Слово виїжджає з-під маски (CSS .mask-word), слова по черзі */
function Word({
  children,
  index,
  className,
}: {
  children: string;
  index: number;
  className?: string;
}) {
  return (
    <span className="mask-word">
      <span
        className={className}
        style={{ '--d': `${0.05 + index * 0.1}s` } as CSSProperties}
      >
        {children}
      </span>
    </span>
  );
}

/*
  Прайс на головній. Усі вкладки є в HTML (неактивні приховані атрибутом hidden),
  тож пошуковик бачить усі послуги й посилання на їхні сторінки.
*/
export function Services() {
  const { lang, t } = useI18n();
  const [active, setActive] = useState(0);
  const tabsRef = useRef<HTMLDivElement>(null);
  const words = t.services.heading.before.split(' ');

  /* Стрілки перемикають вкладки по колу (як у WAI-ARIA tabs) */
  const onKeyDown = (event: KeyboardEvent) => {
    const step = STEP[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (active + step + groups.length) % groups.length;
    setActive(next);
    const tabs = tabsRef.current?.querySelectorAll<HTMLElement>('[role="tab"]');
    tabs?.[next]?.focus();
  };

  return (
      <section
        id="services"
        className="relative overflow-hidden bg-forest-900 py-16 text-cream-50 sm:py-20 lg:py-28"
      >
        {/* Смуги газону на фоні: статичний градієнт, без навантаження на GPU */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, transparent 0 88px, rgb(255 255 255 / 0.025) 88px 176px)',
          }}
        />
        {/* Свечение в углу: готовый градиент вместо blur, на телефонах blur тяжёлый */}
        <div
          aria-hidden
          className="pointer-events-none absolute -top-32 -right-24 size-[26rem]"
          style={{
            backgroundImage:
              'radial-gradient(closest-side, rgb(185 224 74 / 0.22), transparent)',
          }}
        />

        <div className={cn(wrap, 'relative')}>
          <h2 {...reveal(0, 'mask')} className="text-h2 max-w-2xl text-cream-50">
            {words.map((word, index) => (
              <span key={word}>
                <Word index={index}>{word}</Word>{' '}
              </span>
            ))}
            <Word index={words.length} className="text-lime-400">
              {t.services.heading.accent}
            </Word>
          </h2>

          {/* Вкладки + панель: один общий блок, одно появление */}
          <div
            {...reveal()}
            className="mt-10 grid gap-6 lg:grid-cols-[19rem_1fr]"
          >
            {/* Телефон: сетка 2×2, все четыре вкладки видны сразу, большие зоны нажатия */}
            <div
              ref={tabsRef}
              role="tablist"
              aria-label={t.services.tabsLabel}
              aria-orientation="vertical"
              onKeyDown={onKeyDown}
              className="grid grid-cols-2 gap-2.5 lg:flex lg:flex-col lg:gap-3"
            >
              {groups.map((item, index) => {
                const selected = index === active;
                const text = t.groups[item.id];
                return (
                  <button
                    key={item.id}
                    id={`tab-${item.id}`}
                    role="tab"
                    type="button"
                    aria-selected={selected}
                    aria-controls={`panel-${item.id}`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => setActive(index)}
                    className={cn(
                      'flex min-h-14 items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left font-display text-sm font-semibold transition-[background-color,color,border-color,scale] duration-200 active:scale-[0.97]',
                      'lg:items-start lg:rounded-3xl lg:px-5 lg:py-4',
                      selected
                        ? 'border-lime-400 bg-lime-400 text-forest-950'
                        : 'border-cream-50/20 text-cream-50 hover:border-cream-50/50',
                    )}
                  >
                    <span
                      className={cn(
                        'text-xs tabular-nums lg:pt-0.5',
                        selected ? 'text-forest-700' : 'text-cream-50/50',
                      )}
                    >
                      0{index + 1}
                    </span>
                    <span className="lg:hidden">{text.short}</span>
                    <span className="hidden leading-snug lg:block">
                      {text.title}
                      {text.subtitle && (
                        <span className="mt-0.5 block text-xs font-medium opacity-70">
                          {text.subtitle}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative mt-3 lg:mt-0">
              {/* Мінімальне замовлення: плашка лежить на межі зеленого фону і білої панелі */}
              <p className="absolute top-0 left-1/2 z-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime-400 px-4 py-2 text-sm whitespace-nowrap text-forest-900/70 ring-1 ring-forest-900/10 sm:right-9 sm:left-auto sm:translate-x-0">
                {t.services.minOrder}{' '}
                <span className="font-display font-semibold text-forest-900">
                  {t.common.from} {money(MIN_ORDER)} {t.common.currency}
                </span>
              </p>
              <div className="rounded-leaf relative overflow-hidden bg-cream-50 p-5 pt-9 text-ink-900 shadow-lift sm:p-9 sm:pt-12">
                {/* Водяний знак з номером категорії */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute top-3 right-4 font-display text-[5.5rem] leading-none font-extrabold text-forest-900/[0.07] [text-shadow:2px_2px_0_rgb(255_255_255/0.95),-1px_-1px_0_rgb(31_61_43/0.07)] select-none sm:top-4 sm:right-8 sm:text-[9rem]"
                >
                  {active + 1}
                </span>

                {groups.map((item, index) => {
                  const text = t.groups[item.id];
                  const GroupIcon = icons[item.icon];
                  return (
                    /* Неактивні панелі приховані; при показі CSS-анімація стартує заново */
                    <div
                      key={item.id}
                      id={`panel-${item.id}`}
                      role="tabpanel"
                      aria-labelledby={`tab-${item.id}`}
                      hidden={index !== active}
                      className="relative animate-[fade-up_0.4s_ease-out_backwards]"
                    >
                      <span className="grid size-12 place-items-center rounded-2xl bg-lime-400 text-forest-950">
                        <GroupIcon
                          aria-hidden
                          className="size-6"
                        />
                      </span>
                      <h3 className="mt-5 max-w-md text-xl font-bold sm:text-2xl">
                        {text.title}
                      </h3>
                      {text.subtitle && (
                        <p className="mt-1 font-display text-sm font-semibold text-forest-600">
                          {text.subtitle}
                        </p>
                      )}

                      <ul className="mt-4">
                        {servicesInGroup(item.id).map((row) => {
                          const name = t.serviceNames[row.id];
                          return (
                            <li
                              key={row.id}
                              className="flex flex-col gap-1.5 border-b border-dashed border-forest-900/15 py-4 last:border-b-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                            >
                              <div>
                                <a
                                  href={servicePath(lang, row.id)}
                                  className="group/link inline font-medium text-ink-900 underline decoration-forest-900/25 decoration-1 underline-offset-4 transition-colors hover:text-forest-700 hover:decoration-forest-700"
                                >
                                  {name.name}
                                  <PiArrowRightBold
                                    aria-hidden
                                    className="ml-1.5 inline size-3.5 align-[-0.1em] text-forest-600 transition-transform duration-200 group-hover/link:translate-x-0.5"
                                  />
                                </a>
                                {name.note && (
                                  <p className="mt-0.5 text-sm text-ink-500">
                                    {name.note}
                                  </p>
                                )}
                              </div>
                              <p className="shrink-0 whitespace-nowrap sm:text-right">
                                {row.price ? (
                                  <>
                                    {row.from && (
                                      <span className="mr-1 text-sm text-ink-500">
                                        {t.common.from}
                                      </span>
                                    )}
                                    <span className="font-display text-xl font-bold text-forest-900">
                                      {money(row.price)}
                                    </span>
                                    <span className="ml-1 text-sm text-ink-500">
                                      {t.common.currency}
                                      {row.unit ? ` / ${t.units[row.unit]}` : ''}
                                    </span>
                                  </>
                                ) : (
                                  <span className="inline-block rounded-full bg-clay-500/12 px-3 py-1 font-display text-xs font-semibold text-clay-500">
                                    {t.common.priceOnRequest}
                                  </span>
                                )}
                              </p>
                            </li>
                          );
                        })}
                      </ul>

                      {text.includes && (
                        <div className="mt-3 rounded-2xl bg-forest-900 p-5 text-cream-50">
                          <p className="font-display text-xs font-semibold tracking-widest text-lime-400 uppercase">
                            {t.services.includesLabel}
                          </p>
                          <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                            {text.includes.map((line) => (
                              <li
                                key={line}
                                className="flex items-center gap-2.5"
                              >
                                <PiCheckCircleFill
                                  aria-hidden
                                  className="size-5 shrink-0 text-lime-400"
                                />
                                {line}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {text.includesNote && (
                        <p className="mt-4 flex items-start gap-2.5 text-ink-900">
                          <PiWarningCircleBold
                            aria-hidden
                            className="mt-0.5 size-5 shrink-0 text-forest-600"
                          />
                          {text.includesNote}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <p
            {...reveal()}
            className="mt-6 flex items-start gap-2.5 rounded-2xl bg-lime-400/15 p-4 text-sm text-lime-200"
          >
            <PiInfoBold
              aria-hidden
              className="mt-0.5 size-4 shrink-0"
            />
            {t.services.priceNote}
          </p>
        </div>
      </section>
  );
}
