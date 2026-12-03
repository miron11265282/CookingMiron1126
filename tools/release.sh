#!/bin/bash
# tools/release.sh 0.2.0 "сообщение коммита" — версия в package.json и index.html, коммит, пуш, сборка релиза.
set -e
V=$1; MSG=$2
cd "$(dirname "$0")/.."
python3 - "$V" <<'P'
import json,sys,re
v=sys.argv[1]
p='desktop/package.json';d=json.load(open(p));d['version']=v;json.dump(d,open(p,'w'),ensure_ascii=False,indent=2)
p='app/index.html';s=open(p).read();s=re.sub(r"GAME_VER = '[^']*'","GAME_VER = '%s'"%v,s);open(p,'w').write(s)
p='.github/workflows/build.yml';s=open(p).read();s=re.sub(r"default: 'v[^']*'","default: 'v%s'"%v,s);open(p,'w').write(s)
P
git add -A
git -c user.name="Claude" -c user.email="noreply@anthropic.com" commit -qm "$MSG

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01YS6FRF1HFTfLDwhxD89gwP"
git push -q origin main
sleep 3
gh api -X POST repos/miron11265282/CookingMiron1126/actions/workflows/build.yml/dispatches -f ref=main -f "inputs[tag]=v$V"
echo "released v$V"
