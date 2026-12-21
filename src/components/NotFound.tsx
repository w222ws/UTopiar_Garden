import {
  PiArrowRightBold,
} from 'react-icons/pi';
import { services } from '../config/services';
import { useI18n } from '../i18n';
import { homePath, servicePath } from '../lib/routes';

/* 404: коротко, з виходом на головну й на послуги. noindex ставить seo/head.ts */
export function NotFound() {
  const { lang, t } = useI18n();

  return (
    <section className="bg-grain py-16 sm:py-24">
      <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
        <p className="font-display text-[5rem] leading-none font-extrabold text-lime-500 sm:text-[7rem]">
          404
        </p>
        <h1 className="mt-4 text-[clamp(1.75rem,6vw,2.75rem)] font-extrabold">
          {t.notFound.heading}
        </h1>
        <p className="text-lead mt-4">{t.notFound.text}</p>
        <a
          href={homePath(lang)}
          className="mt-8 inline-flex h-14 items-center gap-2.5 rounded-full bg-lime-400 px-8 font-display font-semibold text-forest-950 shadow-cta transition-[translate,scale,background-color] duration-200 hover:-translate-y-0.5 hover:bg-lime-300 active:scale-[0.97]"
        >
          {t.notFound.home}
          <PiArrowRightBold aria-hidden className="size-4" />
        </a>

        <ul className="mt-12 grid gap-x-6 gap-y-1 sm:grid-cols-2">
          {services.map((s) => (
            <li key={s.id}>
              <a
                href={servicePath(lang, s.id)}
                className="inline-flex min-h-10 items-center text-ink-700 underline decoration-forest-900/20 underline-offset-4 transition-colors hover:text-forest-900"
              >
                {t.serviceNames[s.id].name}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
