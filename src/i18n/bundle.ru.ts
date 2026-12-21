/* Всё, что нужно странице на русском. Отдельный чанк: браузер грузит только свой язык. */
import { ru } from './ru';
import { servicePagesRu } from './service-pages.ru';
import type { Bundle } from './index';

export const bundle: Bundle = { dict: ru, pages: servicePagesRu };
