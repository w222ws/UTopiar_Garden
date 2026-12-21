import { useEffect, useRef, useState } from 'react';
import { PiCaretDownBold, PiCheckBold, PiGlobeBold } from 'react-icons/pi';
import { useI18n } from '../../i18n';
import { LANGS, routePath, type Lang, type Page } from '../../lib/routes';
import { cn } from '../../lib/cn';

const LABEL: Record<Lang, { short: string; name: string }> = {
  uk: { short: 'UA', name: 'Українська' },
  ru: { short: 'RU', name: 'Русский' },
};

/* Та сама сторінка іншою мовою. З 404 — на головну. */
const hrefFor = (code: Lang, page: Page) =>
  routePath(code, page.kind === 'notFound' ? { kind: 'home' } : page);

/*
  Перемикачі мови — звичайні посилання на ту саму сторінку іншою мовою:
  без JS і без редиректів, тож пошуковик бачить обидві версії.
*/

/** Десктоп: кнопка показує поточну мову (UA / RU), по кліку — список мов */
export function LangMenu() {
  const { lang, page, t } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={open}
        aria-controls="lang-menu"
        aria-label={`${t.common.langSwitch}: ${LABEL[lang].name}`}
        onClick={() => setOpen((value) => !value)}
        className="inline-flex h-11 items-center gap-1.5 rounded-full border-2 border-forest-900/15 px-3.5 font-display text-sm font-semibold text-forest-900 transition-colors duration-200 hover:border-forest-900/40"
      >
        <PiGlobeBold aria-hidden className="size-4 text-forest-600" />
        {LABEL[lang].short}
        <PiCaretDownBold
          aria-hidden
          className={cn(
            'size-3.5 transition-transform duration-200',
            open && 'rotate-180',
          )}
        />
      </button>

      <ul
        id="lang-menu"
        className={cn(
          'absolute top-full right-0 mt-3 w-48 origin-top-right rounded-2xl border border-forest-900/10 bg-cream-50 p-1.5 shadow-lift transition-[opacity,translate,scale,visibility] duration-200 ease-out',
          open
            ? 'visible translate-y-0 scale-100 opacity-100'
            : 'invisible -translate-y-2 scale-95 opacity-0',
        )}
      >
        {LANGS.map((code) => {
          const current = code === lang;
          return (
            <li key={code}>
              <a
                href={hrefFor(code, page)}
                hrefLang={code}
                lang={code}
                aria-current={current ? 'page' : undefined}
                tabIndex={open ? 0 : -1}
                onClick={() => setOpen(false)}
                className={cn(
                  'flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm transition-colors duration-200',
                  current
                    ? 'bg-forest-900 text-cream-50'
                    : 'text-forest-900 hover:bg-forest-900/10',
                )}
              >
                <span className="w-6 font-display text-xs font-semibold">
                  {LABEL[code].short}
                </span>
                <span className="flex-1">{LABEL[code].name}</span>
                {current && (
                  <PiCheckBold aria-hidden className="size-4 text-lime-400" />
                )}
              </a>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** Телефонне меню: обидві мови поруч, поточна підсвічена */
export function LangSwitch({ className }: { className?: string }) {
  const { lang, page, t } = useI18n();

  return (
    <nav
      aria-label={t.common.langSwitch}
      className={cn(
        'flex shrink-0 items-center rounded-full border-2 border-forest-900/15 p-0.5',
        className,
      )}
    >
      {LANGS.map((code) => {
        const current = code === lang;
        return (
          <a
            key={code}
            href={hrefFor(code, page)}
            hrefLang={code}
            lang={code}
            aria-current={current ? 'page' : undefined}
            aria-label={LABEL[code].name}
            className={cn(
              'grid h-9 min-w-12 place-items-center rounded-full px-3 font-display text-sm font-semibold transition-colors duration-200',
              current
                ? 'bg-forest-900 text-cream-50'
                : 'text-forest-900 hover:bg-forest-900/10',
            )}
          >
            {LABEL[code].short}
          </a>
        );
      })}
    </nav>
  );
}
