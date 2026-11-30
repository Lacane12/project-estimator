export class InputError extends Error {}

export const services = [
  { id: 'seo-audit', category: 'SEO', name: 'SEO-аудит сайта', unit: 'проект', priceKopecks: 1500000 },
  { id: 'seo-content', category: 'SEO', name: 'Оптимизация страницы', unit: 'страница', priceKopecks: 250000 },
  { id: 'geo-audit', category: 'GEO', name: 'Аудит видимости в AI-поиске', unit: 'проект', priceKopecks: 1800000 },
  { id: 'geo-content', category: 'GEO', name: 'Подготовка материала для AI-поиска', unit: 'материал', priceKopecks: 500000 },
  { id: 'direct-setup', category: 'Директ', name: 'Настройка рекламной кампании', unit: 'кампания', priceKopecks: 1200000 },
  { id: 'direct-support', category: 'Директ', name: 'Ведение рекламной кампании', unit: 'месяц', priceKopecks: 1000000 }
];

export function calculate(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new InputError('Ожидается объект сметы');
  const { projectName, items, discountPercent = 0 } = input;
  if (typeof projectName !== 'string' || !projectName.trim() || projectName.trim().length > 120) throw new InputError('Название проекта: от 1 до 120 символов');
  if (!Number.isInteger(discountPercent) || discountPercent < 0 || discountPercent > 100) throw new InputError('Скидка: целое число от 0 до 100');
  if (!Array.isArray(items) || items.length < 1 || items.length > 100) throw new InputError('Добавьте от 1 до 100 позиций');
  const seen = new Set();
  const lines = items.map(item => {
    if (!item || typeof item !== 'object') throw new InputError('Некорректная позиция');
    const service = services.find(s => s.id === item.serviceId);
    if (!service) throw new InputError('Неизвестная услуга');
    if (seen.has(service.id)) throw new InputError('Услуга повторяется: измените количество');
    seen.add(service.id);
    if (!Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 1000) throw new InputError('Количество: целое число от 1 до 1000');
    return { serviceId: service.id, name: service.name, category: service.category, unit: service.unit, quantity: item.quantity, priceKopecks: service.priceKopecks, totalKopecks: service.priceKopecks * item.quantity };
  });
  const subtotalKopecks = lines.reduce((sum, line) => sum + line.totalKopecks, 0);
  const discountKopecks = Math.round(subtotalKopecks * discountPercent / 100);
  return { projectName: projectName.trim(), currency: 'RUB', items: lines, discountPercent, subtotalKopecks, discountKopecks, totalKopecks: subtotalKopecks - discountKopecks };
}
