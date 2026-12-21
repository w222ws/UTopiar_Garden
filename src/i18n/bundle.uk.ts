/* Усе, що потрібно сторінці українською. Окремий чанк: браузер вантажить лише свою мову. */
import { uk } from './uk';
import { servicePagesUk } from './service-pages.uk';
import type { Bundle } from './index';

export const bundle: Bundle = { dict: uk, pages: servicePagesUk };
