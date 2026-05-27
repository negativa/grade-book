# Student Grades — Alpine.js

Односторінковий сайт профілю учня з оцінками з Google Таблиці.

## Файли

- `index.html` — HTML-розмітка з Alpine.js директивами
- `css/style.css` — стилі, світла/темна тема, адаптивність
- `js/app.js` — логіка Alpine.js, завантаження Google Таблиці, перемикання мови/теми
- `images/avatar.png` — аватар учня

## Формат Google Таблиці

Таблиця має містити 3 колонки:

| Предмет UA | Предмет EN | Оцінка |
|---|---|---|
| Українська мова | Ukrainian Language | 10 |
| Математика | Mathematics | 9 |

У `js/app.js` вже вставлено ID таблиці:

```js
const SPREADSHEET_ID = "1vMUQLpRbrGQRyAq9GdUsIX3iPBcTIPg8njcfauLNJRY";
```

Якщо треба читати конкретний лист, впиши назву листа:

```js
const SHEET_NAME = "Оцінки";
```

Якщо `SHEET_NAME` залишити порожнім, сайт читає перший лист таблиці.

## Важливо

Google Таблиця має бути доступна для читання або опублікована в інтернеті.
