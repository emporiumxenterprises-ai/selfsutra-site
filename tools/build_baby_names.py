#!/usr/bin/env python3
"""Builds /baby-names/ and one page per nakshatra: the four pada syllables (avakahada chakra) for the first letter of a baby's
name, with Hindu names and their meanings. Updates sitemap.xml. Run from the repo root: python3 tools/build_baby_names.py"""
import json, html, re, os, datetime
E = html.escape; B = 'https://selfsutra.com'; TODAY = datetime.date.today().isoformat()
src = open('gita-jayanti/index.html', encoding='utf-8').read(); CSS = re.search(r'<style>([\s\S]*?)</style>', src)[1]
CSS += ".sy{display:flex;gap:10px;flex-wrap:wrap;margin:14px 0}.sy span{background:var(--cd);border-radius:16px;padding:12px 18px;font-family:'Yatra One',serif;font-size:24px;color:var(--m)}.sy small{display:block;font-family:'Unbounded',system-ui,sans-serif;font-size:10.5px;color:var(--soft)}.lk{display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px;margin:18px 0}.lk a{display:block;background:var(--cd);border-radius:18px;padding:16px 18px;text-decoration:none}.lk a span{display:block;font-family:'Yatra One','Noto Serif Devanagari',serif;color:var(--m);font-size:18px;line-height:1.4}.lk a small{display:block;font-family:'Unbounded',system-ui,sans-serif;font-size:11px;color:var(--soft)}"
# nakshatra, Hindi, rashi(s), deity, syllables (Devanagari, roman), boys, girls  (name, Devanagari, meaning)
N = [
 ('Ashwini', 'अश्विनी', 'Mesha', 'the Ashwini Kumaras', [('चू', 'Chu'), ('चे', 'Che'), ('चो', 'Cho'), ('ला', 'La')],
  [('Chetan', 'चेतन', 'consciousness, awareness'), ('Chudamani', 'चूड़ामणि', 'crest jewel'), ('Laksh', 'लक्ष', 'aim, goal'), ('Lalit', 'ललित', 'graceful')],
  [('Chetna', 'चेतना', 'awareness'), ('Lavanya', 'लावण्या', 'grace, beauty'), ('Lalita', 'ललिता', 'playful; a name of Devi'), ('Lata', 'लता', 'creeper, vine')]),
 ('Bharani', 'भरणी', 'Mesha', 'Yama', [('ली', 'Li'), ('लू', 'Lu'), ('ले', 'Le'), ('लो', 'Lo')],
  [('Leeladhar', 'लीलाधर', 'one who plays the divine play; Krishna'), ('Likhit', 'लिखित', 'written'), ('Lokesh', 'लोकेश', 'lord of the worlds'), ('Lohit', 'लोहित', 'red; the Brahmaputra')],
  [('Leela', 'लीला', 'divine play'), ('Lekha', 'लेखा', 'writing, line'), ('Lochana', 'लोचना', 'one with lovely eyes'), ('Lopamudra', 'लोपामुद्रा', 'the learned wife of sage Agastya')]),
 ('Krittika', 'कृत्तिका', 'Mesha, Vrishabha', 'Agni', [('अ', 'A'), ('ई', 'I'), ('उ', 'U'), ('ए', 'E')],
  [('Arjun', 'अर्जुन', 'bright, pure; the Pandava hero'), ('Ishan', 'ईशान', 'lord; a name of Shiva'), ('Uday', 'उदय', 'rising, dawn'), ('Ekansh', 'एकांश', 'a whole, one part of the One')],
  [('Aditi', 'अदिति', 'boundless; mother of the devas'), ('Esha', 'ईशा', 'wish; the goddess'), ('Uma', 'उमा', 'Parvati'), ('Ekta', 'एकता', 'unity')]),
 ('Rohini', 'रोहिणी', 'Vrishabha', 'Brahma (Prajapati)', [('ओ', 'O'), ('वा', 'Va'), ('वी', 'Vi'), ('वू', 'Vu')],
  [('Om', 'ॐ', 'the sacred syllable'), ('Vasudev', 'वासुदेव', 'Krishna, son of Vasudeva'), ('Vihaan', 'विहान', 'dawn, morning'), ('Vishal', 'विशाल', 'vast, great')],
  [('Vani', 'वाणी', 'speech; Saraswati'), ('Vidya', 'विद्या', 'knowledge'), ('Vibha', 'विभा', 'radiance'), ('Ojasvi', 'ओजस्वी', 'radiant, full of vigour')]),
 ('Mrigashira', 'मृगशिरा', 'Vrishabha, Mithuna', 'Soma', [('वे', 'Ve'), ('वो', 'Vo'), ('का', 'Ka'), ('की', 'Ki')],
  [('Vedant', 'वेदांत', 'the end of the Vedas'), ('Kartik', 'कार्तिक', 'Kartikeya; the holy month'), ('Kapil', 'कपिल', 'the sage Kapila'), ('Kirit', 'किरीट', 'crown')],
  [('Veda', 'वेदा', 'sacred knowledge'), ('Kavya', 'काव्या', 'poetry'), ('Kirti', 'कीर्ति', 'fame, glory'), ('Kamakshi', 'कामाक्षी', 'Devi of Kanchi')]),
 ('Ardra', 'आर्द्रा', 'Mithuna', 'Rudra', [('कू', 'Ku'), ('घ', 'Gha'), ('ङ', 'Nga'), ('छ', 'Chha')],
  [('Kunal', 'कुणाल', 'lotus; a bird with lovely eyes'), ('Kush', 'कुश', 'son of Shri Rama; sacred grass'), ('Kuber', 'कुबेर', 'lord of wealth'), ('Ghanshyam', 'घनश्याम', 'dark as a rain cloud; Krishna')],
  [('Kumud', 'कुमुद', 'night lotus'), ('Kunti', 'कुंती', 'mother of the Pandavas'), ('Kumkum', 'कुमकुम', 'sacred red powder'), ('Chhavi', 'छवि', 'radiance, image')]),
 ('Punarvasu', 'पुनर्वसु', 'Mithuna, Karka', 'Aditi', [('के', 'Ke'), ('को', 'Ko'), ('हा', 'Ha'), ('ही', 'Hi')],
  [('Keshav', 'केशव', 'Krishna'), ('Kovid', 'कोविद', 'learned, wise'), ('Hari', 'हरि', 'Vishnu'), ('Hitesh', 'हितेश', 'one who wishes all well')],
  [('Ketaki', 'केतकी', 'a fragrant flower'), ('Komal', 'कोमल', 'tender, soft'), ('Harini', 'हारिणी', 'deer; one who wins hearts'), ('Himani', 'हिमानी', 'snow; Parvati')]),
 ('Pushya', 'पुष्य', 'Karka', 'Brihaspati', [('हू', 'Hu'), ('हे', 'He'), ('हो', 'Ho'), ('डा', 'Da')],
  [('Hemant', 'हेमंत', 'early winter'), ('Hemendra', 'हेमेंद्र', 'lord of gold'), ('Hotri', 'होतृ', 'the priest who calls the devas')],
  [('Hema', 'हेमा', 'gold'), ('Hemlata', 'हेमलता', 'golden creeper'), ('Hetal', 'हेतल', 'friendly, loving')]),
 ('Ashlesha', 'आश्लेषा', 'Karka', 'the Nagas', [('डी', 'Di'), ('डू', 'Du'), ('डे', 'De'), ('डो', 'Do')], [], []),
 ('Magha', 'मघा', 'Simha', 'the Pitris', [('मा', 'Ma'), ('मी', 'Mi'), ('मू', 'Mu'), ('मे', 'Me')],
  [('Madhav', 'माधव', 'Krishna'), ('Mihir', 'मिहिर', 'the sun'), ('Mukund', 'मुकुंद', 'giver of liberation; Krishna'), ('Medhansh', 'मेधांश', 'part of wisdom')],
  [('Mansi', 'मानसी', 'of the mind; Lakshmi'), ('Meera', 'मीरा', 'the saint-poet devoted to Krishna'), ('Mukta', 'मुक्ता', 'pearl; free'), ('Meghna', 'मेघना', 'of the clouds; a river')]),
 ('Purva Phalguni', 'पूर्वा फाल्गुनी', 'Simha', 'Bhaga', [('मो', 'Mo'), ('टा', 'Ta'), ('टी', 'Ti'), ('टू', 'Tu')],
  [('Mohan', 'मोहन', 'enchanting; Krishna'), ('Mohit', 'मोहित', 'charmed')],
  [('Mohini', 'मोहिनी', 'enchanting; Vishnu\'s form'), ('Moksha', 'मोक्षा', 'liberation')]),
 ('Uttara Phalguni', 'उत्तरा फाल्गुनी', 'Simha, Kanya', 'Aryaman', [('टे', 'Te'), ('टो', 'To'), ('पा', 'Pa'), ('पी', 'Pi')],
  [('Parth', 'पार्थ', 'Arjuna, son of Pritha'), ('Pavan', 'पवन', 'wind'), ('Pinakin', 'पिनाकिन', 'Shiva, holder of the Pinaka bow'), ('Pitambar', 'पीतांबर', 'one in yellow silk; Krishna')],
  [('Parvati', 'पार्वती', 'daughter of the mountain'), ('Pallavi', 'पल्लवी', 'new leaves'), ('Pavani', 'पावनी', 'pure; the Ganga'), ('Pihu', 'पीहू', 'call of a sweet bird')]),
 ('Hasta', 'हस्त', 'Kanya', 'Savitar (the Sun)', [('पू', 'Pu'), ('ष', 'Sha'), ('ण', 'Na'), ('ठ', 'Tha')],
  [('Pushkar', 'पुष्कर', 'lotus; the holy lake'), ('Purushottam', 'पुरुषोत्तम', 'the supreme person'), ('Pulkit', 'पुलकित', 'thrilled with joy')],
  [('Pushpa', 'पुष्पा', 'flower'), ('Purvi', 'पूर्वी', 'of the east; a raga'), ('Purnima', 'पूर्णिमा', 'full moon')]),
 ('Chitra', 'चित्रा', 'Kanya, Tula', 'Vishvakarma', [('पे', 'Pe'), ('पो', 'Po'), ('रा', 'Ra'), ('री', 'Ri')],
  [('Ram', 'राम', 'one who delights; Shri Rama'), ('Raghav', 'राघव', 'of Raghu\'s line; Rama'), ('Rishabh', 'ऋषभ', 'excellent; the first Tirthankara'), ('Ritvik', 'ऋत्विक', 'priest of the yajna')],
  [('Radha', 'राधा', 'Shri Radha'), ('Riddhi', 'ऋद्धि', 'prosperity'), ('Rashmi', 'रश्मि', 'ray of light'), ('Riya', 'रिया', 'singer, graceful')]),
 ('Swati', 'स्वाति', 'Tula', 'Vayu', [('रू', 'Ru'), ('रे', 'Re'), ('रो', 'Ro'), ('ता', 'Ta')],
  [('Rudra', 'रुद्र', 'Shiva'), ('Rohan', 'रोहन', 'ascending'), ('Rohit', 'रोहित', 'red, the rising sun'), ('Tarun', 'तरुण', 'young')],
  [('Rupali', 'रूपाली', 'beautiful'), ('Rekha', 'रेखा', 'line'), ('Rohini', 'रोहिणी', 'the star; Balarama\'s mother'), ('Tara', 'तारा', 'star')]),
 ('Vishakha', 'विशाखा', 'Tula, Vrishchika', 'Indra and Agni', [('ती', 'Ti'), ('तू', 'Tu'), ('ते', 'Te'), ('तो', 'To')],
  [('Tirth', 'तीर्थ', 'holy place'), ('Tushar', 'तुषार', 'dew, snow'), ('Tejas', 'तेजस', 'brilliance'), ('Toshit', 'तोषित', 'content, pleased')],
  [('Titiksha', 'तितिक्षा', 'patient endurance'), ('Tulsi', 'तुलसी', 'the holy basil'), ('Tulika', 'तूलिका', 'painter\'s brush'), ('Tejaswini', 'तेजस्विनी', 'radiant')]),
 ('Anuradha', 'अनुराधा', 'Vrishchika', 'Mitra', [('ना', 'Na'), ('नी', 'Ni'), ('नू', 'Nu'), ('ने', 'Ne')],
  [('Narayan', 'नारायण', 'Vishnu'), ('Nikhil', 'निखिल', 'whole, complete'), ('Nilesh', 'नीलेश', 'blue lord; Krishna'), ('Naresh', 'नरेश', 'king')],
  [('Nandini', 'नंदिनी', 'giver of joy; the divine cow'), ('Nidhi', 'निधि', 'treasure'), ('Nupur', 'नूपुर', 'anklet'), ('Neha', 'नेहा', 'love, affection')]),
 ('Jyeshtha', 'ज्येष्ठा', 'Vrishchika', 'Indra', [('नो', 'No'), ('या', 'Ya'), ('यी', 'Yi'), ('यू', 'Yu')],
  [('Yash', 'यश', 'glory'), ('Yatin', 'यतिन', 'ascetic'), ('Yudhishthir', 'युधिष्ठिर', 'steady in battle; the eldest Pandava'), ('Yuvraj', 'युवराज', 'prince')],
  [('Yamuna', 'यमुना', 'the holy river'), ('Yashoda', 'यशोदा', 'giver of glory; Krishna\'s mother'), ('Yukta', 'युक्ता', 'skilled, united'), ('Yamini', 'यामिनी', 'night')]),
 ('Mula', 'मूल', 'Dhanu', 'Nirriti', [('ये', 'Ye'), ('यो', 'Yo'), ('भा', 'Bha'), ('भी', 'Bhi')],
  [('Yogesh', 'योगेश', 'lord of yoga'), ('Bharat', 'भरत', 'Rama\'s brother; India'), ('Bhaskar', 'भास्कर', 'the sun'), ('Bhishma', 'भीष्म', 'of the terrible vow')],
  [('Yogita', 'योगिता', 'one in yoga'), ('Bhavna', 'भावना', 'feeling, devotion'), ('Bhavya', 'भव्या', 'grand, splendid'), ('Bhairavi', 'भैरवी', 'Devi; a raga')]),
 ('Purva Ashadha', 'पूर्वाषाढ़ा', 'Dhanu', 'Apas (the waters)', [('भू', 'Bhu'), ('धा', 'Dha'), ('फा', 'Pha'), ('ढा', 'Dha')],
  [('Bhushan', 'भूषण', 'ornament'), ('Bhupendra', 'भूपेंद्र', 'king of kings'), ('Dhananjay', 'धनंजय', 'winner of wealth; Arjuna'), ('Dhanvantari', 'धन्वंतरि', 'the physician of the devas')],
  [('Bhumi', 'भूमि', 'the earth'), ('Bhumika', 'भूमिका', 'role, the earth'), ('Dhara', 'धारा', 'stream, the earth'), ('Phalguni', 'फाल्गुनी', 'born under the Phalguni stars')]),
 ('Uttara Ashadha', 'उत्तराषाढ़ा', 'Dhanu, Makara', 'the Vishvedevas', [('भे', 'Bhe'), ('भो', 'Bho'), ('जा', 'Ja'), ('जी', 'Ji')],
  [('Bhola', 'भोला', 'innocent; Shiva'), ('Jagdish', 'जगदीश', 'lord of the world'), ('Jayant', 'जयंत', 'victorious'), ('Jitendra', 'जितेंद्र', 'master of the senses')],
  [('Janaki', 'जानकी', 'Sita, daughter of Janaka'), ('Jahnavi', 'जाह्नवी', 'the Ganga'), ('Jaya', 'जया', 'victory'), ('Jigyasa', 'जिज्ञासा', 'curiosity, the wish to know')]),
 ('Shravana', 'श्रवण', 'Makara', 'Vishnu', [('खी', 'Khi'), ('खू', 'Khu'), ('खे', 'Khe'), ('खो', 'Kho')],
  [('Khushal', 'खुशाल', 'happy, well'), ('Khagesh', 'खगेश', 'lord of birds; Garuda')],
  [('Khushi', 'खुशी', 'happiness'), ('Khyati', 'ख्याति', 'renown')]),
 ('Dhanishta', 'धनिष्ठा', 'Makara, Kumbha', 'the eight Vasus', [('गा', 'Ga'), ('गी', 'Gi'), ('गू', 'Gu'), ('गे', 'Ge')],
  [('Ganesh', 'गणेश', 'lord of the ganas'), ('Gagan', 'गगन', 'sky'), ('Girish', 'गिरीश', 'lord of the mountain; Shiva'), ('Gunakar', 'गुणाकर', 'mine of virtues')],
  [('Ganga', 'गंगा', 'the holy river'), ('Gita', 'गीता', 'the song; the Bhagavad Gita'), ('Gunjan', 'गुंजन', 'humming of bees'), ('Geetika', 'गीतिका', 'little song')]),
 ('Shatabhisha', 'शतभिषा', 'Kumbha', 'Varuna', [('गो', 'Go'), ('सा', 'Sa'), ('सी', 'Si'), ('सू', 'Su')],
  [('Gopal', 'गोपाल', 'protector of cows; Krishna'), ('Govind', 'गोविंद', 'Krishna'), ('Sagar', 'सागर', 'ocean'), ('Sudhir', 'सुधीर', 'wise, steady')],
  [('Gopika', 'गोपिका', 'a gopi of Vrindavan'), ('Sarita', 'सरिता', 'river'), ('Sita', 'सीता', 'Shri Sita'), ('Sudha', 'सुधा', 'nectar')]),
 ('Purva Bhadrapada', 'पूर्वा भाद्रपद', 'Kumbha, Meena', 'Aja Ekapada', [('से', 'Se'), ('सो', 'So'), ('दा', 'Da'), ('दी', 'Di')],
  [('Somnath', 'सोमनाथ', 'lord of the moon; Shiva'), ('Sohan', 'सोहन', 'handsome'), ('Daksh', 'दक्ष', 'able, skilled'), ('Dinesh', 'दिनेश', 'lord of the day; the sun')],
  [('Sejal', 'सेजल', 'river water'), ('Sonali', 'सोनाली', 'golden'), ('Damayanti', 'दमयंती', 'Nala\'s wife'), ('Divya', 'दिव्या', 'divine')]),
 ('Uttara Bhadrapada', 'उत्तरा भाद्रपद', 'Meena', 'Ahirbudhnya', [('दू', 'Du'), ('थ', 'Tha'), ('झ', 'Jha'), ('ञ', 'Nya')],
  [('Durgesh', 'दुर्गेश', 'lord of forts'), ('Dushyant', 'दुष्यंत', 'king, father of Bharata')],
  [('Durga', 'दुर्गा', 'the invincible Devi'), ('Durva', 'दूर्वा', 'sacred grass offered to Ganesha'), ('Jhilmil', 'झिलमिल', 'shimmering')]),
 ('Revati', 'रेवती', 'Meena', 'Pushan', [('दे', 'De'), ('दो', 'Do'), ('चा', 'Cha'), ('ची', 'Chi')],
  [('Devesh', 'देवेश', 'lord of the devas'), ('Devdatta', 'देवदत्त', 'gift of the devas'), ('Chaitanya', 'चैतन्य', 'consciousness'), ('Chandan', 'चंदन', 'sandalwood')],
  [('Devika', 'देविका', 'little goddess'), ('Devaki', 'देवकी', 'Krishna\'s mother'), ('Chandrika', 'चंद्रिका', 'moonlight'), ('Chitra', 'चित्रा', 'picture; a star')]),
]
assert len(N) == 27
FOOT = '<footer><div class="w u">© Selfsutras · <a href="/">Home</a> · <a href="/baby-names/">Baby names</a> · <a href="/kundali/">Kundali</a> · <a href="/muhurat/namkaran-2027/">Namkaran muhurat</a> · <a href="/panchang/">Panchang</a> · <a href="/privacy/">Privacy</a></div></footer>'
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
slug = lambda s: s.lower().replace(' ', '-')
def table(names): return '<table>' + ''.join(f'<tr><td><b>{E(n)}</b> · <span lang="hi">{E(d)}</span></td><td>{E(m)}</td></tr>' for n, d, m in names) + '</table>'
urls = []
for i, (nk, hi, rashi, deity, syl, boys, girls) in enumerate(N):
    path = f'/baby-names/{slug(nk)}/'
    sy = '<div class="sy">' + ''.join(f'<span>{d}<small>pada {k + 1} · {r}</small></span>' for k, (d, r) in enumerate(syl)) + '</div>'
    letters = ', '.join(r for _, r in syl)
    if boys or girls:
        lists = (f'<h2>Boy names</h2>{table(boys)}' if boys else '') + (f'<h2>Girl names</h2>{table(girls)}' if girls else '')
    else:
        lists = '<p>Names that begin with the retroflex ड (Di, Du, De, Do) are very rare in Sanskrit. Many families then use the nearest dental sound, द, or name the baby by the nakshatra\'s deity or by family custom; see <a href="/baby-names/purva-bhadrapada/">Purva Bhadrapada</a>, <a href="/baby-names/uttara-bhadrapada/">Uttara Bhadrapada</a> and <a href="/baby-names/revati/">Revati</a> for names with द.</p>'
    rare = '<p class="soft">Some of these syllables (ङ, ञ, ण, ठ, ढ and the retroflex ट, ड) almost never begin a name; families usually use the other padas or the nearest sound.</p>' if any(d in 'ङञणठढटाटीटूटेटोडाडीडूडेडो' for d, _ in syl) else ''
    qs = [[f'What letters are for {nk} nakshatra?', f'The four padas of {nk} give the syllables {letters}. A baby born in the first pada gets a name starting with {syl[0][1]}, the second with {syl[1][1]}, and so on.'],
          ['How do I know the pada?', 'The pada comes from the Moon\'s exact position at birth. Make the free kundali on Selfsutras: it shows the nakshatra and the pada.'],
          [f'Which rashi is {nk}?', f'{nk} falls in {rashi}.']]
    body = f'''<div class="u cr"><a href="/">Home</a> / <a href="/baby-names/">Baby names</a> / {E(nk)}</div>
<h1>Baby names for {E(nk)} nakshatra</h1><div class="hi1" lang="hi">{hi} नक्षत्र के नाम · पहला अक्षर</div>
<p>{E(nk)} is the {i + 1}{'st' if i == 0 else 'nd' if i == 1 else 'rd' if i == 2 else 'th'} nakshatra, in {rashi}, ruled by {deity}. By the avakahada chakra, a baby born under it is named with the syllable of the pada the Moon was in:</p>{sy}
{lists}{rare}
<p><a href="/nakshatra/{nk.lower().replace(' ', '-')}/">{E(nk)} nakshatra: its deity, stars and Moon dates</a></p><h2>Questions</h2>{''.join(f'<details><summary>{E(q)}</summary><p>{E(a)}</p></details>' for q, a in qs)}
<h2>Other nakshatras</h2><div class="lk">{''.join(f'<a href="/baby-names/{slug(x[0])}/"><span lang="hi">{x[1]}</span>{E(x[0])}<small>{", ".join(r for _, r in x[4])}</small></a>' for x in N if x[0] != nk)}</div>
<p><a class="b" href="/kundali/">Find the nakshatra and pada with a free kundali</a> <a class="ql" href="/muhurat/namkaran-{2027}/">Namkaran muhurat 2027</a></p>'''
    title = f'{nk} nakshatra baby names: starting letters {letters} · {hi} नक्षत्र नाम'
    desc = f'Hindu baby names for {nk} nakshatra ({rashi}) with meanings: syllables {letters} for the four padas. {hi} नक्षत्र के अनुसार नाम।'
    ld = [{"@context": "https://schema.org", "@type": "Article", "headline": f'Baby names for {nk} nakshatra', "dateModified": TODAY, "inLanguage": ["en", "hi"], "publisher": {"@type": "Organization", "name": "Selfsutras", "url": B + '/'}, "mainEntityOfPage": B + path},
          {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in qs]}]
    os.makedirs('.' + path, exist_ok=True); open('.' + path + 'index.html', 'w', encoding='utf-8').write(page(path, title, desc, body, ld)); urls.append(path)
RASHI = [('Mesha', 'मेष', ['Ashwini', 'Bharani', 'Krittika']), ('Vrishabha', 'वृषभ', ['Krittika', 'Rohini', 'Mrigashira']), ('Mithuna', 'मिथुन', ['Mrigashira', 'Ardra', 'Punarvasu']),
         ('Karka', 'कर्क', ['Punarvasu', 'Pushya', 'Ashlesha']), ('Simha', 'सिंह', ['Magha', 'Purva Phalguni', 'Uttara Phalguni']), ('Kanya', 'कन्या', ['Uttara Phalguni', 'Hasta', 'Chitra']),
         ('Tula', 'तुला', ['Chitra', 'Swati', 'Vishakha']), ('Vrishchika', 'वृश्चिक', ['Vishakha', 'Anuradha', 'Jyeshtha']), ('Dhanu', 'धनु', ['Mula', 'Purva Ashadha', 'Uttara Ashadha']),
         ('Makara', 'मकर', ['Uttara Ashadha', 'Shravana', 'Dhanishta']), ('Kumbha', 'कुंभ', ['Dhanishta', 'Shatabhisha', 'Purva Bhadrapada']), ('Meena', 'मीन', ['Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'])]
total = sum(len(x[5]) + len(x[6]) for x in N)
idx = f'''<div class="u cr"><a href="/">Home</a> / Baby names</div><h1>Hindu baby names by nakshatra and rashi</h1><div class="hi1" lang="hi">नक्षत्र और राशि के अनुसार बच्चों के नाम</div>
<p>In the Hindu custom the first letter of a baby's name comes from the nakshatra and pada of the Moon at birth (the avakahada chakra). Pick the nakshatra for its four syllables and {total} names with their meanings, or find it by rashi below.</p>
<div class="lk">{''.join(f'<a href="/baby-names/{slug(x[0])}/"><span lang="hi">{x[1]}</span>{E(x[0])}<small>{", ".join(r for _, r in x[4])}</small></a>' for x in N)}</div>
<h2>By rashi</h2><table>{''.join(f'<tr><td>{r} · <span lang="hi">{h}</span></td><td>{", ".join(f"<a href=/baby-names/{slug(n)}/>{n}</a>" for n in ns)}</td></tr>' for r, h, ns in RASHI)}</table>
<p class="soft">A rashi holds parts of three nakshatras, so the exact letter needs the nakshatra and pada: <a href="/kundali/">make a free kundali</a> to find them.</p>'''
os.makedirs('baby-names', exist_ok=True)
open('baby-names/index.html', 'w', encoding='utf-8').write(page('/baby-names/', 'Hindu baby names by nakshatra and rashi, with meanings · नक्षत्र अनुसार नाम', f'Hindu baby names by nakshatra and rashi: the starting syllables for all 27 nakshatras and their padas, with {total} names and meanings. नक्षत्र और राशि के अनुसार बच्चों के नाम।', idx,
    [{"@context": "https://schema.org", "@type": "CollectionPage", "name": "Hindu baby names by nakshatra", "url": B + '/baby-names/'}]))
urls.insert(0, '/baby-names/')
sm = open('sitemap.xml', encoding='utf-8').read()
sm = re.sub(r'<url><loc>https://selfsutra\.com/baby-names/[^<]*</loc>.*?</url>\n?', '', sm)
sm = sm.replace('</urlset>', ''.join(f'<url><loc>{B}{u}</loc><lastmod>{TODAY}</lastmod><priority>0.7</priority></url>\n' for u in urls) + '</urlset>')
open('sitemap.xml', 'w', encoding='utf-8').write(sm)
open('tools/names_urls.txt', 'w').write('\n'.join(B + u for u in urls) + '\n')
print(len(urls), 'name pages,', total, 'names')
