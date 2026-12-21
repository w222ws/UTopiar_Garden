/*
  Цілі для аналітики: клік по телефону та месенджерах.
  Подія contact_click з method = phone | telegram | viber | whatsapp.
  - є gtag (GA4) → gtag('event', 'contact_click', …)
  - інакше → dataLayer.push (Google Tag Manager)
  Поки аналітика не підключена, нічого не відбувається.
*/
type Method = 'phone' | 'telegram' | 'viber' | 'whatsapp';

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
    gtag?: (...args: unknown[]) => void;
  }
}

function methodOf(href: string): Method | null {
  if (href.startsWith('tel:')) return 'phone';
  if (href.startsWith('viber:')) return 'viber';
  if (/^https:\/\/t\.me\//.test(href)) return 'telegram';
  if (/^https:\/\/wa\.me\//.test(href)) return 'whatsapp';
  return null;
}

export function initGoals() {
  document.addEventListener(
    'click',
    (event) => {
      const link = (event.target as Element | null)?.closest?.('a[href]');
      const method = link && methodOf(link.getAttribute('href') ?? '');
      if (!method) return;
      const params = { method, page_path: location.pathname };
      if (typeof window.gtag === 'function') {
        window.gtag('event', 'contact_click', params);
      } else if (window.dataLayer) {
        window.dataLayer.push({ event: 'contact_click', ...params });
      }
    },
    { capture: true },
  );
}
