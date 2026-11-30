import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculate, InputError, services } from '../src/domain.js';

const valid = () => ({ projectName: ' Тестовый проект ', items: [{ serviceId: 'seo-audit', quantity: 2 }, { serviceId: 'geo-content', quantity: 3 }], discountPercent: 15 });
test('смешанная смета, скидка, нормализация названия, цены сервера', () => {
  const input = valid(); input.items[0].priceKopecks = 1;
  const result = calculate(input);
  assert.equal(result.projectName, 'Тестовый проект');
  assert.equal(result.subtotalKopecks, 4500000);
  assert.equal(result.discountKopecks, 675000);
  assert.equal(result.totalKopecks, 3825000);
  assert.equal(result.currency, 'RUB');
});
test('все услуги каталога поддерживаются', () => {
  for (const service of services) assert.equal(calculate({ projectName: 'X', items: [{ serviceId: service.id, quantity: 1000 }] }).totalKopecks, service.priceKopecks * 1000);
});
test('скидка 0 по умолчанию и 100 процентов', () => {
  const input = valid(); delete input.discountPercent;
  assert.equal(calculate(input).discountKopecks, 0);
  input.discountPercent = 100;
  assert.equal(calculate(input).totalKopecks, 0);
});
for (const [name, mutate] of [
  ['пустое название', x => x.projectName = '  '],
  ['слишком длинное название', x => x.projectName = 'a'.repeat(121)],
  ['нестроковое название', x => x.projectName = 12],
  ['пустые позиции', x => x.items = []],
  ['слишком много позиций', x => x.items = Array(101).fill(x.items[0])],
  ['нет массива', x => x.items = {}],
  ['неизвестная услуга', x => x.items[0].serviceId = 'other'],
  ['повтор услуги', x => x.items.push(x.items[0])],
  ['null позиция', x => x.items = [null]],
  ...[0, -1, 1.5, 1001, '2', null].map(q => [`количество ${q}`, x => x.items[0].quantity = q]),
  ...[-1, 101, 1.5, '10', null].map(d => [`скидка ${d}`, x => x.discountPercent = d])
]) test(`валидация: ${name}`, () => { const input = valid(); mutate(input); assert.throws(() => calculate(input), InputError); });
test('необъектное тело', () => { for (const input of [null, [], 5, 'a']) assert.throws(() => calculate(input), InputError); });
