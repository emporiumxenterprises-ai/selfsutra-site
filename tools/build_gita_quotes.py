#!/usr/bin/env python3
"""Builds /gita-quotes/ and one page per topic (anger, stress, karma ...): Bhagavad Gita shlokas on that subject, each with the
Sanskrit, our own English, Hindi and Marathi meaning and takeaway, linking to the shloka's own page. Updates sitemap.xml.
Run from the repo root: python3 tools/build_gita_quotes.py"""
import json, html, re, datetime
E = html.escape; B = 'https://selfsutra.com'; TODAY = datetime.date.today().isoformat()
R = json.load(open('content/pages/gita_en.json', encoding='utf-8')); V = {f"{v['c']}.{v['v']}": v for v in R['verses']}
HI = json.load(open('content/pages/gita_hi.json', encoding='utf-8')); MR = json.load(open('content/pages/gita_mr.json', encoding='utf-8'))
src = open('gita-jayanti/index.html', encoding='utf-8').read(); CSS = re.search(r'<style>([\s\S]*?)</style>', src)[1]
CSS += ".q{background:var(--cd);border-radius:22px;padding:20px 22px;margin:16px 0}.q .sa{font-family:'Yatra One',serif;font-size:19px;color:var(--m);line-height:1.6}.q .tk{font-family:'Unbounded',system-ui,sans-serif;font-size:12px;color:var(--soft);margin-top:10px}.lk{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px;margin:18px 0}.lk a{display:block;background:var(--cd);border-radius:18px;padding:16px 18px;text-decoration:none}.lk a span{display:block;font-family:'Yatra One','Noto Serif Devanagari',serif;color:var(--m);font-size:18px;line-height:1.4}.lk a small{display:block;font-family:'Unbounded',system-ui,sans-serif;font-size:11px;color:var(--soft)}"

# slug, English, Hindi, Marathi, intro (own words), verses
T = [
 ('anger', 'Anger', 'क्रोध', 'राग', 'The Gita traces anger back to desire and shows how it clouds judgement, step by step, and how a steady mind lets it pass.', ['2.62', '2.63', '16.21', '5.26', '3.37']),
 ('stress-and-worry', 'Stress and worry', 'तनाव और चिंता', 'ताण आणि चिंता', 'For a restless, worried mind: do your part, let go of the result, and remember that every feeling comes and goes.', ['2.14', '2.47', '6.35', '12.15', '18.66']),
 ('karma', 'Karma and action', 'कर्म', 'कर्म', 'What to do, how to do it and why: the heart of karma yoga, action done well and offered, without clinging to its fruit.', ['2.47', '3.8', '3.19', '4.17', '18.47']),
 ('success-and-failure', 'Success and failure', 'सफलता और असफलता', 'यश आणि अपयश', 'How to stay the same person in winning and losing, and why that evenness is itself called yoga.', ['2.38', '2.48', '6.5', '2.50', '18.78']),
 ('peace-of-mind', 'Peace of mind', 'मन की शांति', 'मनःशांती', 'Where peace comes from: not from getting everything we want, but from wanting less and knowing the Lord as a friend.', ['2.66', '2.70', '2.71', '5.29', '12.12']),
 ('mind-and-self-control', 'Mind and self-control', 'मन और संयम', 'मन आणि संयम', 'The mind as friend and enemy, and the patient practice that steadies it.', ['6.5', '6.6', '6.26', '6.34', '6.35']),
 ('death', 'Death and the soul', 'मृत्यु और आत्मा', 'मृत्यू आणि आत्मा', 'Krishna\'s answer to grief: the Self is not born and does not die; only the body changes, as we change clothes.', ['2.20', '2.22', '2.27', '8.5', '8.6']),
 ('devotion', 'Love and devotion', 'भक्ति', 'भक्ती', 'Bhakti in the Gita: a leaf, a flower, a little water given with love, and the promise to care for those who turn to Him.', ['9.26', '9.22', '12.13', '12.14', '18.65']),
 ('duty', 'Duty and dharma', 'कर्तव्य और धर्म', 'कर्तव्य आणि धर्म', 'Why one\'s own duty, done imperfectly, is better than another\'s done well, and why the Lord comes when dharma fails.', ['3.35', '18.47', '2.31', '4.7', '4.8']),
 ('fear', 'Fear and courage', 'भय और साहस', 'भीती आणि धैर्य', 'For a fearful heart: no effort on the right path is lost, and the one who takes refuge is not abandoned.', ['18.66', '2.40', '4.10', '16.1', '2.3']),
 ('happiness', 'Happiness', 'सुख', 'सुख', 'The three kinds of happiness and the lasting joy that is found within, not in the senses.', ['5.21', '6.21', '18.37', '2.66', '6.27']),
 ('leadership', 'Leadership', 'नेतृत्व', 'नेतृत्व', 'People follow what leaders do, not what they say: the Gita\'s case for leading by example and for the common good.', ['3.21', '3.25', '18.43', '3.20', '2.47']),
 ('detachment', 'Detachment', 'वैराग्य और अनासक्ति', 'वैराग्य आणि अनासक्ती', 'Detachment in the Gita is not running away; it is acting fully while leaving the result to the Lord, like a lotus leaf in water.', ['2.56', '5.10', '2.71', '12.16', '3.19']),
 ('knowledge', 'Knowledge and wisdom', 'ज्ञान', 'ज्ञान', 'How wisdom is gained: with humility, questions and service, and why nothing purifies like knowledge.', ['4.38', '4.39', '4.34', '7.19', '13.8']),
 ('faith', 'Faith', 'श्रद्धा', 'श्रद्धा', 'A person is made of their faith: as is the faith, so is the person.', ['4.39', '17.3', '9.22', '7.21', '9.31']),
 ('meditation', 'Meditation and yoga', 'ध्यान और योग', 'ध्यान आणि योग', 'The Gita\'s guide to meditation: a quiet place, a steady seat, balanced food and sleep, and a mind like a lamp that does not flicker.', ['6.10', '6.11', '6.17', '6.19', '2.48']),
 ('students', 'For students', 'विद्यार्थियों के लिए', 'विद्यार्थ्यांसाठी', 'For anyone learning: lift yourself by your own effort, ask a teacher with humility, and speak words that are true and kind.', ['6.5', '4.34', '4.38', '17.15', '2.47']),
 ('motivation', 'Motivation', 'प्रेरणा', 'प्रेरणा', 'Krishna\'s words to a man who had given up: stand up, do your work, and do not yield to weakness.', ['2.3', '2.37', '3.8', '6.5', '18.78']),
 ('food', 'Food', 'आहार', 'आहार', 'What we eat shapes how we feel: the Gita\'s three kinds of food and eating what is first offered.', ['17.8', '17.9', '17.10', '3.13', '6.16']),
 ('equanimity', 'Equanimity', 'समता', 'समत्व', 'The same in heat and cold, praise and blame, friend and foe: the Gita\'s portrait of the steady person.', ['2.38', '6.9', '12.18', '12.19', '14.24']),
 ('krishna', 'Who is Shri Krishna', 'श्रीकृष्ण कौन हैं', 'श्रीकृष्ण कोण आहेत', 'Bhagavan Shri Krishna in His own words: the Self in every heart, the thread on which the world is strung.', ['10.20', '7.7', '9.4', '15.15', '10.8']),
 ('god-promises', 'Shri Krishna\'s promises', 'श्रीकृष्ण के वचन', 'श्रीकृष्णाची वचने', 'The promises the Gita is loved for: the Lord comes when dharma falls, carries what His devotees need, and never lets them perish.', ['4.7', '4.8', '9.22', '9.31', '18.66']),
]
for t in T:
    for k in t[5]: assert k in V, k

FOOT = '<footer><div class="w u">© Selfsutras · <a href="/">Home</a> · <a href="/bhagavad-gita/">Bhagavad Gita</a> · <a href="/gita-quotes/">Gita quotes</a> · <a href="/rashifal/">Rashifal</a> · <a href="/panchang/">Panchang</a> · <a href="/gita/">Gita app</a> · <a href="/privacy/">Privacy</a></div></footer>'
TG = "<script>document.getElementById('tg').onclick=()=>{const d=document.documentElement.classList.toggle('dark');try{localStorage.setItem('ss.dark',d)}catch{}}</script>"
def page(path, title, desc, body, ld):
    lds = ''.join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False)}</script>' for x in ld)
    return f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><script async src="/ga.js"></script><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{E(title)}</title><meta name="description" content="{E(desc)}"><link rel="canonical" href="{B}{path}">
<meta property="og:type" content="article"><meta property="og:url" content="{B}{path}"><meta property="og:site_name" content="Selfsutras"><meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta property="og:image" content="{B}/icon-512.png">
<link rel="icon" href="/icon-32.png"><link rel="apple-touch-icon" href="/icon-180.png"><link rel="stylesheet" href="/fonts.css">
<style>{CSS}</style>
<script>try{{if(JSON.parse(localStorage.getItem('ss.dark'))===true)document.documentElement.classList.add('dark')}}catch{{}}</script>{lds}</head>
<body><header class="w"><nav><a href="/"><img src="/icon-192.png" alt="">selfsutras</a><button id="tg" aria-label="Switch light or dark"><i></i></button></nav></header>
<main class="w">{body}</main>
{FOOT}
{TG}</body></html>
'''
def vurl(k): c, v = k.split('.'); return f'/bhagavad-gita/chapter-{c}/verse-{v}/'
def card(k):
    v = V[k]; h = HI.get(k, ['', '']); m = MR.get(k, ['', ''])
    return f'''<div class="q"><div class="sa" lang="sa">{E(v['sa']).replace(chr(10), '<br>')}</div>
<p>{E(v['mean'])} <a href="{vurl(k)}">[BG {k}]</a></p><p lang="hi">{E(h[0])}</p><p lang="mr">{E(m[0])}</p><div class="tk">{E(v.get('take', ''))}</div></div>'''
urls = []
for slug, en, hi, mr, intro, ks in T:
    path = f'/gita-quotes/{slug}/'
    first = V[ks[0]]['mean']
    body = f'''<div class="u cr"><a href="/">Home</a> / <a href="/gita-quotes/">Gita quotes</a> / {E(en)}</div>
<h1>{'Who is Shri Krishna? The Bhagavad Gita answers' if slug == 'krishna' else 'Bhagavad Gita on ' + E(en if slug == 'god-promises' else en.lower())}</h1><div class="hi1" lang="hi">भगवद्गीता: {hi} · <span lang="mr">{mr}</span></div>
<p>{E(intro)}</p>
{''.join(card(k) for k in ks)}
<p class="soft">Translations are our own, in English, Hindi and Marathi. Tap a verse number for the full shloka page with word meanings and purport.</p>
<h2>More topics</h2><div class="lk">{''.join(f'<a href="/gita-quotes/{s}/"><span lang="hi">{h}</span>{E(e)}</a>' for s, e, h, _, _, _ in T if s != slug)}</div>
<p><a class="b" href="/gita/">Read the whole Gita in the free app</a></p>'''
    title = ('Who is Shri Krishna? 5 Bhagavad Gita shlokas in His own words · श्रीकृष्ण कौन हैं' if slug == 'krishna' else f"Bhagavad Gita quotes on {en if slug == 'god-promises' else en.lower()}: {len(ks)} shlokas with meaning · गीता में {hi}")
    desc = f'{len(ks)} Bhagavad Gita shlokas on {en.lower()} in Sanskrit with meaning in English, Hindi and Marathi. {first[:110]}'
    ld = [{"@context": "https://schema.org", "@type": "Article", "headline": f"Bhagavad Gita on {en.lower()}", "inLanguage": ["en", "hi", "mr", "sa"], "dateModified": TODAY, "author": {"@type": "Organization", "name": "Selfsutras"}, "publisher": {"@type": "Organization", "name": "Selfsutras", "url": B + '/'}, "mainEntityOfPage": B + path,
           "hasPart": [{"@type": "Quotation", "text": V[k]['mean'], "isPartOf": {"@type": "Book", "name": "Bhagavad Gita"}, "url": B + vurl(k)} for k in ks]},
          {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "Home", "item": B + '/'}, {"@type": "ListItem", "position": 2, "name": "Gita quotes", "item": B + '/gita-quotes/'}, {"@type": "ListItem", "position": 3, "name": en, "item": B + path}]}]
    import os; os.makedirs('.' + path, exist_ok=True); open('.' + path + 'index.html', 'w', encoding='utf-8').write(page(path, title, desc, body, ld)); urls.append(path)
TOP = {}
for slug, en, hi, mr, intro, ks in T:
    for k in ks: TOP.setdefault(k, []).append([slug, en])
json.dump(TOP, open('tools/gita_topics.json', 'w', encoding='utf-8'), ensure_ascii=False)
idx = f'''<div class="u cr"><a href="/">Home</a> / Gita quotes</div><h1>Bhagavad Gita quotes by topic</h1><div class="hi1" lang="hi">विषय अनुसार गीता के श्लोक</div>
<p>Shlokas of the Bhagavad Gita gathered by what you are going through: anger, worry, failure, fear, grief, or the wish to do your work well. Each comes in Sanskrit with our own meaning in English, Hindi and Marathi.</p>
<div class="lk">{''.join(f'<a href="/gita-quotes/{s}/"><span lang="hi">{h}</span>{E(e)}<small>{len(ks)} shlokas</small></a>' for s, e, h, _, _, ks in T)}</div>
<p>Or <a href="/bhagavad-gita/">read all 701 shlokas, chapter by chapter</a>.</p>'''
import os; os.makedirs('gita-quotes', exist_ok=True)
open('gita-quotes/index.html', 'w', encoding='utf-8').write(page('/gita-quotes/', 'Bhagavad Gita quotes by topic: anger, stress, karma, death and more · गीता के श्लोक', 'Bhagavad Gita quotes on 22 topics, from anger, stress and karma to death, devotion and success, each in Sanskrit with meaning in English, Hindi and Marathi.', idx,
    [{"@context": "https://schema.org", "@type": "CollectionPage", "name": "Bhagavad Gita quotes by topic", "url": B + '/gita-quotes/'}]))
urls.insert(0, '/gita-quotes/')
sm = open('sitemap.xml', encoding='utf-8').read()
sm = re.sub(r'<url><loc>https://selfsutra\.com/gita-quotes/[^<]*</loc>.*?</url>\n?', '', sm)
sm = sm.replace('</urlset>', ''.join(f'<url><loc>{B}{u}</loc><lastmod>{TODAY}</lastmod><priority>0.8</priority></url>\n' for u in urls) + '</urlset>')
open('sitemap.xml', 'w', encoding='utf-8').write(sm)
open('tools/quotes_urls.txt', 'w').write('\n'.join(B + u for u in urls) + '\n')
print(len(urls), 'quote pages')
