#!/usr/bin/env python3
"""Builds /ribhu-gita/ (chapter list + 50 chapter pages) from ribhu/ribhu.json and updates sitemap.xml.
Run from the repo root: python3 tools/build_ribhu_pages.py"""
import json,html,os,re,datetime
E=html.escape;B='https://selfsutra.com'
R=json.load(open('ribhu/ribhu.json'));s=open('ribhu/data.js').read();D,_=json.JSONDecoder().raw_decode(s[s.find('const D = ')+10:])
fav=[r for t in D['topics'] for r in t[2]]
css=re.search(r'<style>(.*?)</style>',open('gita-jayanti/index.html').read(),re.S)[1]
css=css.replace('--m:#8A5F00','--m:#2A4F8F;--tk:#E8EFFA').replace('--m:#FFD166','--m:#8FB4FF;--tk:#3B3F48')+"""
html{scroll-padding-top:20px}.key{background:var(--tk);border-radius:24px;padding:26px 28px;margin:26px 0}.key p:last-child{margin:0}
.lg{display:flex;gap:8px;margin:28px 0 0;flex-wrap:wrap}.lg button{font-family:'Unbounded',system-ui,sans-serif;border:1px solid var(--line);background:none;color:inherit;border-radius:99px;padding:10px 16px;font-size:12px;cursor:pointer}.lg button[aria-pressed=true]{background:var(--ink);color:var(--pg)}
.ia{font-style:italic;color:var(--soft);font-size:17px;white-space:pre-line}.only-hi [lang=en].t,.only-en [lang=hi].t{display:none}.nt{font-size:17px;color:var(--soft)}
.pn{display:flex;gap:16px;margin:44px 0}.pn a{flex:1;background:var(--cd);border-radius:20px;padding:18px 20px;text-decoration:none}.pn a+a{text-align:right}
ol.ch{list-style:none;margin:0;padding:0}ol.ch a{display:grid;grid-template-columns:44px 1fr;gap:10px;padding:16px 0;border-top:1px solid var(--line);text-decoration:none}ol.ch a:hover .n{text-decoration:underline}ol.ch .hi{display:block;color:var(--soft);font-size:18px}
"""
open('read/read.css','w').write(css)
open('read/read.js','w').write("""const H=document.documentElement;document.getElementById('tg').onclick=()=>{const d=H.classList.toggle('dark');try{localStorage.setItem('ss.dark',d)}catch{}};
const L=document.querySelectorAll('.lg button'),set=l=>{document.body.classList.remove('only-hi','only-en');if(l!=='all')document.body.classList.add('only-'+l);L.forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===l))};
L.forEach(b=>b.onclick=()=>{set(b.dataset.l);try{localStorage.setItem('ss.readlang',b.dataset.l)}catch{}});
if(L.length){let l='all';try{l=localStorage.getItem('ss.readlang')||l}catch{}set(l)}
""")
ORG={"@type":"Organization","name":"Selfsutras","url":B+'/'}
def crumbs(*it):return {"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":i+1,"name":n,"item":B+p} for i,(n,p) in enumerate(it)]}
def cut(t,n):
    t=re.sub(r'\s+',' ',t);return t if len(t)<=n else t[:n].rsplit(' ',1)[0].rstrip(' ,;:—–')+'…'
def hn(t):return re.sub('(ो|ं)$','',t)
def page(path,title,desc,body,graph):
    u=f'{B}/{path}/';ld=json.dumps({"@context":"https://schema.org","@graph":graph},ensure_ascii=False).replace('</','<\\/')
    os.makedirs(path,exist_ok=True);open(path+'/index.html','w').write(f"""<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><script async src="/ga.js"></script><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(title)}</title><meta name="description" content="{E(desc)}"><link rel="canonical" href="{u}">
<meta property="og:type" content="article"><meta property="og:url" content="{u}"><meta property="og:site_name" content="Selfsutras"><meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta property="og:image" content="{B}/ribhu/icon-512.png"><meta name="twitter:card" content="summary">
<link rel="icon" href="/icon-32.png"><link rel="apple-touch-icon" href="/icon-180.png"><link rel="stylesheet" href="/fonts.css"><link rel="stylesheet" href="/read/read.css?v=1">
<script>try{{if(JSON.parse(localStorage.getItem('ss.dark'))===true)document.documentElement.classList.add('dark')}}catch{{}}</script>
<script type="application/ld+json">{ld}</script></head>
<body><header class="w"><nav><a href="/"><img src="/icon-192.png" alt="">selfsutras</a><button id="tg" aria-label="Switch light or dark"><i></i></button></nav></header>
<main class="w">
{body}
</main>
<footer><div class="w u">© Selfsutras · <a href="/">Home</a> · <a href="/ribhu-gita/">Ribhu Gita</a> · <a href="/ribhu/">Ribhu Gita app</a> · <a href="/gita/">Bhagavad Gita app</a> · <a href="/books/">Books</a> · <a href="/privacy/">Privacy</a></div></footer>
<script src="/read/read.js?v=1"></script></body></html>
""")
ch=R['ch'];url=lambda n:f'/ribhu-gita/chapter-{n}/'
for c in ch:
    n,hi,_,en,_,summ,csa,cen=c
    vs=[v for v in R['v'] if v[0]==n];ref={f'{n}.{v[7]}':v for v in vs};k=next((ref[r] for r in fav if r in ref),None)
    b=[f'<div class="u cr"><a href="/">Home</a> / <a href="/ribhu-gita/">Ribhu Gita</a> / Chapter {n}</div><h1>Ribhu Gita Chapter {n}: {E(en)}</h1><div class="hi1" lang="hi">ऋभु गीता अध्याय {n} · {E(hn(hi))}</div>']
    if summ:b.append(f'<p>{E(summ)}</p>')
    b.append(f'<p class="soft">{len(vs)} verses from the Shiva Rahasya, in Sanskrit with our own Hindi and English translation and purport.</p>')
    if k:b.append(f'<div class="key"><p class="u">A verse to keep from this chapter, {n}.{k[7]}</p><p>“{E(k[5])}”</p><p lang="hi">{E(k[6])}</p></div>')
    b.append(f'<a class="b" href="/ribhu/#/read/{n}/1">Read it in the free app</a><div class="lg" role="group" aria-label="Language"><button data-l="all" aria-pressed="true">Both</button><button data-l="hi">हिंदी</button><button data-l="en">English</button></div>')
    for v in vs:
        sp=R['uv'][v[4]];i=E(str(v[7]))
        b.append(f'<article class="v" id="v{i}"><h3><a href="#v{i}">Ribhu Gita {n}.{i}</a></h3>'+(f'<div class="sa" lang="sa">{E(sp)}</div>' if sp else '')+f'<div class="sa" lang="sa">{E(v[2])}</div><p class="ia" lang="sa-Latn">{E(v[3])}</p><p class="t" lang="hi"><b>अर्थ</b> {E(v[6])}</p><p class="t" lang="hi"><b>भावार्थ</b> {E(v[8])}</p><p class="t" lang="en"><b>Meaning</b> {E(v[5])}</p><p class="t" lang="en"><b>Purport</b> {E(v[9])}</p>'+(f'<p class="nt">{E(v[10])}</p>' if v[10] else '')+'</article>')
    b.append(f'<p class="hi1" lang="sa">{E(csa)}</p><p class="soft">{E(cen)}</p><div class="pn">')
    if n>1:b.append(f'<a href="{url(n-1)}"><span class="u">Previous</span><br>{n-1}. {E(ch[n-2][3])}</a>')
    if n<50:b.append(f'<a href="{url(n+1)}"><span class="u">Next</span><br>{n+1}. {E(ch[n][3])}</a>')
    b.append('</div>')
    page(f'ribhu-gita/chapter-{n}',f'Ribhu Gita Chapter {n} in Hindi and English: {cut(en,60)}',cut(f'ऋभु गीता अध्याय {n} ({hn(hi)}): all {len(vs)} verses in Sanskrit with Hindi and English meaning. '+(k or vs[0])[5],190),'\n'.join(b),
      [{"@type":"Chapter","name":f"Ribhu Gita Chapter {n}: {en}","alternateName":f"ऋभु गीता अध्याय {n}","position":n,"url":B+url(n),"inLanguage":["sa","hi","en"],"translator":ORG,"publisher":ORG,"isPartOf":{"@type":"Book","name":"Ribhu Gita","alternateName":"ऋभु गीता","url":B+'/ribhu-gita/'}},crumbs(('Home','/'),('Ribhu Gita','/ribhu-gita/'),(f'Chapter {n}',url(n)))])
N=f'{len(R["v"]):,}'
rows=''.join(f'<li><a href="{url(c[0])}"><span class="hi1" style="margin:0">{c[0]}</span><span><span class="n">{E(c[3])}</span><span class="hi" lang="hi">{E(hn(c[1]))}</span></span></a></li>' for c in ch)
page('ribhu-gita','Ribhu Gita in Hindi and English: all 50 chapters · ऋभु गीता',f'Read the Ribhu Gita (ऋभु गीता हिंदी में) free online: all 50 chapters, {N} verses in Sanskrit with Hindi and English meaning, bhavartha and purport.',f"""<div class="u cr"><a href="/">Home</a> / Ribhu Gita</div>
<h1>Ribhu Gita in Hindi and English</h1><div class="hi1" lang="hi">ऋभु गीता · सम्पूर्ण 50 अध्याय, हिंदी अर्थ सहित</div>
<p>The Ribhu Gita is the teaching of the sage Ribhu to his student Nidagha on the nature of the Self. It forms the sixth part of the Shiva Rahasya and is a classic of Advaita, the teaching that all is one Brahman.</p>
<p lang="hi">ऋभु गीता में ऋषि ऋभु अपने शिष्य निदाघ को आत्मा का स्वरूप समझाते हैं। यह शिव रहस्य का छठा अंश है और अद्वैत का प्रमुख ग्रन्थ है।</p>
<p class="soft">Here are all 50 chapters and {N} verses, in Sanskrit with our own Hindi and English translation and purport. Free to read.</p>
<a class="b" href="/ribhu/">Open the free app</a><h2>All 50 chapters</h2><ol class="ch">{rows}</ol>""",
 [{"@type":"Book","name":"Ribhu Gita","alternateName":"ऋभु गीता","url":B+'/ribhu-gita/',"inLanguage":["sa","hi","en"],"translator":ORG,"publisher":ORG,"genre":"Advaita Vedanta","isAccessibleForFree":True},crumbs(('Home','/'),('Ribhu Gita','/ribhu-gita/'))])
m=open('sitemap.xml').read();old=[l for l in re.findall(r'  <url>.*?</url>',m) if '/ribhu-gita/' not in l];T=datetime.date.today().isoformat()
open('sitemap.xml','w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+'\n'.join(old+[f'  <url><loc>{B}{p}</loc><lastmod>{T}</lastmod><priority>{q}</priority></url>' for p,q in [('/ribhu-gita/',.9)]+[(url(c[0]),.7) for c in ch]])+'\n</urlset>\n')
