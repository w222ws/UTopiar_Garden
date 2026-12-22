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

const DEFAULT_TAB = Math.max(
  0,
  groups.findIndex((group) => group.id === 'lawn'),
);

const STEP: Record<string, number> = {
  ArrowRight: 1,
  ArrowDown: 1,
  ArrowLeft: -1,
  ArrowUp: -1,
};

/*
  Десктоп: увігнутий кут між активною вкладкою і лівим краєм панелі (вкладка «перетікає» в панель).
  SVG-дуга, а не градієнт: край згладжений. Квадрат r×r у проміжку між колонкою і панеллю,
  плюс o=2px заходу і у вкладку, і в панель (того ж кольору), тож щілини немає.
  r не більший за проміжок (gap-6 = 24px), щоб не налазити на сусідні картки.
*/
const FILLET = { r: 20, o: 2 };

function Fillet({ above, className }: { above?: boolean; className?: string }) {
  const { r, o } = FILLET;
  const size = r + o;
  const d = above
    ? `M0 ${size}H${size}V0H${r}A${r} ${r} 0 0 1 0 ${r}Z`
    : `M0 0H${size}V${size}H${r}A${r} ${r} 0 0 0 0 ${o}Z`;
  return (
    <svg
      aria-hidden
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={cn('pointer-events-none absolute -right-0.5 hidden fill-cream-50 lg:block', className)}
    >
      <path d={d} />
    </svg>
  );
}

/*
  Телефон: увігнутий кут між боком «шиї» активної картки і верхом панелі.
  Та сама SVG-дуга, що й на десктопі: r = 12px, o = 2px заходу в шию і в панель.
  side: з якого боку картки кут.
*/
const SIDE_FILLET = { r: 12, o: 2 };

function SideFillet({ side, className }: { side: 'left' | 'right'; className?: string }) {
  const { r, o } = SIDE_FILLET;
  const size = r + o;
  const d =
    side === 'right'
      ? `M0 0H${o}A${r} ${r} 0 0 0 ${size} ${r}V${size}H0Z`
      : `M${size} 0H${r}A${r} ${r} 0 0 1 0 ${r}V${size}H${size}Z`;
  return (
    <svg
      aria-hidden
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className={cn(
        'absolute fill-cream-50',
        side === 'right' ? 'left-full' : 'right-full',
        className,
      )}
    >
      <path d={d} />
    </svg>
  );
}

/*
  Телефон: «шия» на всю ширину активної картки — картка стікає в панель, як закладка в папці.
  Смуга від нижніх кутів картки (накриває їхнє закруглення 16px) через проміжок 20px
  і ще 2px у панель. Внизу з боку сусідніх карток — плавні увігнуті кути.
  Крайня картка стоїть урівень з краєм панелі: з зовнішнього боку кута немає, бік іде
  прямо в край панелі, а латка 20×20 накриває закруглений кут панелі (радіус 1.25rem).
  Проявляється плавно. -z-10 у контексті картки: над її фоном, але під іконкою й підписом.
  Розміри зав'язані на pb-[22px] у tablist (20px проміжок + 2px заходу) і -mt-0.5 панелі.
*/
function Neck({ first, last }: { first: boolean; last: boolean }) {
  return (
    <span
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 animate-[bridge-in_0.22s_ease-out_backwards] lg:hidden"
    >
      <span className="absolute top-[calc(100%-14px)] -inset-x-0.5 h-[38px] bg-cream-50" />
      {first ? (
        <span className="absolute top-[calc(100%+22px)] -left-0.5 size-5 bg-cream-50" />
      ) : (
        <SideFillet side="left" className="top-[calc(100%+10px)]" />
      )}
      {last ? (
        <span className="absolute top-[calc(100%+22px)] -right-0.5 size-5 bg-cream-50" />
      ) : (
        <SideFillet side="right" className="top-[calc(100%+10px)]" />
      )}
    </span>
  );
}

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
  /* Спочатку відкритий «Газон»: найчастіший запит */
  const [active, setActive] = useState(DEFAULT_TAB);
  const tabsRef = useRef<HTMLDivElement>(null);
  const words = t.services.heading.before.split(' ');

  const open = (index: number) => {
    if (index !== active) setActive(index);
  };

  /* Стрілки перемикають вкладки по колу (як у WAI-ARIA tabs) */
  const onKeyDown = (event: KeyboardEvent) => {
    const step = STEP[event.key];
    if (!step) return;
    event.preventDefault();
    const next = (active + step + groups.length) % groups.length;
    open(next);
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

          {/* Підказка: вкладки треба натискати */}
          <p {...reveal()} className="mt-8 text-sm text-cream-50/70 lg:mt-10">
            {t.services.tabsHint}
          </p>

          {/*
            Вкладки + панель, один блок, одна поява. Активна вкладка зливається з панеллю.
            Телефон/планшет: 4 картки в ряд над панеллю (іконка + коротка назва), активна
            стікає в панель «шиєю» на всю свою ширину (Neck). Ряд урівень з краями панелі,
            картки ділять ширину порівну, а довша підпис бере собі більше (min-w-min),
            тож усі 4 вміщаються без прокрутки навіть на 320px.
            Десктоп: кнопки зліва; активна на всю ширину заходить у панель,
            на стику плавні увігнуті кути (Fillet).
          */}
          <div
            {...reveal()}
            className="mt-4 lg:grid lg:grid-cols-[19rem_1fr] lg:gap-6"
          >
            <div
              ref={tabsRef}
              role="tablist"
              aria-label={t.services.tabsLabel}
              onKeyDown={onKeyDown}
              className="relative z-10 flex gap-1.5 pb-[22px] sm:gap-2 lg:flex-col lg:gap-3 lg:p-0"
            >
              {groups.map((item, index) => {
                const selected = index === active;
                const text = t.groups[item.id];
                const GroupIcon = icons[item.icon];
                return (
                  <button
                    key={item.id}
                    id={`tab-${item.id}`}
                    role="tab"
                    type="button"
                    aria-selected={selected}
                    aria-controls={`panel-${item.id}`}
                    tabIndex={selected ? 0 : -1}
                    onClick={() => open(index)}
                    className={cn(
                      /* Телефон: картка в ряду (іконка над підписом), не вужча за свій підпис */
                      'group relative flex min-h-18 min-w-min flex-1 cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 px-1 py-2.5 text-center font-sans text-xs font-semibold whitespace-nowrap transition-[border-color] duration-200 max-[359px]:text-[11px]',
                      'sm:flex-row sm:gap-2 sm:px-2 sm:text-sm',
                      /* Десктоп: картка в колонці (номер + повна назва) */
                      'lg:min-h-0 lg:min-w-0 lg:flex-none lg:items-start lg:justify-start lg:gap-3 lg:px-5 lg:py-4 lg:text-left lg:font-display lg:whitespace-normal',
                      selected
                        ? cn(
                            'z-10 border-cream-50 bg-cream-50 text-forest-900',
                            /* Десктоп: на всю ширину, через проміжок gap-6 і ще 2px у панель */
                            'lg:-mr-6.5 lg:rounded-r-none lg:pr-11.5',
                          )
                        : 'border-cream-50/15 bg-cream-50/6 text-cream-50 hover:border-lime-400/60 lg:border-cream-50/20 lg:bg-transparent lg:hover:bg-cream-50/6',
                    )}
                  >
                    {selected && (
                      <>
                        {/* Над першою вкладкою кута немає: там верхній край панелі */}
                        {index > 0 && <Fillet above className="bottom-full" />}
                        <Fillet className="top-full" />
                        <Neck first={index === 0} last={index === groups.length - 1} />
                      </>
                    )}
                    {/* Телефон: іконка і коротка назва */}
                    <GroupIcon
                      aria-hidden
                      className={cn(
                        'size-5 shrink-0 lg:hidden',
                        selected ? 'text-forest-600' : 'text-lime-400/80',
                      )}
                    />
                    <span className="leading-tight lg:hidden">{text.short}</span>
                    {/* Десктоп: номер */}
                    <span
                      className={cn(
                        'mt-0.5 hidden shrink-0 text-xs tabular-nums lg:inline',
                        selected ? 'text-forest-600' : 'text-cream-50/50',
                      )}
                    >
                      0{index + 1}
                    </span>
                    <span className="hidden min-w-0 flex-1 text-sm leading-snug font-semibold lg:block">
                      {text.title}
                      {text.subtitle && (
                        <span
                          className={cn(
                            'mt-0.5 block text-xs font-medium',
                            selected ? 'text-forest-600' : 'text-cream-50/60',
                          )}
                        >
                          {text.subtitle}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col lg:relative lg:block">
              {/* Мінімальне замовлення. Телефон: плашка під прайсом. Десктоп: на верхньому краї панелі */}
              <p className="order-last mt-3 self-start rounded-full bg-lime-400 px-4 py-2 text-sm text-forest-900/70 ring-1 ring-forest-900/10 lg:absolute lg:top-0 lg:right-9 lg:z-10 lg:mt-0 lg:-translate-y-1/2 lg:whitespace-nowrap">
                {t.services.minOrder}{' '}
                <span className="font-display font-semibold whitespace-nowrap text-forest-900">
                  {t.common.from} {money(MIN_ORDER)} {t.common.currency}
                </span>
              </p>
              <div
                className={cn(
                  'relative overflow-hidden bg-cream-50 p-5 pt-7 text-ink-900 shadow-lift max-lg:-mt-0.5 sm:p-9 lg:min-h-full lg:pt-12',
                  /* Телефон: шия заходить на 2px під ряд карток (-mt-0.5), кути панелі завжди закруглені */
                  'rounded-[1.25rem_1.25rem_2.5rem_0.75rem] lg:rounded-leaf',
                  /* Десктоп: перша вкладка продовжує верхній край панелі, кут там прямий */
                  active === 0 && 'lg:rounded-tl-none!',
                )}
              >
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
