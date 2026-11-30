const form = document.querySelector('#estimate');
const message = document.querySelector('#message');
const money = value => new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB' }).format(value / 100);
async function api(path, options) {
  const response = await fetch(path, options);
  if (response.status === 204) return;
  const body = await response.json();
  if (!response.ok) throw new Error(body.error || 'Ошибка запроса');
  return body;
}
function element(tag, text) { const el = document.createElement(tag); el.textContent = text; return el; }
async function refresh() {
  const estimates = await api('/api/estimates');
  const saved = document.querySelector('#saved'); saved.replaceChildren();
  if (!estimates.length) saved.append(element('p', 'Пока нет сохранённых смет.'));
  for (const estimate of estimates) {
    const row = element('div', ''); row.className = 'saved';
    row.append(element('span', `${estimate.projectName} · ${money(estimate.totalKopecks)}`));
    const remove = element('button', 'Удалить'); remove.type = 'button';
    remove.addEventListener('click', async () => {
      if (!confirm(`Удалить смету «${estimate.projectName}»?`)) return;
      try { await api(`/api/estimates/${estimate.id}`, { method: 'DELETE' }); await refresh(); } catch (error) { message.textContent = error.message; }
    });
    row.append(remove); saved.append(row);
  }
}
form.addEventListener('submit', async event => {
  event.preventDefault();
  const input = { projectName: form.elements.projectName.value, discountPercent: Number(form.elements.discountPercent.value), items: [...document.querySelectorAll('[data-service]')].filter(el => Number(el.value) > 0).map(el => ({ serviceId: el.dataset.service, quantity: Number(el.value) })) };
  const save = event.submitter?.value === 'save';
  const buttons = [...form.querySelectorAll('button')]; buttons.forEach(b => b.disabled = true);
  try {
    const result = await api(save ? '/api/estimates' : '/api/estimates/preview', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(input) });
    document.querySelector('#result').hidden = false;
    document.querySelector('#lines').replaceChildren(...result.items.map(line => element('p', `${line.name} × ${line.quantity}: ${money(line.totalKopecks)}`)));
    document.querySelector('#total').textContent = `Итого: ${money(result.totalKopecks)} · скидка ${money(result.discountKopecks)}`;
    message.textContent = save ? 'Смета сохранена.' : 'Расчёт готов.';
    if (save) await refresh();
  } catch (error) { message.textContent = error.message; document.querySelector('#result').hidden = true; }
  finally { buttons.forEach(b => b.disabled = false); }
});
document.querySelector('#refresh').addEventListener('click', () => refresh().catch(error => message.textContent = error.message));
async function init() {
  for (const service of await api('/api/services')) {
    const label = element('label', ''); label.className = 'service';
    const info = element('span', `${service.category} · ${service.name}`); info.append(element('small', `${money(service.priceKopecks)} / ${service.unit}`));
    label.append(info);
    const input = document.createElement('input'); input.type = 'number'; input.min = '0'; input.max = '1000'; input.step = '1'; input.value = '0'; input.required = true; input.dataset.service = service.id; input.setAttribute('aria-label', `Количество: ${service.name}`);
    label.append(input); document.querySelector('#services').append(label);
  }
  await refresh();
}
init().catch(error => message.textContent = error.message);
