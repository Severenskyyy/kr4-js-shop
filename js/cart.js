/* cart.js — корзина: хранение в localStorage, счётчик в шапке, страница cart.html,
   промокод и сводка корзины на странице заявки. */

const CART_KEY = 'svr-cart';
const PROMO_KEY = 'svr-promo';
const MAX_QUANTITY = 5;
const PROMO_CODES = {
  SVR10: 10, // промокод: скидка в процентах
};

// В localStorage лежит массив { id, quantity }. Цены берём из data.js, а не храним
function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return []; // в хранилище испорченные данные — начинаем с пустой корзины
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCounter();
}

function addToCart(productId) {
  const cart = loadCart();
  const item = cart.find((cartItem) => cartItem.id === productId);
  if (item) {
    item.quantity = Math.min(item.quantity + 1, MAX_QUANTITY);
  } else {
    cart.push({ id: productId, quantity: 1 });
  }
  saveCart(cart);
}

function changeQuantity(productId, step) {
  const cart = loadCart();
  const item = cart.find((cartItem) => cartItem.id === productId);
  if (!item) {
    return;
  }
  item.quantity = Math.min(item.quantity + step, MAX_QUANTITY);
  // количество дошло до нуля — убираем товар из корзины
  saveCart(item.quantity > 0 ? cart : cart.filter((cartItem) => cartItem.id !== productId));
}

function removeFromCart(productId) {
  saveCart(loadCart().filter((cartItem) => cartItem.id !== productId));
}

function clearCart() {
  localStorage.removeItem(CART_KEY);
  localStorage.removeItem(PROMO_KEY);
  updateCartCounter();
}

// Строки корзины вместе с товаром; если товара больше нет в data.js, строку пропускаем
function getCartItems() {
  return loadCart()
    .map((cartItem) => ({ ...cartItem, product: getProductById(cartItem.id) }))
    .filter((cartItem) => cartItem.product);
}

// Количество, сумма, скидка и итог — всё считаем через reduce
function getCartTotals() {
  const items = getCartItems();
  const quantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const promoCode = localStorage.getItem(PROMO_KEY);
  const percent = PROMO_CODES[promoCode] || 0;
  const discount = Math.round((subtotal * percent) / 100);
  return { items, quantity, subtotal, discount, total: subtotal - discount, promoCode, percent };
}

function updateCartCounter() {
  const { quantity } = getCartTotals();
  document.querySelectorAll('[data-cart-count]').forEach((counter) => {
    counter.textContent = quantity;
  });
}

// Кнопки «В корзину» есть в каталоге, на главной и на странице товара.
// Делегирование: один обработчик на документ ловит клики по всем таким кнопкам, даже созданным позже
function initAddToCartButtons() {
  document.addEventListener('click', (event) => {
    const button = event.target.closest('[data-add-to-cart]');
    if (!button) {
      return;
    }
    addToCart(Number(button.dataset.addToCart));
  });
}

/* ---------- страница cart.html ---------- */

function createCartButton(text, action, product, label) {
  const button = document.createElement('button');
  button.type = 'button';
  button.classList.add('cart-item__button');
  button.textContent = text;
  button.dataset.action = action;
  button.dataset.id = product.id;
  button.setAttribute('aria-label', label);
  return button;
}

function createCartItem({ product, quantity }) {
  const item = document.createElement('li');
  item.classList.add('cart-item');

  const image = document.createElement('img');
  image.classList.add('cart-item__image');
  image.src = `images/${product.image}-480.jpg`;
  image.alt = ''; // название товара написано рядом, картинка — оформление
  image.width = 120;
  image.height = 90;

  const info = document.createElement('div');
  info.classList.add('cart-item__info');
  const type = document.createElement('p');
  type.classList.add('cart-item__type');
  type.textContent = product.type;
  const title = document.createElement('p');
  title.classList.add('cart-item__title');
  title.textContent = product.title;
  const price = document.createElement('p');
  price.classList.add('cart-item__price');
  price.textContent = `${formatPrice(product.price)} за шт.`;
  info.append(type, title, price);

  const controls = document.createElement('div');
  controls.classList.add('cart-item__controls');

  const quantityBox = document.createElement('div');
  quantityBox.classList.add('cart-item__quantity');
  const minus = createCartButton('−', 'decrease', product, `Уменьшить количество: ${product.title}`);
  const count = document.createElement('span');
  count.classList.add('cart-item__count');
  count.textContent = quantity;
  const plus = createCartButton('+', 'increase', product, `Увеличить количество: ${product.title}`);
  plus.disabled = quantity >= MAX_QUANTITY;
  quantityBox.append(minus, count, plus);

  const sum = document.createElement('p');
  sum.classList.add('cart-item__sum');
  sum.textContent = formatPrice(product.price * quantity);

  const remove = createCartButton('Удалить', 'remove', product, `Удалить из корзины: ${product.title}`);
  remove.classList.add('cart-item__remove');

  controls.append(quantityBox, sum, remove);
  item.append(image, info, controls);
  return item;
}

function renderCart() {
  const list = document.querySelector('[data-cart-list]');
  const { items, quantity, subtotal, discount, total } = getCartTotals();

  list.textContent = '';
  items.forEach((item) => {
    list.append(createCartItem(item));
  });

  const isEmpty = items.length === 0;
  document.querySelector('[data-cart-empty]').hidden = !isEmpty;
  document.querySelector('[data-cart-summary]').hidden = isEmpty;
  document.querySelector('[data-cart-quantity]').textContent = quantity;
  document.querySelector('[data-cart-subtotal]').textContent = formatPrice(subtotal);
  document.querySelector('[data-cart-discount-row]').hidden = discount === 0;
  document.querySelector('[data-cart-discount]').textContent = `−${formatPrice(discount)}`;
  document.querySelector('[data-cart-total]').textContent = formatPrice(total);
}

function showPromoMessage(text, isError) {
  const message = document.querySelector('[data-promo-message]');
  message.textContent = text;
  message.classList.toggle('promo__message--error', isError);
  message.classList.toggle('promo__message--success', !isError);
}

// товар удалён: фокус — на заголовок списка, а если корзина опустела — на ссылку в каталог
function focusAfterRemove() {
  const emptyLink = document.querySelector('[data-cart-empty-link]');
  if (getCartItems().length === 0) {
    emptyLink.focus();
  } else {
    document.querySelector('#cart-list-title').focus();
  }
}

function initCartPage() {
  const list = document.querySelector('[data-cart-list]');
  if (!list) {
    return; // мы не на странице корзины
  }

  // Делегирование: один обработчик на весь список вместо обработчика на каждой кнопке
  list.addEventListener('click', (event) => {
    const button = event.target.closest('[data-action]');
    if (!button) {
      return;
    }
    const { action } = button.dataset;
    const productId = Number(button.dataset.id);
    if (action === 'increase') {
      changeQuantity(productId, 1);
    } else if (action === 'decrease') {
      changeQuantity(productId, -1);
    } else if (action === 'remove') {
      removeFromCart(productId);
    }
    renderCart();
    // список перерисован — возвращаем фокус на ту же кнопку, чтобы не потерять место при работе с клавиатуры
    const sameButton = list.querySelector(`[data-action="${action}"][data-id="${productId}"]`);
    if (sameButton && !sameButton.disabled) {
      sameButton.focus();
    } else {
      focusAfterRemove();
    }
  });

  document.querySelector('[data-cart-clear]').addEventListener('click', () => {
    clearCart();
    renderCart();
    focusAfterRemove();
  });

  const promoForm = document.querySelector('[data-promo-form]');
  promoForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const code = promoForm.elements.promo.value.trim().toUpperCase();
    if (PROMO_CODES[code]) {
      localStorage.setItem(PROMO_KEY, code);
      showPromoMessage(`Промокод ${code} применён: скидка ${PROMO_CODES[code]} %.`, false);
    } else {
      localStorage.removeItem(PROMO_KEY);
      showPromoMessage(code ? 'Такого промокода нет — проверьте написание.' : 'Введите промокод.', true);
    }
    renderCart();
  });

  const { promoCode, percent } = getCartTotals();
  if (percent) {
    promoForm.elements.promo.value = promoCode;
    showPromoMessage(`Промокод ${promoCode} применён: скидка ${percent} %.`, false);
  }

  renderCart();
}
