"""Звуки кухни CC0 с Freesound (поиск через Openverse). Пишет app/sfx/*.mp3 и app/sfx/sfx.json."""
import json, os, time, urllib.parse, urllib.request

OUT = 'app/sfx'
os.makedirs(OUT, exist_ok=True)
UA = {'User-Agent': 'CookingMiron1126-build/1.0 (indie game)'}
WANT = {  # ключ: (запрос, сколько вариантов, макс. длительность сек)
    'sizzle': ('frying pan sizzle', 2, 60), 'chop': ('knife chopping cutting board', 3, 8), 'boil': ('boiling water pot', 1, 60),
    'pour': ('pouring water', 2, 6), 'crack': ('egg crack', 2, 4), 'whisk': ('whisk bowl', 1, 8), 'bell': ('service bell desk', 1, 4),
    'coin': ('cash register', 1, 4), 'purr': ('cat purring', 1, 20), 'clink': ('cutlery clink', 3, 3), 'rain': ('rain window', 1, 90),
    'cafe': ('cafe ambience people', 1, 120), 'plate': ('ceramic plate', 2, 3), 'salt': ('salt shaker', 1, 3), 'scrub': ('dish washing sponge', 1, 10),
}


def get(url, binary=False):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
        d = r.read()
    return d if binary else json.loads(d)


have = json.load(open(os.path.join(OUT, 'sfx.json'))) if os.path.exists(os.path.join(OUT, 'sfx.json')) else {}
for key, (q, n, maxd) in WANT.items():
    if len(have.get(key, [])) >= n:
        continue
    url = 'https://api.openverse.org/v1/audio/?' + urllib.parse.urlencode({'q': q, 'license': 'cc0', 'source': 'freesound', 'page_size': 20})
    for attempt in range(4):
        try:
            res = get(url)['results']
            break
        except Exception as e:
            print('wait', key, e)
            time.sleep(20)
    else:
        continue
    out = have.get(key, [])
    for r in res:
        if len(out) >= n:
            break
        dur = (r.get('duration') or 0) / 1000
        if not r.get('url', '').startswith('https://cdn.freesound.org/') or dur == 0 or dur > maxd:
            continue
        fn = f'{key}-{len(out) + 1}.mp3'
        try:
            data = get(r['url'], True)
        except Exception as e:
            print('skip', r['title'], e)
            continue
        open(os.path.join(OUT, fn), 'wb').write(data)
        out.append({'file': fn, 'title': r['title'], 'author': r['creator'], 'license': 'CC0', 'url': r['foreign_landing_url'], 'dur': dur})
        print('ok', key, r['title'], round(dur, 1), 's')
    have[key] = out
    json.dump(have, open(os.path.join(OUT, 'sfx.json'), 'w'), ensure_ascii=False, indent=1)
    time.sleep(6)
print({k: len(v) for k, v in have.items()})
