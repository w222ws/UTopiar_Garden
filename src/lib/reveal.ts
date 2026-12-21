/*
  Поява блоків при скролі без бібліотек.
  Блок позначаємо {...reveal(0.1)} → атрибут data-reveal (+ затримка в --d).
  Один IntersectionObserver ставить data-visible, коли блок заходить в екран,
  далі все робить CSS-анімація (index.css, розділ «Поява»): лише opacity і transform.
  Без JS (немає класу .js на <html>) блоки просто видно одразу.
*/
import type { CSSProperties } from 'react';

type Kind = 'fade' | 'mask';

/** Атрибути для блоку. kind="mask": слова виїжджають з-під маски (див. .mask-word) */
export const reveal = (delay = 0, kind: Kind = 'fade') => ({
  'data-reveal': kind,
  style: (delay ? { '--d': `${delay}s` } : undefined) as CSSProperties | undefined,
});

/** Запускається один раз після гідрації (App). Повертає функцію відписки. */
export function initReveal() {
  const items = document.querySelectorAll<HTMLElement>('[data-reveal]:not([data-visible])');
  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => (el.dataset.visible = ''));
    return () => {};
  }
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        (entry.target as HTMLElement).dataset.visible = '';
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -40px 0px' },
  );
  items.forEach((el) => observer.observe(el));
  return () => observer.disconnect();
}
