import type { GroupId, ServiceId, Unit } from '../config/services';

export interface FaqItem {
  q: string;
  a: string;
  /** Необов'язковий список під відповіддю */
  list?: string[];
}

export interface GroupText {
  /** Коротка назва для вкладки на телефоні */
  short: string;
  title: string;
  subtitle?: string;
  /** Що входить (зелений блок, для абонемента) */
  includes?: string[];
  /** Рядок під зеленим блоком */
  includesNote?: string;
}

export interface ServiceNameText {
  name: string;
  /** Дрібний рядок під назвою в прайсі */
  note?: string;
}

/** Текст окремої сторінки послуги */
export interface ServicePageText {
  /** <title>, до ~60 символів, з містом */
  title: string;
  /** meta description, до ~160 символів */
  description: string;
  /** Заголовок сторінки, з містом */
  h1: string;
  /** 1–2 речення під заголовком */
  lead: string;
  /** Абзаци «про послугу» */
  about: string[];
  /** 3–5 питань саме про цю послугу */
  faq: FaqItem[];
}

export type Groups = Record<GroupId, GroupText>;
export type ServiceNames = Record<ServiceId, ServiceNameText>;
export type Units = Record<Unit, string>;
export type ServicePages = Record<ServiceId, ServicePageText>;
