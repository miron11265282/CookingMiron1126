// Данные: зоны стола, рецепты, гости, язык.
'use strict';
let LANG = 'ru';
const T = (ru, en) => LANG === 'en' ? en : ru;

const Z = {
  board: { x: 90, y: 318, w: 520, h: 296 },
  pan: { x: 900, y: 510, r: 140 }, pot: { x: 1175, y: 480, r: 100 },
  bowl: { x: 1420, y: 612, r: 76 }, plate: { x: 1470, y: 795, r: 94 },
  bin: { x: 1150, y: 842, r: 42 }, tin: { x: 1270, y: 842 },
  bell: { x: 930, y: 222, r: 30 }, knobPan: { x: 900, y: 724, r: 26 }, knobPot: { x: 1175, y: 724, r: 26 },
  hatch: { x: 700, y: 24, w: 260, h: 196 }, card: { x: 1336, y: 300, w: 240, h: 220 },
  pantry: { x: 30, y: 642, cw: 96, ch: 82, cols: 5 },
  tray: { x: 586, y: 828, dx: 98 }
};
const PANTRY = ['tomato', 'potato', 'onion', 'carrot', 'beet', 'cabbage', 'mushroom', 'cucumber', 'egg', 'milk', 'flour', 'tvorog', 'buckwheat', 'pelmeni', 'smetana'];
const TOOLS = [
  { ru: 'нож', en: 'knife' }, { ru: 'лопатка', en: 'spatula' }, { ru: 'ложка', en: 'spoon' }, { ru: 'венчик', en: 'whisk' }, { ru: 'соль', en: 'salt' }, { ru: 'рука', en: 'hand' }
];

// need: [продукт, сколько раз нарезать, сколько штук]
const RECIPES = [
  { id: 'eggs', ru: 'Яичница с помидорами', en: 'Fried eggs with tomatoes', price: 120, day: 1,
    parts: [{ src: 'pan', need: [['tomato', 3], ['egg', 0, 2]], cook: [.8, 1.4] }], salt: 1 },
  { id: 'potato', ru: 'Жареная картошка с луком', en: 'Fried potatoes with onion', price: 150, day: 1,
    parts: [{ src: 'pan', need: [['potato', 4], ['onion', 2]], cook: [.8, 1.4], flip: true }], salt: 2 },
  { id: 'salad', ru: 'Салат из огурцов и помидоров', en: 'Cucumber and tomato salad', price: 110, day: 1,
    parts: [{ src: 'bowl', need: [['cucumber', 3], ['tomato', 3], ['onion', 1]], stir: true }, { src: 'top', need: [['smetana', 0]] }], salt: 1 },
  { id: 'omelet', ru: 'Омлет', en: 'Omelette', price: 130, day: 2,
    parts: [{ src: 'pan', mix: ['egg', 'milk'], cook: [.8, 1.4] }], salt: 1 },
  { id: 'pelmeni', ru: 'Пельмени со сметаной', en: 'Pelmeni with sour cream', price: 170, day: 3,
    parts: [{ src: 'pot', need: [['pelmeni', 0]], cook: [.8, 2.2] }, { src: 'top', need: [['smetana', 0]] }], salt: 1 },
  { id: 'bliny', ru: 'Блины со сметаной', en: 'Bliny with sour cream', price: 140, day: 4,
    parts: [{ src: 'pan', mix: ['flour', 'milk', 'egg'], cook: [.8, 1.4], flip: true }, { src: 'top', need: [['smetana', 0]] }], salt: 0 },
  { id: 'syrniki', ru: 'Сырники', en: 'Syrniki (cheese pancakes)', price: 160, day: 5,
    parts: [{ src: 'pan', mix: ['tvorog', 'egg', 'flour'], cook: [.8, 1.4], flip: true }, { src: 'top', need: [['smetana', 0]] }], salt: 0 },
  { id: 'grechka', ru: 'Гречка с грибами', en: 'Buckwheat with mushrooms', price: 180, day: 6,
    parts: [{ src: 'pot', need: [['buckwheat', 0]], cook: [.8, 2.2] }, { src: 'pan', need: [['mushroom', 3], ['onion', 2]], cook: [.8, 1.4] }], salt: 1 },
  { id: 'shchi', ru: 'Щи', en: 'Shchi (cabbage soup)', price: 200, day: 7,
    parts: [{ src: 'pot', need: [['cabbage', 4], ['potato', 3], ['carrot', 2], ['onion', 2]], cook: [.8, 2.2], stir: true }], salt: 2 },
  { id: 'borsch', ru: 'Борщ со сметаной', en: 'Borscht with sour cream', price: 220, day: 8,
    parts: [{ src: 'pot', need: [['beet', 3], ['potato', 3], ['cabbage', 3], ['carrot', 2]], cook: [.8, 2.2], stir: true }, { src: 'top', need: [['smetana', 0]] }], salt: 2 }
];
const RBY = Object.fromEntries(RECIPES.map(r => [r.id, r]));
const SRC = { pan: ['сковороду', 'the pan'], pot: ['кастрюлю', 'the pot'], bowl: ['миску', 'the bowl'] };
const NAME = k => T(INGR[k].ru, INGR[k].en);
const NAME_ACC = { tomato: 'помидор', potato: 'картошку', onion: 'лук', carrot: 'морковь', beet: 'свёклу', cabbage: 'капусту', mushroom: 'грибы', cucumber: 'огурец' };

function steps(r) {
  const s = [];
  for (const p of r.parts) {
    if (p.src === 'top') { s.push(T('Сверху сметану на тарелку', 'Top the plate with sour cream')); continue; }
    if (p.mix) { s.push(T('В миску: ', 'Into the bowl: ') + p.mix.map(NAME).join(', ').toLowerCase()); s.push(T('Взбить венчиком, вылить в сковороду', 'Whisk, pour into the pan')); }
    for (const [k, cut, n] of (p.need || [])) {
      if (cut) s.push(T(`Нарезать ${NAME_ACC[k]}: ${cut} раз${cut > 1 && cut < 5 ? 'а' : ''}`, `Slice the ${INGR[k].en.toLowerCase()} ${cut} times`));
    }
    if (p.need) s.push(T('Всё в ' + SRC[p.src][0], 'Everything into ' + SRC[p.src][1]) + (p.need.some(x => x[2] > 1) ? T(' (яиц: 2)', ' (2 eggs)') : ''));
    if (p.cook) s.push(p.src === 'pot' ? T('Варить до готовности', 'Boil until done') : T('Жарить до золотистого', 'Fry until golden'));
    if (p.flip) s.push(T('Перевернуть лопаткой', 'Flip with the spatula'));
    if (p.stir) s.push(T('Помешать ложкой', 'Stir with the spoon'));
  }
  s.push(r.salt ? T(`Посолить: ${r.salt} щепот${r.salt > 1 ? 'ки' : 'ка'}`, `Salt: ${r.salt} pinch${r.salt > 1 ? 'es' : ''}`) : T('Не солить', 'No salt'));
  s.push(T('На тарелку и в звонок', 'Plate it and ring the bell'));
  return s;
}

// 20 гостей: внешность и свои фразы
const GUESTS = [
  { ru: 'Дед Матвей', en: 'Grandpa Matvey', skin: '#e8b48c', hair: '#d9d4c8', beard: 1, beardC: '#e9e4d8', hat: 'cap', hatC: '#4a5a4a', sweater: '#6a4a3a', glasses: 1, hi: ['Ну, внучок, покажи, чему бабушка научила!', 'Well, kiddo, show me what your grandma taught you!'] },
  { ru: 'Аня', en: 'Anya', skin: '#f0c4a0', hair: '#c9873e', hat: 'beanie', hatC: '#d8402b', scarf: '#f2a516', sweater: '#3f6f8f', hi: ['Привет! Я с работы, голодная как волк.', 'Hi! Straight from work, starving.'] },
  { ru: 'Петрович', en: 'Petrovich', skin: '#d99a72', hair: '#4a3a2a', beard: 1, hat: 'cap', hatC: '#2b3a5a', sweater: '#5a6a3a', hi: ['Мне по-быстрому, но чтоб вкусно.', 'Quick one, but make it tasty.'] },
  { ru: 'Лиза', en: 'Liza', skin: '#f5d0b0', hair: '#2a1a12', sweater: '#9a3a5a', glasses: 1, hi: ['Здравствуйте! Мне говорили, у вас уютно.', 'Hello! I heard it is cozy here.'] },
  { ru: 'Бабушка Нина', en: 'Granny Nina', skin: '#eab896', hair: '#e0ddd6', hat: 'scarf', hatC: '#b8322b', sweater: '#5a3a5a', glasses: 1, hi: ['Ох, милок, проверю тебя по всей строгости.', 'Oh dear, I will judge you strictly.'] },
  { ru: 'Тимур', en: 'Timur', skin: '#c98a62', hair: '#1a1210', beard: 1, sweater: '#2f4a3a', hi: ['Салам! Есть что-нибудь горячее?', 'Salam! Got anything hot?'] },
  { ru: 'Соня', en: 'Sonya', skin: '#f3cfae', hair: '#e8c25a', hat: 'beanie', hatC: '#8fbf5a', scarf: '#d8402b', sweater: '#e9d9b8', hi: ['Я после школы! Мама дала денег на обед.', 'Just out of school! Mum gave me lunch money.'] },
  { ru: 'Олег', en: 'Oleg', skin: '#e0a882', hair: '#6a4a2a', sweater: '#3a3a4a', glasses: 1, hi: ['Добрый день. Я пишу заметки о кафе города.', 'Good afternoon. I write notes about city cafes.'] },
  { ru: 'Вера', en: 'Vera', skin: '#f0c09a', hair: '#8a2a1a', sweater: '#d9a04a', scarf: '#3f6f8f', hi: ['Я тут проездом, хочу домашнего.', 'Just passing through, I want something homemade.'] },
  { ru: 'Гоша', en: 'Gosha', skin: '#e6b08c', hair: '#3a2a1a', hat: 'cap', hatC: '#d8402b', sweater: '#4a6a8a', hi: ['Йо! Слышал, тут готовят как в детстве.', 'Yo! Heard you cook like in childhood here.'] },
  { ru: 'Марина', en: 'Marina', skin: '#f2c8a6', hair: '#4a2a1a', sweater: '#b8653a', hi: ['Мне что-нибудь лёгкое, пожалуйста.', 'Something light, please.'] },
  { ru: 'Дядя Коля', en: 'Uncle Kolya', skin: '#d8966e', hair: '#8a8a8a', beard: 1, beardC: '#9a9a9a', hat: 'beanie', hatC: '#3a3a4a', sweater: '#6a3a2a', hi: ['С мороза бы чего потеплее.', 'Something warm after the frost.'] },
  { ru: 'Катя', en: 'Katya', skin: '#f5d4b8', hair: '#d9a04a', sweater: '#4f8a3a', glasses: 1, hi: ['А можно с собой? Шучу, тут посижу.', 'Can I take it away? Kidding, I will stay.'] },
  { ru: 'Арсений', en: 'Arseny', skin: '#e8b896', hair: '#2a2a2a', sweater: '#2a2a3a', scarf: '#8a2a4a', hi: ['Говорят, у вас лучший борщ в районе. Проверим.', 'They say you make the best borscht around. Let us see.'] },
  { ru: 'Тётя Люба', en: 'Aunt Lyuba', skin: '#eab08a', hair: '#9a3a2a', hat: 'scarf', hatC: '#3f6f8f', sweater: '#9a5a3a', hi: ['Ох, как вкусно пахнет у вас!', 'Oh, it smells so good in here!'] },
  { ru: 'Миша', en: 'Misha', skin: '#f0c8a8', hair: '#c9873e', hat: 'cap', hatC: '#4f8a3a', sweater: '#d8402b', hi: ['Я на велике мимо ехал, учуял запах.', 'Was riding by on my bike and smelled it.'] },
  { ru: 'Зоя', en: 'Zoya', skin: '#d4a07a', hair: '#1a1a1a', sweater: '#e0a83a', glasses: 1, hi: ['Мне как обычно. Ой, я у вас впервые!', 'The usual. Oh, it is my first time here!'] },
  { ru: 'Фёдор', en: 'Fyodor', skin: '#e0a882', hair: '#5a3a1a', beard: 1, sweater: '#3a5a6a', hi: ['Добрый вечер. Только не пересолите.', 'Good evening. Just do not oversalt it.'] },
  { ru: 'Варя', en: 'Varya', skin: '#f6d6bc', hair: '#e8c25a', hat: 'beanie', hatC: '#9a3a5a', scarf: '#fffaf0', sweater: '#3f6f8f', hi: ['Хочу, как у бабушки в деревне!', 'I want it like at grandma\'s in the village!'] },
  { ru: 'Степан', en: 'Stepan', skin: '#d99a72', hair: '#3a2a1a', hat: 'cap', hatC: '#6a4a3a', sweater: '#4a4a2a', glasses: 1, hi: ['Я повар на пенсии. Удивите меня.', 'I am a retired cook. Surprise me.'] }
].map((g, n) => ({ ...g, n }));

const WISH = [
  ['поподжаристей, пожалуйста', 'extra crispy, please'], ['только не пересолите', 'not too salty'], ['побольше, я голодный', 'a big portion, I am hungry'],
  ['как у бабушки', 'like grandma makes'], ['не торопитесь', 'no rush'], null, null
];
const REACT = {
  3: [['Как у бабушки! Спасибо!', 'Just like grandma\'s! Thank you!'], ['Ммм, это шедевр.', 'Mmm, a masterpiece.'], ['Я приду завтра снова!', 'I will come back tomorrow!']],
  2: [['Вкусно, спасибо.', 'Tasty, thanks.'], ['Хорошо, но можно лучше.', 'Good, could be better.'], ['Неплохо!', 'Not bad!']],
  1: [['Ну... съедобно.', 'Well... it is edible.'], ['Что-то тут не так.', 'Something is off here.']],
  0: [['Это не то, что я заказывал...', 'This is not what I ordered...'], ['Хм. Попробую в другой раз.', 'Hmm. Maybe next time.']]
};
const NOTES = {
  miss: ['Не хватает: ', 'Missing: '], coarse: ['крупно нарезано', 'cut too coarse'], raw: ['сыровато', 'undercooked'], burnt: ['подгорело', 'burnt'],
  soft: ['разварилось', 'overboiled'], lumpy: ['комочки', 'lumpy'], nostir: ['не перемешано', 'not stirred'], extra: ['лишнее: ', 'extra: '],
  salt0: ['пресно', 'bland'], salt2: ['пересолено', 'too salty'], noflip: ['одна сторона сырая', 'one side raw'], wrong: ['не то блюдо', 'wrong dish']
};
