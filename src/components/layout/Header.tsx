import { useEffect, useRef, useState } from 'react';
import {
  PiArrowUpRightBold,
  PiCaretDownBold,
  PiPhoneCallBold,
  PiPhoneCallFill,
} from 'react-icons/pi';
import { FaTelegram, FaViber, FaWhatsapp } from 'react-icons/fa6';
import logo from '../../assets/logo.svg';
import { contacts, linkProps, messengers } from '../../config/site';
import { useI18n } from '../../i18n';
import { navItems } from '../../lib/nav';
import { homePath } from '../../lib/routes';
import { cn } from '../../lib/cn';
import { LangMenu, LangSwitch } from './LangSwitch';

/* Общие классы, чтобы не повторять по файлу */
const wrap = 'mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8';

const ctaButton =
  'inline-flex items-center justify-center gap-2 rounded-full bg-lime-400 font-display font-semibold text-forest-950 shadow-cta transition-[translate,scale,background-color] duration-200 hover:-translate-y-0.5 hover:bg-lime-300 active:scale-[0.97]';

const messengerButton =
  'flex flex-col items-center gap-1.5 rounded-2xl border-2 border-forest-900/15 px-2 py-3 font-display text-xs font-semibold text-forest-900 transition-[scale,background-color] duration-200 active:scale-95 active:bg-forest-900/10';

const contactIcons = {
  phone: PiPhoneCallFill,
  telegram: FaTelegram,
  viber: FaViber,
  whatsapp: FaWhatsapp,
} as const;

export function Header() {
  const { lang, page, t } = useI18n();
  const navigation = navItems(t, lang);
  const isHome = page.kind === 'home';

  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const contactRef = useRef<HTMLDivElement>(null);

  /* Выпадающее меню «Записатися» (десктоп): закрывается кликом снаружи и Escape */
  useEffect(() => {
    if (!contactOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!contactRef.current?.contains(event.target as Node))
        setContactOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setContactOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [contactOpen]);

  /* Фон шапки появляется после небольшого скролла.
     Слушатель passive + rAF, состояние меняется только при смене значения. */
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      setScrolled(window.scrollY > 8);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  /* Пока меню открыто: страница не скроллится, Escape закрывает,
     при переходе на ширину с полным меню (xl) закрывается само. */
  useEffect(() => {
    if (!open) return;

    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = 'hidden';

    const desktop = window.matchMedia('(min-width: 1280px)');
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    const onResize = (event: MediaQueryListEvent) => {
      if (event.matches) setOpen(false);
    };

    window.addEventListener('keydown', onKeyDown);
    desktop.addEventListener('change', onResize);
    return () => {
      root.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
      desktop.removeEventListener('change', onResize);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-50">
      {/* Фон: сверху его нет, при скролле или открытом меню плавно появляется.
          Без backdrop-blur: размытие под липкой шапкой перерисовывается на каждом кадре
          прокрутки и давало подвисания до 200+ мс. Сплошной фон: сквозь него не проступает текст. */}
      <div
        aria-hidden
        className={cn(
          'absolute inset-0 -z-10 border-b border-forest-900/10 bg-cream-100 transition-opacity duration-300',
          scrolled || open ? 'opacity-100' : 'opacity-0',
        )}
      />

      <div
        className={cn(
          wrap,
          'flex h-16 items-center justify-between gap-4 lg:h-[4.5rem]',
        )}
      >
        <a
          href={isHome ? '#top' : homePath(lang)}
          aria-label={t.header.homeAria}
          className="shrink-0 rounded-md"
        >
          <img
            src={logo}
            alt="UTopiar Garden"
            width={336}
            height={93}
            className="h-9 w-auto lg:h-10"
          />
        </a>

        {/* Навигация: десктоп от 1280px. Уже (1024–1279) пункты живут в бургер-меню */}
        <nav aria-label={t.header.mainNav} className="hidden xl:block">
          <ul className="flex items-center gap-1">
            {navigation.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="group relative block px-3 py-2 font-medium whitespace-nowrap text-ink-700 transition-colors hover:text-forest-900"
                >
                  {item.label}
                  <span
                    aria-hidden
                    className="absolute inset-x-3 bottom-0.5 h-[3px] origin-left scale-x-0 rounded-full bg-lime-500 transition-transform duration-300 ease-out group-hover:scale-x-100"
                  />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Справа: от 1024px. Язык + кнопка с мини-меню из трёх мессенджеров */}
        <div className="ml-auto hidden shrink-0 items-center gap-3 lg:flex xl:ml-0">
          <LangMenu />

          <div ref={contactRef} className="relative">
            <button
              type="button"
              aria-haspopup="true"
              aria-expanded={contactOpen}
              aria-controls="contact-menu"
              onClick={() => setContactOpen((value) => !value)}
              className={cn(ctaButton, 'h-11 px-5 text-sm')}
            >
              {t.header.cta}
              <PiCaretDownBold
                aria-hidden
                className={cn(
                  'size-4 transition-transform duration-200',
                  contactOpen && 'rotate-180',
                )}
              />
            </button>

            <div
              id="contact-menu"
              className={cn(
                'absolute top-full right-0 mt-3 flex origin-top-right gap-2 rounded-2xl border border-forest-900/10 bg-cream-50 p-2 shadow-lift transition-[opacity,translate,scale,visibility] duration-200 ease-out',
                contactOpen
                  ? 'visible translate-y-0 scale-100 opacity-100'
                  : 'invisible -translate-y-2 scale-95 opacity-0',
              )}
            >
              {[contacts.phone, ...messengers].map((c) => {
                const Icon = contactIcons[c.id as keyof typeof contactIcons];
                return (
                  <a
                    key={c.id}
                    href={c.href}
                    {...linkProps(c)}
                    aria-label={
                      c.id === 'phone'
                        ? `${t.common.call} ${c.display}`
                        : `${t.common.bookIn} ${c.name}`
                    }
                    title={c.id === 'phone' ? c.display : c.name}
                    tabIndex={contactOpen ? 0 : -1}
                    onClick={() => setContactOpen(false)}
                    className="grid size-12 place-items-center rounded-xl bg-forest-900 text-cream-50 transition-[translate,background-color,color] duration-200 hover:-translate-y-0.5 hover:bg-lime-400 hover:text-forest-950"
                  >
                    <Icon aria-hidden className="size-6" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>

        {/* Справа: телефон (звонок + бургер); на 1024–1279 только бургер */}
        <div className="flex items-center gap-2 xl:hidden">
          <a
            href={contacts.phone.href}
            aria-label={`${t.common.call} ${contacts.phone.display}`}
            className="relative grid size-11 lg:hidden place-items-center rounded-full bg-lime-400 text-forest-950 shadow-cta transition-[scale] duration-200 active:scale-95"
          >
            {/* Пульсирующее кольцо: только transform + opacity */}
            <span
              aria-hidden
              className="absolute inset-0 animate-ring rounded-full bg-lime-400"
            />
            <PiPhoneCallFill
              aria-hidden
              className="relative size-5"
            />
          </a>

          <button
            type="button"
            aria-label={open ? t.header.closeMenu : t.header.openMenu}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((value) => !value)}
            className="grid size-11 place-items-center rounded-full bg-forest-900 text-cream-50 transition-[scale] duration-200 active:scale-95"
          >
            {/* Две полоски → крестик */}
            <span aria-hidden className="relative block h-2.5 w-5">
              <span
                className={cn(
                  'absolute top-0 left-0 h-0.5 w-full rounded-full bg-current transition-transform duration-300 ease-out',
                  open && 'translate-y-1 rotate-45',
                )}
              />
              <span
                className={cn(
                  'absolute bottom-0 left-0 h-0.5 w-full rounded-full bg-current transition-transform duration-300 ease-out',
                  open && '-translate-y-1 -rotate-45',
                )}
              />
            </span>
          </button>
        </div>
      </div>

      {/* Мобильное меню на весь экран. Анимация: только opacity + translate (GPU).
          top = высота шапки: 4rem на телефоне, 4.5rem от lg. */}
      <div
        id="mobile-menu"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        className={cn(
          'bg-grain fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto overscroll-contain bg-cream-100 transition-[opacity,translate,visibility] duration-300 ease-out lg:top-[4.5rem] xl:hidden',
          open
            ? 'visible translate-y-0 opacity-100'
            : 'invisible -translate-y-3 opacity-0',
        )}
      >
        <div className={cn(wrap, 'flex min-h-full flex-col py-4')}>
          <nav aria-label={t.header.mobileNav}>
            <ul>
              {navigation.map((item, index) => (
                <li
                  key={item.href}
                  style={{
                    transitionDelay: open ? `${80 + index * 50}ms` : '0ms',
                  }}
                  className={cn(
                    'transition-[opacity,translate] duration-400 ease-out',
                    open
                      ? 'translate-y-0 opacity-100'
                      : 'translate-y-3 opacity-0',
                  )}
                >
                  <a
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between border-b border-forest-900/10 py-4 font-display text-2xl font-semibold text-forest-900 transition-colors active:text-forest-600"
                  >
                    {item.label}
                    <PiArrowUpRightBold
                      aria-hidden
                      className="size-5 text-lime-500"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div
            style={{
              transitionDelay: open
                ? `${80 + navigation.length * 50}ms`
                : '0ms',
            }}
            className={cn(
              'mt-auto pt-8 transition-[opacity,translate] duration-400 ease-out',
              open ? 'translate-y-0 opacity-100' : 'translate-y-3 opacity-0',
            )}
          >
            <LangSwitch className="mb-6 w-max lg:hidden" />

            <p className="mb-3 text-sm text-ink-500">{t.header.menuHint}</p>

            <a
              href={contacts.telegram.href}
              {...linkProps(contacts.telegram)}
              className={cn(ctaButton, 'h-14 w-full px-8 text-base')}
            >
              <FaTelegram aria-hidden className="size-5" />
              {t.common.bookIn} Telegram
            </a>

            <div className="mt-3 grid grid-cols-3 gap-3">
              <a href={contacts.viber.href} className={messengerButton}>
                <FaViber aria-hidden className="size-5" />
                Viber
              </a>
              <a
                href={contacts.whatsapp.href}
                {...linkProps(contacts.whatsapp)}
                className={messengerButton}
              >
                <FaWhatsapp aria-hidden className="size-5" />
                WhatsApp
              </a>
              <a href={contacts.phone.href} className={messengerButton}>
                <PiPhoneCallBold aria-hidden className="size-5" />
                {t.common.callShort}
              </a>
            </div>

            <p className="mt-4 pb-2 text-center text-sm text-ink-500">
              {t.business.workHours}
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
