"""Скачивает музыку людей под свободными лицензиями (запуск: python3 tools/fetch_music.py, нужен доступ к incompetech.com и ccmixter.org).

- Kevin MacLeod (incompetech.com), CC BY 4.0: джаз, свинг, босса-нова, спокойное.
- Песни со словами с ccMixter, только CC BY (без NC/ND), с указанием автора.
Пишет app/music/*.mp3 и app/music/tracks.json (название, автор, лицензия, ссылка, теги).
"""
import json, os, re, sys, urllib.parse, urllib.request

OUT = 'app/music'
os.makedirs(OUT, exist_ok=True)
UA = {'User-Agent': 'CookingMiron1126-build/1.0 (indie game; github actions)'}


def get(url, binary=False, limit=40 << 20):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=60) as r:
        data = r.read(limit + 1)
    if len(data) > limit:
        raise ValueError('too big')
    return data if binary else data.decode('utf-8', 'replace')


def slug(s):
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')[:60]


MAC = {  # название: теги
    'Carefree': 'morning kitchen', 'Wallpaper': 'morning calm', 'Easy Lemon': 'morning', 'Merry Go': 'morning',
    'Pinball Spring': 'morning', 'Life of Riley': 'morning day', 'Daily Beetle': 'morning',
    'Sneaky Snitch': 'day', 'Monkeys Spinning Monkeys': 'day', 'Fluffing a Duck': 'day', 'Hep Cats': 'day jazz',
    'George Street Shuffle': 'day jazz', 'Hot Swing': 'day jazz', 'Off to Osaka': 'day', 'Fig Leaf Rag': 'day jazz',
    'Maple Leaf Rag': 'day jazz', 'Dances and Dames': 'day jazz', 'Bossa Antigua': 'evening jazz calm',
    'Local Forecast - Elevator': 'evening jazz', 'Lobby Time': 'evening jazz calm', 'Airport Lounge': 'evening jazz calm',
    'Gymnopedie No 1': 'evening calm', 'Comfortable Mystery': 'evening calm', 'Bass Walker': 'evening jazz',
    'Cool Vibes': 'evening jazz', 'Teddy Bear Waltz': 'evening calm', 'Wholesome': 'morning calm', 'Backbay Lounge': 'evening jazz calm',
    'Lightly Bouncing': 'morning', 'Amazing Plan': 'day', 'Ether Vox': 'evening calm', 'Fun in a Bottle': 'day jazz',
}

tracks = []
for title, tags in MAC.items():
    url = 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/' + urllib.parse.quote(title) + '.mp3'
    fn = 'km-' + slug(title) + '.mp3'
    try:
        data = get(url, True)
        if len(data) < 200_000 or data[:3] not in (b'ID3',) and data[:2] != b'\xff\xfb':
            raise ValueError('not mp3')
        open(os.path.join(OUT, fn), 'wb').write(data)
        tracks.append({'file': fn, 'title': title, 'artist': 'Kevin MacLeod', 'license': 'CC BY 4.0',
                       'url': 'https://incompetech.com/music/royalty-free/', 'tags': tags.split() + ['kitchen'], 'vocal': False})
        print('ok', title, len(data) // 1024, 'KB')
    except Exception as e:
        print('skip', title, e)

# песни со словами: ccMixter, только CC BY
seen = set()
for tagset in ['female_vocals,jazz', 'male_vocals,jazz', 'female_vocals,acoustic', 'vocals,folk', 'female_vocals,lounge', 'male_vocals,acoustic', 'vocals,swing']:
    q = 'https://ccmixter.org/api/query?f=json&sort=rank&limit=25&lic=by&tags=' + tagset
    try:
        items = json.loads(get(q))
    except Exception as e:
        print('ccmixter query failed', tagset, e)
        continue
    got = 0
    for it in items:
        lic = (it.get('license_name') or '')
        if 'Attribution' not in lic or 'Noncommercial' in lic or 'NoDerivs' in lic or 'Sampling' in lic:
            continue
        files = [f for f in it.get('files', []) if (f.get('download_url') or '').lower().endswith('.mp3')]
        if not files or it.get('upload_id') in seen:
            continue
        f = files[0]
        title, artist = it.get('upload_name', '').strip(), it.get('user_real_name') or it.get('user_name', '')
        fn = 'cc-' + slug(artist + '-' + title) + '.mp3'
        try:
            data = get(f['download_url'], True, 15 << 20)
            if len(data) < 300_000:
                continue
            open(os.path.join(OUT, fn), 'wb').write(data)
        except Exception as e:
            print('skip', title, e)
            continue
        seen.add(it.get('upload_id'))
        tod = ['morning', 'day', 'evening'][len(seen) % 3]
        tags = ['songs', tod] + (['jazz'] if 'jazz' in tagset or 'swing' in tagset else [])
        tracks.append({'file': fn, 'title': title, 'artist': artist, 'license': 'CC BY ' + (re.search(r'(\d\.\d)', it.get('license_url', '') or '') or [None, '3.0'])[1],
                       'url': it.get('file_page_url') or it.get('license_url'), 'tags': tags, 'vocal': True})
        print('ok song', artist, '-', title, len(data) // 1024, 'KB')
        got += 1
        if got >= 3:
            break
    if sum(t['vocal'] for t in tracks) >= 14:
        break

json.dump(tracks, open(os.path.join(OUT, 'tracks.json'), 'w'), ensure_ascii=False, indent=1)
print('total', len(tracks), 'vocal', sum(t['vocal'] for t in tracks))
sys.exit(0 if tracks else 1)
