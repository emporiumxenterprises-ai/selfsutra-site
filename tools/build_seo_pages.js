#!/usr/bin/env node
// Builds the daily and yearly pages people search for most:
//   /rashifal/ and /rashifal/<rashi>/        daily rashifal for the 12 Moon signs (Chandra gochar), en/hi/mr
//   /today/ and /today/<city>/               choghadiya, Rahu kaal, Yamaganda, Gulika, Abhijit and Brahma muhurta per city
//   /muhurat/ and /muhurat/<kind>-2027/      shubh muhurat dates for 2027 (vivah, griha pravesh, mundan, namkaran, vehicle, property)
//   /sankashti-chaturthi-2027/, /purnima-2027/, /amavasya-2027/   with moonrise and the vrat katha in our own words
// Same maths as the apps: positions from /kundali/vedic.js (Lahiri), festival days from /ribhu/astro.js.
// Pages that change daily carry today's text for search engines and recompute in the browser for the visitor's day.
// Run from the repo root: node tools/build_seo_pages.js [YYYY-MM-DD]
const fs = require('fs'), vm = require('vm');
const V = require('../kundali/vedic.js');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync('ribhu/astro.js', 'utf8') + '\n;this.Astro=Astro;', ctx);
const A = ctx.Astro;
const B = 'https://selfsutra.com', DAY = 864e5;
const TODAY = process.argv[2] || new Date(Date.now() + 330 * 6e4).toISOString().slice(0, 10);
const T0 = TODAY.split('-').map(Number);
const YR = 2027;

const E = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const p2 = n => String(n).padStart(2, '0'), iso = a => a[0] + '-' + p2(a[1]) + '-' + p2(a[2]), mod = (a, n) => ((a % n) + n) % n;
const hm = ms => new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' }).format(ms).replace(' ', '\u00a0');
const dm = ms => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short' }).format(ms);
const GM = 'January February March April May June July August September October November December'.split(' ');
const GH = 'जनवरी फ़रवरी मार्च अप्रैल मई जून जुलाई अगस्त सितंबर अक्टूबर नवंबर दिसंबर'.split(' ');
const GR = 'जानेवारी फेब्रुवारी मार्च एप्रिल मे जून जुलै ऑगस्ट सप्टेंबर ऑक्टोबर नोव्हेंबर डिसेंबर'.split(' ');
const WD = 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' '), WH = 'रविवार सोमवार मंगलवार बुधवार गुरुवार शुक्रवार शनिवार'.split(' ');
const wdOf = a => new Date(Date.UTC(a[0], a[1] - 1, a[2])).getUTCDay();
const long = a => `${a[2]} ${GM[a[1] - 1]} ${a[0]}`, longH = a => `${a[2]} ${GH[a[1] - 1]} ${a[0]}`;
const noonIST = a => Date.UTC(a[0], a[1] - 1, a[2], 6, 30);
const add = (a, n) => A.addDays(a, n);
const NAKS = V.NAKS, NAKS_HI = V.NAKS_HI;
const TITHI = 'Pratipada Dwitiya Tritiya Chaturthi Panchami Shashthi Saptami Ashtami Navami Dashami Ekadashi Dwadashi Trayodashi Chaturdashi'.split(' ');
const TITHI_HI = 'प्रतिपदा द्वितीया तृतीया चतुर्थी पंचमी षष्ठी सप्तमी अष्टमी नवमी दशमी एकादशी द्वादशी त्रयोदशी चतुर्दशी'.split(' ');
const tName = t => t === 14 ? 'Purnima' : t === 29 ? 'Amavasya' : (t < 15 ? 'Shukla ' : 'Krishna ') + TITHI[t % 15];
const tNameH = t => t === 14 ? 'पूर्णिमा' : t === 29 ? 'अमावस्या' : (t < 15 ? 'शुक्ल ' : 'कृष्ण ') + TITHI_HI[t % 15];
const G = ms => V.grahas(ms);                       // sidereal: Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu, Ketu
const tithiAt = ms => { const g = G(ms); return Math.min(29, Math.floor(mod(g[1] - g[0], 360) / 12)); };
const nakAt = ms => Math.floor(G(ms)[1] / (360 / 27)) % 27;

// ---------------------------------------------------------------- page shell (same look as the panchang pages)
const src = fs.readFileSync('gita-jayanti/index.html', 'utf8');
const CSS = src.match(/<style>([\s\S]*?)<\/style>/)[1] + `.lk{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px;margin:18px 0}.lk a{display:block;background:var(--cd);border-radius:18px;padding:16px 18px;text-decoration:none}.lk a span{display:block;font-family:'Yatra One','Noto Serif Devanagari',serif;color:var(--m);font-size:18px;line-height:1.4}.lk a small{display:block;font-family:'Unbounded',system-ui,sans-serif;font-size:11px;color:var(--soft)}.ok{color:var(--m);font-weight:600}.bad{color:var(--soft)}.tag{display:inline-block;font-family:'Unbounded',system-ui,sans-serif;font-size:10.5px;padding:3px 9px;border-radius:9px;background:var(--cd);margin-left:6px}td small{color:var(--soft)}`;
const FOOT = '<footer><div class="w u">© Selfsutras · <a href="/">Home</a> · <a href="/panchang/">Panchang</a> · <a href="/rashifal/">Rashifal</a> · <a href="/today/">Choghadiya</a> · <a href="/muhurat/">Muhurat 2027</a> · <a href="/festivals/">Festivals</a> · <a href="/kundali/">Kundali</a> · <a href="/gita/">Bhagavad Gita app</a> · <a href="/privacy/">Privacy</a></div></footer>';
const TG = "<script>document.getElementById('tg').onclick=()=>{const d=document.documentElement.classList.toggle('dark');try{localStorage.setItem('ss.dark',d)}catch{}}</script>";
const urls = [];
const page = (path, title, desc, body, ld, extra = '') => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><script async src="/ga.js"></script><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${E(title)}</title><meta name="description" content="${E(desc)}"><link rel="canonical" href="${B}${path}">
<meta property="og:type" content="article"><meta property="og:url" content="${B}${path}"><meta property="og:site_name" content="Selfsutras"><meta property="og:title" content="${E(title)}"><meta property="og:description" content="${E(desc)}"><meta property="og:image" content="${B}/icon-512.png">
<link rel="icon" href="/icon-32.png"><link rel="apple-touch-icon" href="/icon-180.png"><link rel="stylesheet" href="/fonts.css">
<style>${CSS}</style>
<script>try{if(JSON.parse(localStorage.getItem('ss.dark'))===true)document.documentElement.classList.add('dark')}catch{}</script>
${(Array.isArray(ld) ? ld : [ld]).map(x => `<script type="application/ld+json">${JSON.stringify(x)}</script>`).join('')}</head>
<body><header class="w"><nav><a href="/"><img src="/icon-192.png" alt="">selfsutras</a><button id="tg" aria-label="Switch light or dark"><i></i></button></nav></header>
<main class="w">${body}</main>
${FOOT}
${TG}${extra}</body></html>
`;
const write = (path, html, pri) => { fs.mkdirSync('.' + path, { recursive: true }); fs.writeFileSync('.' + path + 'index.html', html); urls.push([path, pri]); };
const ORG = { "@type": "Organization", "name": "Selfsutras", "url": B + '/' };
const crumbs = (...c) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": c.map(([n, u], i) => ({ "@type": "ListItem", "position": i + 1, "name": n, "item": B + u })) });
const faq = qs => ({ "@context": "https://schema.org", "@type": "FAQPage", "mainEntity": qs.map(([q, a]) => ({ "@type": "Question", "name": q, "acceptedAnswer": { "@type": "Answer", "text": a } })) });
const faqHtml = qs => `<h2>Questions</h2>${qs.map(([q, a]) => `<details><summary>${E(q)}</summary><p>${E(a)}</p></details>`).join('')}`;
const row = (en, hi, v) => `<tr><td>${en}${hi ? ` · <span lang="hi">${hi}</span>` : ''}</td><td>${v}</td></tr>`;

// ================================================================ 1. RASHIFAL
const RASHI = [['mesh', 'Mesh', 'Aries', 'मेष', 'मेष'], ['vrishabh', 'Vrishabh', 'Taurus', 'वृषभ', 'वृषभ'], ['mithun', 'Mithun', 'Gemini', 'मिथुन', 'मिथुन'],
  ['kark', 'Kark', 'Cancer', 'कर्क', 'कर्क'], ['singh', 'Singh', 'Leo', 'सिंह', 'सिंह'], ['kanya', 'Kanya', 'Virgo', 'कन्या', 'कन्या'], ['tula', 'Tula', 'Libra', 'तुला', 'तूळ'],
  ['vrishchik', 'Vrishchik', 'Scorpio', 'वृश्चिक', 'वृश्चिक'], ['dhanu', 'Dhanu', 'Sagittarius', 'धनु', 'धनु'], ['makar', 'Makar', 'Capricorn', 'मकर', 'मकर'],
  ['kumbh', 'Kumbh', 'Aquarius', 'कुंभ', 'कुंभ'], ['meen', 'Meen', 'Pisces', 'मीन', 'मीन']];
// The same daily lines as the Android app (Astro.kt GOCHAR), by the Moon's house counted from your Moon sign.
const GOCHAR = [
  ['A settled, comfortable day. Good for rest and family.', 'सुख और शांति का दिन। परिवार के साथ समय अच्छा रहेगा।', 'सुखाचा, शांत दिवस. कुटुंबासोबत वेळ चांगला जाईल.'],
  ['Spending may rise. Speak gently and watch money.', 'खर्च बढ़ सकता है। मीठा बोलें, पैसे पर ध्यान रखें।', 'खर्च वाढू शकतो. गोड बोला, पैशांकडे लक्ष ठेवा.'],
  ['Courage and effort pay off. A good day to start things.', 'साहस और प्रयास का फल मिलेगा। नए काम के लिए अच्छा दिन।', 'धैर्य आणि प्रयत्नांचे फळ मिळेल. नव्या कामासाठी चांगला दिवस.'],
  ['The mind may feel uneasy. Keep calm at home.', 'मन थोड़ा अशांत रह सकता है। घर में शांति रखें।', 'मन थोडे अस्वस्थ राहू शकते. घरात शांतता ठेवा.'],
  ['Plans may slow down. Think before deciding.', 'योजनाओं में रुकावट आ सकती है। सोचकर निर्णय लें।', 'योजनांमध्ये अडथळा येऊ शकतो. विचार करून निर्णय घ्या.'],
  ['You overcome obstacles. Health and work improve.', 'बाधाओं पर जीत। स्वास्थ्य और काम में सुधार।', 'अडचणींवर मात. आरोग्य आणि कामात सुधारणा.'],
  ['Good company and partnership. Pleasant meetings.', 'अच्छी संगति और साझेदारी। सुखद मुलाकातें।', 'चांगली संगत आणि भागीदारी. आनंददायी भेटी.'],
  ['A day to be careful. Avoid haste and arguments.', 'सावधानी का दिन। जल्दबाज़ी और विवाद से बचें।', 'काळजीचा दिवस. घाई आणि वाद टाळा.'],
  ['Luck feels slow. Do your duty and wait.', 'भाग्य धीमा लगेगा। अपना कर्तव्य करें और धैर्य रखें।', 'नशीब मंद वाटेल. आपले कर्तव्य करा आणि धीर धरा.'],
  ['Work goes well. Your efforts are noticed.', 'काम में सफलता। आपके प्रयास दिखेंगे।', 'कामात यश. तुमचे प्रयत्न दिसतील.'],
  ['Gains and happiness. Wishes may be fulfilled.', 'लाभ और प्रसन्नता। इच्छाएँ पूरी हो सकती हैं।', 'लाभ आणि आनंद. इच्छा पूर्ण होऊ शकतात.'],
  ['Expenses and tiredness. Rest and give in charity.', 'खर्च और थकान। आराम करें, दान करें।', 'खर्च आणि थकवा. विश्रांती घ्या, दान करा.']];
const GOCHAR_VERSE = ['2.70', '6.17', '3.8', '2.14', '2.63', '6.5', '12.13', '2.56', '2.47', '3.19', '9.22', '17.20'];
// Slow grahas from the Moon sign, the classical good houses (Phaladeepika ch. 26).
const SLOW = [
  { g: 4, en: 'Guru (Jupiter)', hi: 'गुरु', mr: 'गुरू', good: [2, 5, 7, 9, 11],
    y: ['Guru supports growth this season: learning, family matters and good advice come easier.', 'इस समय गुरु वृद्धि में सहायक हैं: शिक्षा, परिवार और अच्छी सलाह सहज मिलती है।', 'या काळात गुरू वाढीस साहाय्यक आहेत: शिक्षण, कुटुंब आणि चांगला सल्ला सहज मिळतो.'],
    n: ['Guru asks for patience this season: take big commitments slowly and keep faith.', 'इस समय गुरु धैर्य माँगते हैं: बड़े निर्णय धीरे लें और श्रद्धा रखें।', 'या काळात गुरू संयम मागतात: मोठे निर्णय हळू घ्या आणि श्रद्धा ठेवा.'] },
  { g: 6, en: 'Shani (Saturn)', hi: 'शनि', mr: 'शनी', good: [3, 6, 11],
    y: ['Shani rewards steady work this season: discipline brings results.', 'इस समय शनि स्थिर परिश्रम का फल देते हैं: अनुशासन से सफलता मिलती है।', 'या काळात शनी स्थिर परिश्रमाचे फळ देतात: शिस्तीने यश मिळते.'],
    n: ['Shani tests patience this season: work honestly, serve others and avoid shortcuts.', 'इस समय शनि धैर्य की परीक्षा लेते हैं: ईमानदारी से काम करें, सेवा करें, शॉर्टकट से बचें।', 'या काळात शनी संयमाची परीक्षा घेतात: प्रामाणिकपणे काम करा, सेवा करा, शॉर्टकट टाळा.'] },
  { g: 7, en: 'Rahu', hi: 'राहु', mr: 'राहू', good: [3, 6, 11],
    y: ['Rahu helps bold, new efforts this season.', 'इस समय राहु साहसी और नए प्रयासों में सहायक है।', 'या काळात राहू धाडसी आणि नव्या प्रयत्नांना साहाय्य करतो.'],
    n: ['Rahu can bring restlessness this season: check facts before you act.', 'इस समय राहु बेचैनी दे सकता है: काम से पहले तथ्य जाँच लें।', 'या काळात राहू अस्वस्थता देऊ शकतो: कृती करण्यापूर्वी तथ्ये तपासा.'] }];
function rashifalFor(ms, r) {
  const g = G(ms), ms0 = Math.floor(g[1] / 30), house = mod(ms0 - r, 12);
  return { house: house + 1, line: GOCHAR[house], verse: GOCHAR_VERSE[house], moonSign: ms0, nak: Math.floor(g[1] / (360 / 27)) % 27,
    slow: SLOW.map(s => { const h = mod(Math.floor(g[s.g] / 30) - r, 12) + 1; return { s, h, ok: s.good.includes(h), sign: Math.floor(g[s.g] / 30) }; }) };
}
const ord = n => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th');
const GV = (() => { const R = JSON.parse(fs.readFileSync('content/pages/gita_en.json', 'utf8')).verses, m = {}; R.forEach(v => m[v.c + '.' + v.v] = v); return m; })();
const GHI = JSON.parse(fs.readFileSync('content/pages/gita_hi.json', 'utf8')), GMR = JSON.parse(fs.readFileSync('content/pages/gita_mr.json', 'utf8'));
const vurl = k => { const [c, v] = k.split('.'); return `/bhagavad-gita/chapter-${c}/verse-${v}/`; };
const VERSE_HTML = k => `<blockquote><span lang="sa" style="font-family:'Yatra One',serif">${E(GV[k].sa.replace(/\n/g, ' '))}</span><br>${E(GV[k].mean)} <a href="${vurl(k)}">[BG ${k}]</a></blockquote>`;

{
  const now = noonIST(T0);
  RASHI.forEach(([slug, name, west, hi, mr], r) => {
    const today = rashifalFor(now, r), tm = rashifalFor(now + DAY, r);
    const week = [...Array(7)].map((_, i) => { const a = add(T0, i); return [a, rashifalFor(noonIST(a), r)]; });
    const title = `${name} Rashifal today, ${T0[2]} ${GM[T0[1] - 1]} ${T0[0]} (${west}) · आज का ${hi} राशिफल`;
    const desc = `Today's ${name} (${west}) rashifal from the Moon's real transit: ${today.line[0]} Also tomorrow, the week ahead and Guru, Shani and Rahu for ${hi} rashi. आज का ${hi} राशिफल।`;
    const slowHtml = `<table>${today.slow.map(x => row(x.s.en, x.s.hi, `${ord(x.h)} house from ${name} (${V.RASHI[x.sign]})<br><span class="${x.ok ? 'ok' : 'bad'}">${E(x.ok ? x.s.y[0] : x.s.n[0])}</span><br><span lang="hi">${E(x.ok ? x.s.y[1] : x.s.n[1])}</span>`)).join('')}</table>`;
    const qs = [[`How is the ${name} rashifal worked out?`, `From where the Moon is today, counted from ${name} (${hi}) as the first house. This is Chandra gochar, the oldest daily method in Jyotish. The Moon changes sign about every two and a quarter days, so the reading changes with it.`],
      [`Is ${name} the same as ${west}?`, `${name} is the Vedic (sidereal) sign. It covers most of the same stars as Western ${west}, but its dates are about 24 days later, so many people's Moon sign and Sun sign differ. Your rashi in Jyotish is the sign the Moon was in when you were born.`],
      ['How do I know my rashi?', 'Make your free kundali on Selfsutras: your rashi is the sign of the Moon in your birth chart.']];
    const body = `<div class="u cr"><a href="/">Home</a> / <a href="/rashifal/">Rashifal</a> / ${name}</div>
<h1>${name} Rashifal today</h1><div class="hi1" lang="hi">आज का ${hi} राशिफल · <span id="dt">${WH[wdOf(T0)]}, ${longH(T0)}</span></div>
<div id="live" data-r="${r}" data-n="${E(name)}">
<p><b id="dl">${WD[wdOf(T0)]}, ${long(T0)}.</b> The Moon is in <b id="ms">${V.RASHI[today.moonSign]}</b>, the <span id="mh">${ord(today.house)}</span> house from ${name}, in <span id="nk">${NAKS[today.nak]}</span> nakshatra.</p>
<p style="font-size:21px" id="l0">${E(today.line[0])}</p><p lang="hi" id="l1">${E(today.line[1])}</p><p lang="mr" id="l2">${E(today.line[2])}</p>
<h2>Shloka for the day</h2><div id="vv">${VERSE_HTML(today.verse)}</div>
<h2>Tomorrow</h2><p id="tm">${E(tm.line[0])} <span lang="hi">${E(tm.line[1])}</span></p>
</div>
<h2>The week ahead</h2><table id="wk">${week.map(([a, x]) => row(`${WD[wdOf(a)].slice(0, 3)}, ${a[2]} ${GM[a[1] - 1].slice(0, 3)}`, '', `${E(x.line[0])}<br><small lang="hi">${E(x.line[1])}</small>`)).join('')}</table>
<h2>Guru, Shani and Rahu for ${name}</h2><p class="soft">The slow grahas set the tone for months; the Moon sets the tone for the day.</p>${slowHtml}
<h2>Other rashis</h2><div class="lk">${RASHI.filter((_, i) => i !== r).map(([s, n, w, h]) => `<a href="/rashifal/${s}/"><span lang="hi">${h}</span>${n} <small>${w}</small></a>`).join('')}</div>
${faqHtml(qs)}
<p class="soft">Source: Chandra gochar (the Moon's transit from your Moon sign) and the classical good houses for Guru, Shani and Rahu in Phaladeepika ch. 26. Our own wording. Jyotish shows tendencies, not fate; your own effort lifts you [<a href="/bhagavad-gita/chapter-6/verse-5/">BG 6.5</a>].</p>
<p><a class="b" href="/kundali/">Make your free kundali</a></p>`;
    write(`/rashifal/${slug}/`, page(`/rashifal/${slug}/`, title, desc, body, [{ "@context": "https://schema.org", "@type": "Article", "headline": `${name} rashifal today`, "dateModified": TODAY, "datePublished": TODAY, "inLanguage": ["en", "hi", "mr"], "author": ORG, "publisher": ORG, "mainEntityOfPage": B + `/rashifal/${slug}/` },
      crumbs(['Home', '/'], ['Rashifal', '/rashifal/'], [name, `/rashifal/${slug}/`]), faq(qs)], '<script src="/kundali/vedic.js"></script><script src="/rashifal/live.js?v=1"></script>'), '0.8');
  });
  const all = RASHI.map(([s, n, w, h], r) => [s, n, w, h, rashifalFor(now, r)]);
  write('/rashifal/', page('/rashifal/', `Aaj ka rashifal ${T0[2]} ${GM[T0[1] - 1]} ${T0[0]}: all 12 rashis · आज का राशिफल`, `Today's rashifal for all 12 rashis, Mesh to Meen, from the Moon's real transit, in English, Hindi and Marathi, with a Gita shloka for each. आज का राशिफल, सभी 12 राशियों का।`,
    `<div class="u cr"><a href="/">Home</a> / Rashifal</div><h1>Aaj ka rashifal</h1><div class="hi1" lang="hi">आज का राशिफल · ${WH[wdOf(T0)]}, ${longH(T0)}</div>
<p>Daily rashifal for the 12 Moon signs, worked out from where the Moon really is today (Chandra gochar), with Guru, Shani and Rahu for the longer season. Tap your rashi for the full reading, tomorrow and the week ahead.</p>
<div class="lk">${all.map(([s, n, w, h, x]) => `<a href="/rashifal/${s}/"><span lang="hi">${h}</span>${n} <small>${w}</small><small style="margin-top:6px">${E(x.line[0])}</small></a>`).join('')}</div>
<p class="soft">Don't know your rashi? It is the sign of the Moon in your birth chart: <a href="/kundali/">make your free kundali</a>.</p>`,
    [{ "@context": "https://schema.org", "@type": "CollectionPage", "name": "Aaj ka rashifal", "url": B + '/rashifal/', "dateModified": TODAY, "publisher": ORG }, crumbs(['Home', '/'], ['Rashifal', '/rashifal/'])]), '0.9');
}

// ================================================================ 2. CITY PAGES: choghadiya, Rahu kaal
const CITIES = [['Pune', 18.52, 73.86], ['Mumbai', 19.08, 72.88], ['Delhi', 28.61, 77.21], ['Bengaluru', 12.97, 77.59], ['Chennai', 13.08, 80.27], ['Kolkata', 22.57, 88.36], ['Hyderabad', 17.39, 78.49], ['Ahmedabad', 23.02, 72.57], ['Jaipur', 26.91, 75.79], ['Lucknow', 26.85, 80.95], ['Kanpur', 26.45, 80.33], ['Nagpur', 21.15, 79.09], ['Indore', 22.72, 75.86], ['Bhopal', 23.26, 77.41], ['Patna', 25.59, 85.14], ['Varanasi', 25.32, 82.97], ['Prayagraj', 25.44, 81.85], ['Ayodhya', 26.80, 82.20], ['Mathura', 27.49, 77.67], ['Vrindavan', 27.58, 77.70], ['Haridwar', 29.95, 78.16], ['Rishikesh', 30.09, 78.27], ['Dehradun', 30.32, 78.03], ['Chandigarh', 30.73, 76.78], ['Amritsar', 31.63, 74.87], ['Ludhiana', 30.90, 75.86], ['Jammu', 32.73, 74.86], ['Srinagar', 34.08, 74.80], ['Shimla', 31.10, 77.17], ['Agra', 27.18, 78.01], ['Gwalior', 26.22, 78.18], ['Ujjain', 23.18, 75.78], ['Jabalpur', 23.18, 79.95], ['Raipur', 21.25, 81.63], ['Ranchi', 23.34, 85.31], ['Bhubaneswar', 20.30, 85.82], ['Puri', 19.81, 85.83], ['Guwahati', 26.14, 91.74], ['Surat', 21.17, 72.83], ['Vadodara', 22.31, 73.18], ['Rajkot', 22.30, 70.80], ['Dwarka', 22.24, 68.97], ['Udaipur', 24.59, 73.71], ['Jodhpur', 26.24, 73.02], ['Nashik', 19.99, 73.79], ['Aurangabad', 19.88, 75.34], ['Solapur', 17.66, 75.91], ['Kolhapur', 16.70, 74.24], ['Satara', 17.68, 74.02], ['Sangli', 16.85, 74.58], ['Ahmednagar', 19.09, 74.74], ['Pandharpur', 17.68, 75.33], ['Thane', 19.22, 72.98], ['Nanded', 19.14, 77.32], ['Amravati', 20.93, 77.75], ['Jalgaon', 21.01, 75.56], ['Latur', 18.40, 76.56], ['Goa', 15.50, 73.83], ['Mangaluru', 12.91, 74.86], ['Mysuru', 12.30, 76.64], ['Udupi', 13.34, 74.74], ['Kochi', 9.93, 76.27], ['Thiruvananthapuram', 8.52, 76.94], ['Madurai', 9.93, 78.12], ['Coimbatore', 11.02, 76.96], ['Tirupati', 13.63, 79.42], ['Vijayawada', 16.51, 80.65], ['Visakhapatnam', 17.69, 83.22]];
const CITY_HI = { Pune: 'पुणे', Mumbai: 'मुंबई', Delhi: 'दिल्ली', Bengaluru: 'बेंगलुरु', Chennai: 'चेन्नई', Kolkata: 'कोलकाता', Hyderabad: 'हैदराबाद', Ahmedabad: 'अहमदाबाद', Jaipur: 'जयपुर', Lucknow: 'लखनऊ', Kanpur: 'कानपुर', Nagpur: 'नागपुर', Indore: 'इंदौर', Bhopal: 'भोपाल', Patna: 'पटना', Varanasi: 'वाराणसी', Prayagraj: 'प्रयागराज', Ayodhya: 'अयोध्या', Mathura: 'मथुरा', Vrindavan: 'वृंदावन', Haridwar: 'हरिद्वार', Rishikesh: 'ऋषिकेश', Dehradun: 'देहरादून', Chandigarh: 'चंडीगढ़', Amritsar: 'अमृतसर', Ludhiana: 'लुधियाना', Jammu: 'जम्मू', Srinagar: 'श्रीनगर', Shimla: 'शिमला', Agra: 'आगरा', Gwalior: 'ग्वालियर', Ujjain: 'उज्जैन', Jabalpur: 'जबलपुर', Raipur: 'रायपुर', Ranchi: 'रांची', Bhubaneswar: 'भुवनेश्वर', Puri: 'पुरी', Guwahati: 'गुवाहाटी', Surat: 'सूरत', Vadodara: 'वडोदरा', Rajkot: 'राजकोट', Dwarka: 'द्वारका', Udaipur: 'उदयपुर', Jodhpur: 'जोधपुर', Nashik: 'नाशिक', Aurangabad: 'छत्रपति संभाजीनगर', Solapur: 'सोलापुर', Kolhapur: 'कोल्हापुर', Satara: 'सातारा', Sangli: 'सांगली', Ahmednagar: 'अहिल्यानगर', Pandharpur: 'पंढरपुर', Thane: 'ठाणे', Nanded: 'नांदेड़', Amravati: 'अमरावती', Jalgaon: 'जलगाँव', Latur: 'लातूर', Goa: 'गोवा', Mangaluru: 'मंगलुरु', Mysuru: 'मैसूरु', Udupi: 'उडुपी', Kochi: 'कोच्चि', Thiruvananthapuram: 'तिरुवनंतपुरम', Madurai: 'मदुरै', Coimbatore: 'कोयंबटूर', Tirupati: 'तिरुपति', Vijayawada: 'विजयवाड़ा', Visakhapatnam: 'विशाखापत्तनम' };
const slug = s => s.toLowerCase().replace(/[^a-z]+/g, '-');
// Choghadiya: day and night each split in 8; the first part is ruled by the weekday, then the fixed order follows.
const CG = ['Udveg', 'Char', 'Labh', 'Amrit', 'Kaal', 'Shubh', 'Rog'], CGH = ['उद्वेग', 'चर', 'लाभ', 'अमृत', 'काल', 'शुभ', 'रोग'];
const CG_GOOD = { Char: 'neutral', Labh: 'good', Amrit: 'good', Shubh: 'good', Udveg: 'bad', Kaal: 'bad', Rog: 'bad' };
const DAY_START = [0, 3, 6, 2, 5, 1, 4], NIGHT_ORDER = ['Shubh', 'Amrit', 'Char', 'Rog', 'Kaal', 'Labh', 'Udveg'], NIGHT_START = [0, 2, 4, 6, 1, 3, 5];
function timings(a, lat, lon) {
  const [rise, set, next] = V.sunTimes(noonIST(a), lat, lon), wd = wdOf(a), dl = (set - rise) / 8, nl = (next - set) / 8;
  const day = [...Array(8)].map((_, i) => { const nm = CG[(DAY_START[wd] + i) % 7]; return [nm, CGH[CG.indexOf(nm)], rise + i * dl, rise + (i + 1) * dl]; });
  const night = [...Array(8)].map((_, i) => { const nm = NIGHT_ORDER[(NIGHT_START[wd] + i) % 7]; return [nm, CGH[CG.indexOf(nm)], set + i * nl, set + (i + 1) * nl]; });
  const part = k => [rise + k * dl, rise + (k + 1) * dl];
  const mu = (set - rise) / 15;
  return { rise, set, next, wd, day, night, rahu: part([7, 1, 6, 4, 5, 3, 2][wd]), yama: part([4, 3, 2, 1, 0, 6, 5][wd]), gulika: part([6, 5, 4, 3, 2, 1, 0][wd]),
    abhijit: [rise + 7 * mu, rise + 8 * mu], brahma: [rise - 2 * (next - set) / 15, rise - (next - set) / 15], tithi: tithiAt(rise), nak: nakAt(rise) };
}
const rng = (x) => `${hm(x[0])} – ${hm(x[1])}`;
{
  CITIES.forEach(([city, lat, lon]) => {
    const t = timings(T0, lat, lon), s = slug(city), hi = CITY_HI[city] || city;
    const cg = (list) => `<table>${list.map(([n, h, f, to]) => row(`<span class="${CG_GOOD[n] === 'good' ? 'ok' : CG_GOOD[n] === 'bad' ? 'bad' : ''}">${n}</span>`, h, `${hm(f)} – ${hm(to)}${CG_GOOD[n] === 'good' ? '<span class="tag">good</span>' : CG_GOOD[n] === 'bad' ? '<span class="tag">avoid</span>' : ''}`)).join('')}</table>`;
    const qs = [[`What is Rahu kaal in ${city} today?`, `Today, ${WD[t.wd]} ${long(T0)}, Rahu kaal in ${city} is ${rng(t.rahu)}. Rahu kaal is one eighth of the daytime, its place set by the weekday; new work is usually not begun in it.`],
      [`What is choghadiya?`, 'Choghadiya splits the day and the night into eight parts each. Amrit, Shubh and Labh are good for starting work, Char is fine for travel, and Udveg, Kaal and Rog are avoided. It is the quick muhurat used across Gujarat, Rajasthan and Maharashtra.'],
      [`Why are times different for ${city}?`, `Every timing here starts from sunrise and sunset at ${city}'s own latitude and longitude, so they differ by several minutes from other cities.`]];
    const body = `<div class="u cr"><a href="/">Home</a> / <a href="/today/">Choghadiya and Rahu kaal</a> / ${city}</div>
<h1>Choghadiya and Rahu kaal today in ${city}</h1><div class="hi1" lang="hi">आज का चौघड़िया और राहु काल · ${hi}</div>
<div id="live" data-lat="${lat}" data-lon="${lon}">
<p><b>${WD[t.wd]}, ${long(T0)}.</b> ${tName(t.tithi)} tithi, ${NAKS[t.nak]} nakshatra at sunrise. <span lang="hi">${WH[t.wd]}, ${longH(T0)} · ${tNameH(t.tithi)}, ${NAKS_HI[t.nak]} नक्षत्र।</span></p>
<table>${row('Sunrise', 'सूर्योदय', hm(t.rise))}${row('Sunset', 'सूर्यास्त', hm(t.set))}${row('Rahu kaal', 'राहु काल', rng(t.rahu))}${row('Yamaganda', 'यमगंड', rng(t.yama))}${row('Gulika kaal', 'गुलिक काल', rng(t.gulika))}${row('Abhijit muhurat', 'अभिजित मुहूर्त', t.wd === 3 ? 'Not taken on Wednesdays' : rng(t.abhijit))}${row('Brahma muhurta', 'ब्रह्म मुहूर्त', rng(t.brahma))}</table>
<h2>Day choghadiya</h2>${cg(t.day)}<h2>Night choghadiya</h2>${cg(t.night)}
</div>
<p class="soft">Times are IST for ${city} (${lat.toFixed(2)}° N, ${lon.toFixed(2)}° E), from sunrise and sunset at the city itself. The page updates itself to today when you open it.</p>
${faqHtml(qs)}
<h2>Other cities</h2><div class="lk">${CITIES.filter(c => c[0] !== city).slice(0, 12).map(c => `<a href="/today/${slug(c[0])}/"><span lang="hi">${CITY_HI[c[0]] || c[0]}</span>${c[0]}</a>`).join('')}</div>
<p><a href="/today/">All cities</a> · <a href="/panchang/">Daily panchang</a> · <a href="/muhurat/">Shubh muhurat 2027</a></p>`;
    write(`/today/${s}/`, page(`/today/${s}/`, `Choghadiya today ${city}, Rahu kaal and shubh muhurat · आज का चौघड़िया ${hi}`,
      `Today's choghadiya in ${city} with Rahu kaal (${rng(t.rahu)}), Yamaganda, Gulika, Abhijit muhurat and Brahma muhurta, from ${city}'s own sunrise. आज का चौघड़िया और राहु काल ${hi}।`, body,
      [{ "@context": "https://schema.org", "@type": "WebPage", "name": `Choghadiya today in ${city}`, "url": B + `/today/${s}/`, "dateModified": TODAY, "publisher": ORG, "about": { "@type": "City", "name": city } }, crumbs(['Home', '/'], ['Choghadiya', '/today/'], [city, `/today/${s}/`]), faq(qs)],
      '<script src="/kundali/vedic.js"></script><script src="/today/live.js?v=1"></script>'), '0.7');
  });
  write('/today/', page('/today/', 'Aaj ka choghadiya and Rahu kaal for 68 Indian cities · आज का चौघड़िया', "Today's choghadiya, Rahu kaal, Yamaganda, Gulika, Abhijit muhurat and Brahma muhurta for 68 cities in India, each from its own sunrise. आज का चौघड़िया और राहु काल।",
    `<div class="u cr"><a href="/">Home</a> / Choghadiya and Rahu kaal</div><h1>Choghadiya and Rahu kaal today</h1><div class="hi1" lang="hi">आज का चौघड़िया, राहु काल और शुभ मुहूर्त</div>
<p>Pick your city. Every timing starts from that city's own sunrise and sunset, so it is a few minutes different from the next town.</p>
<div class="lk">${CITIES.map(c => `<a href="/today/${slug(c[0])}/"><span lang="hi">${CITY_HI[c[0]] || c[0]}</span>${c[0]}</a>`).join('')}</div>`,
    [{ "@context": "https://schema.org", "@type": "CollectionPage", "name": 'Choghadiya and Rahu kaal today', "url": B + '/today/', "publisher": ORG }, crumbs(['Home', '/'], ['Choghadiya', '/today/'])]), '0.9');
}

// ================================================================ 3. SHUBH MUHURAT 2027
// General rules of Muhurta Chintamani (Daivajna Rama, 1600) as most panchangs apply them. Families and regions differ.
const EK = A.ekadashis([YR - 1, 12, 1], 60, 420);
const sayana = EK.find(e => e.name === 'Sayana' && e.date[0] === YR), utthana = EK.find(e => e.name === 'Utthana' && e.date[0] === YR);
const inChaturmas = a => iso(a) >= iso(sayana.date) && iso(a) <= iso(utthana.date);
const RIKTA = new Set([3, 8, 13, 18, 23, 28]);
const MU = {
  'vivah': { en: 'Vivah muhurat', hi: 'विवाह मुहूर्त', mr: 'विवाह मुहूर्त', what: 'marriage', naks: [3, 4, 9, 11, 12, 14, 16, 18, 20, 25, 26], tithi: t => !RIKTA.has(t) && t !== 29 && t !== 27, days: [0, 1, 2, 3, 4, 5, 6], season: true, min: 60,
    intro: 'Marriage dates for 2027, with the hours in which both the tithi and the nakshatra are right.', intro_hi: '2027 की विवाह तिथियाँ, उन घंटों के साथ जब तिथि और नक्षत्र दोनों शुभ हों।' },
  'griha-pravesh': { en: 'Griha pravesh muhurat', hi: 'गृह प्रवेश मुहूर्त', mr: 'गृहप्रवेश मुहूर्त', what: 'moving into a new home', naks: [3, 4, 11, 13, 16, 20, 25, 26], tithi: t => [1, 2, 4, 6, 9, 10, 11, 12, 16, 17, 19].includes(t), days: [1, 3, 4, 5], season: true, min: 60,
    intro: 'Dates for entering a new house in 2027.', intro_hi: '2027 में नए घर में प्रवेश की तिथियाँ।' },
  'mundan': { en: 'Mundan muhurat', hi: 'मुंडन मुहूर्त', mr: 'जावळ (मुंडन) मुहूर्त', what: 'a child\'s first haircut (chudakarana)', naks: [0, 4, 6, 7, 12, 13, 14, 17, 21, 22, 23, 26], tithi: t => [1, 2, 4, 6, 9, 10, 12, 16, 17, 19, 21, 24, 25].includes(t), days: [1, 3, 4, 5], season: true, min: 60,
    intro: 'Dates for chudakarana, the first haircut, in 2027.', intro_hi: '2027 में चूड़ाकरण (मुंडन) संस्कार की तिथियाँ।' },
  'namkaran': { en: 'Namkaran muhurat', hi: 'नामकरण मुहूर्त', mr: 'नामकरण (बारसे) मुहूर्त', what: 'naming a baby', naks: [0, 3, 4, 6, 7, 11, 12, 13, 14, 16, 20, 21, 22, 23, 25, 26], tithi: t => !RIKTA.has(t) && t !== 29 && t !== 14, days: [1, 3, 4, 5], season: false, min: 60,
    intro: 'Dates for the naming ceremony in 2027. Many families instead name the baby on the 11th or 12th day after birth.', intro_hi: '2027 में नामकरण संस्कार की तिथियाँ। कई परिवार जन्म के 11वें या 12वें दिन ही नामकरण करते हैं।' },
  'vahan-kharid': { en: 'Vehicle purchase muhurat', hi: 'वाहन खरीद मुहूर्त', mr: 'वाहन खरेदी मुहूर्त', what: 'buying a car or bike', naks: [0, 4, 6, 7, 12, 13, 14, 16, 21, 22, 23, 26], tithi: t => !RIKTA.has(t) && t !== 29 && t % 15 !== 7, days: [0, 1, 3, 4, 5], season: false, min: 90,
    intro: 'Dates for buying or taking delivery of a vehicle in 2027.', intro_hi: '2027 में वाहन खरीदने या डिलीवरी लेने की तिथियाँ।' },
  'bhumi-kharid': { en: 'Property purchase muhurat', hi: 'भूमि और संपत्ति खरीद मुहूर्त', mr: 'जमीन व मालमत्ता खरेदी मुहूर्त', what: 'buying land or a house', naks: [4, 6, 9, 15, 16, 18, 26], tithi: t => !RIKTA.has(t) && t !== 29 && t !== 0 && t !== 15, days: [1, 4, 5], season: false, min: 90,
    intro: 'Dates for buying land, a flat or a house in 2027.', intro_hi: '2027 में भूमि, फ्लैट या मकान खरीदने की तिथियाँ।' },
};
function muhuratDays(k) {
  const R = MU[k], out = [];
  for (let a = [YR, 1, 1]; a[0] === YR; a = add(a, 1)) {
    const [rise, , next] = V.sunTimes(noonIST(a), 21.15, 79.09), wd = wdOf(a);
    if (!R.days.includes(wd)) continue;
    const gs = G(noonIST(a)), sunSign = Math.floor(gs[0] / 30);
    if (R.season) {
      if (sunSign === 8 || sunSign === 11 || inChaturmas(a)) continue;               // kharmas and chaturmas
      const comb = (p, orb) => Math.abs(((gs[p] - gs[0] + 540) % 360) - 180) < orb;
      if (comb(4, 11) || comb(5, 10)) continue;                                       // Guru or Shukra combust (tara asta)
    }
    let st = null, best = null;
    for (let ms = rise; ms <= next; ms += 10 * 6e4) {
      const g = G(ms), t = Math.min(29, Math.floor(mod(g[1] - g[0], 360) / 12)), n = Math.floor(g[1] / (360 / 27)) % 27;
      const ok = R.tithi(t) && R.naks.includes(n);
      if (ok && st === null) st = { ms, t, n };
      if ((!ok || ms + 10 * 6e4 > next) && st !== null) { const len = ms - st.ms; if (!best || len > best.len) best = { from: st.ms, to: ms, len, t: st.t, n: st.n }; st = null; }
    }
    if (best && best.len >= R.min * 6e4) out.push({ a, wd, ...best });
  }
  return out;
}
{
  const MD = {};
  Object.keys(MU).forEach(k => {
    const R = MU[k], days = muhuratDays(k); MD[k] = days;
    const by = GM.map((_, m) => days.filter(d => d.a[1] === m + 1));
    const qs = [[`How many ${R.en.toLowerCase()} dates are there in ${YR}?`, `${days.length} dates, worked out from the tithi, nakshatra and weekday rules below.`],
      ['How are these dates chosen?', `For ${R.what}, the tithi must be one of the allowed tithis and the Moon must be in one of these nakshatras: ${R.naks.map(n => NAKS[n]).join(', ')}, on an allowed weekday.${R.season ? ' Dates are also left out while the Sun is in Dhanu or Meena (kharmas), during chaturmas (Devshayani to Prabodhini Ekadashi) and while Guru or Shukra is combust.' : ''}`],
      ['Should I still ask our pandit?', 'Yes. These are general dates from the panchang. A family pandit also checks the kundalis of the people involved, local customs and the lagna for the exact hour.']];
    const body = `<div class="u cr"><a href="/">Home</a> / <a href="/muhurat/">Muhurat ${YR}</a> / ${R.en}</div>
<h1>${R.en} ${YR}</h1><div class="hi1" lang="hi">${R.hi} ${YR} · <span lang="mr">${R.mr}</span></div>
<p>${R.intro} ${days.length} dates in all.</p><p lang="hi">${R.intro_hi}</p>
${by.map((list, m) => `<h2>${GM[m]} ${YR} <span class="hi1" lang="hi" style="font-size:20px">${GH[m]} · <span lang="mr">${GR[m]}</span></span></h2>${list.length ? `<table>${list.map(d => row(`<a href="/panchang/${iso(d.a)}/">${WD[d.wd].slice(0, 3)}, ${d.a[2]} ${GM[m].slice(0, 3)}</a>`, '', `${hm(d.from)}${dm(d.from) !== dm(d.to) ? '' : ''} to ${dm(d.to) !== dm(d.from) ? dm(d.to) + ', ' : ''}${hm(d.to)}<br><small>${NAKS[d.n]} · ${tName(d.t)} · <span lang="hi">${NAKS_HI[d.n]} · ${tNameH(d.t)}</span></small>`)).join('')}</table>` : `<p class="soft">No ${R.en.toLowerCase()} this month${R.season && (inChaturmas([YR, m + 1, 15]) ? ' (chaturmas)' : '') || ''}.</p>`}`).join('')}
${faqHtml(qs)}
<p class="soft">Rules: the general rules of Muhurta Chintamani (Daivajna Rama, 1600) as most panchangs apply them; families and regions differ. Times are IST and the window is the longest stretch of the day when both tithi and nakshatra are right; tithi and nakshatra change at the same moment everywhere in India, only the day begins with your local sunrise.</p>
<div class="lk">${Object.keys(MU).filter(x => x !== k).map(x => `<a href="/muhurat/${x}-${YR}/"><span lang="hi">${MU[x].hi}</span>${MU[x].en} ${YR}</a>`).join('')}</div>`;
    write(`/muhurat/${k}-${YR}/`, page(`/muhurat/${k}-${YR}/`, `${R.en} ${YR}: ${days.length} shubh dates with time · ${R.hi} ${YR}`, `All ${days.length} ${R.en.toLowerCase()} dates for ${YR}, month by month, with the time window, nakshatra and tithi. ${R.hi} ${YR} की सभी शुभ तिथियाँ और समय।`, body,
      [{ "@context": "https://schema.org", "@type": "ItemList", "name": `${R.en} ${YR}`, "url": B + `/muhurat/${k}-${YR}/`, "numberOfItems": days.length, "itemListElement": days.slice(0, 100).map((d, i) => ({ "@type": "ListItem", "position": i + 1, "name": `${R.en} ${long(d.a)}`, "url": B + `/panchang/${iso(d.a)}/` })) },
        crumbs(['Home', '/'], ['Muhurat', '/muhurat/'], [R.en, `/muhurat/${k}-${YR}/`]), faq(qs)]), '0.9');
  });
  write('/muhurat/', page('/muhurat/', `Shubh muhurat ${YR}: vivah, griha pravesh, mundan, vehicle · शुभ मुहूर्त ${YR}`, `Shubh muhurat dates for ${YR}: marriage, griha pravesh, mundan, namkaran, vehicle and property purchase, with times. शुभ मुहूर्त ${YR}।`,
    `<div class="u cr"><a href="/">Home</a> / Muhurat ${YR}</div><h1>Shubh muhurat ${YR}</h1><div class="hi1" lang="hi">शुभ मुहूर्त ${YR}</div>
<p>Auspicious dates for the main events of ${YR}, each with its time window, nakshatra and tithi.</p>
<table>${Object.keys(MU).map(k => row(`<a href="/muhurat/${k}-${YR}/">${MU[k].en}</a>`, MU[k].hi, `${MD[k].length} dates · first ${MD[k][0] ? MD[k][0].a[2] + ' ' + GM[MD[k][0].a[1] - 1] : '—'}`)).join('')}</table>
<p class="soft">For a quick time on any day, see <a href="/today/">today's choghadiya for your city</a>.</p>`,
    [{ "@context": "https://schema.org", "@type": "CollectionPage", "name": `Shubh muhurat ${YR}`, "url": B + '/muhurat/', "publisher": ORG }, crumbs(['Home', '/'], ['Muhurat', '/muhurat/'])]), '0.9');
}

// ================================================================ 4. SANKASHTI, PURNIMA, AMAVASYA 2027
// Moonrise: Moon's longitude from vedic.js plus its latitude (main terms, Meeus ch. 47), topocentric rise at h0 = +0.125°.
const R_ = Math.PI / 180;
function moonLat(ms) {
  const t = ((ms / DAY + 2440587.5) + 70 / 86400 - 2451545) / 36525;
  const d = (297.8501921 + 445267.1114034 * t) * R_, m = (357.5291092 + 35999.0502909 * t) * R_, mp = (134.9633964 + 477198.8675055 * t) * R_, f = (93.272095 + 483202.0175233 * t) * R_;
  return 5.128122 * Math.sin(f) + 0.280602 * Math.sin(mp + f) + 0.277693 * Math.sin(mp - f) + 0.173237 * Math.sin(2 * d - f) + 0.055413 * Math.sin(2 * d - mp + f)
    + 0.046271 * Math.sin(2 * d - mp - f) + 0.032573 * Math.sin(2 * d + f) + 0.017198 * Math.sin(2 * mp + f) + 0.009266 * Math.sin(2 * d + mp - f) + 0.008822 * Math.sin(2 * mp - f)
    - 0.008216 * Math.sin(2 * d - m - f) - 0.004324 * Math.sin(2 * d - 2 * mp - f) + 0.0042 * Math.sin(2 * d + mp + f);
}
function moonAlt(ms, lat, lon) {
  const tropLon = (G(ms)[1] + V.ayanamsa(ms)) * R_, b = moonLat(ms) * R_, eps = 23.4393 * R_;
  const ra = Math.atan2(Math.sin(tropLon) * Math.cos(eps) - Math.tan(b) * Math.sin(eps), Math.cos(tropLon)), dec = Math.asin(Math.sin(b) * Math.cos(eps) + Math.cos(b) * Math.sin(eps) * Math.sin(tropLon));
  const jd = ms / DAY + 2440587.5, gmst = (280.46061837 + 360.98564736629 * (jd - 2451545)) * R_, ha = gmst + lon * R_ - ra;
  return Math.asin(Math.sin(lat * R_) * Math.sin(dec) + Math.cos(lat * R_) * Math.cos(dec) * Math.cos(ha)) / R_;
}
function moonrise(fromMs, lat, lon) {              // first moonrise after fromMs (within 30 h)
  const h0 = 0.125; let prev = moonAlt(fromMs, lat, lon);
  for (let ms = fromMs + 10 * 6e4; ms < fromMs + 30 * 36e5; ms += 10 * 6e4) {
    const cur = moonAlt(ms, lat, lon);
    if (prev < h0 && cur >= h0) { let lo = ms - 10 * 6e4, hi = ms; for (let i = 0; i < 20; i++) { const md = (lo + hi) / 2; moonAlt(md, lat, lon) < h0 ? lo = md : hi = md; } return hi; }
    prev = cur;
  }
  return null;
}
const MR_CITIES = [['Pune', 18.52, 73.86], ['Mumbai', 19.08, 72.88], ['Delhi', 28.61, 77.21], ['Bengaluru', 12.97, 77.59], ['Kolkata', 22.57, 88.36]];
const LUNAR_M = 'Chaitra Vaishakha Jyeshtha Ashadha Shravana Bhadrapada Ashwin Kartika Margashirsha Pausha Magha Phalguna'.split(' ');
const LUNAR_MH = 'चैत्र वैशाख ज्येष्ठ आषाढ़ श्रावण भाद्रपद आश्विन कार्तिक मार्गशीर्ष पौष माघ फाल्गुन'.split(' ');
function lunarMonth(ms) {    // amanta month name: the month whose new moon came before ms
  const nm = A.crossBefore(ms, 0), sg = Math.floor(mod(A.sun(nm) - A.aya(new Date(nm).getUTCFullYear()), 360) / 30);
  return (sg + 1) % 12;
}
function tithiDays(target) {    // one day per occurrence of the tithi in YR: the day whose probe time (sunrise, or 9 pm for Sankashti) falls in it, else the day it begins
  const out = [], probeOf = a => target === 18 ? A.msAt(a, 21 * 60) : V.sunTimes(noonIST(a), 21.15, 79.09)[0];
  let ms = A.cross(Date.UTC(YR - 1, 11, 1), target * 12);
  while (true) {
    const end = A.cross(ms + 6e4, ((target + 1) * 12) % 360);
    let a = A.ymd(ms), pick = null;
    for (let k = 0; k < 3; k++, a = add(a, 1)) { const p = probeOf(a); if (p >= ms && p < end) { pick = a; break; } }
    if (!pick) pick = A.ymd(ms);
    if (pick[0] === YR) out.push({ a: pick, wd: wdOf(pick), ms: probeOf(pick), m: lunarMonth(probeOf(pick)) });
    if (pick[0] > YR) break;
    ms = A.cross(end + 20 * DAY, target * 12);
  }
  return out;
}
{
  const sk = tithiDays(18), pu = tithiDays(14), am = tithiDays(29);
  const mrRow = d => MR_CITIES.map(([c, la, lo]) => { const r = moonrise(A.msAt(d.a, 17 * 60), la, lo); return r ? `${c} ${hm(r)}` : ''; }).filter(Boolean).join(' · ');
  const SK_Q = [['What is Sankashti Chaturthi?', 'The fourth tithi of the waning Moon each month, kept for Shri Ganesha. People fast through the day and break the fast after seeing the Moon rise and offering arghya to it.'],
    ['When is the fast broken?', 'After moonrise. Moonrise times differ by city, so the page gives them for Pune, Mumbai, Delhi, Bengaluru and Kolkata.'],
    ['What is Angaraki Sankashti?', 'When Sankashti falls on a Tuesday it is called Angaraki (Angarak) Sankashti and is held to be specially auspicious, above all in Maharashtra.']];
  write(`/sankashti-chaturthi-${YR}/`, page(`/sankashti-chaturthi-${YR}/`, `Sankashti Chaturthi ${YR} dates and moonrise time · संकष्टी चतुर्थी ${YR}`, `All Sankashti Chaturthi dates of ${YR} with moonrise times for Pune, Mumbai, Delhi, Bengaluru and Kolkata, Angaraki days marked, and the vrat katha. संकष्टी चतुर्थी ${YR}, चंद्रोदय समय।`,
    `<div class="u cr"><a href="/">Home</a> / <a href="/festivals/">Festivals</a> / Sankashti ${YR}</div><h1>Sankashti Chaturthi ${YR}</h1><div class="hi1" lang="hi">संकष्टी चतुर्थी ${YR} · चंद्रोदय समय</div>
<p>Sankashti, the Chaturthi of the waning Moon, comes once a month. The fast for Shri Ganesha ends after moonrise, so each date below carries the moonrise time in five cities. Days marked Angaraki fall on a Tuesday.</p>
<table>${sk.map(d => row(`<a href="/panchang/${iso(d.a)}/">${WD[d.wd].slice(0, 3)}, ${d.a[2]} ${GM[d.a[1] - 1].slice(0, 3)}</a>${d.wd === 2 ? '<span class="tag">Angaraki</span>' : ''}`, '', `${LUNAR_M[d.m]} Krishna Chaturthi · <span lang="hi">${LUNAR_MH[d.m]} कृष्ण चतुर्थी</span><br><small>Moonrise: ${mrRow(d)}</small>`)).join('')}</table>
<h2>The vrat katha, in short</h2><p>When the devas could not decide who should be worshipped first, the test was to go round the universe. Kartikeya set off on his peacock; Ganesha walked round his parents Shiva and Parvati and said that they were his whole world. He was made the first to be worshipped. Another telling: the Moon laughed at Ganesha's form, and Ganesha's curse was softened so that seeing the Moon on Sankashti, after the fast, brings blessing instead. Devotees remember both: honour those who raised you, and never mock another's form.</p>
<p lang="hi">जब देवताओं में यह तय नहीं हो पाया कि सबसे पहले किसकी पूजा हो, तो शर्त रखी गई कि जो पहले ब्रह्मांड की परिक्रमा करेगा वही प्रथम पूज्य होगा। कार्तिकेय मोर पर निकल पड़े; गणेश जी ने माता-पिता शिव और पार्वती की परिक्रमा की और कहा कि वही उनका संपूर्ण संसार हैं। तभी से वे प्रथम पूज्य हैं। संकष्टी पर व्रत के बाद चंद्र दर्शन और अर्घ्य से व्रत पूरा होता है।</p>
<h2>How it is kept</h2><p>A fast from sunrise (fruit and milk for those who need them), Ganesha puja in the evening with durva grass and modak, the Sankashti katha, then arghya to the Moon after moonrise, and a simple meal.</p>
${faqHtml(SK_Q)}<p class="soft">Dates follow the tithi at moonrise time for central India; month names are amanta, as used in Maharashtra and the south. Moonrise is computed for each city and may differ by a minute or two from printed panchangs.</p>
<p><a class="b" href="/stotra/">Ganesh aarti and stotras</a></p>`,
    [{ "@context": "https://schema.org", "@type": "ItemList", "name": `Sankashti Chaturthi ${YR}`, "url": B + `/sankashti-chaturthi-${YR}/`, "itemListElement": sk.map((d, i) => ({ "@type": "ListItem", "position": i + 1, "name": `Sankashti Chaturthi ${long(d.a)}`, "url": B + `/panchang/${iso(d.a)}/` })) }, crumbs(['Home', '/'], ['Festivals', '/festivals/'], ['Sankashti', `/sankashti-chaturthi-${YR}/`]), faq(SK_Q)]), '0.9');

  const PU_Q = [['What is done on Purnima?', 'Many keep a fast or eat simply, bathe in a river or at home with a prayer, read or hear the Satyanarayan katha, and give in charity. Each Purnima also has its own festival, such as Guru Purnima in Ashadha and Sharad Purnima in Ashwin.'],
    ['When does Purnima begin and end?', 'Purnima is the 15th tithi of the waxing Moon. The date given is the day whose sunrise falls in Purnima tithi, which is how most calendars mark it.']];
  const PNAME = { 0: 'Chaitra Purnima (Hanuman Jayanti)', 1: 'Vaishakha Purnima (Buddha Purnima)', 2: 'Jyeshtha Purnima (Vat Purnima)', 3: 'Ashadha Purnima (Guru Purnima)', 4: 'Shravana Purnima (Raksha Bandhan)', 5: 'Bhadrapada Purnima', 6: 'Ashwin Purnima (Sharad Purnima)', 7: 'Kartika Purnima (Dev Deepawali)', 8: 'Margashirsha Purnima (Datta Jayanti)', 9: 'Pausha Purnima', 10: 'Magha Purnima', 11: 'Phalguna Purnima (Holika Dahan)' };
  const pm = d => { const m = lunarMonth(d.ms - 3 * DAY); return m; };
  write(`/purnima-${YR}/`, page(`/purnima-${YR}/`, `Purnima ${YR} dates: full moon days and vrat · पूर्णिमा ${YR}`, `All Purnima (full moon) dates of ${YR} with the month and festival of each, moonrise in five cities, and how the Purnima vrat is kept. पूर्णिमा ${YR} की सभी तिथियाँ।`,
    `<div class="u cr"><a href="/">Home</a> / <a href="/festivals/">Festivals</a> / Purnima ${YR}</div><h1>Purnima ${YR}</h1><div class="hi1" lang="hi">पूर्णिमा ${YR} · पूर्णिमा व्रत</div>
<p>The full Moon of each lunar month, with its festival. Moonrise on Purnima is close to sunset.</p>
<table>${pu.map(d => { const m = pm(d); return row(`<a href="/panchang/${iso(d.a)}/">${WD[d.wd].slice(0, 3)}, ${d.a[2]} ${GM[d.a[1] - 1].slice(0, 3)}</a>`, '', `${PNAME[m]} · <span lang="hi">${LUNAR_MH[m]} पूर्णिमा</span><br><small>Moonrise: ${mrRow(d)}</small>`); }).join('')}</table>
<h2>The Purnima vrat</h2><p>On Purnima the Moon is full, and the day is kept for Bhagavan Vishnu and the Moon. A simple fast, a bath with prayer, the Satyanarayan katha in the evening and gifts to those in need are the common practice. The story of Satyanarayan is of a poor brahmin and a merchant who kept the vrat with faith and found their troubles lifted, and of the merchant who forgot his vow and lost his way until he kept it again: keep your word to Bhagavan as you would to a friend.</p>
<p lang="hi">पूर्णिमा पर चंद्रमा पूर्ण होता है, और यह दिन भगवान विष्णु और चंद्रदेव को समर्पित है। सादा उपवास, प्रार्थना के साथ स्नान, संध्या को सत्यनारायण कथा और दान इसका सामान्य विधान है।</p>
${faqHtml(PU_Q)}`,
    [{ "@context": "https://schema.org", "@type": "ItemList", "name": `Purnima ${YR}`, "url": B + `/purnima-${YR}/`, "itemListElement": pu.map((d, i) => ({ "@type": "ListItem", "position": i + 1, "name": `${PNAME[pm(d)]} ${YR}`, "url": B + `/panchang/${iso(d.a)}/` })) }, crumbs(['Home', '/'], ['Festivals', '/festivals/'], ['Purnima', `/purnima-${YR}/`]), faq(PU_Q)]), '0.9');

  const AM_Q = [['What is done on Amavasya?', 'Amavasya, the new Moon, is kept for the ancestors (pitris): tarpan with water and sesame, a simple meal, and food given to those in need, to cows and to crows. Many also light a lamp under a peepal tree.'],
    ['Which Amavasya is most important?', 'Mahalaya (Sarva Pitru) Amavasya at the end of Pitru Paksha, Diwali Amavasya (Lakshmi puja), Mauni Amavasya in Magha, and any Amavasya falling on a Monday (Somvati) or Saturday (Shani Amavasya).']];
  const AMN = { 6: 'Sarva Pitru Amavasya (Mahalaya)', 7: 'Diwali (Lakshmi puja)', 10: 'Mauni Amavasya' };
  write(`/amavasya-${YR}/`, page(`/amavasya-${YR}/`, `Amavasya ${YR} dates: new moon days, Somvati and Shani Amavasya · अमावस्या ${YR}`, `All Amavasya (new moon) dates of ${YR}: Mauni, Somvati, Shani, Mahalaya and Diwali Amavasya, with what is done for the pitris. अमावस्या ${YR} की सभी तिथियाँ।`,
    `<div class="u cr"><a href="/">Home</a> / <a href="/festivals/">Festivals</a> / Amavasya ${YR}</div><h1>Amavasya ${YR}</h1><div class="hi1" lang="hi">अमावस्या ${YR} · पितृ तर्पण</div>
<p>The new Moon of each lunar month (amanta: the last day of the month, as in Maharashtra and the south). Mondays are Somvati and Saturdays are Shani Amavasya.</p>
<table>${am.map(d => { const m = lunarMonth(d.ms - 3 * DAY); return row(`<a href="/panchang/${iso(d.a)}/">${WD[d.wd].slice(0, 3)}, ${d.a[2]} ${GM[d.a[1] - 1].slice(0, 3)}</a>${d.wd === 1 ? '<span class="tag">Somvati</span>' : d.wd === 6 ? '<span class="tag">Shani</span>' : ''}`, '', `${LUNAR_M[m]} Amavasya${AMN[m] ? ' · ' + AMN[m] : ''} · <span lang="hi">${LUNAR_MH[m]} अमावस्या</span>`); }).join('')}</table>
<h2>For the ancestors</h2><p>The Garuda Purana and the Dharmashastras hold that on Amavasya the pitris come close to their families. Offering water with black sesame (tarpan), remembering them by name, and feeding someone hungry in their memory is the heart of it. The idea is gratitude: we live on what those before us built.</p>
<p lang="hi">अमावस्या पर पितृ अपने परिवार के निकट आते हैं, ऐसी मान्यता है। काले तिल के साथ जल अर्पण (तर्पण), उनका नाम लेकर स्मरण और उनकी स्मृति में किसी भूखे को भोजन कराना इसका सार है।</p>
${faqHtml(AM_Q)}`,
    [{ "@context": "https://schema.org", "@type": "ItemList", "name": `Amavasya ${YR}`, "url": B + `/amavasya-${YR}/`, "itemListElement": am.map((d, i) => ({ "@type": "ListItem", "position": i + 1, "name": `Amavasya ${long(d.a)}`, "url": B + `/panchang/${iso(d.a)}/` })) }, crumbs(['Home', '/'], ['Festivals', '/festivals/'], ['Amavasya', `/amavasya-${YR}/`]), faq(AM_Q)]), '0.9');
  console.log('sankashti', sk.length, 'purnima', pu.length, 'amavasya', am.length);
}

// ---------------------------------------------------------------- browser scripts (recompute for the visitor's own day)
{
  const VERSES = {}; GOCHAR_VERSE.forEach(k => VERSES[k] = [GV[k].sa.replace(/\n/g, ' '), GV[k].mean]);
  fs.writeFileSync('rashifal/live.js', `// Selfsutras rashifal: recomputes the reading for today's date in the visitor's browser (same rules as the page).
(()=>{const el=document.getElementById('live');if(!el||typeof Vedic==='undefined')return;
const d=new Date(Date.now()+330*6e4),key=d.toISOString().slice(0,10);if(key===${JSON.stringify(TODAY)})return;
const GO=${JSON.stringify(GOCHAR)},GV=${JSON.stringify(GOCHAR_VERSE)},VS=${JSON.stringify(VERSES)},R=${JSON.stringify(V.RASHI)},N=${JSON.stringify(NAKS)};
const WD=${JSON.stringify(WD)},WH=${JSON.stringify(WH)},GM=${JSON.stringify(GM)},GH=${JSON.stringify(GH)};
const r=+el.dataset.r,ord=n=>n+(n%10===1&&n!==11?'st':n%10===2&&n!==12?'nd':n%10===3&&n!==13?'rd':'th');
const noon=Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate(),6,30),at=ms=>{const g=Vedic.grahas(ms),s=Math.floor(g[1]/30);return{s,h:((s-r)%12+12)%12,n:Math.floor(g[1]/(360/27))%27}};
const t=at(noon),m=at(noon+864e5),wd=d.getUTCDay(),y=d.getUTCFullYear(),mo=d.getUTCMonth(),dd=d.getUTCDate(),$=i=>document.getElementById(i);
$('dt').textContent=WH[wd]+', '+dd+' '+GH[mo]+' '+y;$('dl').textContent=WD[wd]+', '+dd+' '+GM[mo]+' '+y+'.';$('ms').textContent=R[t.s];$('mh').textContent=ord(t.h+1);$('nk').textContent=N[t.n];
['l0','l1','l2'].forEach((i,k)=>$(i).textContent=GO[t.h][k]);$('tm').textContent=GO[m.h][0]+' '+GO[m.h][1];
const v=GV[t.h],[c,n]=v.split('.');$('vv').innerHTML='<blockquote><span lang="sa" style="font-family:Yatra One,serif"></span><br><span></span> <a href="/bhagavad-gita/chapter-'+c+'/verse-'+n+'/">[BG '+v+']</a></blockquote>';
const q=$('vv').querySelectorAll('span');q[0].textContent=VS[v][0];q[1].textContent=VS[v][1];
const rows=$('wk').querySelectorAll('tr');rows.forEach((tr,i)=>{const x=at(noon+i*864e5),dt=new Date(noon+i*864e5+330*6e4);tr.cells[0].textContent=WD[dt.getUTCDay()].slice(0,3)+', '+dt.getUTCDate()+' '+GM[dt.getUTCMonth()].slice(0,3);tr.cells[1].innerHTML='';tr.cells[1].append(GO[x.h][0],document.createElement('br'));const s=document.createElement('small');s.lang='hi';s.textContent=GO[x.h][1];tr.cells[1].append(s)});
})();
`);
  fs.writeFileSync('today/live.js', `// Selfsutras city timings: recomputes choghadiya, Rahu kaal and the rest for today's date in the visitor's browser.
(()=>{const el=document.getElementById('live');if(!el||typeof Vedic==='undefined')return;
const d=new Date(Date.now()+330*6e4),key=d.toISOString().slice(0,10);if(key===${JSON.stringify(TODAY)})return;
const lat=+el.dataset.lat,lon=+el.dataset.lon,CG=${JSON.stringify(CG)},CGH=${JSON.stringify(CGH)},GOOD=${JSON.stringify(CG_GOOD)},DS=${JSON.stringify(DAY_START)},NO=${JSON.stringify(NIGHT_ORDER)},NS=${JSON.stringify(NIGHT_START)};
const T=${JSON.stringify(TITHI)},TH=${JSON.stringify(TITHI_HI)},N=${JSON.stringify(NAKS)},NH=${JSON.stringify(NAKS_HI)},WD=${JSON.stringify(WD)},WH=${JSON.stringify(WH)},GM=${JSON.stringify(GM)},GH=${JSON.stringify(GH)};
const hm=ms=>new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'}).format(ms).replace(' ','\\u00a0'),rg=x=>hm(x[0])+' – '+hm(x[1]);
const y=d.getUTCFullYear(),mo=d.getUTCMonth(),dd=d.getUTCDate(),wd=d.getUTCDay(),[rise,set,next]=Vedic.sunTimes(Date.UTC(y,mo,dd,6,30),lat,lon),dl=(set-rise)/8,nl=(next-set)/8,part=k=>[rise+k*dl,rise+(k+1)*dl],mu=(set-rise)/15;
const g=Vedic.grahas(rise),t=Math.min(29,Math.floor((((g[1]-g[0])%360)+360)%360/12)),n=Math.floor(g[1]/(360/27))%27,tn=t===14?'Purnima':t===29?'Amavasya':(t<15?'Shukla ':'Krishna ')+T[t%15],tnh=t===14?'पूर्णिमा':t===29?'अमावस्या':(t<15?'शुक्ल ':'कृष्ण ')+TH[t%15];
const ps=el.querySelectorAll('p');ps[0].innerHTML='<b>'+WD[wd]+', '+dd+' '+GM[mo]+' '+y+'.</b> '+tn+' tithi, '+N[n]+' nakshatra at sunrise. <span lang="hi">'+WH[wd]+', '+dd+' '+GH[mo]+' '+y+' · '+tnh+', '+NH[n]+' नक्षत्र।</span>';
const tb=el.querySelectorAll('table'),v=[hm(rise),hm(set),rg(part([7,1,6,4,5,3,2][wd])),rg(part([4,3,2,1,0,6,5][wd])),rg(part([6,5,4,3,2,1,0][wd])),wd===3?'Not taken on Wednesdays':rg([rise+7*mu,rise+8*mu]),rg([rise-2*(next-set)/15,rise-(next-set)/15])];
tb[0].querySelectorAll('tr').forEach((tr,i)=>tr.cells[1].textContent=v[i]);
const fill=(tbl,names,st,len)=>tbl.querySelectorAll('tr').forEach((tr,i)=>{const nm=names(i),c=GOOD[nm];tr.cells[0].innerHTML='<span class="'+(c==='good'?'ok':c==='bad'?'bad':'')+'">'+nm+'</span> · <span lang="hi">'+CGH[CG.indexOf(nm)]+'</span>';tr.cells[1].innerHTML=hm(st+i*len)+' – '+hm(st+(i+1)*len)+(c==='good'?'<span class="tag">good</span>':c==='bad'?'<span class="tag">avoid</span>':'')});
fill(tb[1],i=>CG[(DS[wd]+i)%7],rise,dl);fill(tb[2],i=>NO[(NS[wd]+i)%7],set,nl);
})();
`);
}

// ---------------------------------------------------------------- sitemap
let sm = fs.readFileSync('sitemap.xml', 'utf8');
const PFX = ['rashifal', 'today', 'muhurat', `sankashti-chaturthi-${YR}`, `purnima-${YR}`, `amavasya-${YR}`];
sm = sm.replace(new RegExp(`<url><loc>https://selfsutra\\.com/(${PFX.join('|')})/[^<]*</loc>.*?</url>\\n?`, 'g'), '');
sm = sm.replace('</urlset>', urls.map(([u, p]) => `<url><loc>${B}${u}</loc><lastmod>${TODAY}</lastmod><priority>${p}</priority></url>\n`).join('') + '</urlset>');
fs.writeFileSync('sitemap.xml', sm);
fs.writeFileSync('tools/seo_urls.txt', urls.map(([u]) => B + u).join('\n') + '\n');
console.log(urls.length, 'pages written for', TODAY, Object.keys(MU).map(k => k).join(','));
