#!/usr/bin/env python3
"""Генерирует docs/recipes.html (все блюда игры) и docs/patch-notes.html (история версий).
Данные: node tools/dump.js (сервер на 8765) пишет /tmp/wiki.json из живой игры. История: docs/changelog/*.md."""
import json, html, re, sys, pathlib, collections

ROOT = pathlib.Path(__file__).resolve().parent.parent
DOCS = ROOT / 'docs'
data = json.load(open(sys.argv[1] if len(sys.argv) > 1 else '/tmp/wiki.json'))
e = html.escape

HEAD = '''<!doctype html>
<html lang="ru">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="icon" href="img/icon.png">
<link rel="stylesheet" href="fonts.css">
<link rel="stylesheet" href="site.css">
</head>
<body>
<nav class="top"><div class="wrap"><a class="logo" href="./">CookingMiron1126</a><a href="./"{a0}>Игра</a><a href="recipes.html"{a1}>Рецепты</a><a href="patch-notes.html"{a2}>Что нового</a></div></nav>
'''
FOOT = '''<footer><div class="wrap">Игра Miron1126. Код и рисунки сделаны вручную, без ИИ-картинок. <a href="https://github.com/miron11265282/CookingMiron1126">GitHub</a></div></footer>
</body>
</html>
'''

def page(name, title, desc, body, cur):
    a = ['', '', '']; a[cur] = ' aria-current="page"'
    (DOCS / name).write_text(HEAD.format(title=e(title), desc=e(desc), a0=a[0], a1=a[1], a2=a[2]) + body + FOOT, encoding='utf-8')

# ---------- рецепты ----------
CU = dict(data['cu'])
CU = {'ru': {'ru': 'Бабушкина тетрадь', 'col': '#d8402b', 'price': 0}, 'gr': {'ru': 'Семейные рецепты', 'col': '#8a5a30', 'price': 0}, **CU}
seen, recs = set(), []
for r in data['r']:
    if r['id'] in seen: continue
    seen.add(r['id']); recs.append(r)
by = collections.defaultdict(list)
for r in recs: by[r['cu']].append(r)
how = {'ru': 'Открываются по одному в день.', 'gr': 'Находятся по сюжету в бабушкиной тетради.'}
chips = ''.join(f'<button type="button" data-cu="{k}" style="--c:{CU[k]["col"]}">{e(CU[k]["ru"])} <small>{len(by[k])}</small></button>' for k in CU if by[k])
secs = []
for k, c in CU.items():
    if not by[k]: continue
    note = how.get(k) or f'Кухня открывается в книге повара за {c["price"]} ₽.'
    cards = ''.join(
        f'<article class="rc" data-q="{e((r["ru"] + " " + r["en"] + " " + " ".join(r["ing"])).lower())}">'
        f'<h3>{e(r["ru"])}</h3><p class="en">{e(r["en"])} · {r["price"]} ₽</p>'
        f'<p class="ing">{e(", ".join(r["ing"]))}</p>'
        f'<details><summary>Как готовить</summary><ol>{"".join("<li>" + e(s) + "</li>" for s in r["st"])}</ol></details></article>'
        for r in by[k])
    secs.append(f'<section class="cu" id="{k}" data-cu="{k}" style="--c:{c["col"]}"><h2>{e(c["ru"])}</h2><p class="note">{e(note)}</p><div class="grid">{cards}</div></section>')
body = f'''<header class="wall"><div class="wrap"><h1>Рецепты</h1><p class="lead">Все {len(recs)} блюд игры: что нужно и как готовить. Шаги те же, что на карточке заказа в игре.</p>
<div class="find"><label for="q">Найти блюдо или продукт</label><input id="q" type="search" placeholder="например, грибы" autocomplete="off" spellcheck="false"></div>
<div class="chips"><button type="button" data-cu="" aria-pressed="true">Все</button>{chips}</div></div></header>
<main><div class="wrap">{"".join(secs)}<p class="empty" hidden>Ничего не нашлось. Попробуй другое слово.</p></div></main>
<script>
const q=document.getElementById('q'),bs=[...document.querySelectorAll('.chips button')];let cu='';
function f(){{const s=q.value.trim().toLowerCase();let n=0;document.querySelectorAll('.cu').forEach(c=>{{let m=0;c.querySelectorAll('.rc').forEach(r=>{{const ok=(!cu||c.dataset.cu===cu)&&(!s||r.dataset.q.includes(s));r.hidden=!ok;m+=ok}});c.hidden=!m;n+=m}});document.querySelector('.empty').hidden=!!n}}
q.oninput=f;bs.forEach(b=>b.onclick=()=>{{cu=b.dataset.cu;bs.forEach(x=>x.setAttribute('aria-pressed',x===b));f()}});
</script>
'''
page('recipes.html', 'Рецепты CookingMiron1126', f'Все {len(recs)} блюд игры CookingMiron1126 с продуктами и шагами.', body, 1)

# ---------- что нового ----------
def md(t):
    out, lst = [], 0
    for ln in t.splitlines():
        s = ln.rstrip()
        if not s.strip() or s.startswith('## ') or s.startswith('**Скачать'): continue
        ind = len(s) - len(s.lstrip())
        s = e(s.strip()); s = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', s)
        if s.startswith('- '):
            lvl = 2 if ind else 1
            while lst < lvl: out.append('<ul>'); lst += 1
            while lst > lvl: out.append('</ul>'); lst -= 1
            out.append('<li>' + s[2:] + '</li>')
        else:
            while lst: out.append('</ul>'); lst -= 1
            out.append('<p>' + s + '</p>')
    while lst: out.append('</ul>'); lst -= 1
    return '\n'.join(out)

notes = []
for f in sorted((ROOT / 'docs' / 'changelog').glob('*.md'), key=lambda p: [int(x) for x in p.stem.split('.')], reverse=True):
    t = f.read_text(encoding='utf-8'); m = re.match(r'## CookingMiron1126 ([\d.]+): (.+)', t)
    notes.append(f'<article class="pn" id="v{m[1]}"><h2><span class="v">{m[1]}</span> {e(m[2])}</h2>{md(t)}</article>')
body = f'''<header class="wall"><div class="wrap"><h1>Что нового</h1><p class="lead">Каждая версия игры по порядку, от свежей к первой.</p></div></header>
<main><div class="wrap narrow">{"".join(notes)}</div></main>
'''
page('patch-notes.html', 'Что нового в CookingMiron1126', 'История версий игры CookingMiron1126.', body, 2)
print('recipes', len(recs), 'versions', len(notes))
