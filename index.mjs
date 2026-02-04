import fs from 'fs';
import path from 'path';

// --- CONFIGURATION ---
const LOGO_URL = 'https://i.postimg.cc/fLzYD5nf/logo.png';

// --- DATA ---
const MENU = [
  {
    id: 'soft-drinks',
    title: 'SOFT DRINKS',
    items: [
      { name: 'Water', description: 'Still / Sparkling mineral water.', price: '€0.50' },
      { name: 'Sparkling Water', description: 'Refreshing sparkling water served with lemon 33cl.', price: '€3.30' },
      { name: 'Coca-Cola', description: 'Classic 33cl can served with ice and lemon.', price: '€3.00' },
      { name: 'Fanta', description: 'Orange soda 33cl.', price: '€3.00' },
      { name: 'Energy Drink', description: 'Not time to sleep right now. Served with lemon 33cl.', price: '€4.00' },
    ],
  },
  {
    id: 'drinks',
    title: 'DRINKS',
    items: [
      { name: 'Whiskey', description: 'Choice of Scotch, Bourbon or Irish whiskey.', price: '€8.00' },
      { name: 'Vodka', description: 'Premium vodka 45% vol.', price: '€7.00' },
      { name: 'Rum', description: 'Dark or white rum 45% vol.', price: '€9.00' },
    ],
  },
  {
    id: 'cocktails',
    title: 'COCKTAILS',
    items: [
      { name: 'Aperol Spritz', description: 'Aperol, prosecco, soda water and orange slice.', price: '€7.00' },
      { name: 'Mojito', description: 'White rum, sugar, lime juice, soda water, and mint.', price: '€8.00' },
      { name: 'Mai Tai', description: 'White rum, sugar, lime juice, soda water, and mint.', price: '€8.00' },
      { name: 'Zombie', description: 'White rum, sugar, lime juice, soda water, and mint.', price: '€10.00' },
    ],
  },
];

function escapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function renderMenuItems() {
  return MENU.map((cat) => {
    const itemsHtml = cat.items.map((item) => `
      <li class="item">
        <div class="item__row">
          <span class="item__name">${escapeHtml(item.name)}</span>
          <span class="item__price">${escapeHtml(item.price ?? '')}</span>
        </div>
        <div class="item__dropdown">
            <div class="dropdown-content">
                <img src="{{LOGO_URL}}" class="item__img" alt="${escapeHtml(item.name)}" loading="lazy">
                <div class="item__desc">${escapeHtml(item.description ?? '')}</div>
            </div>
        </div>
      </li>`
    ).join('');

    return `
      <section class="category" id="cat-${escapeHtml(cat.id)}">
        <details class="category__details">
          <summary class="category__summary">
            <span class="category__title">${escapeHtml(cat.title)}</span>
            
            <div class="category__icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <polyline points="18 15 12 9 6 15"></polyline>
              </svg>
            </div>
            
          </summary>
          <ul class="items">
            ${itemsHtml}
          </ul>
        </details>
      </section>`;
  }).join('');
}

function loadFile(filename) {
  const filePath = path.join(process.cwd(), filename);
  if (!fs.existsSync(filePath)) {
    console.error(`[ERROR] File missing: ${filePath}`);
    return '';
  }
  return fs.readFileSync(filePath);
}

export const handler = async (event) => {
  try {
    const cssRaw = loadFile('style.css').toString();
    let htmlContent = loadFile('template.html').toString();

    if (!htmlContent) return { statusCode: 500, body: 'Error: template.html missing' };

    const cssContent = `<style>${cssRaw}</style>`;
    const menuHtml = renderMenuItems();

    htmlContent = htmlContent
      .replace('</head>', `${cssContent}</head>`)
      .replace('{{MENU_CONTENT}}', menuHtml)
      .replace(/{{LOGO_URL}}/g, LOGO_URL);

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
      },
      body: htmlContent,
    };

  } catch (error) {
    console.error('[CRITICAL ERROR]', error);
    return {
      statusCode: 500,
      body: `Internal Server Error: ${error.message}`,
    };
  }
};
