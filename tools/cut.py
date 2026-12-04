#!/usr/bin/env python3
"""Монтаж трейлера: python3 tools/cut.py /tmp/ck/trailer OUT.mp4 [music.mp3]
Берёт запись tools/trailer.js и метки сцен, ускоряет долгие сцены, кладёт музыку."""
import json, subprocess, sys
d, out = sys.argv[1], sys.argv[2]
music = sys.argv[3] if len(sys.argv) > 3 else 'app/music/km-life-of-riley.mp3'
info = json.load(open(d + '/marks.json')); m = dict(info['marks']); v = info['video']
# сцена: (начало, конец, желаемая длина или None = как есть, ускорение не меньше 1)
plan = [('title', 'guide', None), ('guide', 'combo', 16), ('combo', 'guests', 12), ('guests', 'stations', None),
        ('stations', 'kitchen', 18), ('kitchen', 'minis', None), ('minis', 'end', 16), ('end', 'stop', None)]
parts, total = [], 0.0
for i, (a, b, want) in enumerate(plan):
    s = m[a] + (0.3 if i == 0 else 0); e = m[b]; dur = e - s; sp = max(1.0, dur / want) if want else 1.0
    parts.append(f"[0:v]trim={s:.3f}:{e:.3f},setpts=(PTS-STARTPTS)/{sp:.4f}[v{i}]"); total += dur / sp
n = len(plan)
fc = ';'.join(parts) + ';' + ''.join(f'[v{i}]' for i in range(n)) + f'concat=n={n}:v=1:a=0,fps=30,scale=1920:1080:flags=lanczos,format=yuv420p[v]'
fc += f";[1:a]atrim=0:{total:.2f},afade=t=in:d=0.6,afade=t=out:st={total - 2.5:.2f}:d=2.5,volume=0.9[a]"
cmd = ['ffmpeg', '-loglevel', 'error', '-y', '-i', v, '-stream_loop', '-1', '-i', music, '-filter_complex', fc, '-map', '[v]', '-map', '[a]',
       '-c:v', 'libx264', '-preset', 'slow', '-crf', '20', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', out]
subprocess.run(cmd, check=True); print(out, round(total, 1), 's')
