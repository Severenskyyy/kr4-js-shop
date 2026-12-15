/* catalog.js — карточки товаров, поиск, фильтр по категории и сортировка. */

const IMAGE_WIDTHS = [480, 800];
const CARD_SIZES = '(min-width: 1280px) 300px, (min-width: 1024px) 26vw, (min-width: 480px) 50vw, 100vw';

// «images/p-svr-gamer-480.webp 480w, images/p-svr-gamer-800.webp 800w»
function getSrcset(image, format) {
  return IMAGE_WIDTHS.map((width) => `images/${image}-${width}.${format} ${width}w`).join(', ');
}

// <picture>: браузер возьмёт WebP, а если не умеет — JPEG из <img>
function createPicture(product) {
  const picture = document.createElement('picture');

  const source = document.createElement('source');
  source.type = 'image/webp';
  source.srcset = getSrcset(product.image, 'webp');
  source.sizes = CARD_SIZES;
  picture.append(source);

  const image = document.createElement('img');
  image.loading = 'lazy'; // ставим до src, чтобы картинка не загрузилась раньше времени
  image.classList.add('product-card__image');
  image.width = 800;
  image.height = 600;
  image.alt = product.alt;
  picture.append(image);
  image.sizes = CARD_SIZES;
  image.srcset = getSrcset(product.image, 'jpg');
  image.src = `images/${product.image}-800.jpg`;

  return picture;
}

// Текст только для скринридера: «Цена: », « про SVR Gamer»
function createHiddenText(text) {
  const span = document.createElement('span');
  span.classList.add('visually-hidden');
  span.textContent = text;
  return span;
}

function createCardFooter(product) {
  const footer = document.createElement('div');
  footer.classList.add('product-card__footer');

  const price = document.createElement('p');
  price.classList.add('product-card__price');
  price.append(createHiddenText('Цена: '), formatPrice(product.price));
  if (product.oldPrice) {
    const oldPrice = document.createElement('s');
    oldPrice.classList.add('product-card__old-price');
    oldPrice.append(createHiddenText('Цена без скидки: '), formatPrice(product.oldPrice));
    price.append(' ', oldPrice);
  }

  const actions = document.createElement('div');
  actions.classList.add('product-card__actions');

  const cartButton = document.createElement('button');
  cartButton.type = 'button';
  cartButton.classList.add('button', 'button--primary', 'button--small');
  cartButton.textContent = 'В корзину';
  cartButton.dataset.addToCart = product.id; // id товара прочитает cart.js
  cartButton.disabled = !product.isAvailable;

  const moreLink = document.createElement('a');
  moreLink.classList.add('button', 'button--secondary', 'button--small');
  moreLink.href = 'product.html';
  moreLink.append('Подробнее', createHiddenText(` про ${product.title}`));

  actions.append(cartButton, moreLink);
  footer.append(price, actions);
  return footer;
}

// Одна карточка товара. Все тексты — через textContent, без innerHTML
function createProductCard(product) {
  const card = document.createElement('article');
  card.classList.add('product-card');
  card.dataset.category = product.category;

  const media = document.createElement('div');
  media.classList.add('product-card__media');
  media.append(createPicture(product));

  if (product.badge) {
    card.classList.add(`product-card--${product.badge.type}`);
    const badge = document.createElement('span');
    badge.classList.add('badge', `badge--${product.badge.type}`, 'product-card__badge');
    badge.textContent = product.badge.text;
    media.append(badge);
  }

  const body = document.createElement('div');
  body.classList.add('product-card__body');

  const type = document.createElement('p');
  type.classList.add('product-card__category');
  type.textContent = product.type;

  const title = document.createElement('h3');
  title.classList.add('product-card__title');
  title.textContent = product.title;

  const specs = document.createElement('ul');
  specs.classList.add('product-card__specs');
  product.specs.forEach((spec) => {
    const item = document.createElement('li');
    item.textContent = spec;
    specs.append(item);
  });

  const stock = document.createElement('p');
  stock.classList.add('product-card__stock');
  stock.textContent = product.isAvailable ? 'В наличии' : 'Нет в наличии';
  if (!product.isAvailable) {
    stock.classList.add('product-card__stock--out');
  }

  body.append(type, title, specs, stock, createCardFooter(product));
  card.append(media, body);
  return card;
}

function renderProducts(container, list) {
  container.textContent = ''; // очищаем контейнер перед новым выводом
  list.forEach((product) => {
    container.append(createProductCard(product));
  });
}

// Поиск и категория. filter() возвращает новый массив — исходный не меняется
function filterProducts(list, filters) {
  const query = filters.search.trim().toLowerCase();
  return list.filter((product) => {
    const matchesSearch = product.title.toLowerCase().includes(query);
    const matchesCategory = filters.category === 'all' || product.category === filters.category;
    return matchesSearch && matchesCategory;
  });
}

// sort() меняет массив, на котором вызван, поэтому сортируем копию
function sortProducts(list, sortType) {
  const sorted = [...list];
  if (sortType === 'price-asc') {
    sorted.sort((a, b) => a.price - b.price);
  } else if (sortType === 'price-desc') {
    sorted.sort((a, b) => b.price - a.price);
  } else if (sortType === 'title') {
    sorted.sort((a, b) => a.title.localeCompare(b.title, 'ru'));
  }
  return sorted; // 'popular' — порядок как в data.js
}

function initCatalog() {
  const list = document.querySelector('[data-catalog-list]');
  if (!list) {
    return; // на этой странице нет каталога
  }

  const form = document.querySelector('[data-catalog-filters]');
  const searchInput = document.querySelector('#catalog-search');
  const categorySelect = document.querySelector('#catalog-category');
  const sortSelect = document.querySelector('#catalog-sort');
  const count = document.querySelector('[data-catalog-count]');
  const empty = document.querySelector('[data-catalog-empty]');

  function updateCatalog() {
    const filters = {
      search: searchInput.value,
      category: categorySelect.value,
    };
    const visibleProducts = sortProducts(filterProducts(products, filters), sortSelect.value);
    renderProducts(list, visibleProducts);
    count.textContent = visibleProducts.length;
    empty.hidden = visibleProducts.length > 0;
  }

  searchInput.addEventListener('input', updateCatalog);
  categorySelect.addEventListener('change', updateCatalog);
  sortSelect.addEventListener('change', updateCatalog);

  // Enter в поле поиска не должен перезагружать страницу
  form.addEventListener('submit', (event) => {
    event.preventDefault();
  });

  document.querySelectorAll('[data-catalog-reset]').forEach((button) => {
    button.addEventListener('click', () => {
      form.reset();
      sortSelect.value = 'popular';
      updateCatalog();
      searchInput.focus();
    });
  });

  updateCatalog();
}

// «Популярное» на главной — та же функция карточки, только другой набор товаров
function initPopular() {
  const container = document.querySelector('[data-popular-list]');
  if (container) {
    renderProducts(container, products.filter((product) => product.isPopular));
  }
}
