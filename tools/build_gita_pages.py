#!/usr/bin/env python3
"""Builds /bhagavad-gita/ (chapter list, 18 chapter pages, 701 shloka pages) from content/pages/gita_en.json and updates sitemap.xml.
Word by word is shown for chapters that have content/pages/words_<chapter>.txt.
Run from the repo root: python3 tools/build_gita_pages.py"""
import json,html,os,re,datetime
E=html.escape;B='https://selfsutra.com';R=json.load(open('content/pages/gita_en.json',encoding='utf-8'));CH=R['chapters'];V=R['verses']
W={}
for c in range(1,19):
    f=f'content/pages/words_{c}.txt'
    if os.path.exists(f):
        for l in open(f,encoding='utf-8'):
            n,r=l.rstrip('\n').split('|');W[c,int(n)]=[x.split('=',1) for x in r.split(';')]
s=open('home/home.js',encoding='utf-8').read();mind,_=json.JSONDecoder().raw_decode(s[s.index('"mind":')+7:])
ORG={"@type":"Organization","name":"Selfsutras","url":B+'/'}
BOOK={"@type":"Book","name":"Bhagavad Gita","alternateName":"श्रीमद्भगवद्गीता","url":B+'/bhagavad-gita/'}
def url(c,n=None):return f'/bhagavad-gita/chapter-{c}/'+(f'verse-{n}/' if n else '')
def cut(t,n):
    t=re.sub(r'\s+',' ',t);return t if len(t)<=n else t[:n].rsplit(' ',1)[0].rstrip(' ,;:—–')+'…'
def split(v):
    sa=v['sa'].split('\n');tr=v['tr'].split('\n')
    return (sa[0],sa[1:],tr[1:]) if sa[0].endswith('वाच') else (None,sa,tr)
CSS=""":root{--m:#9A6A00;--tk:#FFF7E0}.dark{--m:#FFD166;--tk:#3D3A30}.v .sa,.v .ia{text-align:center}.v .sa{font-size:23px}.v .sp{font-size:17px;color:var(--soft);margin:0}.v .ia{margin:0}.key .u{color:var(--m);margin:0 0 4px}.key .r{font-family:'Righteous',sans-serif;font-size:21px;line-height:1.4}h2{margin:40px 0 10px;font-size:28px}dl{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);margin:0}dt,dd{margin:0;padding:9px 0;border-top:1px solid var(--line)}dt{color:var(--m);padding-right:16px}dt:first-of-type,dd:first-of-type{border-top:0}.lk{display:flex;gap:8px;flex-wrap:wrap}.lk span{font-family:'Unbounded',system-ui,sans-serif;font-size:12px;border:1px solid var(--line);border-radius:99px;padding:10px 16px}ol.ch a{grid-template-columns:66px 1fr}@media(max-width:560px){.v .sa{font-size:18px}.v .ia{font-size:16px}}"""
open('read/gita.css','w').write(CSS)
def page(path,title,desc,body,graph,items):
    u=B+path;p=path.strip('/')
    graph=graph+[{"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":i+1,"name":n,"item":B+q} for i,(n,q) in enumerate(items)]}]
    ld=json.dumps({"@context":"https://schema.org","@graph":graph},ensure_ascii=False).replace('</','<\\/')
    cr=' / '.join(f'<a href="{q}">{E(n)}</a>' for n,q in items[:-1])+' / '+E(items[-1][0])
    os.makedirs(p,exist_ok=True);open(p+'/index.html','w',encoding='utf-8').write(f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(title)}</title><meta name="description" content="{E(desc)}"><link rel="canonical" href="{u}">
<meta property="og:type" content="article"><meta property="og:url" content="{u}"><meta property="og:site_name" content="Selfsutras"><meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta property="og:image" content="{B}/icon-512.png"><meta name="twitter:card" content="summary">
<link rel="icon" href="/icon-32.png"><link rel="apple-touch-icon" href="/icon-180.png"><link rel="stylesheet" href="/fonts.css"><link rel="stylesheet" href="/read/read.css?v=1"><link rel="stylesheet" href="/read/gita.css?v=1">
<script>try{{if(JSON.parse(localStorage.getItem('ss.dark'))===true)document.documentElement.classList.add('dark')}}catch{{}}</script>
<script type="application/ld+json">{ld}</script></head>
<body><header class="w"><nav><a href="/"><img src="/icon-192.png" alt="">selfsutras</a><button id="tg" aria-label="Switch light or dark"><i></i></button></nav></header>
<main class="w">
<div class="u cr">{cr}</div>{body}
</main>
<footer><div class="w u">© Selfsutras · <a href="/">Home</a> · <a href="/bhagavad-gita/">Bhagavad Gita</a> · <a href="/gita/">Bhagavad Gita app</a> · <a href="/ribhu-gita/">Ribhu Gita</a> · <a href="/books/">Books</a> · <a href="/privacy/">Privacy</a></div></footer>
<script src="/read/read.js?v=1"></script></body></html>
""")
def pn(a,b):return '<div class="pn">'+''.join(f'<a href="{q}"><span class="u">{w}</span><br>{E(t)}</a>' for w,x in(('Previous',a),('Next',b)) if x for q,t in[x])+'</div>'
HOME=[('Home','/'),('Bhagavad Gita','/bhagavad-gita/')]
for i,v in enumerate(V):
    c,n=v['c'],v['v'];k=f'{c}.{n}';sp,sa,tr=split(v)
    b=[f'<h1>Bhagavad Gita {k}</h1><p class="soft">Chapter {c}, {E(CH[c-1]["en"])}</p><article class="v">'+(f'<p class="sa sp" lang="sa">{E(sp)}</p>' if sp else '')+f'<div class="sa" lang="sa">{E(chr(10).join(sa))}</div><p class="ia" lang="sa-Latn">{E(chr(10).join(tr))}</p></article>',
    f'<h2>Translation</h2><p>{E(v["mean"])}</p><div class="key"><p class="u">takeaway</p><p class="r">{E(v["take"])}</p></div>']
    w=W.get((c,n))
    if w:b.append('<h2>Word by word</h2><div class="v"><dl>'+''.join(f'<dt lang="sa-Latn">{E(x)}</dt><dd>{E(m)}</dd>' for x,m in w)+'</dl></div>')
    b.append(f'<h2>Purport</h2><p>{E(v["purport"])}</p>')
    ms=[m for m,r in mind if k in r]
    if ms:b.append('<h2>When this shloka helps</h2><div class="lk">'+''.join(f'<span>{E(m)}</span>' for m in ms)+'</div>')
    b.append(f'<p style="margin-top:34px"><a class="b" href="/gita/#/read/{c}/{n}">Read it in the free app</a></p>')
    nb=lambda x:(url(x['c'],x['v']),f"Bhagavad Gita {x['c']}.{x['v']}")
    b.append(pn(nb(V[i-1]) if i else None,nb(V[i+1]) if i+1<len(V) else None))
    t=f'Bhagavad Gita {k}: Meaning'+(', Word by Word' if w else '')+' and Purport'
    page(url(c,n),t,cut(v['mean']+' '+v['take'],165),'\n'.join(b),[{"@type":"Article","headline":t,"url":B+url(c,n),"mainEntityOfPage":B+url(c,n),"inLanguage":"en","author":ORG,"publisher":ORG,"image":B+'/icon-512.png',"isPartOf":BOOK}],HOME+[(f'Chapter {c}',url(c)),(f'Verse {n}',url(c,n))])
for x in CH:
    c=x['n'];vs=[v for v in V if v['c']==c];N=len(vs)
    rows=''.join(f'<li><a href="{url(c,v["v"])}"><span class="hi1" style="margin:0">{c}.{v["v"]}</span><span><span class="n">{E(v["take"])}</span><span class="hi" lang="sa">{E(split(v)[1][0])}</span></span></a></li>' for v in vs)
    t=f'Bhagavad Gita Chapter {c}: {x["en"]}, all {N} shlokas'
    nb=lambda y:(url(y['n']),f"{y['n']}. {y['en']}")
    page(url(c),t,cut(f'{x["summary"]} All {N} shlokas in Sanskrit with English meaning, purport and a takeaway for each.',165),f'<h1>Bhagavad Gita Chapter {c}: {E(x["en"])}</h1><div class="hi1" lang="sa">{E(x["sa"])}</div><p>{E(x["summary"])}</p><p class="soft">{N} shlokas in Sanskrit with our own translation, purport and a takeaway for each.</p><a class="b" href="/gita/#/read/{c}/1">Read it in the free app</a><h2>All {N} shlokas</h2><ol class="ch">{rows}</ol>'+pn(nb(CH[c-2]) if c>1 else None,nb(CH[c]) if c<18 else None),[{"@type":"Chapter","name":t,"alternateName":x['sa'],"position":c,"url":B+url(c),"inLanguage":["sa","en"],"publisher":ORG,"isPartOf":BOOK}],HOME+[(f'Chapter {c}',url(c))])
rows=''.join(f'<li><a href="{url(x["n"])}"><span class="hi1" style="margin:0">{x["n"]}</span><span><span class="n">{E(x["en"])}</span><span class="hi" lang="sa">{E(x["sa"])}</span></span></a></li>' for x in CH)
page('/bhagavad-gita/','Bhagavad Gita in English: all 18 chapters, 701 shlokas with purport','Read the Bhagavad Gita free online: all 18 chapters and 701 shlokas in Sanskrit, each with its English meaning, purport and a one-line takeaway.',f'<h1>Bhagavad Gita, all 18 chapters</h1><div class="hi1" lang="sa">श्रीमद्भगवद्गीता</div><p>On the field of Kurukshetra, Bhagavan Shri Krishna teaches Arjuna about duty, the Self, devotion and a steady mind.</p><p class="soft">All {len(V)} shlokas in Sanskrit, each with our own translation, purport and takeaway. Free to read.</p><a class="b" href="/gita/">Open the free app</a><h2>All 18 chapters</h2><ol class="ch">{rows}</ol>',[dict(BOOK,inLanguage=["sa","en"],translator=ORG,publisher=ORG,isAccessibleForFree=True)],HOME)
m=open('sitemap.xml').read();old=[x for x in re.findall(r'  <url>.*?</url>',m) if '/bhagavad-gita/' not in x];D=datetime.date.today().isoformat()
P=[('/bhagavad-gita/',.9)]+[(url(x['n']),.8) for x in CH]+[(url(v['c'],v['v']),.7) for v in V]
open('sitemap.xml','w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+'\n'.join(old+[f'  <url><loc>{B}{p}</loc><lastmod>{D}</lastmod><priority>{q}</priority></url>' for p,q in P])+'\n</urlset>\n')
print(len(P),'pages; sitemap',len(old)+len(P))
