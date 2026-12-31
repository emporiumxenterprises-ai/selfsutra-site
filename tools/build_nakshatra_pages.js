#!/usr/bin/env node
// Builds /nakshatra/ and one page for each of the 28 nakshatras, joining what the site already knows: the deity line, the real stars,
// the Moon's dates, Jyotish basics, baby-name letters and the sky clues of the Mahabharata. Also writes content/nakshatra.json with a
// fixed id for each ("nak:rohini"), so the site, the app and Sakha can point at the same thing. Then updates sitemap.xml.
// Run from the repo root: node tools/build_nakshatra_pages.js [year]
const fs = require('fs'), vm = require('vm');
const YEAR = +(process.argv[2] || 2027), B = 'https://selfsutra.com', TODAY = new Date(Date.now() + 198e5).toISOString().slice(0, 10);
const J = f => JSON.parse(fs.readFileSync(f, 'utf8')), ctx = {}; vm.createContext(ctx);
vm.runInContext(fs.readFileSync('ribhu/astro.js', 'utf8') + '\n;this.A=Astro;', ctx); const A = ctx.A;
const X = J('content/app_extra.json'), LINE = J('content/nakshatra_lines.json'), UI = Object.fromEntries(J('gita/ui_strings.json').plain.map(r => [r[0], r.slice(1)]));
const css = fs.readFileSync('stotra/gayatri-mantra/index.html', 'utf8').match(/<style>([\s\S]*?)<\/style>/)[1] +
  ".map{display:block;width:100%;max-width:420px;margin:0 auto}.map text{font-family:'Unbounded',system-ui,sans-serif}[lang=hi],[lang=mr]{font-family:'Anek Devanagari','EB Garamond',sans-serif}.hi1{font-family:'Yatra One',serif}p[lang]{font-size:.92em}.md{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px;font-size:17px}.md div{background:var(--cd);border-radius:16px;padding:12px 16px}.md small{display:block;color:var(--soft);font-size:14.5px}.pn{display:flex;justify-content:space-between;gap:12px;margin-top:40px}";
const E = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const R = Math.PI / 180, EPS = 23.4393 * R, mod = (a, n) => ((a % n) + n) % n;
const RASHI = [['Mesha', 'mesh'], ['Vrishabha', 'vrishabh'], ['Mithuna', 'mithun'], ['Karka', 'kark'], ['Simha', 'singh'], ['Kanya', 'kanya'], ['Tula', 'tula'], ['Vrishchika', 'vrishchik'], ['Dhanu', 'dhanu'], ['Makara', 'makar'], ['Kumbha', 'kumbh'], ['Meena', 'meen']];
const LORD = [['Ketu', 7], ['Shukra (Venus)', 20], ['Surya (Sun)', 6], ['Chandra (Moon)', 10], ['Mangala (Mars)', 7], ['Rahu', 18], ['Guru (Jupiter)', 16], ['Shani (Saturn)', 19], ['Budha (Mercury)', 17]];
// what the name means, and the modern constellation that holds the key star
const M = { Ashwini: ['the one with horses', 'Aries'], Bharani: ['the bearer', 'Aries'], Krittika: ['the cutters', 'Taurus'], Rohini: ['the red one', 'Taurus'], Mrigashira: ["the deer's head", 'Orion'], Ardra: ['moist, green', 'Orion'], Punarvasu: ['good again', 'Gemini'], Pushya: ['nourishment', 'Cancer'], Ashlesha: ['the embrace', 'Hydra'], Magha: ['bounty, gift', 'Leo'], 'Purva Phalguni': ['the earlier Phalguni', 'Leo'], 'Uttara Phalguni': ['the later Phalguni', 'Leo'], Hasta: ['the hand', 'Corvus'], Chitra: ['bright, many-coloured', 'Virgo'], Swati: ['traditionally, the independent one', 'Boötes'], Vishakha: ['branched, forked', 'Libra'], Anuradha: ['following Radha (Vishakha)', 'Scorpius'], Jyeshtha: ['the eldest', 'Scorpius'], Mula: ['the root', 'Scorpius'], 'Purva Ashadha': ['the earlier unconquered one', 'Sagittarius'], 'Uttara Ashadha': ['the later unconquered one', 'Sagittarius'], Abhijit: ['the victorious', 'Lyra'], Shravana: ['hearing', 'Aquila'], Dhanishta: ['the wealthiest', 'Delphinus'], Shatabhisha: ['a hundred healers', 'Aquarius'], 'Purva Bhadrapada': ['the earlier one with auspicious feet', 'Pegasus'], 'Uttara Bhadrapada': ['the later one with auspicious feet', 'Pegasus'], Revati: ['the wealthy', 'Pisces'] };
// key star, where it is not the first star of the drawn pattern (J2000, degrees)
const KEY = { Pushya: [131.17, 18.15], Ashlesha: [131.69, 6.42], Anuradha: [240.08, -22.62], Jyeshtha: [247.35, -26.43], Mula: [263.4, -37.1], 'Uttara Ashadha': [283.82, -26.3], Shravana: [297.7, 8.87] };
const TALE = { Ashwini: ['Why the oldest'], Krittika: ['Why the oldest'], Rohini: ['Saturn presses', 'Abhijit slipped'], Pushya: ['A comet', 'Balarama'], Anuradha: ['Mars turns'], Jyeshtha: ['Mars turns'], Abhijit: ['Abhijit slipped'], Shravana: ['Balarama'], Dhanishta: ['Abhijit slipped'], Revati: ['Krishna sets out'] };
const slug = n => n.toLowerCase().replace(/ /g, '-'), ecl = ([ra, de]) => { const a = ra * R, d = de * R; return [mod(Math.atan2(Math.sin(a) * Math.cos(EPS) + Math.tan(d) * Math.sin(EPS), Math.cos(a)) / R, 360), Math.asin(Math.sin(d) * Math.cos(EPS) - Math.cos(d) * Math.sin(EPS) * Math.sin(a)) / R]; };
const dms = x => { let m = Math.round(x * 60); return `${Math.floor(m / 60)}°${String(m % 60).padStart(2, '0')}′`; }, W = 360 / 27;
const inR = x => `${dms(mod(x, 30))} ${RASHI[Math.floor(mod(x, 360) / 30 + 1e-9)][0]}`;
const N = X.naks.map((n, i) => {
  const ab = n.name === 'Abhijit', d = ab ? null : i > 21 ? i - 1 : i, from = ab ? 276 + 2 / 3 : d * W, to = ab ? 280 + 8 / 9 : (d + 1) * W, key = KEY[n.name] || n.radec[0];
  if (KEY[n.name] && !n.radec.some(p => Math.hypot((p[0] - key[0]) * Math.cos(key[1] * R), p[1] - key[1]) < .15)) throw Error('key star not in pattern: ' + n.name);
  const e = ecl(key), sid = mod(e[0] - 23.853, 360), home = Math.floor(sid / W);
  const rs = [...new Set([Math.floor(from / 30 + 1e-9), Math.floor((to - 1e-6) / 30)])];
  return { ...n, i, ab, d, from, to, key, sid, lat: e[1], home, rs, slug: slug(n.name), hi: UI[n.name][0], mr: UI[n.name][1], line: LINE[n.name], mean: M[n.name], lord: ab ? null : LORD[d % 9] };
});
// Moon's stays in each of the 27, from the same maths as the panchang pages
const sid = ms => mod(A.moon(ms) - A.aya(new Date(ms).getUTCFullYear()), 360), at = ms => Math.floor(sid(ms) / W);
const Y0 = Date.UTC(YEAR, 0, 1) - 198e5, Y1 = Date.UTC(YEAR + 1, 0, 1) - 198e5, stays = Array.from({ length: 27 }, () => []);
for (let t = Y0 - 3 * 864e5, s = null; t < Y1 + 3 * 864e5;) {
  const k = at(t); let lo = t, hi = t + 36e5; while (at(hi) === k) { lo = hi; hi += 36e5; } for (let i = 0; i < 26; i++) { const m = (lo + hi) / 2; at(m) === k ? lo = m : hi = m; }
  if (s && s >= Y0 && s < Y1) stays[k].push([s, hi]); s = hi; t = hi + 1000;
}
const fm = (ms, o) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', ...o }).format(ms), dd = ms => fm(ms, { weekday: 'short', day: 'numeric', month: 'short' }), hm = ms => fm(ms, { hour: 'numeric', minute: '2-digit', hour12: true });
const iso = ms => new Date(ms + 198e5).toISOString().slice(0, 10), hasP = d => fs.existsSync(`panchang/${d}/index.html`);
function star(n) { // the stars as you see them: north up, east to the left
  const c0 = n.radec.reduce((a, p) => a + p[1], 0) / n.radec.length, base = n.radec[0][0], pr = p => [-(mod(p[0] - base + 180, 360) - 180) * Math.cos(c0 * R), -p[1]];
  const pts = [...n.radec, n.key].map(pr), xs = pts.map(p => p[0]), ys = pts.map(p => p[1]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys), k = 230 / Math.max(w, h, 1.2);
  const cx = (Math.max(...xs) + Math.min(...xs)) / 2, cy = (Math.max(...ys) + Math.min(...ys)) / 2, q = p => [200 + (p[0] - cx) * k, 170 + (p[1] - cy) * k].map(v => +v.toFixed(1));
  const P = n.radec.map(p => q(pr(p))), K = q(pr(n.key)), left = K[0] > 230;
  return `<svg class="map" viewBox="0 0 400 340" role="img" aria-label="Star pattern of ${E(n.name)}"><polyline points="${P.map(p => p.join()).join(' ')}" fill="none" stroke="var(--soft)" stroke-width="1" stroke-dasharray="3 5"/>${P.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="var(--ink)"/>`).join('')}<circle cx="${K[0]}" cy="${K[1]}" r="8" fill="var(--m)"/><text x="${K[0] + (left ? -14 : 14)}" y="${K[1] + 4}" text-anchor="${left ? 'end' : 'start'}" font-size="12" fill="var(--ink)">${E(n.star)}</text><text x="200" y="330" text-anchor="middle" font-size="9.5" fill="var(--soft)">north is up, east is left</text></svg>`;
}
const shell = (path, title, desc, crumbs, body, ld) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><script async src="/ga.js"></script><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${E(title)}</title><meta name="description" content="${E(desc)}"><link rel="canonical" href="${B}${path}">
<meta property="og:type" content="article"><meta property="og:url" content="${B}${path}"><meta property="og:site_name" content="Selfsutras"><meta property="og:title" content="${E(title)}"><meta property="og:description" content="${E(desc)}"><meta property="og:image" content="${B}/icon-512.png">
<link rel="icon" href="/icon-32.png"><link rel="apple-touch-icon" href="/icon-180.png"><link rel="stylesheet" href="/fonts.css">
<style>${css}</style>
<script>try{if(JSON.parse(localStorage.getItem('ss.dark'))===true)document.documentElement.classList.add('dark')}catch{}</script>
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...ld, url: B + path, description: desc, dateModified: TODAY, inLanguage: ['en', 'hi', 'mr'], publisher: { '@type': 'Organization', name: 'Selfsutras', url: B + '/' }, breadcrumb: { '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c[0], ...(c[1] ? { item: B + c[1] } : {}) })) } }).replace(/</g, '\\u003c')}</script></head>
<body><header class="w"><nav><a href="/"><img src="/icon-192.png" alt="">selfsutras</a><span style="display:flex;align-items:center;gap:14px"><a href="/search/">search</a><button id="tg" aria-label="Switch light or dark"><i></i></button></span></nav></header>
<main class="w"><div class="u cr">${crumbs.map(c => c[1] ? `<a href="${c[1]}">${E(c[0])}</a>` : E(c[0])).join(' / ')}</div>
${body}</main>
<footer><div class="w u">© Selfsutras · <a href="/">Home</a> · <a href="/nakshatra/">Nakshatras</a> · <a href="/astronomy/">Akasha</a> · <a href="/panchang/">Panchang</a> · <a href="/baby-names/">Baby names</a> · <a href="/search/">Search</a> · <a href="/privacy/">Privacy</a></div></footer>
<script>document.getElementById('tg').onclick=()=>{const d=document.documentElement.classList.toggle('dark');try{localStorage.setItem('ss.dark',d)}catch{}}</script></body></html>
`;
const nth = n => n + (n % 10 === 1 && n !== 11 ? 'st' : n % 10 === 2 && n !== 12 ? 'nd' : n % 10 === 3 && n !== 13 ? 'rd' : 'th'), row = (a, b) => `<tr><td>${a}</td><td>${b}</td></tr>`;
const put = (p, h) => { fs.mkdirSync('.' + p, { recursive: true }); fs.writeFileSync('.' + p + 'index.html', h); };
N.forEach((n, i) => {
  const st = n.ab ? [] : stays[n.d], tales = (TALE[n.name] || []).map(k => X.skyTales.find(t => t.title.startsWith(k))), D = UI[n.deity], S = UI[n.symbol], own = !n.ab && n.home === n.d;
  const away = n.ab ? '' : own ? `The key star itself stands inside this division, at ${inR(n.sid)}.` : `The key star stands a little outside it, at ${inR(n.sid)}, in the ${N.find(x => x.d === n.home).name} division. The 27 divisions are equal; the stars are not evenly spaced, so this happens with several nakshatras.`;
  const body = `<h1>${E(n.name)}</h1><div class="hi1" lang="hi">${n.hi} नक्षत्र</div>
<p>${E(n.line[0])}</p><p lang="hi">${E(n.line[1])}</p><p lang="mr">${E(n.line[2])}</p>
<table>${row('Name means', E(n.mean[0]))}${row('Deity · देवता', `${E(n.deity)} · <span lang="hi">${D[0]}</span>`)}${row('Symbol · प्रतीक', `${E(n.symbol)} · <span lang="hi">${S[0]}</span>`)}${row('Place in the list', n.ab ? 'The 28th, counted between Uttara Ashadha and Shravana' : `${nth(n.d + 1)} of 27`)}</table>
<h2>In the real sky</h2><article class="v">${star(n)}</article>
<table>${row('Key star (yogatara)', E(n.star))}${row('Distance', `about ${n.ly} light years`)}${row('Where it is', `right ascension ${(n.key[0] / 15).toFixed(2)} h, declination ${n.key[1] > 0 ? '+' : '−'}${Math.abs(n.key[1]).toFixed(1)}° (J2000)`)}${row("From the Sun's path", `${Math.abs(n.lat).toFixed(1)}° ${n.lat >= 0 ? 'north' : 'south'}`)}${row('Modern constellation', n.mean[1])}</table>
<p class="soft">Light you see from ${E(n.star)} tonight left it about ${n.ly} years ago. The constellation is the modern map; the nakshatra is India's own, much older one. <a href="/astronomy/">Turn the 3D sky in Akasha</a>.</p>
<h2>In Jyotish</h2>
${n.ab ? `<p>Abhijit is not one of the 27 used for the birth star. Where 28 are counted, it takes the span from ${inR(n.from)} to ${inR(n.to)}, the end of Uttara Ashadha and the very start of Shravana. Don't confuse it with Abhijit muhurta, the auspicious time around midday, which you'll find for each date in the <a href="/panchang/">panchang</a>.</p>`
    : `<table>${row('Division', `${inR(n.from)} to ${n.to % 30 < 1e-6 ? `30°00′ ${RASHI[Math.floor(n.to / 30) - 1][0]}` : inR(n.to)}`)}${row('Rashi', n.rs.map(r => `<a href="/rashifal/${RASHI[r][1]}/">${RASHI[r][0]}</a>`).join(', '))}${row('Ruling graha', `${n.lord[0]}, whose Vimshottari mahadasha lasts ${n.lord[1]} years`)}${row('Baby names', `<a href="/baby-names/${n.slug}/">Letters and names for ${E(n.name)}</a>`)}</table>
<p class="soft">${away} Positions use the Lahiri (Chitrapaksha) ayanamsa. These meanings are tradition, not astronomy. <a href="/kundali/">Find your birth nakshatra</a>.</p>
<h2>Moon in ${E(n.name)}, ${YEAR}</h2><p>The Moon comes back about every 27 days and stays roughly a day. Times are IST.</p>
<div class="md">${st.map(([a, b]) => `<div>${hasP(iso(a)) ? `<a href="/panchang/${iso(a)}/">${dd(a)}</a>` : dd(a)}<small>${hm(a)} to ${iso(a) === iso(b) ? '' : dd(b) + ', '}${hm(b)}</small></div>`).join('')}</div>`}
${tales.length ? `<h2>In the Mahabharata</h2>${tales.map(t => `<article class="v"><h3>${E(t.title)}</h3><p class="u">${E(t.where)}</p><p>${E(t.body.replace('Press the button to see the sky when the equinox sat in Krittika.', '').replace('; tap the stars on the sphere above to find it', '').trim())}</p><p lang="hi">${E(UI[t.title][0])}</p></article>`).join('')}<p class="soft">These are readings of the text. Scholars differ on what they say about dates. <a href="/astronomy/#mahabharata">All the sky clues</a>.</p>` : ''}
<div class="pn"><a href="/nakshatra/${N[(i + 27) % 28].slug}/">← ${E(N[(i + 27) % 28].name)}</a><a href="/nakshatra/${N[(i + 1) % 28].slug}/">${E(N[(i + 1) % 28].name)} →</a></div>
<p style="margin-top:28px"><a class="b" href="/nakshatra/">All 28 nakshatras</a></p>`;
  put(`/nakshatra/${n.slug}/`, shell(`/nakshatra/${n.slug}/`, `${n.name} nakshatra: deity, stars, meaning${n.ab ? '' : ` and Moon dates ${YEAR}`} · ${n.hi} नक्षत्र`, `${n.name} nakshatra: its deity ${n.deity}, symbol, key star ${n.star}, ${n.ab ? 'and why it is the 28th' : `rashi, ruling graha, baby-name letters and every date the Moon is in ${n.name} in ${YEAR}`}. English, Hindi, Marathi.`,
    [['Home', '/'], ['Nakshatras', '/nakshatra/'], [n.name]], body, { '@type': 'Article', headline: `${n.name} nakshatra`, name: n.name, alternateName: [n.hi, n.mr] }));
});
put('/nakshatra/', shell('/nakshatra/', 'The 28 nakshatras: deities, stars, rashi and Moon dates · नक्षत्र', `All 28 nakshatras in one place: deity, symbol, real stars, rashi, ruling graha, baby-name letters, Mahabharata sky clues and the Moon's dates for ${YEAR}.`, [['Home', '/'], ['Nakshatras']],
  `<h1>The 28 nakshatras</h1><div class="hi1" lang="hi">अट्ठाईस नक्षत्र</div><p>The Moon goes round the sky in about 27 days. Ancient India marked its path with 27 resting places, the nakshatras, and a 28th, Abhijit, that older lists include. Each has a deity, a symbol and real stars you can find tonight.</p><p lang="hi">चंद्र लगभग 27 दिनों में आकाश की परिक्रमा करता है। उसके मार्ग के 27 पड़ाव नक्षत्र हैं, और 28वाँ अभिजित है। प्रत्येक के अपने देवता, प्रतीक और वास्तविक तारे हैं।</p><p lang="mr">चंद्र सुमारे 27 दिवसांत आकाशाची प्रदक्षिणा करतो. त्याच्या मार्गावरील 27 थांबे म्हणजे नक्षत्रे, आणि 28 वे अभिजित. प्रत्येकाची देवता, प्रतीक आणि खरे तारे आहेत.</p>
<article class="v" id="now" hidden><p class="u">The Moon now</p><h3 id="nn"></h3><p class="soft" id="nt" style="margin:0"></p></article>
<div class="lk">${N.map(n => `<a href="/nakshatra/${n.slug}/"><span lang="hi">${n.hi}</span>${E(n.name)}<br><small>${E(n.deity)} · ${E(n.star)}</small></a>`).join('')}</div>
<h2>What Krishna says</h2><p>“Among the nakshatras I am the Moon,” Krishna tells Arjuna in <a href="/bhagavad-gita/chapter-10/verse-21/">Gita 10.21</a>.</p>
<p class="soft">A nakshatra here means two things: a group of real stars, and one of 27 equal parts of the Moon's path used in Jyotish. Each page keeps the two apart.</p>
<script src="/ribhu/astro.js"></script><script>(()=>{const N=${JSON.stringify(N.filter(n => !n.ab).map(n => [n.name, n.slug, n.hi]))},A=Astro,W=360/27,at=t=>Math.floor((((A.moon(t)-A.aya(new Date(t).getUTCFullYear()))%360)+360)%360/W),n=Date.now(),k=at(n);let lo=n,hi=n;while(at(hi)===k){lo=hi;hi+=36e5}for(let i=0;i<20;i++){const m=(lo+hi)/2;at(m)===k?lo=m:hi=m}const a=document.createElement('a');a.href='/nakshatra/'+N[k][1]+'/';a.textContent='In '+N[k][0]+' · '+N[k][2];a.style.color='inherit';document.getElementById('nn').append(a);document.getElementById('nt').textContent='until '+new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',weekday:'long',hour:'numeric',minute:'2-digit',hour12:true}).format(hi)+' IST';document.getElementById('now').hidden=false})()</script>`,
  { '@type': 'CollectionPage', name: 'The 28 nakshatras' }));
fs.writeFileSync('content/nakshatra.json', JSON.stringify(N.map(n => ({ id: 'nak:' + n.slug, name: [n.name, n.hi, n.mr], deity: [n.deity, ...UI[n.deity]], symbol: [n.symbol, ...UI[n.symbol]], star: n.star, ly: n.ly, radec: n.key, division: n.ab ? null : n.d + 1, rashi: n.ab ? [] : n.rs.map(r => 'rashi:' + RASHI[r][1]), graha: n.lord && n.lord[0], url: `/nakshatra/${n.slug}/`, names: n.ab ? null : `/baby-names/${n.slug}/`, tales: TALE[n.name] || [] })), null, 1));
let sm = fs.readFileSync('sitemap.xml', 'utf8'); for (const p of ['/nakshatra/', ...N.map(n => `/nakshatra/${n.slug}/`), '/search/', '/gun-milan/', '/mangal-dosha/']) if (!sm.includes(`<loc>${B}${p}</loc>`)) sm = sm.replace('</urlset>', `<url><loc>${B}${p}</loc><lastmod>${TODAY}</lastmod></url>\n</urlset>`); fs.writeFileSync('sitemap.xml', sm);
if (process.env.CHECK) { let ok = 0, bad = []; stays.forEach((s, d) => s.forEach(([a, b]) => { for (let t = a; t < b; t += 864e5) { const day = A.ymd ? A.ymd(t) : null; } })); for (let t = Y0; t < Y1; t += 864e5) { const id = iso(t + 36e5 * 6); if (!hasP(id)) continue; const h = fs.readFileSync(`panchang/${id}/index.html`, 'utf8'), m = h.match(/Nakshatra ([A-Z][a-z]+(?: [A-Z][a-z]+)?), sunrise (\d+):(\d+)/); if (!m) { bad.push(id + ' ?'); continue; } const r = Date.parse(id + 'T00:00:00+05:30') + (+m[2] * 60 + +m[3]) * 6e4; const x = N.find(q => q.d === at(r)); x.name === m[1] ? ok++ : bad.push([id, m[1], x.name].join()); } console.log('panchang check ok', ok, 'bad', bad.slice(0, 8), bad.length); }
console.log('stays', stays.map(s => s.length).join());
