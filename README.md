# CookingMiron1126

Уютная игра про готовку. Бабушкино кафе, русские блюда, готовка мышью, без таймеров. Графика нарисована кодом вручную (Canvas 2D → текстуры PixiJS), без ИИ-картинок.

![Кухня](docs/img/kitchen.jpg)

**Скачать:** [последний релиз](https://github.com/miron11265282/CookingMiron1126/releases/latest)

## Устройство
- `app/` — игра: `src/data.js` (рецепты, гости), `src/art.js` (рисовка), `src/game.js` (готовка, сцена), `src/ui.js` (меню, обучение), `src/audio.js` (звуки). Библиотека: PixiJS 8 (`app/lib`).
- `desktop/` — Electron-обёртка (установщик, портативная версия, автообновление).
- `docs/` — сайт игры.
- `tests/` — Playwright: `t1.js` проходит обучение, `t2.js` проверяет все рецепты и конец дня. Запуск: `cd app && python3 -m http.server 8765`, затем `node tests/t1.js`.

## Выпуск
Поднять `version` в `desktop/package.json`, `GAME_VER` в `app/index.html`, написать `RELEASE_NOTES.md`, запустить workflow «Build game» с тегом `vX.Y.Z`.
