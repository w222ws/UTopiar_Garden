import { money, type Service } from '../config/services';
import type { Dict } from '../i18n';

/** Ціна для людей: «від 200 грн / м²», «Договірна» */
export function priceText(service: Service, t: Dict) {
  if (!service.price) return t.common.priceOnRequest;
  const from = service.from ? `${t.common.from} ` : '';
  const unit = service.unit ? ` / ${t.units[service.unit]}` : '';
  return `${from}${money(service.price)} ${t.common.currency}${unit}`;
}
