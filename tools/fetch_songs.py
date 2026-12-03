"""Песни со словами с ccMixter (только CC BY, не акапелла). Через curl. Дописывает app/music/tracks.json."""
import json, os, re, subprocess
OUT = 'app/music'
tracks = json.load(open(f'{OUT}/tracks.json'))
have = {t['file'] for t in tracks}
def curl(url, path=None):
    a = ['curl', '-sfL', '--max-time', '120', url] + (['-o', path] if path else [])
    r = subprocess.run(a, capture_output=True); r.check_returncode(); return r.stdout
slug = lambda s: re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')[:60]
n = 0
for i, tagset in enumerate(['female_vocals,jazz', 'male_vocals,jazz', 'female_vocals,acoustic', 'vocals,folk', 'female_vocals,lounge', 'male_vocals,acoustic', 'vocals,swing', 'female_vocals,soul', 'male_vocals,blues']):
    try: items = json.loads(curl('https://ccmixter.org/api/query?f=json&sort=rank&limit=30&lic=by&tags=' + tagset))
    except Exception as e: print('q fail', tagset, e); continue
    got = 0
    for it in items:
        lic = it.get('license_name') or ''
        tags = (it.get('upload_tags') or '')
        if 'Attribution' not in lic or any(x in lic for x in ('Noncommercial', 'NoDerivs', 'Sampling')) or 'acappella' in tags or 'nsfw' in tags and it['upload_extra'].get('nsfw'):
            continue
        fs = [f for f in it.get('files', []) if (f.get('download_url') or '').lower().endswith('.mp3')]
        if not fs: continue
        title, artist = it['upload_name'].strip(), it.get('user_real_name') or it['user_name']
        fn = 'cc-' + slug(artist + '-' + title) + '.mp3'
        if fn in have: continue
        try:
            curl(fs[0]['download_url'], f'{OUT}/{fn}')
            sz = os.path.getsize(f'{OUT}/{fn}')
            if sz < 800_000 or sz > 20 << 20: os.remove(f'{OUT}/{fn}'); continue
        except Exception as e: print('skip', title, e); continue
        have.add(fn); n += 1
        tod = ['morning', 'day', 'evening'][n % 3]
        m = re.search(r'(\d\.\d)', it.get('license_url') or '')
        tracks.append({'file': fn, 'title': title, 'artist': artist, 'license': 'CC BY ' + (m.group(1) if m else '3.0'),
                       'url': it.get('file_page_url'), 'tags': ['songs', tod] + (['jazz'] if 'jazz' in tagset or 'swing' in tagset or 'blues' in tagset else []) + (['calm'] if 'acoustic' in tagset or 'lounge' in tagset else []), 'vocal': True})
        print('ok', artist, '-', title, sz // 1024, 'KB'); got += 1
        if got >= 3: break
    if n >= 20: break
json.dump(tracks, open(f'{OUT}/tracks.json', 'w'), ensure_ascii=False, indent=1)
print('total', len(tracks), 'vocal', sum(t['vocal'] for t in tracks))
