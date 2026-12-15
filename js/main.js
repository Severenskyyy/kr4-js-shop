/* main.js — общая инициализация. Скрипты подключены в конце <body>, поэтому разметка уже готова.
   Каждая функция сама проверяет, есть ли на странице её элементы, — ошибок на других страницах не будет. */

updateCartCounter();
initPopular();
initCatalog();
initAddToCartButtons();
initCartPage();
initModals();
initForms();

// вернулись кнопкой «Назад»: браузер мог показать страницу из кэша — обновляем счётчик корзины
window.addEventListener('pageshow', updateCartCounter);
// корзину поменяли в соседней вкладке
window.addEventListener('storage', updateCartCounter);
