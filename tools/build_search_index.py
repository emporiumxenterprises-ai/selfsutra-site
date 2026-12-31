#!/usr/bin/env python3
"""Builds search/pages.json for /search/: one short entry per page (not the 2,100 verse pages, which are searched from gita/gita.json, nor
the daily panchang pages), plus books and baby names. Run from the repo root after adding pages: python3 tools/build_search_index.py"""
import glob, re, html, json, importlib.util
KIND = {'nakshatra': 'Nakshatra', 'stotra': 'Stotra', 'ribhu-gita': 'Ribhu Gita', 'gita-quotes': 'Gita quotes', 'baby-names': 'Baby names', 'rashifal': 'Rashifal', 'muhurat': 'Muhurat', 'bhagavad-gita': 'Bhagavad Gita',
        'darshan': 'Darshan', 'astronomy': 'Astronomy', 'books': 'Books', 'sakha': 'Sakha', 'today': 'Timings'}
out = []
for p in sorted(glob.glob('**/index.html', recursive=True)):
    u = '/' + p[:-10]; top = u.split('/')[1]
    if top in ('hi', 'mr', 'vrindavan', 'search', 'privacy', 'terms') or '/verse-' in u or re.match(r'/panchang/\d', u): continue
    t = open(p, encoding='utf8').read()
    if re.search(r'name="robots"[^>]*noindex', t): continue
    title = html.unescape(re.search(r'<title>(.*?)</title>', t, re.S)[1]); d = re.search(r'name="description" content="(.*?)"', t)
    h1 = re.search(r'<h1[^>]*>(.*?)</h1>', t, re.S); h1 = re.sub(r'\s+', ' ', html.unescape(re.sub('<[^>]+>', ' ', h1[1]))).strip() if h1 else ''
    out.append([u, KIND.get(top, 'Tool' if top else 'Home'), title, html.unescape(d[1]) if d else '', h1])
bk = open('books/index.html', encoding='utf8').read()
js = open('gita/screens-main.js', encoding='utf8').read(); js = js[js.index('const MY_BOOKS'):]; js = js[:js.index('\n];')]
for l in js.split('\n')[1:]:
    s = re.findall(r"'((?:[^'\\]|\\.)*)'", l); u = s[7]
    out.append([u, 'Books', ' · '.join(s[:3]), s[3], ''])
src = open('tools/build_baby_names.py', encoding='utf8').read(); m = re.search(r'^N = \[[\s\S]*?^\s?\]$', src, re.M)
N = eval(m[0][4:], {}); slug = lambda n: n.lower().replace(' ', '-')
seen = {}
for n in N:
    for who, lst in (('boy', n[5]), ('girl', n[6])):
        for a, b, c in lst: seen.setdefault((a, b), [f'/baby-names/{slug(n[0])}/', 'Name', f'{a} · {b}', f'{c}. A {who} name for {n[0]} nakshatra.', ''])
out += seen.values()
json.dump(out, open('search/pages.json', 'w', encoding='utf8'), ensure_ascii=False, separators=(',', ':'))
print(len(out), 'entries')
