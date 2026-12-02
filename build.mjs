import { readFile, writeFile } from 'node:fs/promises';

const [restaurantData, menuData, template] = await Promise.all(
  ['./content/restaurant.json', './content/menu.json', './src/index.html'].map((path) =>
    readFile(new URL(path, import.meta.url), 'utf8'),
  ),
);
const content = JSON.parse(restaurantData);
const menu = JSON.parse(menuData);

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = (value) => value.replace(/[&<>"']/g, (character) => entities[character]);
const fields = Object.fromEntries(
  Object.entries(content).map(([key, value]) => [key, escape(value)]),
);
const formatPrice = new Intl.NumberFormat('ru-RU');

fields.categoryButtons = menu.map(({ id, label }, index) =>
  `<button type="button" data-filter="${escape(id)}" aria-controls="dish-list" aria-pressed="${index === 0}">${escape(label)}</button>`,
).join('\n          ');

fields.dishItems = menu.map(({ id, label, groups }) => {
  const sections = groups.map(({ label: groupLabel, serving, items }) => {
    const heading = groupLabel ? `<h4 class="menu-group-name">${escape(groupLabel)}</h4>` : '';
    const dishes = items.map(([name, price, description = serving]) => `<li class="dish">
              <div><span class="dish-name">${escape(name)}</span>${description ? `<span class="dish-description">${escape(description)}</span>` : ''}</div>
              <span class="dish-price">${formatPrice.format(price)} ₽</span>
            </li>`).join('\n            ');
    return `${heading}<ul class="menu-items" role="list">\n            ${dishes}\n          </ul>`;
  }).join('\n          ');

  return `<section class="menu-panel" data-category="${escape(id)}" aria-label="${escape(label)}">
          <h3 class="menu-panel-title">${escape(label)}</h3>
          ${sections}
        </section>`;
}).join('\n        ');

const route = new URL('https://yandex.ru/maps/2/saint-petersburg/');
route.searchParams.set('mode', 'routes');
route.searchParams.set('rtext', `~${content.coordinates}`);
fields.route = escape(route.href);

const page = template.replace(/{{(\w+)}}/g, (_, field) => {
  if (!Object.hasOwn(fields, field)) throw new Error(`Unknown content field: ${field}`);
  return fields[field];
});

await writeFile(new URL('./docs/index.html', import.meta.url), page);
