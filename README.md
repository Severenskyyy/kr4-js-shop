# SVR — интерактивная версия на JavaScript

## Контрольная работа №4

Тема: «JavaScript: интерактивность, DOM, события, формы и валидация».

Проект создан на основе **КР №3** (`kr3-responsive-shop`): та же адаптивная и доступная вёрстка,
к которой добавлен чистый JavaScript без библиотек и фреймворков.

**Студент:** Кирбитов Артём Евгеньевич, группа ЭФБО-04-25

## Ссылка на опубликованный проект

- GitHub Pages: https://severenskyyy.github.io/kr4-js-shop/
- Репозиторий: https://github.com/Severenskyyy/kr4-js-shop

## Запуск

Сборка не нужна: откройте `index.html` в браузере двойным щелчком или запустите любой локальный сервер,
например в VS Code — Live Server. Скрипты подключены обычными тегами `<script>` в конце `<body>`,
поэтому всё работает и при открытии файла напрямую.

К подключениям CSS и JS добавлено `?v=3` — номер версии файлов. При обновлении сайта номер меняется, и браузер скачивает их заново, а не берёт старые копии из кэша.

## Структура проекта

```
kr4-js-shop/
├── index.html      главная: «Популярное» собирается из data.js
├── catalog.html    каталог: поиск, категория, сортировка, счётчик, пустое состояние
├── product.html    страница SVR Gamer: «В корзину» и окно «Купить в 1 клик»
├── cart.html       корзина: количество, удаление, промокод, итог
├── order.html      заявка с проверкой полей
├── contacts.html   контакты и форма обратной связи с проверкой
├── css/
│   ├── style.css         стили КР3 + корзина и сообщения форм
│   └── responsive.css    медиазапросы (Mobile First)
├── js/
│   ├── data.js           массив товаров и функции getProductById(), formatPrice()
│   ├── catalog.js        карточки, поиск, фильтр, сортировка
│   ├── cart.js           корзина, localStorage, промокод, счётчик в шапке
│   ├── modal.js          модальное окно на <dialog>
│   ├── validation.js     проверка форм и вывод ошибок
│   └── main.js           запуск всего на странице
├── fonts/, images/
├── README.md
└── .gitignore
```

## JavaScript-файлы

- `data.js` — массив `products` из 12 товаров.
  Здесь же две общие функции: `getProductById(id)` и `formatPrice(value)` (119990 → «119 990 ₽»).
- `catalog.js` — `createProductCard()` собирает карточку через `createElement`, `textContent`, `classList`, `append`;
  `filterProducts()` и `sortProducts()` — поиск, фильтр и сортировка; `initCatalog()` подключает обработчики.
- `cart.js` — корзина в `localStorage`, расчёт суммы через `reduce`, промокод, счётчик в шапке, страница корзины.
- `modal.js` — открытие окна `showModal()`, закрытие крестиком, по Esc и кликом по фону.
- `validation.js` — правила для полей, вывод ошибок под полями, имитация отправки.
- `main.js` — вызывает функции инициализации. Каждая сама проверяет, есть ли на странице её элементы,
  поэтому на других страницах скрипт не падает.

## Массив товаров

Товаров 12, структура у всех одинаковая:

```js
{
  id: 1,
  title: 'SVR Gamer',
  category: 'builds',        // совпадает с value в фильтре
  type: 'Игровой ПК',
  brand: 'SVR',
  price: 119990,             // число, а не строка
  oldPrice: null,
  isAvailable: true,
  isPopular: true,           // показывать на главной
  badge: { type: 'hit', text: 'Хит' },
  specs: ['Intel Core i7-9700K', 'MSI GeForce RTX 2070 SUPER', '32 ГБ DDR4, SSD 1 ТБ'],
  image: 'p-svr-gamer',
  alt: 'Игровой ПК SVR Gamer в корпусе со стеклянными панелями…',
}
```

## Каталог

- **Генерация карточек:** контейнер очищается (`textContent = ''`), затем для каждого товара создаётся карточка и добавляется через `append`.
- **Поиск** — событие `input`: название приводится к нижнему регистру и проверяется через `includes()`.
- **Фильтр по категории** — событие `change` у выпадающего списка.
- **Сортировка** — по цене (по возрастанию и убыванию) и по названию (`localeCompare`).
  Сортируется копия массива `[...list]`, исходный порядок в `data.js` не меняется.
- **Счётчик** «Найдено товаров» обновляется при каждом изменении.
- **Пустое состояние** — сообщение «Ничего не нашлось» с кнопкой «Сбросить фильтры».

## Формы и валидация

Проверяются три формы: заявка (`order.html`), «Купить в 1 клик» (`product.html`) и обратная связь (`contacts.html`).

- у формы атрибут `novalidate` — браузер не показывает свои подсказки, проверку делает `validation.js`;
- пустая форма не проходит: у обязательных полей появляется текст ошибки, фокус переходит на первое неверное поле;
- имя — от 2 символов, телефон — 10–12 цифр, e-mail — с `@` и доменом, нужен товар и согласие;
- ошибка выводится в абзац под полем через `textContent`, полю ставится `aria-invalid="true"` — по нему CSS рисует красную рамку;
- после первой попытки ошибки исчезают сразу, как только поле исправили;
- `alert()` не используется.

## Безопасный вывод данных

Данные товаров и всё, что вводит пользователь, выводятся только через `textContent` и `createElement`.
`innerHTML` в проекте не используется, поэтому строка вида `<img src=x onerror=…>` покажется как текст и не выполнится.

## Самостоятельные доработки

1. **Корзина** (`cart.html`): добавление из каталога, с главной и со страницы товара, изменение количества (до 5 шт.), удаление,
   очистка. Сумма считается через `reduce`. Корзина сохраняется в `localStorage` и не пропадает после перезагрузки,
   счётчик товаров виден в шапке на всех страницах.
2. **Промокод** `SVR10` — скидка 10 %: пересчитывается итог, неверный код даёт понятное сообщение.
3. **Имитация отправки заявки:** кнопка показывает «Отправляем…», затем появляется сообщение об успехе, форма очищается.

Ещё по мелочи: у карточек статус наличия — если товара нет, кнопка «В корзину» неактивна.

## Как проверить

1. Каталог: введите «sony» — останется 2 товара; выберите «Наушники»; отсортируйте по цене; введите «zzz» — появится пустое состояние.
2. Нажмите «В корзину» у пары товаров — счётчик в шапке вырастет; откройте корзину, поменяйте количество, введите промокод `SVR10`.
3. Перезагрузите страницу — корзина на месте.
4. На странице заявки нажмите «Отправить заявку» с пустыми полями, затем заполните их правильно.
5. DevTools → Console: ошибок нет ни на одной странице.

## Источники изображений

Все фото взяты из открытых источников, названия товаров соответствуют моделям на снимках.
У собственных сборок SVR название придумано, а в характеристиках указаны комплектующие, которые видны на фото
(ASUS ROG, Thermaltake, G.Skill Trident Z RGB, MSI; ASUS PRIME Z390-A, Cooler Master, Corsair; AMD Ryzen Threadripper, XFX Radeon RX 6700 XT, Lian Li).

| Файлы | Что на фото | Автор / источник | Лицензия | Ссылка |
| --- | --- | --- | --- | --- |
| `p-svr-gamer, hero, g-gamer-red` | ПК с красной подсветкой | Unsplash | Unsplash License | https://images.unsplash.com/photo-1587202372583-49330a15584d |
| `p-svr-start` | ASUS PRIME Z390-A, Cooler Master, Corsair | Unsplash | Unsplash License | https://images.unsplash.com/photo-1660855552442-1bae49431379 |
| `p-svr-studio` | Threadripper, XFX RX 6700 XT, Lian Li | Unsplash | Unsplash License | https://images.unsplash.com/photo-1624705002806-5d72df19c3ad |
| `p-rog-strix-g15` | ASUS ROG Strix G15 G513QY | D-Kuru, Wikimedia Commons | CC BY-SA 4.0 | https://commons.wikimedia.org/w/index.php?curid=112212246 |
| `p-macbook-air-m2` | Apple MacBook Air M2 | KKPCW (Kyu3), Wikimedia Commons | CC BY-SA 4.0 | https://commons.wikimedia.org/w/index.php?curid=121262188 |
| `p-dell-xps-13` | Dell XPS 13 | Unsplash | Unsplash License | https://images.unsplash.com/photo-1593642702821-c8da6771f0c6 |
| `p-hyperx-cloud` | HyperX Cloud | GEEK KAZU, Flickr | CC BY 2.0 | https://www.flickr.com/photos/152342724@N04/40218660592 |
| `p-sony-wh-1000xm4` | Sony WH-1000XM4 | Unsplash | Unsplash License | https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb |
| `p-airpods-pro` | Apple AirPods Pro | Unsplash | Unsplash License | https://images.unsplash.com/photo-1572569511254-d8f925fe2cbb |
| `p-logitech-g502` | Logitech G502 | Unsplash | Unsplash License | https://images.unsplash.com/photo-1563297007-0686b7003af7 |
| `p-keychron-k2` | Keychron K2 | Unsplash | Unsplash License | https://images.unsplash.com/photo-1618384887929-16ec33fab9ef |
| `p-dualshock-4` | Sony DualShock 4 | Unsplash | Unsplash License | https://images.unsplash.com/photo-1592840496694-26d035b52b48 |

Шрифты Unbounded и Onest — SIL Open Font License, подключены локально из пакетов Fontsource.
