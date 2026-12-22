/*
  Які символи є у шрифтах сайту (scripts/fonts.mjs їх вирізає, prerender перевіряє тексти).
  Додали в тексти незвичний символ і prerender попередив? Допишіть діапазон сюди й запустіть npm run fonts.
*/
export const CHARSET_RANGES = [
  [0x20, 0x7e], // латиниця, цифри, знаки
  [0xa0, 0xbb], // нерозривний пробіл, ©, «», ², ·
  [0xd7, 0xd7], // ×
  [0x301, 0x301], // наголос
  [0x400, 0x45f], // кирилиця
  [0x490, 0x491], // Ґ ґ
  [0x2010, 0x2027], // тире, лапки, …
  [0x2030, 0x203a], // ‰ ‹ ›
  [0x20b4, 0x20b4], // ₴
  [0x2116, 0x2116], // №
  [0x2190, 0x2193], // стрілки
  [0x2212, 0x2212], // мінус
];

export const charsetText = () => {
  let text = '';
  for (const [from, to] of CHARSET_RANGES)
    for (let c = from; c <= to; c++) text += String.fromCodePoint(c);
  return text;
};

export const inCharset = (char) => {
  const code = char.codePointAt(0);
  return CHARSET_RANGES.some(([from, to]) => code >= from && code <= to);
};
