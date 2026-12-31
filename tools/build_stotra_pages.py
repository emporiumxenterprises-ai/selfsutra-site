#!/usr/bin/env python3
"""Builds /stotra/ (library index) and /stotra/<slug>/ (one page per stotra, aarti, chalisa or mantra)
from tools/stotra/texts_*.py, in the same look as /gita-jayanti/, and adds them to sitemap.xml.
Run from the repo root: python3 tools/build_stotra_pages.py"""
import html, json, os, re, sys, datetime, glob, importlib.util
E = html.escape; B = 'https://selfsutra.com'; TODAY = datetime.date.today().isoformat()
S = []
for f in sorted(glob.glob('tools/stotra/texts_*.py')):
    sp = importlib.util.spec_from_file_location(os.path.basename(f)[:-3], f); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); S += m.S
src = open('gita-jayanti/index.html', encoding='utf-8').read()
CSS = re.search(r'<style>(.*?)</style>', src, re.S)[1] + '.lk{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px}.lk a{display:block;background:var(--cd);border-radius:18px;padding:16px 18px;text-decoration:none}.lk a span{display:block;font-family:\'Yatra One\',\'Noto Serif Devanagari\',serif;color:var(--m);font-size:18px;line-height:1.4}.lk a small{font-family:\'Unbounded\',system-ui,sans-serif;font-size:11px;color:var(--soft)}.full .sa{font-size:21px;line-height:1.85}'
KIND = {'aarti': ('Aarti', 'आरती'), 'chalisa': ('Chalisa', 'चालीसा'), 'stotra': ('Stotra', 'स्तोत्र'), 'stuti': ('Stuti', 'स्तुति'), 'mantra': ('Mantra', 'मंत्र')}
DEITY = {'Ganesha': 'गणेश', 'Vishnu': 'विष्णु', 'Krishna': 'श्री कृष्ण', 'Rama': 'श्री राम', 'Hanuman': 'हनुमान', 'Shiva': 'शिव', 'Durga': 'दुर्गा', 'Savitri': 'सविता देव'}
ORDER = list(DEITY)
FOOT = '<footer><div class="w u">© Selfsutras · <a href="/">Home</a> · <a href="/stotra/">Stotra and aarti</a> · <a href="/panchang/">Panchang</a> · <a href="/gita/">Bhagavad Gita app</a> · <a href="/books/">Books</a> · <a href="/privacy/">Privacy</a></div></footer>'
TG = "<script>document.getElementById('tg').onclick=()=>{const d=document.documentElement.classList.toggle('dark');try{localStorage.setItem('ss.dark',d)}catch{}}</script>"

def page(path, title, desc, body, ld):
    u = B + path
    return f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><script async src="/ga.js"></script><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(title)}</title><meta name="description" content="{E(desc)}"><link rel="canonical" href="{u}">
<meta property="og:type" content="article"><meta property="og:url" content="{u}"><meta property="og:site_name" content="Selfsutras"><meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta property="og:image" content="{B}/icon-512.png">
<link rel="icon" href="/icon-32.png"><link rel="apple-touch-icon" href="/icon-180.png"><link rel="stylesheet" href="/fonts.css">
<style>{CSS}</style>
<script>try{{if(JSON.parse(localStorage.getItem('ss.dark'))===true)document.documentElement.classList.add('dark')}}catch{{}}</script>
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script></head>
<body><header class="w"><nav><a href="/"><img src="/icon-192.png" alt="">selfsutras</a><button id="tg" aria-label="Switch light or dark"><i></i></button></nav></header>
<main class="w">{body}</main>
{FOOT}
{TG}</body></html>
'''

def card(s):
    return f'<a href="/stotra/{s["slug"]}/"><span lang="hi">{E(s["hi"])}</span>{E(s["en"].split(" · ")[0])}<br><small>{KIND[s["kind"]][0]} · {KIND[s["kind"]][1]}</small></a>'

os.makedirs('stotra', exist_ok=True); urls = ['/stotra/']
for s in S:
    k_en, k_hi = KIND[s['kind']]; n = 0; rows = []
    for v in s['verses']:
        t, hi, en = v[:3]; lab = v[3] if len(v) > 3 else None
        if lab in (None, 'चौपाई'): n += 1
        head = (lab + ' · ' if lab and lab != 'चौपाई' else '') + ('' if lab and lab != 'चौपाई' else f'{"Chaupai" if s["kind"]=="chalisa" else "Verse"} {n}')
        if lab == 'चौपाई': head = f'चौपाई · Chaupai {n}'
        rows.append(f'<article class="v" id="v{len(rows)+1}"><h3>{E(head.strip(" ·"))}</h3><div class="sa" lang="{"sa" if s["kind"] in ("stotra","mantra") else "hi"}">{E(t)}</div><p lang="hi"><b>हिंदी</b> {E(hi)}</p><p><b>English</b> {E(en)}</p></article>')
    full = '\n\n'.join(v[0] for v in s['verses'] if (v[3] if len(v) > 3 else '') != 'शब्दार्थ')
    same = [x for x in S if x is not s and x['deity'] == s['deity']]
    more = same + [x for x in S if x is not s and x not in same][:6 - len(same) if len(same) < 6 else 0]
    title = f'{s["en"]}: lyrics with meaning in Hindi and English · {s["hi"]}'
    body = f'''<div class="u cr"><a href="/">Home</a> / <a href="/stotra/">Stotra and aarti</a> / {E(s["en"].split(" · ")[0])}</div>
<h1>{E(s["en"].split(" · ")[0])}</h1><div class="hi1" lang="hi">{E(s["hi"])}</div>
<p>{E(s["intro_en"])}</p><p lang="hi">{E(s["intro_hi"])}</p>
<table><tr><td>Deity · देवता</td><td>{E(s["deity"] if s["deity"]!="Savitri" else "Savitr, the Sun")} · {DEITY[s["deity"]]}</td></tr><tr><td>Type · प्रकार</td><td>{k_en} · {k_hi}</td></tr><tr><td>Written by · रचना</td><td>{E(s["by_en"])}<br><span lang="hi">{E(s["by_hi"])}</span></td></tr></table>
<h2>Full text for chanting</h2><article class="v full"><div class="sa" lang="{"sa" if s["kind"] in ("stotra","mantra") else "hi"}">{E(full)}</div></article>
<p class="soft">Words differ a little between regions and families. This is the form most widely sung. The Hindi and English meanings are our own.</p>
<h2>Meaning, verse by verse</h2>
{"".join(rows)}
<h2>More stotras and aartis</h2><div class="lk">{"".join(card(x) for x in more)}</div>
<p style="margin-top:28px"><a class="b" href="/stotra/">All stotras and aartis</a></p>'''
    ld = {"@context": "https://schema.org", "@type": "Article", "headline": title, "name": s['en'], "alternateName": s['hi'], "url": f'{B}/stotra/{s["slug"]}/', "inLanguage": ["sa" if s['kind'] in ('stotra', 'mantra') else "hi", "hi", "en"], "description": s['desc'], "dateModified": TODAY, "author": {"@type": "Organization", "name": "Selfsutras", "url": B + '/'}, "publisher": {"@type": "Organization", "name": "Selfsutras", "url": B + '/', "logo": {"@type": "ImageObject", "url": B + '/icon-512.png'}}, "breadcrumb": {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Home", "item": B + '/'}, {"@type": "ListItem", "position": 2, "name": "Stotra and aarti", "item": B + '/stotra/'}, {"@type": "ListItem", "position": 3, "name": s['en']}]}}
    os.makedirs(f'stotra/{s["slug"]}', exist_ok=True)
    open(f'stotra/{s["slug"]}/index.html', 'w', encoding='utf-8').write(page(f'/stotra/{s["slug"]}/', title, s['desc'], body, ld))
    urls.append(f'/stotra/{s["slug"]}/')

groups = ''.join(f'<h2>{E(d if d!="Savitri" else "Vedic mantras")} <span class="hi1" lang="hi" style="font-size:22px">{DEITY[d] if d!="Savitri" else "वैदिक मंत्र"}</span></h2><div class="lk">{"".join(card(s) for s in S if s["deity"]==d or (d=="Savitri" and s["kind"]=="mantra" and s["deity"]=="Savitri"))}</div>' for d in ORDER if any(s['deity'] == d for s in S))
groups = groups.replace('<h2>Shiva', '<h2>Shiva', 1)
idx = f'''<div class="u cr"><a href="/">Home</a> / Stotra and aarti</div>
<h1>Stotra, aarti and chalisa</h1><div class="hi1" lang="hi">स्तोत्र, आरती और चालीसा · अर्थ सहित</div>
<p>The prayers people chant every day, each on its own page: the full text in Devanagari, then the meaning of every verse in Hindi and English. Free to read, print and chant.</p>
<p lang="hi">रोज़ गाए जाने वाले स्तोत्र, आरती और चालीसा, हर एक अपने पृष्ठ पर: पहले देवनागरी में पूरा पाठ, फिर हर श्लोक का अर्थ हिंदी और अंग्रेज़ी में।</p>
{groups}
<p class="soft" style="margin-top:28px">The texts are traditional and centuries old. The Hindi and English meanings are written by Selfsutras.</p>
<p><a class="b" href="/gita/">Read the Bhagavad Gita free</a></p>'''
ld = {"@context": "https://schema.org", "@type": "CollectionPage", "name": "Stotra, aarti and chalisa with meaning", "url": B + '/stotra/', "inLanguage": ["hi", "sa", "en"], "hasPart": [{"@type": "Article", "name": s['en'], "url": f'{B}/stotra/{s["slug"]}/'} for s in S]}
open('stotra/index.html', 'w', encoding='utf-8').write(page('/stotra/', 'Stotra, aarti and chalisa with meaning in Hindi and English · स्तोत्र और आरती', 'Hanuman Chalisa, Om Jai Jagdish Hare, Shiv Tandav Stotram, Ganesh and Durga aarti and more: full text in Devanagari with the meaning of every verse in Hindi and English.', idx, ld))

# sitemap: replace our block, keep everything else
sm = open('sitemap.xml', encoding='utf-8').read()
sm = re.sub(r'<url><loc>https://selfsutra\.com/stotra/[^<]*</loc>.*?</url>\n?', '', sm)
add = ''.join(f'<url><loc>{B}{u}</loc><lastmod>{TODAY}</lastmod><priority>{"0.8" if u=="/stotra/" else "0.7"}</priority></url>\n' for u in urls)
sm = sm.replace('</urlset>', add + '</urlset>')
open('sitemap.xml', 'w', encoding='utf-8').write(sm)
print(len(S), 'stotras,', len(urls), 'pages')
