export interface ServiceItem {
  name: string;
  price?: number;
  from?: boolean;
  unit?: string;
  priceLabel?: string;
  note?: string;
}

export type IconName = 'plant' | 'grass' | 'broom' | 'calendar';

export interface ServiceGroup {
  id: string;
  short: string;
  title: string;
  subtitle?: string;
  icon: IconName;
  items: ServiceItem[];

  includes?: string[];

  includesNote?: string;
}

export const MIN_VISIT_PRICE = 2000;
export const visitLabel = 'Вартість замовлення —';

export const priceNote =
  'Вказані ціни є орієнтовними. Кінцева вартість за сотку чи рослину залежить від загального обсягу робіт, розміру та стану насаджень.';

export const serviceGroups: ServiceGroup[] = [
  {
    id: 'monthly',
    short: 'Абонемент',
    title: 'Щомісячний абонемент',
    subtitle: 'Комплексний догляд «Під ключ»',
    icon: 'calendar',
    items: [
      {
        name: 'Щомісячний абонемент',
        price: 4000,
        from: true,
        unit: 'міс',
        note: 'вартість залежить від площі ділянки, переліку рослин та регулярності виїздів (2–4 рази на місяць)',
      },
    ],
    includes: [
      'Регулярний догляд за газоном (стрижка, кромкування, аерація)',
      'Підтримка чистоти клумб',
      'Комплексний захист саду (профілактична обробка від шкідників та хвороб)',
      'Сезонне підживлення (внесення збалансованих добрив для рослин і газону)',
      'Контроль автополиву (чистота форсунок, робота ліній)',
      'Прибирання території після доглядових робіт',
    ],
    includesNote:
      'Формувальна, топіарна стрижка та глибока чистка насаджень розраховуються окремо від абонемента (за потребою)',
  },
  {
    id: 'plants',
    short: 'Рослини',
    title: 'Топіарна стрижка та догляд за рослинами',
    icon: 'plant',
    items: [
      { name: 'Топіарна стрижка рослин', price: 200, from: true },
      { name: 'Формування та догляд за нівакі', priceLabel: 'Договірна' },
      {
        name: "Чистка, зв'язка та стрижка туй",
        price: 200,
        from: true,
        unit: 'м.п.',
      },
      { name: 'Стрижка живих огорож', price: 80, from: true, unit: 'м²' },
      {
        name: 'Обрізка плодових та декоративних дерев',
        price: 150,
        from: true,
        unit: 'м.п.',
      },
      {
        name: 'Сезонна обрізка троянд, гортензій та квітучих кущів',
        price: 100,
        from: true,
      },
      {
        name: 'Комплексна обробка від хвороб та шкідників',
        price: 500,
        unit: 'сотка',
        note: 'або 1 000 грн за 10 л бакової суміші',
      },
    ],
  },
  {
    id: 'lawn',
    short: 'Газон',
    title: 'Догляд за газоном',
    icon: 'grass',
    items: [
      {
        name: 'Стрижка газону',
        price: 400,
        from: true,
        unit: 'сотка',
        note: 'газонокосаркою',
      },
      {
        name: 'Скарифікація та аерація газону',
        price: 1000,
        from: true,
        unit: 'сотка',
        note: 'вичісування / прорізання',
      },
      {
        name: 'Підживлення рослин та газону',
        price: 200,
        from: true,
        unit: 'сотка',
        note: 'внесення добрив, + вартість матеріалу',
      },
      {
        name: 'Посів газону',
        price: 250,
        from: true,
        unit: 'м²',
        note: 'з підготовкою ґрунту, + вартість матеріалу',
      },
    ],
  },
  {
    id: 'territory',
    short: 'Територія',
    title: 'Прибирання та розчищення території',
    icon: 'broom',
    items: [
      {
        name: 'Прибирання території та розчищення ділянок',
        price: 600,
        from: true,
        unit: 'сотка',
      },
      {
        name: "Покос бур'янів та занедбаних ділянок",
        price: 200,
        from: true,
        unit: 'сотка',
        note: 'тримером',
      },
      {
        name: 'Миття тротуарної плитки, парканів та споруд',
        price: 30,
        from: true,
        unit: 'м²',
        note: 'високим тиском',
      },
    ],
  },
];
