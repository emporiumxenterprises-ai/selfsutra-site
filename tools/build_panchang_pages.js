#!/usr/bin/env node
// Builds /panchang/ (index), /panchang/YYYY-MM-DD/ (one page per date), /ekadashi/, /pradosh/ and /festivals/,
// using the same Sun and Moon maths as the home calendar (/ribhu/astro.js) and its festival list and lore (/home/calendar.js).
// Times are IST for central India. Run from the repo root: node tools/build_panchang_pages.js [from YYYY-MM-DD] [to YYYY-MM-DD]
const fs = require('fs'), vm = require('vm');
const ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync('ribhu/astro.js', 'utf8') + '\n;this.Astro=Astro;', ctx);
const cal = fs.readFileSync('home/calendar.js', 'utf8');
vm.runInContext(cal.slice(cal.indexOf('const TF='), cal.indexOf('// Hindi and Marathi')) + '\n;this.TF=TF;this.NF=NF;this.FEST=FEST;', ctx);
const A = ctx.Astro, TF = ctx.TF, NF = ctx.NF, FEST = ctx.FEST;
const HI = JSON.parse(fs.readFileSync('home/calendar-hi.json', 'utf8')), PL = JSON.parse(fs.readFileSync('home/page-lang.json', 'utf8')).hi;
const B = 'https://selfsutra.com', FROM = (process.argv[2] || '2026-12-01').split('-').map(Number), TO = (process.argv[3] || '2027-12-31').split('-').map(Number);
const TODAY = new Date().toISOString().slice(0, 10);

const T = ["Pratipada","Dwitiya","Tritiya","Chaturthi","Panchami","Shashthi","Saptami","Ashtami","Navami","Dashami","Ekadashi","Dwadashi","Trayodashi","Chaturdashi"];
const TH = 'प्रतिपदा द्वितीया तृतीया चतुर्थी पंचमी षष्ठी सप्तमी अष्टमी नवमी दशमी एकादशी द्वादशी त्रयोदशी चतुर्दशी'.split(' ');
const MN = "Chaitra Vaishakha Jyeshtha Ashadha Shravana Bhadrapada Ashwin Kartika Margashirsha Pausha Magha Phalguna".split(' ');
const MH = 'चैत्र वैशाख ज्येष्ठ आषाढ़ श्रावण भाद्रपद आश्विन कार्तिक मार्गशीर्ष पौष माघ फाल्गुन'.split(' ');
const NH = 'अश्विनी,भरणी,कृत्तिका,रोहिणी,मृगशिरा,आर्द्रा,पुनर्वसु,पुष्य,आश्लेषा,मघा,पूर्वा फाल्गुनी,उत्तरा फाल्गुनी,हस्त,चित्रा,स्वाति,विशाखा,अनुराधा,ज्येष्ठा,मूल,पूर्वाषाढ़ा,उत्तराषाढ़ा,श्रवण,धनिष्ठा,शतभिषा,पूर्वा भाद्रपद,उत्तरा भाद्रपद,रेवती'.split(',');
const GM = "January February March April May June July August September October November December".split(' ');
const GH = 'जनवरी फ़रवरी मार्च अप्रैल मई जून जुलाई अगस्त सितंबर अक्टूबर नवंबर दिसंबर'.split(' ');
const WD = "Sunday Monday Tuesday Wednesday Thursday Friday Saturday".split(' '), WH = 'रविवार सोमवार मंगलवार बुधवार गुरुवार शुक्रवार शनिवार'.split(' ');
const YG = 'Vishkambha Priti Ayushman Saubhagya Shobhana Atiganda Sukarma Dhriti Shula Ganda Vriddhi Dhruva Vyaghata Harshana Vajra Siddhi Vyatipata Variyan Parigha Shiva Siddha Sadhya Shubha Shukla Brahma Indra Vaidhriti'.split(' ');
const YH = 'विष्कुंभ प्रीति आयुष्मान सौभाग्य शोभन अतिगंड सुकर्मा धृति शूल गंड वृद्धि ध्रुव व्याघात हर्षण वज्र सिद्धि व्यतीपात वरीयान परिघ शिव सिद्ध साध्य शुभ शुक्ल ब्रह्म इंद्र वैधृति'.split(' ');
const KR = ['Bava','Balava','Kaulava','Taitila','Garaja','Vanija','Vishti (Bhadra)'], KH = ['बव','बालव','कौलव','तैतिल','गर','वणिज','विष्टि (भद्रा)'];
const KF = { 0: ['Kimstughna', 'किंस्तुघ्न'], 57: ['Shakuni', 'शकुनि'], 58: ['Chatushpada', 'चतुष्पद'], 59: ['Naga', 'नाग'] };

const E = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const p2 = n => String(n).padStart(2, '0'), iso = a => a[0] + '-' + p2(a[1]) + '-' + p2(a[2]), mod = (a, n) => ((a % n) + n) % n;
const hm = ms => new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' }).format(ms).replace(' ', '\u00a0');
const dm = ms => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short' }).format(ms);
const wdOf = a => new Date(Date.UTC(a[0], a[1] - 1, a[2])).getUTCDay();
const long = a => `${a[2]} ${GM[a[1] - 1]} ${a[0]}`, longH = a => `${a[2]} ${GH[a[1] - 1]} ${a[0]}`;
const before = (a, b) => iso(a) <= iso(b);
const sidM = ms => mod(A.moon(ms) - A.aya(new Date(ms).getUTCFullYear()), 360), sidS = ms => mod(A.sun(ms) - A.aya(new Date(ms).getUTCFullYear()), 360);
function endOf(f, ms0, span) { // first time after ms0 when floor(f/span) changes
  const k = Math.floor(f(ms0) / span); let lo = ms0, hi = ms0 + 3600e3;
  while (Math.floor(f(hi) / span) === k && hi - ms0 < 3 * 864e5) { lo = hi; hi += 3600e3; }
  for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; Math.floor(f(m) / span) === k ? lo = m : hi = m; }
  return hi;
}
const yogaF = ms => mod(sidM(ms) + sidS(ms), 360), karF = ms => A.elong(ms);
function day(a) {
  const s = A.sunDay(a), r = A.msAt(a, s.rise), el = A.elong(r), t = Math.min(29, Math.floor(el / 12));
  const nm = A.crossBefore(r, 0), nx = A.crossBefore(nm + 35 * 864e5, 0), sg = ms => Math.floor(mod(A.sun(ms) - A.aya(a[0]), 360) / 30), m = (sg(nm) + 1) % 12, adhik = sg(nm) === sg(nx);
  const nak = Math.floor(sidM(r) / (360 / 27)) % 27, yg = Math.floor(yogaF(r) / (360 / 27)) % 27, ki = Math.floor(el / 6) % 60;
  const kar = KF[ki] || [KR[(ki - 1) % 7], KH[(ki - 1) % 7]];
  const shaka = a[0] - 78 - (a[1] <= 4 && m >= 8 ? 1 : 0);
  return { a, s, r, el, t, m, adhik, nak, yg, kar, shaka, lun: Math.round((nm - Date.UTC(2000, 0, 6, 18, 14)) / 2551442877),
    tEnd: A.cross(r + 6e4, ((t + 1) * 12) % 360), nEnd: endOf(sidM, r, 360 / 27), yEnd: endOf(yogaF, r, 360 / 27), kEnd: endOf(karF, r, 6),
    name: t === 14 ? 'Purnima' : t === 29 ? 'Amavasya' : T[t % 15], nameH: t === 14 ? 'पूर्णिमा' : t === 29 ? 'अमावस्या' : TH[t % 15],
    pk: t < 15 ? 'Shukla paksha' : 'Krishna paksha', pkH: t < 15 ? 'शुक्ल पक्ष' : 'कृष्ण पक्ष' };
}
const month = d => (d.adhik ? 'Adhik ' : '') + MN[d.m] + (d.t > 14 && !d.adhik ? ` (${MN[(d.m + 1) % 12]} in the north)` : '');
const monthH = d => (d.adhik ? 'अधिक ' : '') + (d.t > 14 && !d.adhik ? `${MH[(d.m + 1) % 12]} (महाराष्ट्र और दक्षिण में ${MH[d.m]})` : MH[d.m]);

// all dates, marks
const dates = []; for (let a = FROM; before(a, TO); a = A.addDays(a, 1)) dates.push(a);
const MK = {}; const add = (a, o) => { if (before(FROM, a) && before(a, TO)) (MK[iso(a)] = MK[iso(a)] || []).push(o); };
const EK = A.ekadashis(A.addDays(FROM, -2), 60, 420).filter(e => before(FROM, e.date) && before(e.date, TO));
EK.forEach(e => add(e.date, { k: 'e', en: e.name + ' Ekadashi', hi: PL[e.name + ' Ekadashi'] || e.name + ' एकादशी', e }));
const SH = A.shivaDays(A.addDays(FROM, -2), 420).filter(e => before(FROM, e.date) && before(e.date, TO));
SH.forEach(e => add(e.date, e.kind === 'pradosh' ? { k: 'p', en: (['Ravi', 'Som', 'Bhauma', 'Budh', 'Guru', 'Shukra', 'Shani'][wdOf(e.date)]) + ' Pradosh', hi: (['रवि', 'सोम', 'भौम', 'बुध', 'गुरु', 'शुक्र', 'शनि'][wdOf(e.date)]) + ' प्रदोष', e } : e.kind === 'maha' ? { k: 's', en: 'Maha Shivaratri', hi: 'महाशिवरात्रि', e } : { k: 's', en: 'Masik Shivaratri', hi: 'मासिक शिवरात्रि', e }));
const D = {}; dates.forEach(a => D[iso(a)] = day(a));
// Purnima and Amavasya: first sunrise of that tithi
dates.forEach(a => { const d = D[iso(a)], pv = D[iso(A.addDays(a, -1))] || day(A.addDays(a, -1)); if ((d.t === 14 || d.t === 29) && pv.t !== d.t) add(a, { k: d.t === 14 ? 'pu' : 'am', en: d.name, hi: d.nameH }); });

// ---------- page shell, same look as /gita-jayanti/
const src = fs.readFileSync('gita-jayanti/index.html', 'utf8');
const CSS = src.match(/<style>([\s\S]*?)<\/style>/)[1] + `.lk{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:12px}.lk a{display:block;background:var(--cd);border-radius:18px;padding:16px 18px;text-decoration:none}.lk a span{display:block;font-family:'Yatra One','Noto Serif Devanagari',serif;color:var(--m);font-size:18px;line-height:1.4}.lk a small{font-family:'Unbounded',system-ui,sans-serif;font-size:11px;color:var(--soft)}.pn{display:flex;justify-content:space-between;gap:12px;margin:34px 0 0}.mo{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;font-family:'Unbounded',system-ui,sans-serif;font-size:12px}.mo a,.mo span{display:block;text-align:center;padding:9px 0;border-radius:12px;text-decoration:none}.mo a{background:var(--cd)}.mo a.f{color:var(--m);font-weight:500}.mo span{color:var(--soft)}`;
const FOOT = '<footer><div class="w u">© Selfsutras · <a href="/">Home</a> · <a href="/panchang/">Panchang</a> · <a href="/ekadashi/">Ekadashi</a> · <a href="/festivals/">Festivals</a> · <a href="/stotra/">Stotra and aarti</a> · <a href="/gita/">Bhagavad Gita app</a> · <a href="/privacy/">Privacy</a></div></footer>';
const TG = "<script>document.getElementById('tg').onclick=()=>{const d=document.documentElement.classList.toggle('dark');try{localStorage.setItem('ss.dark',d)}catch{}}</script>";
const NOTE = '<p class="soft">Times are IST, worked out for central India with the same maths as the Selfsutras apps. Sunrise, Rahu kaal and parana shift by a few minutes with your city, so check your local panchang before a fast.</p>';
const page = (path, title, desc, body, ld) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><script async src="/ga.js"></script><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${E(title)}</title><meta name="description" content="${E(desc)}"><link rel="canonical" href="${B}${path}">
<meta property="og:type" content="article"><meta property="og:url" content="${B}${path}"><meta property="og:site_name" content="Selfsutras"><meta property="og:title" content="${E(title)}"><meta property="og:description" content="${E(desc)}"><meta property="og:image" content="${B}/icon-512.png">
<link rel="icon" href="/icon-32.png"><link rel="apple-touch-icon" href="/icon-180.png"><link rel="stylesheet" href="/fonts.css">
<style>${CSS}</style>
<script>try{if(JSON.parse(localStorage.getItem('ss.dark'))===true)document.documentElement.classList.add('dark')}catch{}</script>
<script type="application/ld+json">${JSON.stringify(ld)}</script></head>
<body><header class="w"><nav><a href="/"><img src="/icon-192.png" alt="">selfsutras</a><button id="tg" aria-label="Switch light or dark"><i></i></button></nav></header>
<main class="w">${body}</main>
${FOOT}
${TG}</body></html>
`;
const write = (path, html) => { fs.mkdirSync('.' + path, { recursive: true }); fs.writeFileSync('.' + path + 'index.html', html); urls.push(path); };
const urls = [];
const row = (en, hi, v) => `<tr><td>${en} · <span lang="hi">${hi}</span></td><td>${v}</td></tr>`;
const range = (a, b) => `${hm(a)} to ${hm(b)}`;
const dl = a => `/panchang/${iso(a)}/`;

// ---------- one page per date
dates.forEach((a, i) => {
  const k = iso(a), d = D[k], wd = wdOf(a), f = FEST[k], fh = (HI.fest || {})[k], mk = MK[k] || [];
  const set = A.msAt(a, d.s.set), rk = A.rahu(a, d.s), ab = A.abhijit(d.s), ek = mk.find(x => x.k === 'e'), pr = mk.find(x => x.k === 'p'), sv = mk.find(x => x.k === 's');
  const main = f ? f[0] : ek ? ek.en : sv ? sv.en : pr ? pr.en : null, mainH = f ? (fh ? fh[0] : f[0]) : ek ? ek.hi : sv ? sv.hi : pr ? pr.hi : null;
  const y = a[0], when = `${WD[wd]}, ${long(a)}`;
  const title = main ? `${main} ${y}: ${a[2]} ${GM[a[1] - 1]}, tithi and panchang · ${mainH}` : `Panchang ${long(a)}: tithi, nakshatra, Rahu kaal · पंचांग ${longH(a)}`;
  const desc = `${when}: ${d.pk} ${d.name}${main ? ', ' + main : ''}. Nakshatra ${A.NAKS[d.nak]}, sunrise ${hm(d.r)}, sunset ${hm(set)}, Rahu kaal ${range(A.msAt(a, rk[0]), A.msAt(a, rk[1]))}. ${WH[wd]}, ${d.pkH} ${d.nameH}.`;
  const marks = mk.filter(x => x.k !== 'pu' && x.k !== 'am');
  let extra = '';
  if (ek) extra += `<h2>${E(ek.en)} fast</h2><table>${row('Fast day', 'व्रत', when)}${row('Ekadashi begins', 'एकादशी आरंभ', `${dm(ek.e.start)}, ${hm(ek.e.start)}`)}${row('Ekadashi ends', 'एकादशी समाप्ति', `${dm(ek.e.end)}, ${hm(ek.e.end)}`)}${row('Parana', 'पारण', `${dm(ek.e.paranaFrom)}, ${range(ek.e.paranaFrom, ek.e.paranaTo)}`)}</table>${ek.e.md ? `<p>This year it is a ${E(ek.e.md)}, so the fast moves to this day.</p>` : ''}<p>Parana means breaking the fast. It is done the next morning, inside the time above. <a href="/ekadashi/">All Ekadashi dates</a>.</p>`;
  else if (d.t % 15 === 10) extra += `<p class="soft">By the Vaishnava rule, the Ekadashi fast is kept the next day. वैष्णव नियम से एकादशी का व्रत अगले दिन है। <a href="/ekadashi/">All Ekadashi dates</a>.</p>`;
  if (pr) extra += `<h2>${E(pr.en)}</h2><table>${row('Pradosh time', 'प्रदोष काल', range(pr.e.from, pr.e.to))}</table><p>Pradosh is the dusk hour of Trayodashi, kept for Shiva. <a href="/pradosh/">All Pradosh dates</a>.</p>`;
  if (sv) extra += `<h2>${E(sv.en)}</h2><table>${row('Nishita puja', 'निशीथ काल', `${range(sv.e.from, sv.e.to)}${dm(sv.e.to) !== dm(A.msAt(a, 720)) ? ' (night of ' + dm(A.msAt(a, 720)) + ')' : ''}`)}</table><p><a href="/pradosh/">All Pradosh and Shivaratri dates</a>.</p>`;
  const lore = f ? [f[1], fh ? fh[1] : ''] : [TF[d.t][mod(d.lun, 3)], HI.tf[d.t][mod(d.lun, 3)]];
  const body = `<div class="u cr"><a href="/">Home</a> / <a href="/panchang/">Panchang</a> / ${a[2]} ${GM[a[1] - 1]} ${y}</div>
<h1>${main ? E(main) : 'Panchang'}</h1><div class="hi1" lang="hi">${E(mainH || 'पंचांग')} · ${WH[wd]}, ${longH(a)}</div>
<p><b>${when}.</b> ${d.pk} ${d.name} in ${month(d)}, with the Moon in ${A.NAKS[d.nak]}.${marks.length && !main ? '' : ''}${marks.filter(x => x.en !== main).map(x => ` Also ${E(x.en)}.`).join('')}</p>
<p lang="hi">${WH[wd]}, ${longH(a)}: ${monthH(d)} ${d.pkH} ${d.nameH}, चंद्र ${NH[d.nak]} नक्षत्र में।${marks.filter(x => x.hi !== mainH).map(x => ` ${E(x.hi)} भी है।`).join('')}</p>
${f && f[2] ? `<p class="soft">${E(f[2])}${fh && fh[2] ? ' ' + E(fh[2]) : ''}</p>` : ''}
<h2>Panchang</h2><table>
${row('Tithi', 'तिथि', `${d.pk} ${d.name}, until ${dm(d.tEnd)}, ${hm(d.tEnd)}<br><span lang="hi">${d.pkH} ${d.nameH}</span>`)}
${row('Nakshatra', 'नक्षत्र', `${A.NAKS[d.nak]}, until ${dm(d.nEnd)}, ${hm(d.nEnd)}<br><span lang="hi">${NH[d.nak]}</span>`)}
${row('Yoga', 'योग', `${YG[d.yg]}, until ${dm(d.yEnd)}, ${hm(d.yEnd)}<br><span lang="hi">${YH[d.yg]}</span>`)}
${row('Karana', 'करण', `${d.kar[0]}, until ${dm(d.kEnd)}, ${hm(d.kEnd)}<br><span lang="hi">${d.kar[1]}</span>`)}
${row('Weekday', 'वार', `${WD[wd]} · <span lang="hi">${WH[wd]}</span>`)}
${row('Month', 'मास', `${month(d)}<br><span lang="hi">${monthH(d)}</span>`)}
${row('Samvat', 'संवत्', `Vikram ${d.shaka + 135} · Shaka ${d.shaka}`)}
</table>
<h2>Sun and timings</h2><table>
${row('Sunrise', 'सूर्योदय', hm(d.r))}${row('Sunset', 'सूर्यास्त', hm(set))}
${row('Rahu kaal', 'राहु काल', range(A.msAt(a, rk[0]), A.msAt(a, rk[1])))}
${row('Abhijit muhurat', 'अभिजित मुहूर्त', wd === 3 ? 'Not taken on Wednesdays' : range(A.msAt(a, ab[0]), A.msAt(a, ab[1])))}
</table>${extra}
<h2>The lore</h2><p>${E(lore[0])}</p>${lore[1] ? `<p lang="hi">${E(lore[1])}</p>` : ''}<p class="soft">${E(NF[d.nak])} ${E(HI.nf[d.nak])}</p>
${NOTE}
<div class="pn u">${i ? `<a href="${dl(dates[i - 1])}">← ${dates[i - 1][2]} ${GM[dates[i - 1][1] - 1]}</a>` : '<span></span>'}<a href="/panchang/">Calendar</a>${i < dates.length - 1 ? `<a href="${dl(dates[i + 1])}">${dates[i + 1][2]} ${GM[dates[i + 1][1] - 1]} →</a>` : '<span></span>'}</div>
<p style="margin-top:28px"><a class="b" href="/gita/">Panchang and reminders in the free Gita app</a></p>`;
  const ld = { "@context": "https://schema.org", "@type": main ? "Event" : "WebPage", "name": main ? `${main} ${y}` : `Panchang ${long(a)}`, "url": B + dl(a), "inLanguage": ["en", "hi"], "description": desc,
    ...(main ? { "startDate": k, "endDate": k, "eventAttendanceMode": "https://schema.org/OfflineEventAttendanceMode", "eventStatus": "https://schema.org/EventScheduled", "location": { "@type": "Place", "name": "India", "address": { "@type": "PostalAddress", "addressCountry": "IN" } }, "organizer": { "@type": "Organization", "name": "Selfsutras", "url": B + '/' } } : { "publisher": { "@type": "Organization", "name": "Selfsutras", "url": B + '/' } }) };
  write(dl(a), page(dl(a), title, desc, body, ld));
});

// ---------- index with a month grid
const months = []; dates.forEach(a => { const key = a[0] * 12 + a[1] - 1; if (!months.length || months[months.length - 1].key !== key) months.push({ key, y: a[0], m: a[1], days: [] }); months[months.length - 1].days.push(a); });
const grid = mo => `<h2>${GM[mo.m - 1]} ${mo.y} <span class="hi1" lang="hi" style="font-size:22px">${GH[mo.m - 1]}</span></h2><div class="mo">${WD.map(w => `<span>${w.slice(0, 3)}</span>`).join('')}${'<span></span>'.repeat(wdOf(mo.days[0]))}${mo.days.map(a => { const k = iso(a), mk = MK[k] || [], f = FEST[k]; const tip = f ? f[0] : mk.map(x => x.en).join(', ') || D[k].name; return `<a href="${dl(a)}" title="${E(tip)}"${f || mk.some(x => x.k === 'e') ? ' class="f"' : ''}>${a[2]}</a>`; }).join('')}</div>`;
const idx = `<div class="u cr"><a href="/">Home</a> / Panchang</div>
<h1>Panchang</h1><div class="hi1" lang="hi">हिंदू पंचांग · तिथि, नक्षत्र, राहु काल</div>
<p>One page for every day: tithi, nakshatra, yoga and karana with their end times, sunrise and sunset, Rahu kaal and Abhijit muhurat, and the festival, Ekadashi or Pradosh that falls on it.</p>
<p lang="hi">हर दिन का अपना पृष्ठ: तिथि, नक्षत्र, योग और करण उनके समाप्ति समय के साथ, सूर्योदय, सूर्यास्त, राहु काल, अभिजित मुहूर्त, और उस दिन का पर्व, एकादशी या प्रदोष।</p>
<p><a class="b" id="td" href="${dl(dates[0])}">Open today's panchang</a></p>
<div class="lk"><a href="/ekadashi/"><span lang="hi">एकादशी</span>Ekadashi dates and parana times</a><a href="/pradosh/"><span lang="hi">प्रदोष और शिवरात्रि</span>Pradosh and Shivaratri</a><a href="/festivals/"><span lang="hi">पर्व और त्योहार</span>Festivals, Purnima and Amavasya</a></div>
${months.map(grid).join('\n')}
${NOTE}
<script>(()=>{const d=new Date(Date.now()+330*6e4),k=d.toISOString().slice(0,10);if(k>='${iso(dates[0])}'&&k<='${iso(dates[dates.length - 1])}')document.getElementById('td').href='/panchang/'+k+'/'})()</script>`;
write('/panchang/', page('/panchang/', `Panchang ${FROM[0] === TO[0] ? TO[0] : FROM[0] + '–' + TO[0]}: daily tithi, nakshatra and Rahu kaal · हिंदू पंचांग`, 'Daily Hindu panchang for every date: tithi, nakshatra, yoga, karana, sunrise, sunset, Rahu kaal and Abhijit muhurat, with festivals, Ekadashi and Pradosh. आज का पंचांग।', idx, { "@context": "https://schema.org", "@type": "CollectionPage", "name": "Daily panchang", "url": B + '/panchang/', "inLanguage": ["en", "hi"] }));

// ---------- Ekadashi list
const lrow = (a, en, hi, v) => `<tr><td><a href="${dl(a)}">${WD[wdOf(a)].slice(0, 3)}, ${a[2]} ${GM[a[1] - 1].slice(0, 3)} ${a[0]}</a></td><td>${E(en)} · <span lang="hi">${E(hi)}</span>${v ? '<br><span class="soft">' + v + '</span>' : ''}</td></tr>`;
const yr = TO[0];
write('/ekadashi/', page('/ekadashi/', `Ekadashi ${yr} dates and parana times · एकादशी ${yr} सूची`, `Every Ekadashi of ${yr} with its name, fast date, tithi times and parana (fast-breaking) time, IST. ${yr} की सभी एकादशी तिथियाँ और पारण समय।`,
  `<div class="u cr"><a href="/">Home</a> / <a href="/panchang/">Panchang</a> / Ekadashi</div><h1>Ekadashi ${yr}</h1><div class="hi1" lang="hi">एकादशी व्रत ${yr} · तिथि और पारण</div>
<p>Ekadashi, the eleventh tithi of each half of the lunar month, comes about 24 times a year. The fast is for Bhagavan Vishnu: no grains or beans, more prayer and reading. Dates here follow the Vaishnava rule, so when Dashami is still running before dawn, the fast moves to the next day.</p>
<p lang="hi">एकादशी हर पक्ष की ग्यारहवीं तिथि है और वर्ष में लगभग 24 बार आती है। यह व्रत भगवान विष्णु के लिए है। यहाँ तिथियाँ वैष्णव नियम से हैं: यदि सूर्योदय से पहले दशमी चल रही हो, तो व्रत अगले दिन होता है।</p>
<table>${EK.map(e => lrow(e.date, e.name + ' Ekadashi', PL[e.name + ' Ekadashi'] || e.name, `Parana ${dm(e.paranaFrom)}, ${range(e.paranaFrom, e.paranaTo)}${e.md ? ' · ' + E(e.md) : ''}`)).join('')}</table>
${NOTE}<p><a class="b" href="/gita/">Ekadashi reminders in the free Gita app</a></p>`,
  { "@context": "https://schema.org", "@type": "ItemList", "name": `Ekadashi ${yr}`, "url": B + '/ekadashi/', "itemListElement": EK.map((e, n) => ({ "@type": "ListItem", "position": n + 1, "name": e.name + ' Ekadashi', "url": B + dl(e.date) })) }));

// ---------- Pradosh and Shivaratri list
write('/pradosh/', page('/pradosh/', `Pradosh vrat and Shivaratri ${yr} dates and times · प्रदोष व्रत ${yr}`, `Every Pradosh vrat, Masik Shivaratri and Maha Shivaratri of ${yr} with puja times, IST. ${yr} के सभी प्रदोष और शिवरात्रि।`,
  `<div class="u cr"><a href="/">Home</a> / <a href="/panchang/">Panchang</a> / Pradosh</div><h1>Pradosh and Shivaratri ${yr}</h1><div class="hi1" lang="hi">प्रदोष व्रत और शिवरात्रि ${yr}</div>
<p>Pradosh is the dusk hour on Trayodashi, the thirteenth tithi, twice every lunar month, and Shiva is worshipped then. Masik Shivaratri is the night of Krishna Chaturdashi each month, and the one in Magha (Phalguna in the north) is Maha Shivaratri.</p>
<p lang="hi">प्रदोष त्रयोदशी तिथि की संध्या है, जो हर मास दो बार आती है, और तब शिव जी की पूजा होती है। मासिक शिवरात्रि हर मास कृष्ण चतुर्दशी की रात है, और माघ (उत्तर में फाल्गुन) की शिवरात्रि महाशिवरात्रि है।</p>
<table>${SH.map(e => { const m = MK[iso(e.date)].find(x => x.e === e); return lrow(e.date, m.en, m.hi, (e.kind === 'pradosh' ? 'Pradosh kaal ' : 'Nishita ') + range(e.from, e.to)); }).join('')}</table>
<p>Pradosh on a Monday is Som Pradosh, on a Tuesday Bhauma Pradosh and on a Saturday Shani Pradosh.</p>${NOTE}
<p><a class="b" href="/stotra/shiv-tandav-stotram/">Read the Shiv Tandav Stotram</a></p>`,
  { "@context": "https://schema.org", "@type": "ItemList", "name": `Pradosh and Shivaratri ${yr}`, "url": B + '/pradosh/', "itemListElement": SH.map((e, n) => ({ "@type": "ListItem", "position": n + 1, "name": e.kind, "url": B + dl(e.date) })) }));

// ---------- festivals, Purnima and Amavasya
const FK = Object.keys(FEST).filter(k => k >= iso(FROM) && k <= iso(TO)).sort();
const pa = dates.filter(a => (MK[iso(a)] || []).some(x => x.k === 'pu' || x.k === 'am'));
write('/festivals/', page('/festivals/', `Hindu festivals ${yr}: dates with tithi · हिंदू त्योहार ${yr}`, `Hindu festival dates for ${yr} with tithi and month: Makar Sankranti, Holi, Ram Navami, Janmashtami, Ganesh Chaturthi, Navratri, Diwali and more, plus every Purnima and Amavasya.`,
  `<div class="u cr"><a href="/">Home</a> / <a href="/panchang/">Panchang</a> / Festivals</div><h1>Hindu festivals ${yr}</h1><div class="hi1" lang="hi">हिंदू त्योहार और पर्व ${yr}</div>
<p>The main festivals of the year, each linked to its own day page with the full panchang and the story behind it.</p>
<table>${FK.map(k => { const a = k.split('-').map(Number), d = D[k], fh = (HI.fest || {})[k]; return lrow(a, FEST[k][0], fh ? fh[0] : FEST[k][0], `${d.pk} ${d.name}, ${month(d)}`); }).join('')}</table>
<h2>Purnima and Amavasya</h2><table>${pa.map(a => { const x = MK[iso(a)].find(x => x.k === 'pu' || x.k === 'am'), d = D[iso(a)]; return lrow(a, x.en, x.hi, month(d)); }).join('')}</table>
${NOTE}`,
  { "@context": "https://schema.org", "@type": "ItemList", "name": `Hindu festivals ${yr}`, "url": B + '/festivals/', "itemListElement": FK.map((k, n) => ({ "@type": "ListItem", "position": n + 1, "name": FEST[k][0], "url": B + '/panchang/' + k + '/' })) }));

// ---------- sitemap
let sm = fs.readFileSync('sitemap.xml', 'utf8');
sm = sm.replace(/<url><loc>https:\/\/selfsutra\.com\/(panchang|ekadashi|pradosh|festivals)\/[^<]*<\/loc>.*?<\/url>\n?/g, '');
sm = sm.replace('</urlset>', urls.map(u => `<url><loc>${B}${u}</loc><lastmod>${TODAY}</lastmod><priority>${u.split('/').length > 3 ? '0.6' : '0.8'}</priority></url>\n`).join('') + '</urlset>');
fs.writeFileSync('sitemap.xml', sm);
console.log(urls.length, 'pages;', EK.length, 'Ekadashis;', SH.length, 'Shiva days;', FK.length, 'festivals');
