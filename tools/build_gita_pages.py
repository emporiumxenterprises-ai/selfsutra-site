#!/usr/bin/env python3
"""Builds /bhagavad-gita/ (chapter list, 18 chapter pages, 701 shloka pages) from content/pages/gita_en.json and updates sitemap.xml.
Word by word is shown for chapters that have content/pages/words_<chapter>.txt.
Hindi and Marathi pages (/hi/, /mr/) use gita_<lang>.json and purports_<lang>.txt ("2.47|text"). A Hindi or Marathi
shloka page is listed for Google only once its purport is written; until then it is noindex.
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
LT={'hi':dict(g='श्रीमद्भगवद्गीता',c='अध्याय',v='श्लोक',home='मुखपृष्ठ',mean='अर्थ',take='सार',words='शब्दार्थ',pur='भावार्थ',app='निःशुल्क ऐप में पढ़ें',prev='पिछला',next='अगला',all='सभी {N} श्लोक',soft='संस्कृत में {N} श्लोक, हिंदी अर्थ और सार सहित।',t='भगवद्गीता {k} श्लोक का हिंदी अर्थ',ct='भगवद्गीता अध्याय {c} {n}: सभी {N} श्लोक हिंदी अर्थ सहित',bt='श्रीमद्भगवद्गीता हिंदी में: सभी 18 अध्याय, 701 श्लोक',bh='सभी 18 अध्याय',foot=['मुखपृष्ठ','भगवद्गीता','भगवद्गीता ऐप','ऋभु गीता','पुस्तकें','गोपनीयता']),
'mr':dict(g='श्रीमद्भगवद्गीता',c='अध्याय',v='श्लोक',home='मुखपृष्ठ',mean='अर्थ',take='सार',words='शब्दार्थ',pur='भावार्थ',app='विनामूल्य ॲपमध्ये वाचा',prev='मागील',next='पुढील',all='सर्व {N} श्लोक',soft='संस्कृतमध्ये {N} श्लोक, मराठी अर्थ आणि सारासह.',t='भगवद्गीता {k} श्लोकाचा मराठी अर्थ',ct='भगवद्गीता अध्याय {c} {n}: सर्व {N} श्लोक मराठी अर्थासह',bt='श्रीमद्भगवद्गीता मराठीत: सर्व 18 अध्याय, 701 श्लोक',bh='सर्व 18 अध्याय',foot=['मुखपृष्ठ','भगवद्गीता','भगवद्गीता ॲप','ऋभु गीता','पुस्तके','गोपनीयता'])}
TX={l:json.load(open(f'content/pages/gita_{l}.json',encoding='utf-8')) for l in LT}
PU={l:dict(x.rstrip('\n').split('|',1) for x in open(f'content/pages/purports_{l}.txt',encoding='utf-8') if '|' in x) if os.path.exists(f'content/pages/purports_{l}.txt') else {} for l in LT}
LN={'en':'English','hi':'हिंदी','mr':'मराठी'}
CHOK={l:{x['n'] for x in CH if all(f"{v['c']}.{v['v']}" in PU[l] for v in V if v['c']==x['n'])} for l in LT}
def ready(l,path):
    if l=='en':return True
    m=re.search(r'chapter-(\d+)/(?:verse-(\d+))?',path)
    return len(CHOK[l])==18 if not m else (f'{m[1]}.{m[2]}' in PU[l] if m[2] else int(m[1]) in CHOK[l])
def url(c,n=None):return f'/bhagavad-gita/chapter-{c}/'+(f'verse-{n}/' if n else '')
def cut(t,n):
    t=re.sub(r'\s+',' ',t);return t if len(t)<=n else t[:n].rsplit(' ',1)[0].rstrip(' ,;:—–')+'…'
def split(v):
    sa=v['sa'].split('\n');tr=v['tr'].split('\n')
    return (sa[0],sa[1:],tr[1:]) if sa[0].endswith('वाच') else (None,sa,tr)
CSS=""":root{--m:#9A6A00;--tk:#FFF7E0}.dark{--m:#FFD166;--tk:#3D3A30}.v .sa,.v .ia{text-align:center}.v .sa{font-size:23px}.v .sp{font-size:17px;color:var(--soft);margin:0}.v .ia{margin:0}.key .u{color:var(--m);margin:0 0 4px}.key .r{font-family:'Righteous',sans-serif;font-size:21px;line-height:1.4}h2{margin:40px 0 10px;font-size:28px}dl{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);margin:0}dt,dd{margin:0;padding:9px 0;border-top:1px solid var(--line)}dt{color:var(--m);padding-right:16px}dt:first-of-type,dd:first-of-type{border-top:0}.lk{display:flex;gap:8px;flex-wrap:wrap}.lk span,.lk a{text-decoration:none;font-family:'Unbounded',system-ui,sans-serif;font-size:12px;border:1px solid var(--line);border-radius:99px;padding:10px 16px}.lgs{margin:0 0 26px}.lk [aria-current]{background:var(--ink);color:var(--pg)}.lk [lang=hi],.lk [lang=mr]{font-family:'Yatra One',serif}:is([lang=hi],[lang=mr]) :is(main,h1,h2,.b,main .u,.key .r){font-family:'Yatra One','EB Garamond',serif}:is([lang=hi],[lang=mr]) h1{line-height:1.3}:is([lang=hi],[lang=mr]) .v .ia,:is([lang=hi],[lang=mr]) dt{font-family:'EB Garamond',Georgia,serif}:is([lang=hi],[lang=mr]) footer .u{font-family:'Yatra One','EB Garamond',serif;font-size:15px}ol.ch a{grid-template-columns:66px 1fr}@media(max-width:560px){.v .sa{font-size:18px}.v .ia{font-size:16px}}"""
open('read/gita.css','w').write(CSS)
def page(path,title,desc,body,graph,items,l='en'):
    base=path;path=('' if l=='en' else '/'+l)+path;u=B+path;p=path.strip('/')
    rl=[x for x in LN if ready(x,base)]
    alt=(''.join(f'<link rel="alternate" hreflang="{x}" href="{B}{"" if x=="en" else "/"+x}{base}">' for x in rl)+f'<link rel="alternate" hreflang="x-default" href="{B}{base}">') if len(rl)>1 and l in rl else ''
    rob='' if l in rl else '<meta name="robots" content="noindex">'
    lk='<div class="lk lgs">'+''.join(f'<span aria-current="page" lang="{"en" if x=="en" else "hi"}">{LN[x]}</span>' if x==l else f'<a href="{"" if x=="en" else "/"+x}{base}" lang="{"en" if x=="en" else "hi"}">{LN[x]}</a>' for x in LN)+'</div>'
    body=body.replace('@@LK@@',lk)
    bl=' lang="hi"' if l=='mr' else ''  # Yatra One splits conjuncts when text is tagged mr, so the visible text is tagged hi
    pf='' if l=='en' else '/'+l
    ft=' · '.join(f'<a href="{q}">{n}</a>' for q,n in zip(('/',pf+'/bhagavad-gita/','/gita/','/ribhu-gita/','/books/','/privacy/'),LT[l]['foot'] if l!='en' else ('Home','Bhagavad Gita','Bhagavad Gita app','Ribhu Gita','Books','Privacy')))
    graph=graph+[{"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":i+1,"name":n,"item":B+q} for i,(n,q) in enumerate(items)]}]
    ld=json.dumps({"@context":"https://schema.org","@graph":graph},ensure_ascii=False).replace('</','<\\/')
    cr=' / '.join(f'<a href="{q}">{E(n)}</a>' for n,q in items[:-1])+' / '+E(items[-1][0])
    os.makedirs(p,exist_ok=True);open(p+'/index.html','w',encoding='utf-8').write(f"""<!DOCTYPE html>
<html lang="{l}"><head><meta charset="utf-8"><script async src="/ga.js"></script><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(title)}</title><meta name="description" content="{E(desc)}">{rob}<link rel="canonical" href="{u}">{alt}
<meta property="og:type" content="article"><meta property="og:url" content="{u}"><meta property="og:site_name" content="Selfsutras"><meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta property="og:image" content="{B}/icon-512.png"><meta name="twitter:card" content="summary">
<link rel="icon" href="/icon-32.png"><link rel="apple-touch-icon" href="/icon-180.png"><link rel="stylesheet" href="/fonts.css"><link rel="stylesheet" href="/read/read.css?v=1"><link rel="stylesheet" href="/read/gita.css?v=3">
<script>try{{if(JSON.parse(localStorage.getItem('ss.dark'))===true)document.documentElement.classList.add('dark')}}catch{{}}</script>
<script type="application/ld+json">{ld}</script></head>
<body{bl}><header class="w"><nav><a href="/"><img src="/icon-192.png" alt="">selfsutras</a><button id="tg" aria-label="Switch light or dark"><i></i></button></nav></header>
<main class="w">
<div class="u cr">{cr}</div>{body}
</main>
<footer><div class="w u">© Selfsutras · {ft}</div></footer>
<script src="/read/read.js?v=1"></script></body></html>
""")
def pn(a,b):return '<div class="pn">'+''.join(f'<a href="{q}"><span class="u">{w}</span><br>{E(t)}</a>' for w,x in(('Previous',a),('Next',b)) if x for q,t in[x])+'</div>'
HOME=[('Home','/'),('Bhagavad Gita','/bhagavad-gita/')]
TOPICS=json.load(open('tools/gita_topics.json',encoding='utf-8')) if os.path.exists('tools/gita_topics.json') else {}
for i,v in enumerate(V):
    c,n=v['c'],v['v'];k=f'{c}.{n}';sp,sa,tr=split(v)
    b=[f'<h1>Bhagavad Gita {k}</h1><p class="soft">Chapter {c}, {E(CH[c-1]["en"])}</p>@@LK@@<article class="v">'+(f'<p class="sa sp" lang="sa">{E(sp)}</p>' if sp else '')+f'<div class="sa" lang="sa">{E(chr(10).join(sa))}</div><p class="ia" lang="sa-Latn">{E(chr(10).join(tr))}</p></article>',
    f'<h2>Translation</h2><p>{E(v["mean"])}</p><div class="key"><p class="u">takeaway</p><p class="r">{E(v["take"])}</p></div>']
    w=W.get((c,n))
    if w:b.append('<h2>Word by word</h2><div class="v"><dl>'+''.join(f'<dt lang="sa-Latn">{E(x)}</dt><dd>{E(m)}</dd>' for x,m in w)+'</dl></div>')
    b.append(f'<h2>Purport</h2><p>{E(v["purport"])}</p>')
    ms=[m for m,r in mind if k in r]
    if ms:b.append('<h2>When this shloka helps</h2><div class="lk">'+''.join(f'<span>{E(m)}</span>' for m in ms)+'</div>')
    tp=TOPICS.get(k)
    if tp:b.append('<p class="soft">More Gita shlokas on '+', '.join(f'<a href="/gita-quotes/{s}/">{E(e.lower() if s not in ("krishna","god-promises") else e)}</a>' for s,e in tp)+'.</p>')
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
    page(url(c),t,cut(f'{x["summary"]} All {N} shlokas in Sanskrit with English meaning, purport and a takeaway for each.',165),f'<h1>Bhagavad Gita Chapter {c}: {E(x["en"])}</h1><div class="hi1" lang="sa">{E(x["sa"])}</div><p>{E(x["summary"])}</p><p class="soft">{N} shlokas in Sanskrit with our own translation, purport and a takeaway for each.</p>@@LK@@<a class="b" href="/gita/#/read/{c}/1">Read it in the free app</a><h2>All {N} shlokas</h2><ol class="ch">{rows}</ol>'+pn(nb(CH[c-2]) if c>1 else None,nb(CH[c]) if c<18 else None),[{"@type":"Chapter","name":t,"alternateName":x['sa'],"position":c,"url":B+url(c),"inLanguage":["sa","en"],"publisher":ORG,"isPartOf":BOOK}],HOME+[(f'Chapter {c}',url(c))])
rows=''.join(f'<li><a href="{url(x["n"])}"><span class="hi1" style="margin:0">{x["n"]}</span><span><span class="n">{E(x["en"])}</span><span class="hi" lang="sa">{E(x["sa"])}</span></span></a></li>' for x in CH)
page('/bhagavad-gita/','Bhagavad Gita in English: all 18 chapters, 701 shlokas with purport','Read the Bhagavad Gita free online: all 18 chapters and 701 shlokas in Sanskrit, each with its English meaning, purport and a one-line takeaway.',f'<h1>Bhagavad Gita, all 18 chapters</h1><div class="hi1" lang="sa">श्रीमद्भगवद्गीता</div><p>On the field of Kurukshetra, Bhagavan Shri Krishna teaches Arjuna about duty, the Self, devotion and a steady mind.</p><p class="soft">All {len(V)} shlokas in Sanskrit, each with our own translation, purport and takeaway. Free to read.</p>@@LK@@<a class="b" href="/gita/">Open the free app</a><h2>All 18 chapters</h2><ol class="ch">{rows}</ol>',[dict(BOOK,inLanguage=["sa","en"],translator=ORG,publisher=ORG,isAccessibleForFree=True)],HOME)
for l,t in LT.items():
    X=TX[l];q=lambda *a:'/'+l+url(*a);HM=[(t['home'],'/'),(t['g'],f'/{l}/bhagavad-gita/')]
    nav=lambda a,b:pn(a,b).replace('>Previous<',f'>{t["prev"]}<').replace('>Next<',f'>{t["next"]}<')
    for i,v in enumerate(V):
        c,n=v['c'],v['v'];k=f'{c}.{n}';sp,sa,tr=split(v);mean,take=X[k];pu=PU[l].get(k);g=t['g']
        b=[f'<h1>{g} {k}</h1><p class="soft">{t["c"]} {c}, {E(CH[c-1]["sa"])}</p>@@LK@@<article class="v">'+(f'<p class="sa sp" lang="sa">{E(sp)}</p>' if sp else '')+f'<div class="sa" lang="sa">{E(chr(10).join(sa))}</div><p class="ia" lang="sa-Latn">{E(chr(10).join(tr))}</p></article>',f'<h2>{t["mean"]}</h2><p>{E(mean)}</p><div class="key"><p class="u">{t["take"]}</p><p class="r">{E(take)}</p></div>']
        if pu:b.append(f'<h2>{t["pur"]}</h2><p>{E(pu)}</p>')
        b.append(f'<p style="margin-top:34px"><a class="b" href="/gita/#/read/{c}/{n}">{t["app"]}</a></p>')
        nb=lambda x:(q(x['c'],x['v']),f"{g} {x['c']}.{x['v']}")
        b.append(nav(nb(V[i-1]) if i else None,nb(V[i+1]) if i+1<len(V) else None))
        ti=t['t'].format(k=k)+(' और भावार्थ' if pu and l=='hi' else ' आणि भावार्थ' if pu else '')
        page(url(c,n),ti,cut(mean+' '+take,165),'\n'.join(b),[{"@type":"Article","headline":ti,"url":B+q(c,n),"mainEntityOfPage":B+q(c,n),"inLanguage":l,"author":ORG,"publisher":ORG,"image":B+'/icon-512.png',"isPartOf":BOOK}],HM+[(f'{t["c"]} {c}',q(c)),(f'{t["v"]} {n}',q(c,n))],l)
    for x in CH:
        c=x['n'];vs=[v for v in V if v['c']==c];N=len(vs);ti=t['ct'].format(c=c,n=x['sa'],N=N);so=t['soft'].format(N=N)
        rows=''.join(f'<li><a href="{q(c,v["v"])}"><span class="hi1" style="margin:0">{c}.{v["v"]}</span><span><span class="n">{E(X[str(c)+"."+str(v["v"])][1])}</span><span class="hi" lang="sa">{E(split(v)[1][0])}</span></span></a></li>' for v in vs)
        nb=lambda y:(q(y['n']),f"{y['n']}. {y['sa']}")
        page(url(c),ti,so,f'<h1>{t["g"]} {t["c"]} {c}</h1><div class="hi1" lang="sa">{E(x["sa"])}</div><p class="soft">{so}</p>@@LK@@<a class="b" href="/gita/#/read/{c}/1">{t["app"]}</a><h2>{t["all"].format(N=N)}</h2><ol class="ch">{rows}</ol>'+nav(nb(CH[c-2]) if c>1 else None,nb(CH[c]) if c<18 else None),[{"@type":"Chapter","name":ti,"position":c,"url":B+q(c),"inLanguage":["sa",l],"publisher":ORG,"isPartOf":BOOK}],HM+[(f'{t["c"]} {c}',q(c))],l)
    rows=''.join(f'<li><a href="{q(x["n"])}"><span class="hi1" style="margin:0">{x["n"]}</span><span class="n">{E(x["sa"])}</span></a></li>' for x in CH);so=t['soft'].format(N=701)
    page('/bhagavad-gita/',t['bt'],so,f'<h1>{t["g"]}</h1><p class="soft">{so}</p>@@LK@@<a class="b" href="/gita/">{t["app"]}</a><h2>{t["bh"]}</h2><ol class="ch">{rows}</ol>',[dict(BOOK,inLanguage=["sa",l],publisher=ORG)],HM,l)
m=open('sitemap.xml').read();old=[x for x in re.findall(r'  <url>.*?</url>',m) if '/bhagavad-gita/' not in x];D=datetime.date.today().isoformat()
P=[('/bhagavad-gita/',.9)]+[(url(x['n']),.8) for x in CH]+[(url(v['c'],v['v']),.7) for v in V]
P+=[('/'+l+p,r) for l in LT for p,r in list(P) if p.startswith('/bhagavad') and ready(l,p)]
open('sitemap.xml','w').write('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+'\n'.join(old+[f'  <url><loc>{B}{p}</loc><lastmod>{D}</lastmod><priority>{q}</priority></url>' for p,q in P])+'\n</urlset>\n')
print('listed for Google',len(P),{l:(len(PU[l]),sorted(CHOK[l])) for l in LT})
