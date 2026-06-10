# Grammar Recognition Trainer

Тренажёр **узнавания** английской грамматики: видишь предложение — отвечаешь на вопрос о смысле (не строишь фразу сам). Темы соответствуют грамматическому треку (недели 1–9): Present Perfect vs Past Simple, Past Perfect, Passive, Conditionals, Reduced relative clauses, Modal perfects.

## Где открыть

Live: **https://ireull.github.io/grammarly/**

## Как устроено

- `grammar-trainer.jsx` — исходный React-компонент (единственная зависимость — `react`).
- `index.html` — самодостаточная страница: React, ReactDOM и Tailwind подключаются с CDN, JSX транспилируется в браузере через Babel standalone. Сборка не нужна — GitHub Pages отдаёт файл как есть.
- `build-index.cjs` — генератор `index.html` из `.jsx` (убирает `import`/`export`, оборачивает в HTML-шаблон).

## Обновить после правок в .jsx

```bash
node build-index.cjs   # пересобрать index.html
git add index.html grammar-trainer.jsx
git commit -m "update trainer"
git push
```

Прогресс пользователя хранится в `localStorage` браузера.
