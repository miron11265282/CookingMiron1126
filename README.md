<a href="https://miron11265282.github.io/CookingMiron1126/"><img src=".github/media/banner.jpg" alt="CookingMiron1126: сковородка с блином на плите" width="100%"></a>

### Уютная игра про бабушкино кафе

Бабушка оставила тебе кафе в маленьком городе. Режешь, жаришь, варишь и кормишь гостей. Никто не торопит: таймеров нет, первый блин можно спокойно испортить.

Вся графика нарисована вручную кодом, без картинок от нейросетей. [Сайт игры](https://miron11265282.github.io/CookingMiron1126/) · [Все 165 рецептов](https://miron11265282.github.io/CookingMiron1126/recipes.html) · [Что нового](https://miron11265282.github.io/CookingMiron1126/patch-notes.html)

<table>
<tr>
<td width="50%"><img src="docs/img/kitchen.jpg" alt="Кухня" width="100%"></td>
<td width="50%"><img src="docs/img/hall.jpg" alt="Зал кафе" width="100%"></td>
</tr>
<tr>
<td width="50%"><img src="docs/img/story.jpg" alt="История кафе" width="100%"></td>
<td width="50%"><img src="docs/img/city.jpg" alt="Город" width="100%"></td>
</tr>
</table>

### Скачать

| Система | Файл | Как поставить |
|---|---|---|
| Windows | [Установщик](https://github.com/miron11265282/CookingMiron1126/releases/latest/download/CookingMiron1126-Setup.exe) или [без установки](https://github.com/miron11265282/CookingMiron1126/releases/latest/download/CookingMiron1126-Portable.exe) | Если появится окно SmartScreen, нажми «Подробнее», потом «Выполнить в любом случае». |
| Mac (M1 и новее) | [CookingMiron1126-arm64.dmg](https://github.com/miron11265282/CookingMiron1126/releases/latest/download/CookingMiron1126-arm64.dmg) | Перетащи игру в «Программы». Первый раз открывай через правый клик и «Открыть». |
| Mac (Intel) | [CookingMiron1126-x64.dmg](https://github.com/miron11265282/CookingMiron1126/releases/latest/download/CookingMiron1126-x64.dmg) | Так же, как на M1. |
| Linux | [AppImage](https://github.com/miron11265282/CookingMiron1126/releases/latest/download/CookingMiron1126.AppImage) или [deb](https://github.com/miron11265282/CookingMiron1126/releases/latest/download/CookingMiron1126.deb) | AppImage: разреши запуск в свойствах файла. deb: `sudo apt install ./CookingMiron1126.deb` |

Игра обновляется сама. Её можно поставить и через [Miron Hub](https://github.com/miron11265282/MironHub): там видны уровень повара и достижения.

### Что внутри

- **Готовка мышью.** Нож режет проведением, огонь крутишь ручкой плиты, тесто взбиваешь кругами венчика, блины подбрасываешь сковородой. Соль кладёшь щепотками и пробуешь ложкой.
- **165 блюд** русской и не только кухни, у каждого гостя свой вкус.
- **История на восемь глав** про бабушку, деда Матвея и соседей, потерянные семейные рецепты и три финала. Сюжет можно выключить.
- **Свой зал:** скатерти, лампы, вывеска, ошейник для кота. Больше двухсот вещей в книге повара.
- **Город:** помощники, фудтрак, банкеты, доставка, огород, рыбалка и кулинарная школа.
- **Онлайн:** рейтинг поваров, турнир недели, облачное сохранение, свои рецепты для гостей других игроков.
- **Режимы:** бесконечный, песочница, испытание дня, дуэль и дзен. Моды, геймпад, русский и английский.

<a href="https://miron11265282.github.io/CookingMiron1126/#blini"><img src=".github/media/plate.jpg" alt="Стопка блинов со сметаной" width="100%"></a>

На [сайте](https://miron11265282.github.io/CookingMiron1126/#blini) можно самому перевернуть 3D-блин и пересчитать бабушкин рецепт на любое число блинов.

### Для разработчиков

- `app/` — игра: `src/data.js` (рецепты, гости), `src/art.js` (рисовка), `src/game.js` (готовка, сцена), `src/ui.js` (меню, обучение), `src/audio.js` (звуки). Библиотека PixiJS 8 лежит в `app/lib`.
- `desktop/` — обёртка Electron: установщик, портативная версия, автообновление.
- `docs/` — сайт игры: 3D-страница `index.html`, `recipes.html` и `patch-notes.html` (их делает `tools/mksite.py`).
- `tests/` — Playwright. Запуск: `cd app && python3 -m http.server 8765`, затем `node tests/t1.js`.

**Выпуск:** поднять `version` в `desktop/package.json` и `GAME_VER` в `app/index.html`, написать `RELEASE_NOTES.md`, запустить workflow «Build game» с тегом `vX.Y.Z`.

Сделал [Miron1126](https://miron11265282.github.io/). Новости в [Telegram](https://t.me/miron1126), трейлеры на [YouTube](https://www.youtube.com/@Miron11265).
