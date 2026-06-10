const fs = require("fs");

let src = fs.readFileSync("grammar-trainer.jsx", "utf8");

// 1) Убираем строку импорта react — хуки возьмём из глобального React (UMD).
src = src.replace(/^[ \t]*import\s*\{[^}]*\}\s*from\s*["']react["'];?[ \t]*\r?\n/m, "");

// 2) Снимаем `export default` — в браузере без модулей это просто функция.
src = src.replace(/export\s+default\s+function\s+GrammarTrainer/, "function GrammarTrainer");

// Санити-проверки: не должно остаться import/export.
if (/\bimport\s/.test(src) || /\bexport\s/.test(src)) {
  console.error("WARN: остались import/export в исходнике!");
  process.exit(1);
}

const html = `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Grammar Recognition Trainer</title>
  <meta name="description" content="Тренажёр узнавания английской грамматики: Present Perfect, Past Perfect, Passive, Conditionals и др." />
  <!-- React (UMD) -->
  <script src="https://unpkg.com/react@18/umd/react.production.min.js" crossorigin></script>
  <script src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js" crossorigin></script>
  <!-- JSX-транспиляция в браузере -->
  <script src="https://unpkg.com/@babel/standalone@7/babel.min.js"></script>
  <!-- Tailwind (play CDN) -->
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    html, body { margin: 0; padding: 0; background: #F6F7F4; }
    #loading { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; color: #5A6170; padding: 24px; font-size: 13px; }
  </style>
</head>
<body>
  <div id="root"><div id="loading">Загрузка тренажёра…</div></div>
  <script type="text/babel" data-presets="react">
    const { useState, useEffect } = React;

${src}

    ReactDOM.createRoot(document.getElementById("root")).render(<GrammarTrainer />);
  </script>
</body>
</html>
`;

fs.writeFileSync("index.html", html);
console.log("index.html written:", fs.statSync("index.html").size, "bytes");
