import {
  useRef,
  useState,
  type ComponentType,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { domAnimation, LazyMotion, m } from 'motion/react';
import {
  BroomIcon,
  CalendarCheckIcon,
  CheckCircleIcon,
  InfoIcon,
  WarningCircleIcon,
  PlantIcon,
} from '@phosphor-icons/react';
import {
  MIN_VISIT_PRICE,
  priceNote,
  serviceGroups,
  visitLabel,
  type IconName,
} from '../../data/services';
import { cn } from '../../lib/cn';

const wrap = 'mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8';

type IconProps = {
  className?: string;
  weight?: 'bold';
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
      <path d="M12 2.5c2.7 4.6 3.3 10.2 2.2 16.5H9.800C8.700 12.7 9.3 7.1 12 2.5Z" />
      <path d="M4 7.5c3.2 3.2 4.8 7.5 4.5 11.5H4.5C3.7 15.3 3.500 11.3 4 7.5Z" />
      <path d="M20 7.5c-3.2 3.2-4.8 7.5-4.5 11.5h4c.8-3.7 1-7.700.5-11.5Z" />
      <rect x="2" y="19.8" width="20" height="2.4" rx="1.2" />
    </svg>
  );
}

const icons: Record<IconName, ComponentType<IconProps>> = {
  plant: PlantIcon,
  grass: GrassIcon,
  broom: BroomIcon,
  calendar: CalendarCheckIcon,
};

const money = (value: number) => value.toLocaleString('uk-UA');

const EASE = [0.22, 1, 0.36, 1] as const;

/* Одно мягкое появление блока: только opacity + небольшой сдвиг */
const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 16 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-40px' },
  transition: { duration: 0.8, delay, ease: EASE },
});

/* Слово плавно выезжает из-под маски: только transform */
function Word({
  children,
  index,
  className,
}: {
  children: ReactNode;
  index: number;
  className?: string;
}) {
  return (
    <span className="inline-block overflow-hidden pb-[0.12em] align-bottom">
      <m.span
        className={cn('inline-block', className)}
        initial={{ y: '105%' }}
        whileInView={{ y: '0%' }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 0.9, delay: 0.05 + index * 0.1, ease: EASE }}
      >
        {children}
      </m.span>
    </span>
  );
}

export function Services() {
  const [active, setActive] = useState(0);
  const tabsRef = useRef<HTMLDivElement>(null);
  const group = serviceGroups[active];
  const GroupIcon = icons[group.icon];

  const onKeyDown = (event: KeyboardEvent) => {
    const last = serviceGroups.length - 1;
    let next = active;
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      next = active === last ? 0 : active + 1;
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      next = active === 0 ? last : active - 1;
    } else return;
    event.preventDefault();
    setActive(next);
    tabsRef.current
      ?.querySelectorAll<HTMLElement>('[role="tab"]')
      [next]?.focus();
  };

  return (
    <LazyMotion features={domAnimation} strict>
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
          <h2 className="text-h2 max-w-2xl text-cream-50">
            <Word index={0}>Послуги</Word> <Word index={1}>та</Word>{' '}
            <Word index={2} className="text-lime-400">
              вартість
            </Word>
          </h2>

          {/* Вкладки + панель: один общий блок, одно появление */}
          <m.div
            {...fadeUp()}
            className="mt-10 grid gap-6 lg:grid-cols-[19rem_1fr]"
          >
            {/* Телефон: сетка 2×2, все четыре вкладки видны сразу, большие зоны нажатия */}
            <div
              ref={tabsRef}
              role="tablist"
              aria-label="Категорії послуг"
              aria-orientation="vertical"
              onKeyDown={onKeyDown}
              className="grid grid-cols-2 gap-2.5 lg:flex lg:flex-col lg:gap-3"
            >
              {serviceGroups.map((item, index) => {
                const selected = index === active;
                return (
                  <button
                    key={item.id}
                    id={`tab-${item.id}`}
                    role="tab"
                    type="button"
                    aria-selected={selected}
                    aria-controls="services-panel"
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
                    <span className="lg:hidden">{item.short}</span>
                    <span className="hidden leading-snug lg:block">
                      {item.title}
                      {item.subtitle && (
                        <span className="mt-0.5 block text-xs font-medium opacity-70">
                          {item.subtitle}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative mt-3 lg:mt-0">
              {/* Мінімальний виїзд: плашка лежить на межі зеленого фону і білої панелі */}
              <p className="absolute top-0 left-1/2 z-10 -translate-x-1/2 -translate-y-1/2 rounded-full text bg-lime-400 px-4 py-2 text-sm whitespace-nowrap text-forest-900/70 ring-1 ring-forest-900/10 sm:left-auto sm:right-9 sm:translate-x-0">
                {visitLabel}{' '}
                <span className="font-display font-semibold text-forest-900">
                  від {money(MIN_VISIT_PRICE)} грн
                </span>
              </p>
              <div
                id="services-panel"
                role="tabpanel"
                aria-labelledby={`tab-${group.id}`}
                className="rounded-leaf relative overflow-hidden bg-cream-50 p-5 pt-9 text-ink-900 shadow-lift sm:p-9 sm:pt-12"
              >
                {/* Водяний знак з номером категорії */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute top-3 right-4 font-display text-[5.5rem] leading-none font-extrabold text-forest-900/[0.07] [text-shadow:2px_2px_0_rgb(255_255_255/0.95),-1px_-1px_0_rgb(31_61_43/0.07)] select-none sm:top-4 sm:right-8 sm:text-[9rem]"
                >
                  {active + 1}
                </span>

                {/* При смене вкладки весь контент один раз мягко проявляется (CSS, без JS-анимаций) */}
                <div
                  key={group.id}
                  className="relative animate-[fade-up_0.4s_ease-out_both]"
                >
                  <span className="grid size-12 place-items-center rounded-2xl bg-lime-400 text-forest-950">
                    <GroupIcon aria-hidden weight="bold" className="size-6" />
                  </span>
                  <h3 className="mt-5 max-w-md text-xl font-bold sm:text-2xl">
                    {group.title}
                  </h3>
                  {group.subtitle && (
                    <p className="mt-1 font-display text-sm font-semibold text-forest-600">
                      {group.subtitle}
                    </p>
                  )}

                  <ul className="mt-4">
                    {group.items.map((row) => (
                      <li
                        key={row.name}
                        className="flex flex-col gap-1.5 border-b border-dashed border-forest-900/15 py-4 last:border-b-0 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
                      >
                        <div>
                          <p className="font-medium text-ink-900">{row.name}</p>
                          {row.note && (
                            <p className="mt-0.5 text-sm text-ink-500">
                              {row.note}
                            </p>
                          )}
                        </div>
                        <p className="shrink-0 whitespace-nowrap sm:text-right">
                          {row.price ? (
                            <>
                              {row.from && (
                                <span className="mr-1 text-sm text-ink-500">
                                  від
                                </span>
                              )}
                              <span className="font-display text-xl font-bold text-forest-900">
                                {money(row.price)}
                              </span>
                              <span className="ml-1 text-sm text-ink-500">
                                грн{row.unit ? ` / ${row.unit}` : ''}
                              </span>
                            </>
                          ) : (
                            <span className="inline-block rounded-full bg-clay-500/12 px-3 py-1 font-display text-xs font-semibold text-clay-500">
                              {row.priceLabel ?? 'Індивідуально'}
                            </span>
                          )}
                        </p>
                      </li>
                    ))}
                  </ul>

                  {group.includes && (
                    <div className="mt-3 rounded-2xl bg-forest-900 p-5 text-cream-50">
                      <p className="font-display text-xs font-semibold tracking-widest text-lime-400 uppercase">
                        Включає
                      </p>
                      <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                        {group.includes.map((text) => (
                          <li key={text} className="flex items-center gap-2.5">
                            <CheckCircleIcon
                              aria-hidden
                              weight="fill"
                              className="size-5 shrink-0 text-lime-400"
                            />
                            {text}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {group.includesNote && (
                    <p className="mt-4 flex items-start gap-2.5 text-ink-900">
                      <WarningCircleIcon
                        aria-hidden
                        weight="bold"
                        className="mt-0.5 size-5 shrink-0 text-forest-600"
                      />
                      {group.includesNote}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </m.div>

          <m.p
            {...fadeUp()}
            className="mt-6 flex items-start gap-2.5 rounded-2xl bg-lime-400/15 p-4 text-sm text-lime-200"
          >
            <InfoIcon
              aria-hidden
              weight="bold"
              className="mt-0.5 size-4 shrink-0"
            />
            {priceNote}
          </m.p>
        </div>
      </section>
    </LazyMotion>
  );
}
