/* Дані бізнесу, які не залежать від мови. Тексти інтерфейсу: src/i18n/uk.ts і ru.ts */

/** Адреса сайту без слеша в кінці. Від неї будуються canonical, hreflang, sitemap і schema. */
export const SITE_URL = 'https://utopiar-garden.dp.ua';

export const BRAND = 'UTopiar Garden';
/** Скорочення: лише як alternateName у schema.org. У <title>, og:title і twitter:title завжди повна назва BRAND, щоб Google не підміняв її */
export const BRAND_SHORT = 'UTG';

/** Код Google Search Console (meta google-site-verification). Порожньо = тег не виводиться. */
export const GOOGLE_SITE_VERIFICATION = '';

const PHONE_E164 = '+380637309392';
const PHONE_DISPLAY = '+38 (063) 730-93-92';
const TELEGRAM_USERNAME = 'EvtushenkoJenya';

export const PHONE = PHONE_E164;

export type ContactId = 'phone' | 'telegram' | 'viber' | 'whatsapp';

export interface Contact {
  id: ContactId;
  /** Назва месенджера для кнопок */
  name: string;
  /** Що показуємо користувачу */
  display: string;
  href: string;
  /** Відкривати в новій вкладці */
  external: boolean;
}

export const contacts: Record<ContactId, Contact> = {
  phone: {
    id: 'phone',
    name: 'Телефон',
    display: PHONE_DISPLAY,
    href: `tel:${PHONE_E164}`,
    external: false,
  },
  telegram: {
    id: 'telegram',
    name: 'Telegram',
    display: `@${TELEGRAM_USERNAME}`,
    href: `https://t.me/${TELEGRAM_USERNAME}`,
    external: true,
  },
  viber: {
    id: 'viber',
    name: 'Viber',
    display: PHONE_DISPLAY,
    /* Viber приймає номер лише в міжнародному форматі, «+» кодується як %2B */
    href: `viber://chat?number=${encodeURIComponent(PHONE_E164)}`,
    external: false,
  },
  whatsapp: {
    id: 'whatsapp',
    name: 'WhatsApp',
    display: PHONE_DISPLAY,
    href: `https://wa.me/${PHONE_E164.replace(/\D/g, '')}`,
    external: true,
  },
};

export const messengers = [contacts.telegram, contacts.viber, contacts.whatsapp];

/** Атрибути для посилання: месенджери в новій вкладці */
export const linkProps = (c: Contact) =>
  c.external ? { target: '_blank', rel: 'noopener noreferrer' } : {};

/** Google-картка з відгуками */
export const REVIEW_LINK = 'https://maps.app.goo.gl/kUwLaeipqwgLQymPA';

/** Для schema.org */
export const OPENING_HOURS = { opens: '08:00', closes: '21:00' } as const;

/** Мінімальна сума замовлення, грн */
export const MIN_ORDER = 2000;

/** Автор сайту (підвал). У посиланні t.me нік пишеться без «@». */
export const DEVELOPER = {
  name: 'Tarasov Kyrylo',
  telegram: 'https://t.me/off044',
};
