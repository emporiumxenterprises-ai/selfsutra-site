#!/usr/bin/env python3
"""Bring the Gita web app's texts up to date with the Android app.

    python3 tools/sync_gita_app.py /path/to/GitaApp/app/src/main/assets

Copies the app's texts into gita/ in the shapes the web app reads. Screens are not touched.
Afterwards raise V in gita/sw.js so people get the new files.
"""
import json, re, sys
from pathlib import Path

A = Path(sys.argv[1]); G = Path(__file__).resolve().parent.parent / 'gita'
load = lambda p: json.loads(Path(p).read_text(encoding='utf-8'))
def save(name, o): (G / name).write_text(json.dumps(o, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')

# the 701 shlokas: meanings and takeaways (the Sanskrit and the speaker stay as they are on the web)
own, hi, mr, web = load(A/'gita_own.json'), load(A/'gita_hi.json'), load(A/'gita_mr.json'), load(G/'gita.json')
for v in web['v']:
    k = f'{v[0]}.{v[1]}'
    v[5], v[6], v[7], v[8] = own[k]['en'], hi[k], mr[k], own[k]['t']
save('gita.json', web)

# under each shloka
p = load(A/'purports.json'); save('purports.json', {k: [x.get('en', ''), x.get('hi', ''), x.get('mr', '')] for k, x in p.items()})
save('words.json', load(A/'words.json'))
save('live_shlokas.json', load(A/'live_shlokas.json'))
save('voice_times.json', load(A/'voice_times.json'))

# daily and life questions
for n in ('life_qa.json', 'dilemmas.json', 'guidance.json', 'bhaktas.json', 'calendar.json'): save(n, load(A/n))
save('narada.json', [[s['n'], s['sa'], s['tr'], s['t'], s.get('x', [])] for s in load(A/'narada.json')])

# the other Gitas
for g in ('ribhu', 'kapila', 'avadhuta', 'jivanmukta'): save(g + '.json', load(A/f'gita_{g}.json'))

# interface words: the app's list first, then anything only the web has
app, old = load(A/'ui_strings.json'), load(G/'ui_strings.json')
save('ui_strings.json', {k: app[k] + [r for r in old[k] if r[0] not in {x[0] for x in app[k]}] for k in ('plain', 'patterns')})

# leelas inside data.js
s = (G/'data.js').read_text(encoding='utf-8'); i = s.index('const D=') + 8
d, e = json.JSONDecoder().raw_decode(s[i:]); d['leelas'] = load(A/'app_extra.json')['leelas']
(G/'data.js').write_text(s[:i] + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + s[i+e:], encoding='utf-8')
print('done')
