import type { Dict } from '../i18n';
import { homePath, type Lang } from './routes';

/** Якорі секцій головної. Порядок = порядок у меню. */
export const NAV_KEYS = ['services', 'works', 'steps', 'reviews', 'faq'] as const;

/** Пункти меню. Посилання повні (/#services, /ru/#faq), тож працюють з будь-якої сторінки. */
export const navItems = (t: Dict, lang: Lang) =>
  NAV_KEYS.map((key) => ({ label: t.nav[key], href: `${homePath(lang)}#${key}` }));
