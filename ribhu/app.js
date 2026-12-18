// Selfsutras · Ribhu Gita web app: core (data, translations, saved progress, navigation).
// Built like the Selfsutras Gita web app; screens live in screens-*.js. Everything stays on this device.
'use strict';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nl = s => esc(s).replace(/\n/g, '<br>');

// ------------------------------------------------------------------ storage (this device only)
const P = {
  get(k, d) { try { const v = localStorage.getItem('rg.' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('rg.' + k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem('rg.' + k); } catch {} },
};
// start with the same look and language as the Gita app on this site, if it was used here
(() => { try {
  if (P.get('theme', null) == null) { const t = localStorage.getItem('ss.theme'); if (t != null) P.set('theme', JSON.parse(t)); }
  if (P.get('lang', null) == null) { const l = JSON.parse(localStorage.getItem('ss.lang')); if (l === 'hi') P.set('lang', 'hi'); }
} catch {} })();

// ------------------------------------------------------------------ language + UI translations (ui_strings.json, same as the app)
let lang = P.get('lang', 'en'); if (lang !== 'en' && lang !== 'hi') lang = 'en';
const LI = () => lang === 'hi' ? 1 : 0;
const L3 = a => a[LI()] != null ? a[LI()] : a[0];
const UIS = { plain: new Map(), lower: new Map(), pats: [], cache: [new Map(), new Map()] };
function loadStrings(j) {
  for (const r of j.plain) { UIS.plain.set(r[0], [r[1], r[2]]); if (!UIS.lower.has(r[0].toLowerCase())) UIS.lower.set(r[0].toLowerCase(), [r[1], r[2]]); }
  for (const r of j.patterns) {
    const parts = r[0].split(/\{\d\}/).map(p => p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    UIS.pats.push({ rx: new RegExp('^' + parts.join('(.+?)') + '$', 's'), hi: r[1], mr: r[2] });
  }
}
function trl(s, li) {
  if (!li || s == null || !String(s).trim()) return s;
  s = String(s);
  const c = UIS.cache[li - 1]; if (c.has(s)) return c.get(s);
  let out = (UIS.plain.get(s) || UIS.lower.get(s.toLowerCase()) || [])[li - 1];
  if (out == null) for (const p of UIS.pats) {
    const m = s.match(p.rx);
    if (m) { let t = li === 1 ? p.hi : p.mr; m.slice(1).forEach((g, k) => { t = t.split('{' + k + '}').join(trl(g, li)); }); out = t; break; }
  }
  if (out == null && EXTRA[s.toLowerCase()]) out = EXTRA[s.toLowerCase()][li - 1];
  if (out == null && s.includes(' · ')) { const parts = s.split(' · '), t = parts.map(p => trl(p, li)); if (t.some((x, i) => x !== parts[i])) out = t.join(' · '); }
  if (out == null) out = s;
  c.set(s, out); return out;
}
// a few web-only words the app's string table doesn't have
const EXTRA = { 'kaal': ['काल', 'काल'], 'read': ['पढ़ें', 'वाचा'], 'new': ['नया', 'नवीन'], 'bookmarks': ['बुकमार्क', 'बुकमार्क'], 'verses by topic': ['विषय के अनुसार श्लोक', 'विषयानुसार श्लोक'],
  'install': ['इंस्टॉल करें', 'इन्स्टॉल करा'], 'about': ['परिचय', 'माहिती'], 'the basics': ['मूल बातें', 'मूलभूत गोष्टी'], 'copied': ['कॉपी हो गया', 'कॉपी झाले'] };
const tr = s => trl(s, LI());
const cap = s => s ? s.charAt(0).toLocaleUpperCase() + s.slice(1) : s;
const capTr = s => cap(tr(s));
const T = s => esc(tr(s));          // translated + escaped, for HTML
const CT = s => esc(capTr(s));
const loc = () => lang === 'hi' ? 'hi-IN' : lang === 'mr' ? 'mr-IN' : 'en-GB';

// ------------------------------------------------------------------ dates (India time, like the app's central-India panchang)
const DAY = 86400000;
const nowIST = () => new Date(Date.now() + Astro.IST * 60000);
const todayA = () => Astro.ymd(Date.now());
const dstr = a => `${a[0]}-${String(a[1]).padStart(2, '0')}-${String(a[2]).padStart(2, '0')}`;
const parseD = s => s.split('-').map(Number);
const epochDay = a => Math.floor(Date.UTC(a[0], a[1] - 1, a[2]) / DAY);
const addD = (a, n) => { const d = new Date(Date.UTC(a[0], a[1] - 1, a[2]) + n * DAY); return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()]; };
const daysBetween = (a, b) => epochDay(b) - epochDay(a);
const minsNow = () => { const d = nowIST(); return d.getUTCHours() * 60 + d.getUTCMinutes(); };
const dayOfYear = a => epochDay(a) - epochDay([a[0], 1, 1]) + 1;
const fmtDate = (a, opts) => new Date(Date.UTC(a[0], a[1] - 1, a[2], 12)).toLocaleDateString(loc(), { ...opts, timeZone: 'UTC' });
const dateLabel = a => fmtDate(a, { weekday: 'short', day: 'numeric', month: 'short' });
const clk = m => `${((Math.floor(m / 60) % 12) || 12)}:${String(m % 60).padStart(2, '0')}`;
const clockMs = ms => { const d = new Date(ms + Astro.IST * 60000); const h = d.getUTCHours(); return `${(h % 12) || 12}:${String(d.getUTCMinutes()).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
const ymdMs = ms => Astro.ymd(ms);
const fmtMin = m => { const h = Math.floor(m / 60), mi = m % 60; return `${(h % 12) || 12}:${String(mi).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };

// ------------------------------------------------------------------ the Ribhu Gita (ribhu.json: Sanskrit, IAST, Hindi, English, bhavartha and purport)
// Each verse has key c.i (its place in the chapter, used in links) and ref c.label (the book's own number, e.g. 29.52A).
const G = { ch: [], v: [], byKey: new Map(), byRef: new Map(), byCh: new Map(), quotable: [], fav: [] };
let UV = [''];
const fold = s => String(s).toLowerCase().normalize('NFD').replace(/\p{Mn}+/gu, '');
function loadGita(j) {
  UV = j.uv;
  G.ch = j.ch.map(c => ({ n: c[0], sa: c[1], tr: c[2], en: c[3], count: c[4], summary: c[5], colSa: c[6], colEn: c[7] }));
  G.v = j.v.map(a => ({ c: a[0], v: a[1], sa: a[2], tr: a[3], sp: a[4], en: a[5], hi: a[6], lab: a[7], bh: a[8], pu: a[9], note: a[10], key: a[0] + '.' + a[1], ref: a[0] + '.' + a[7] }));
  for (const v of G.v) {
    v.search = fold(v.en + ' ' + v.tr + ' ' + v.pu) + ' ' + v.sa + ' ' + v.hi + ' ' + v.bh;
    G.byKey.set(v.key, v); G.byRef.set(v.ref.toLowerCase(), v); if (!G.byCh.has(v.c)) G.byCh.set(v.c, []); G.byCh.get(v.c).push(v);
  }
  const narr = /^(S[uū]ta said|Skanda said|Ribhu said|Ṛbhu said|Having |Thus |Hearing |Long ago|Once,|O sage|Setting aside|Even leaving)/i;
  G.quotable = G.v.filter(v => v.c >= 4 && v.en.length >= 40 && v.en.length <= 300 && !narr.test(v.en) && !/variant|uncertain|the source|this verse/i.test(v.en));
  const seen = new Set();
  for (const t of D.topics) for (const r of t[2]) { const v = find(r); if (v && !seen.has(v.key)) { seen.add(v.key); G.fav.push(v); } }
}
// refs in the data use the book's own numbers (c.label); links use c.i
const find = k => k == null ? undefined : (G.byRef.get(String(k).toLowerCase()) || G.byKey.get(String(k)));
const refOf = k => (find(k) || {}).ref || k;
const versesOf = c => G.byCh.get(c) || [];
const chapter = n => G.ch[n - 1];
const meaning = v => LI() === 1 ? (v.hi || v.en) : v.en;
const purport = v => (LI() === 1 ? v.bh : v.pu) || null;
const takeaway = purport;
const floorMod = (a, n) => ((a % n) + n) % n;
function verseOfDay(a = todayA()) { const pool = G.fav.length ? G.fav : G.quotable; return pool[floorMod(epochDay(a) * 7 + 3, pool.length)]; }
function randomQuote() { return Math.random() < 0.55 && G.fav.length ? G.fav[Math.floor(Math.random() * G.fav.length)] : G.quotable[Math.floor(Math.random() * G.quotable.length)]; }
function search(q) {
  q = q.trim(); if (!q) return [];
  const m = q.match(/^(\d{1,2})\s*[.:\s]\s*(\d{1,3}[ab]?)$/i);
  if (m) { const v = G.byRef.get((+m[1] + '.' + m[2]).toLowerCase()); if (v) return [v]; }
  const words = fold(q).split(/\s+/).filter(Boolean);
  return G.v.filter(v => words.every(w => v.search.includes(w)));
}
function expand(ref) {
  const p = ref.split('-'), a = find(p[0]); if (!a) return [];
  if (p.length === 1) return [a];
  const b = find(p[1]), end = b ? b.v : +p[1].split('.')[1]; return versesOf(a.c).filter(x => x.v >= a.v && x.v <= end);
}
const keyCmp = (a, b) => { const x = find(a), y = find(b); return x && y ? (x.c - y.c || x.v - y.v) : String(a).localeCompare(String(b)); };

// topics, plans, glossary
const Topics = () => D.topics.map(t => ({ title: t[0], subtitle: t[1], refs: t[2], feeling: D.feelings[t[0]] || t[0] }));
let _plans = null;
function Plans() {
  if (_plans) return _plans;
  const span = (c, s, e) => `${c}.${s}-${c}.${e}`; // keys (c.i)
  const split = (c, parts, name) => { const n = chapter(c).count, size = Math.ceil(n / parts), out = [];
    for (let i = 0; i < parts; i++) { const s = i * size + 1, e = Math.min(n, (i + 1) * size); if (s <= e) out.push({ title: `${name} · verses ${versesOf(c)[s - 1].lab}-${versesOf(c)[e - 1].lab}`, refs: [span(c, s, e)] }); } return out; };
  _plans = [
    { id: 'ribhu50', title: 'The Ribhu Gita in 50 days', subtitle: 'One chapter a day', days: G.ch.map(c => ({ title: `Chapter ${c.n} · ${c.en}`, refs: [span(c.n, 1, c.count)] })) },
    { id: 'peace7', title: '7 days of peace', subtitle: 'One calming theme a day', days: Topics().slice(0, 7).map(t => ({ title: t.title, refs: t.refs })) },
    { id: 'brahman7', title: 'I am Brahman in 7 days', subtitle: 'Chapter 9, the mantra “I am Brahman”', days: split(9, 7, 'Aham Brahmasmi') },
    { id: 'jivan6', title: 'The free while living in 6 days', subtitle: 'Chapter 11, the jivanmukta', days: split(11, 6, 'Jivanmukta') },
    { id: 'shasha5', title: 'The hare’s horn in 5 days', subtitle: 'Chapter 8, nothing but Brahman', days: split(8, 5, 'Hare’s horn') },
    { id: 'ribhu4', title: 'Ribhu and Nidagha in 4 days', subtitle: 'Chapter 4, guru and disciple', days: split(4, 4, 'Ribhu–Nidagha') },
    { id: 'stuti3', title: 'Hymns to Shiva in 3 days', subtitle: 'Chapters 1 and 3, Ribhu praises Shiva', days: [{ title: 'Ribhu’s hymn', refs: [span(1, 1, 28)] }, ...split(3, 2, 'Ribhu’s praise')] },
  ];
  return _plans;
}
const wordOfDay = (a = todayA()) => { const g = D.glossary[floorMod(epochDay(a), D.glossary.length)]; return { word: g[0], sa: g[1], meaning: g[2], ref: g[3] }; };

// ------------------------------------------------------------------ the user's progress (same things the app keeps)
const U = {
  list(k) { return P.get(k, []); },
  bookmarks() { return U.list('bookmarks').slice().sort(keyCmp); },
  isBm(k) { return U.list('bookmarks').includes(k); },
  toggleBm(k) { const b = U.list('bookmarks'); P.set('bookmarks', b.includes(k) ? b.filter(x => x !== k) : [...b, k]); },
  highlights() { return P.get('highlights', {}); },
  setHl(k, c) { const h = U.highlights(); if (c == null) delete h[k]; else h[k] = c; P.set('highlights', h); },
  notes() { return P.get('notes', {}); },
  setNote(k, t) { const n = U.notes(); if (!t.trim()) delete n[k]; else n[k] = t.trim(); P.set('notes', n); },
  read() { return U.list('read'); },
  markRead(k) { DayLog.mark(); const r = U.read(); if (!r.includes(k)) { r.push(k); P.set('read', r); } },
  checkIn(a = todayA()) { const d = dstr(a), c = U.list('checkins'); if (!c.includes(d)) { c.push(d); P.set('checkins', c); } },
  streak(a = todayA()) { const c = new Set(U.list('checkins')); let d = c.has(dstr(a)) ? a : addD(a, -1), n = 0; while (c.has(dstr(d))) { n++; d = addD(d, -1); } return n; },
  bestStreak() { const ds = U.list('checkins').map(s => epochDay(parseD(s))).sort((a, b) => a - b); let best = 0, run = 0, prev = null; for (const d of ds) { run = prev != null && prev + 1 === d ? run + 1 : 1; best = Math.max(best, run); prev = d; } return best; },
  planDone(id, d) { return U.list('planDone').includes(id + ':' + d); },
  setPlanDay(id, d, done) { const k = id + ':' + d; let l = U.list('planDone').filter(x => x !== k); if (done) l.push(k); P.set('planDone', l); },
  planProgress(p) { return p.days.filter((_, i) => U.planDone(p.id, i)).length; },
  stars() { return P.get('levelStars', {}); },
  setStars(l, s) { const st = U.stars(); if (s <= (st[l] || 0)) return; st[l] = s; P.set('levelStars', st); },
  get fontScale() { return P.get('fontScale', 1); }, set fontScale(v) { P.set('fontScale', v); },
  get lineSpacing() { return P.get('lineSpacing', 1.45); }, set lineSpacing(v) { P.set('lineSpacing', v); },
  get theme() { return P.get('theme', 1); }, set theme(v) { P.set('theme', v); },
  get showSa() { return P.get('showSanskrit', true); }, set showSa(v) { P.set('showSanskrit', v); },
  get showTr() { return P.get('showTranslit', true); }, set showTr(v) { P.set('showTranslit', v); },
  get lastRead() { return P.get('lastRead', null); }, set lastRead(v) { P.set('lastRead', v); },
  get quizAttempts() { return P.get('quizAttempts', 0); }, set quizAttempts(v) { if (v > U.quizAttempts) DayLog.mark(); P.set('quizAttempts', v); },
  get dailyQuizDate() { return P.get('dailyQuizDate', ''); }, set dailyQuizDate(v) { P.set('dailyQuizDate', v); },
  sandhyaDone(date, slot) { const [d, m] = String(P.get('sandhyaDone', '')).split('|'); return d === date && ((+m || 0) & (1 << slot)) !== 0; },
  setSandhyaDone(date, slot, done) {
    if (done && !U.sandhyaDone(date, slot)) DayLog.mark();
    const [d, m] = String(P.get('sandhyaDone', '')).split('|'); let mask = d === date ? (+m || 0) : 0;
    mask = done ? mask | (1 << slot) : mask & ~(1 << slot); P.set('sandhyaDone', date + '|' + mask);
  },
};
// beads on the sun line: times today when something was done
const DayLog = {
  mark() { const t = dstr(todayA()), m = minsNow(); let l = P.get('dayLog', {}); if (l.date !== t) l = { date: t, times: [] };
    if (l.times.length && m - l.times[l.times.length - 1] < 3) return; l.times.push(m); l.times = l.times.slice(-40); P.set('dayLog', l); },
  times() { const l = P.get('dayLog', {}); return l.date === dstr(todayA()) ? l.times : []; },
};
const DayMask = { // per-day bitmasks for pranayam and asanas, minutes for dhyana
  get(k) { return P.get(k + '_' + dstr(todayA()), 0); },
  or(k, bit) { P.set(k + '_' + dstr(todayA()), DayMask.get(k) | (1 << bit)); },
  add(k, n) { P.set(k + '_' + dstr(todayA()), DayMask.get(k) + n); },
};

// ------------------------------------------------------------------ Shiva calendar (worked out here): Pradosh, Masik Shivaratri, Maha Shivaratri
let _shiva = null;
const SH = {
  pradosh: { en: 'Pradosh', hi: 'प्रदोष व्रत', gist: ['Trayodashi at dusk. Worship Shiva in the twilight hour and chant Om Namah Shivaya.', 'सन्ध्याकाल में त्रयोदशी। प्रदोष काल में शिव-पूजन करें और ॐ नमः शिवाय का जप करें।'] },
  masik: { en: 'Masik Shivaratri', hi: 'मासिक शिवरात्रि', gist: ['Krishna Chaturdashi at midnight. A night for Shiva: fast, keep a lamp lit and sit in the Self.', 'मध्यरात्रि में कृष्ण चतुर्दशी। शिव की रात्रि: उपवास करें, दीप जलाएँ और आत्मा में स्थित रहें।'] },
  maha: { en: 'Maha Shivaratri', hi: 'महाशिवरात्रि', gist: ['The great night of Shiva. Fast, keep the four night watches, and read the Ribhu Gita.', 'शिव की महान् रात्रि। उपवास करें, रात्रि के चारों प्रहर जागें और ऋभु गीता का पाठ करें।'] },
};
const WEEK = { 1: ['Som', 'सोम'], 2: ['Bhaum', 'भौम'], 6: ['Shani', 'शनि'] };
function ShivaDays() {
  if (_shiva) return _shiva;
  _shiva = Astro.shivaDays(addD(todayA(), -30), 420).map(e => {
    const i = SH[e.kind], wd = new Date(Date.UTC(e.date[0], e.date[1] - 1, e.date[2])).getUTCDay(), w = e.kind === 'pradosh' && WEEK[wd];
    return { ...e, key: dstr(e.date), name: [w ? `${w[0]} ${i.en}` : i.en, w ? `${w[1]} ${i.hi}` : i.hi], gist: i.gist };
  });
  return _shiva;
}
const shivaTitle = e => e.name[LI()];
const shivaNext = (a = todayA()) => ShivaDays().find(e => epochDay(e.date) >= epochDay(a));
const shivaOn = a => ShivaDays().find(e => dstr(e.date) === dstr(a));
const shivaWindow = e => `${clockMs(e.from)} – ${clockMs(e.to)}`;
function festivals(withShiva) {
  const main = D.festivals.map(f => ({ date: parseD(f.date), name: f.name, gist: f.gist, eka: false }));
  const sh = ShivaDays().filter(e => (withShiva || e.kind === 'maha') && !main.some(f => dstr(f.date) === e.key))
    .map(e => ({ date: e.date, name: e.name, gist: e.gist, eka: e.kind !== 'maha', e }));
  return [...main, ...sh].sort((a, b) => epochDay(a.date) - epochDay(b.date));
}
const countdown = (a, today = todayA()) => { const n = daysBetween(today, a); return n === 0 ? L3(['today', 'आज']) : n === 1 ? L3(['tomorrow', 'कल']) : L3([`in ${n} days`, `${n} दिन में`]); };

// ------------------------------------------------------------------ look
const marigold = () => isDark() ? '#8FB4FF' : '#2F5DA8';
function isDark() { const t = U.theme; return t === 2 || (t === 0 && matchMedia('(prefers-color-scheme: dark)').matches); }
function applyLook() {
  document.documentElement.classList.toggle('dark', isDark());
  document.body.classList.toggle('deva', lang !== 'en');
  document.documentElement.lang = lang;
  const m = $('meta[name=theme-color]'); if (m) m.content = isDark() ? '#242424' : '#E9ECF0';
  document.documentElement.style.setProperty('--fs', U.fontScale);
  document.documentElement.style.setProperty('--ls', U.lineSpacing);
}
function setLang(l) { lang = l; P.set('lang', l); applyLook(); render(); }

// ------------------------------------------------------------------ small UI pieces shared by screens
const I = { // simple line icons (Material-like)
  back: '<svg viewBox="0 0 24 24"><path d="M20 11H7.8l5.6-5.6L12 4l-8 8 8 8 1.4-1.4L7.8 13H20z"/></svg>',
  search: '<svg viewBox="0 0 24 24"><path d="M15.5 14h-.8l-.3-.3A6.5 6.5 0 1 0 9.5 16a6.5 6.5 0 0 0 4.2-1.6l.3.3v.8l5 5 1.5-1.5-5-5zm-6 0a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9z"/></svg>',
  person: '<svg viewBox="0 0 24 24"><path d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4zm0 2c-2.7 0-8 1.3-8 4v2h16v-2c0-2.7-5.3-4-8-4z"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M21 5c-1.1-.4-2.3-.5-3.5-.5-1.9 0-4 .4-5.5 1.5-1.4-1.1-3.5-1.5-5.5-1.5S2.5 4.9 1 6v14.7c0 .3.3.5.5.5h.3c1.4-.7 3.4-1.2 4.7-1.2 2 0 4.1.4 5.5 1.5 1.3-.9 3.8-1.5 5.5-1.5 1.7 0 3.4.3 4.8 1.1.1 0 .2.1.2.1.3 0 .5-.3.5-.5V6c-.6-.4-1.2-.7-2-1zm0 13.5c-1.1-.3-2.3-.5-3.5-.5-1.7 0-4.2.7-5.5 1.5V8c1.3-.8 3.8-1.5 5.5-1.5 1.2 0 2.4.2 3.5.5v11.5z"/></svg>',
  share: '<svg viewBox="0 0 24 24"><path d="M18 16.1c-.8 0-1.4.3-2 .8l-7.1-4.2c.1-.2.1-.5.1-.7s0-.5-.1-.7L16 7.2c.5.5 1.2.8 2 .8a3 3 0 1 0-3-3c0 .2 0 .5.1.7L8 9.8A3 3 0 0 0 6 9a3 3 0 1 0 0 6c.8 0 1.5-.3 2-.8l7.1 4.2c-.1.2-.1.4-.1.6a2.9 2.9 0 1 0 3-2.9z"/></svg>',
  image: '<svg viewBox="0 0 24 24"><path d="M21 19V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2zM8.5 13.5l2.5 3 3.5-4.5 4.5 6H5l3.5-4.5z"/></svg>',
  heart: '<svg viewBox="0 0 24 24"><path d="M16.5 3c-1.7 0-3.4.8-4.5 2.1A6 6 0 0 0 7.5 3 5.4 5.4 0 0 0 2 8.5c0 3.8 3.4 6.9 8.6 11.5L12 21.4l1.4-1.3C18.6 15.4 22 12.3 22 8.5A5.4 5.4 0 0 0 16.5 3zm-4.4 15.6-.1.1-.1-.1C7.1 14.2 4 11.4 4 8.5 4 6.5 5.5 5 7.5 5c1.5 0 3 1 3.6 2.4h1.9C13.5 6 15 5 16.5 5c2 0 3.5 1.5 3.5 3.5 0 2.9-3.1 5.7-7.9 10.1z"/></svg>',
  heartF: '<svg viewBox="0 0 24 24"><path d="m12 21.4-1.4-1.3C5.4 15.4 2 12.3 2 8.5A5.4 5.4 0 0 1 7.5 3c1.7 0 3.4.8 4.5 2.1A6 6 0 0 1 16.5 3 5.4 5.4 0 0 1 22 8.5c0 3.8-3.4 6.9-8.6 11.5z"/></svg>',
  bm: '<svg viewBox="0 0 24 24"><path d="M17 3H7a2 2 0 0 0-2 2v16l7-3 7 3V5a2 2 0 0 0-2-2zm0 15-5-2.2L7 18V5h10z"/></svg>',
  bmF: '<svg viewBox="0 0 24 24"><path d="M17 3H7a2 2 0 0 0-2 2v16l7-3 7 3V5a2 2 0 0 0-2-2z"/></svg>',
  pen: '<svg viewBox="0 0 24 24"><path d="M22 24H2v-4h20zM13.1 5.1l3.8 3.8L7.8 18H4v-3.8zm1.1-1.1 1.8-1.8a1 1 0 0 1 1.4 0l2.4 2.4a1 1 0 0 1 0 1.4L18 7.8z"/></svg>',
  note: '<svg viewBox="0 0 24 24"><path d="M3 10h11v2H3zm0-2h11V6H3zm0 8h7v-2H3zm15-2.9.7-.7a1 1 0 0 1 1.4 0l.7.7a1 1 0 0 1 0 1.4l-.7.7zm-.7.7L12 19.1V21h1.9l5.3-5.3z"/></svg>',
  goto: '<svg viewBox="0 0 24 24"><path d="M20 19.6V8l-6-6H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12c.4 0 .9-.1 1.2-.4l-4.4-4.4a5 5 0 1 1 1.4-1.4zM11 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/></svg>',
  spark: '<svg viewBox="0 0 24 24"><path d="m19 9 1.3-2.7L23 5l-2.7-1.3L19 1l-1.3 2.7L15 5l2.7 1.3zm-7.5.5L9 4 6.5 9.5 1 12l5.5 2.5L9 20l2.5-5.5L17 12zM19 15l-1.3 2.7L15 19l2.7 1.3L19 23l1.3-2.7L23 19l-2.7-1.3z"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
  air: '<svg viewBox="0 0 24 24"><path d="M14.5 17c0 1.7-1.3 3-3 3s-3-1.3-3-3h2c0 .6.4 1 1 1s1-.4 1-1-.4-1-1-1H2v-2h9.5c1.7 0 3 1.3 3 3zM19 6.5C19 4.6 17.4 3 15.5 3S12 4.6 12 6.5h2c0-.8.7-1.5 1.5-1.5s1.5.7 1.5 1.5S16.3 8 15.5 8H2v2h13.5C17.4 10 19 8.4 19 6.5zm-.5 4.5H2v2h16.5c.8 0 1.5.7 1.5 1.5s-.7 1.5-1.5 1.5v2c1.9 0 3.5-1.6 3.5-3.5S20.4 11 18.5 11z"/></svg>',
  yoga: '<svg viewBox="0 0 24 24"><circle cx="12" cy="6" r="2"/><path d="M21 16v-2c-2.2 0-4.2-1-5.6-2.6l-1.3-1.6a2 2 0 0 0-1.6-.8h-1a2 2 0 0 0-1.6.8l-1.3 1.6A7.4 7.4 0 0 1 3 14v2c2.8 0 5.2-1.2 7-3.1V15l-3.9 1.6c-.7.3-1.1.9-1.1 1.6C5 19.2 5.8 20 6.8 20H9v-.5a2.5 2.5 0 0 1 2.5-2.5h3c.3 0 .5.2.5.5s-.2.5-.5.5h-3c-.8 0-1.5.7-1.5 1.5v.5h7.2c1 0 1.8-.8 1.8-1.8 0-.7-.4-1.3-1.1-1.6L14 15v-2.1A9.4 9.4 0 0 0 21 16z"/></svg>',
  spa: '<svg viewBox="0 0 24 24"><path d="M15.5 9.6c-.3-1.9-1-3.8-2-5.6L12 2l-1.5 2c-1 1.8-1.7 3.7-2 5.6 1.4.8 2.6 1.8 3.5 3 .9-1.2 2.1-2.2 3.5-3zM12 15.5A9.5 9.5 0 0 0 3 9c0 5.3 3.4 9.8 8.1 11.4.3.1.6.2.9.2l.9-.2A12 12 0 0 0 21 9a9.5 9.5 0 0 0-9 6.5z"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="m12 17.3 6.2 3.7-1.6-7 5.4-4.7-7.2-.6L12 2 9.2 8.7 2 9.3l5.5 4.7-1.7 7z"/></svg>',
  info: '<svg viewBox="0 0 24 24"><path d="M11 7h2v2h-2zm0 4h2v6h-2zm1-9a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 18a8 8 0 1 1 0-16 8 8 0 0 1 0 16z"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><path d="M19.1 12.9c.1-.3.1-.6.1-.9s0-.6-.1-.9l2-1.6c.2-.1.2-.4.1-.6l-1.9-3.3c-.1-.2-.4-.3-.6-.2l-2.4 1c-.5-.4-1-.7-1.6-.9L14.4 3c0-.2-.2-.4-.5-.4h-3.8c-.2 0-.4.2-.5.4L9.3 5.5c-.6.2-1.1.6-1.6.9l-2.4-1c-.2-.1-.5 0-.6.2L2.8 8.9c-.1.2-.1.5.1.6l2 1.6-.1.9.1.9l-2 1.6c-.2.1-.2.4-.1.6l1.9 3.3c.1.2.4.3.6.2l2.4-1c.5.4 1 .7 1.6.9l.4 2.5c0 .2.2.4.5.4h3.8c.2 0 .4-.2.5-.4l.4-2.5c.6-.2 1.1-.6 1.6-.9l2.4 1c.2.1.5 0 .6-.2l1.9-3.3c.1-.2.1-.5-.1-.6zM12 15.6a3.6 3.6 0 1 1 0-7.2 3.6 3.6 0 0 1 0 7.2z"/></svg>',
  sun: '<svg viewBox="0 0 24 24"><path d="M6.8 4.8 5 3.1 3.6 4.5l1.8 1.8zM1 10.5h3v2H1zm10-9.9h2v3h-2zm8.4 3.9L18 3.1l-1.8 1.8 1.4 1.4zm-2.3 14.4 1.8 1.8 1.4-1.4-1.8-1.8zM20 10.5h3v2h-3zm-8-5a6 6 0 1 0 0 12 6 6 0 0 0 0-12zm-1 16.9h2v-3h-2zm-7.4-2.4L5 21.4l1.8-1.8-1.4-1.4z"/></svg>',
  gitaTab: '<svg viewBox="0 0 24 24"><path d="M19 1l-5 5v11l5-4.5zM1 6v14.6c0 .3.3.5.5.5.1 0 .2-.1.3-.1 1.4-.7 3.4-1.1 4.7-1.1 2 0 4.1.4 5.5 1.5V6c-1.5-1.1-3.5-1.5-5.5-1.5S2.5 4.9 1 6zm22 13.5V6c-.6-.4-1.2-.7-2-1v13.5c-1.1-.4-2.3-.5-3.5-.5-1.7 0-4.2.7-5.5 1.5v2c1.3-.8 3.8-1.5 5.5-1.5 1.7 0 3.4.3 4.8 1.1l.2.1c.3 0 .5-.3.5-.5z"/></svg>',
  explore: '<svg viewBox="0 0 24 24"><path d="M12 10.9a1.1 1.1 0 1 0 0 2.2 1.1 1.1 0 0 0 0-2.2zM12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm2.2 12.2L6 18l3.8-8.2L18 6z"/></svg>',
  ai: '<svg viewBox="0 0 24 24"><path d="m19 9 1.3-2.7L23 5l-2.7-1.3L19 1l-1.3 2.7L15 5l2.7 1.3zm-7.5.5L9 4 6.5 9.5 1 12l5.5 2.5L9 20l2.5-5.5L17 12zM19 15l-1.3 2.7L15 19l2.7 1.3L19 23l1.3-2.7L23 19l-2.7-1.3z"/></svg>',
  scope: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 21l6-5 6 5"/><path d="M12 13v8"/><path d="M3.3 9.1l13.3-5.4 1.9 4.5-13.4 5.4z"/><path d="M14.5 6 16 9.6"/><path d="m5.4 10.6.9 2.2"/></svg>',
  kaal: '<svg viewBox="0 0 24 24"><path d="M6 2v6l4 4-4 4v6h12v-6l-4-4 4-4V2zm10 14.5V20H8v-3.5l4-4zm-4-5-4-4V4h8v3.5z"/></svg>',
  me: '<svg viewBox="0 0 24 24"><path d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4zm0 2c-2.7 0-8 1.3-8 4v2h16v-2c0-2.7-5.3-4-8-4z"/></svg>',
  lock: '<svg viewBox="0 0 24 24"><path d="M18 8h-1V6A5 5 0 0 0 7 6v2H6a2 2 0 0 0-2 2v10c0 1.1.9 2 2 2h12a2 2 0 0 0 2-2V10a2 2 0 0 0-2-2zm-6 9a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm3.1-9H8.9V6a3.1 3.1 0 0 1 6.2 0z"/></svg>',
  send: '<svg viewBox="0 0 24 24"><path d="M2 21l21-9L2 3v7l15 2-15 2z"/></svg>',
  close: '<svg viewBox="0 0 24 24"><path d="M19 6.4 17.6 5 12 10.6 6.4 5 5 6.4 10.6 12 5 17.6 6.4 19 12 13.4 17.6 19 19 17.6 13.4 12z"/></svg>',
  bookmarks: '<svg viewBox="0 0 24 24"><path d="M19 18l2 1V3a2 2 0 0 0-2-2H9a2 2 0 0 0-2 2h10a2 2 0 0 1 2 2zM15 5H5a2 2 0 0 0-2 2v16l7-3 7 3V7a2 2 0 0 0-2-2z"/></svg>',
};
const ic = (n, cls = '') => `<span class="ic ${cls}">${I[n]}</span>`;
const btn = (label, icon, onclick, extra = '') => `<button class="gz" ${extra} onclick="${onclick}">${icon ? ic(icon) : ''}${label ? `<span>${T(label)}</span>` : ''}</button>`;
const wide = (label, onclick, cls = '') => `<button class="wide ${cls}" onclick="${onclick}">${T(label)}</button>`;
const sticker = (t, style = '') => `<span class="sticker" style="${style}">${T(t)}</span>`;
const progress = (f, cls = '') => `<div class="prog ${cls}"><div style="width:${Math.max(0, Math.min(1, f)) * 100}%"></div></div>`;
const uvacha = (v, align = 'center') => UV[v.sp] ? `<div class="uv" style="text-align:${align}">${UV[v.sp]}</div>` : '';
const go = h => { location.hash = h; };
const openVerse = k => { const x = find(k); if (x) go(`#/read/${x.c}/${x.v}`); };
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2200); }
async function shareText(v) {
  const text = `“${meaning(v)}”\n— Ribhu Gita ${v.ref}\n\n${location.origin}/ribhu/#/read/${v.c}/${v.v}`;
  try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); toast(tr('Copied')); } } catch {}
}

// ------------------------------------------------------------------ router
const Screens = {};   // filled by screens-*.js: name -> (args) => ({ html, mount?, tab, title?, back? , full? })
const TABS = [['today', 'today', 'sun'], ['gita', 'ribhu', 'gitaTab'], ['kaal', 'kaal', 'kaal'], ['explore', 'explore', 'explore'], ['ai', 'ai', 'ai'], ['me', 'me', 'me']];
let cleanup = [];
const onLeave = f => cleanup.push(f);
let lastHash = '';
function render() {
  cleanup.forEach(f => { try { f(); } catch {} }); cleanup = [];
  let h = location.hash.replace(/^#\/?/, '') || 'today';
  if (h === 'saved') h = 'saved/0';
  const [name, ...args] = h.split('/').map(decodeURIComponent);
  const fn = Screens[name] || Screens.today;
  let s;
  try { s = fn(...args); } catch (e) { console.error(e); s = Screens.today(); }
  const app = $('#app');
  app.className = s.full ? 'full' : '';
  app.innerHTML = (s.title != null ? `<header class="bar">${s.noBack ? '<span style="width:6px"></span>' : `<button class="iconbtn" onclick="history.length > 1 ? history.back() : go('#/${s.tab || 'today'}')" aria-label="${T('Back')}">${I.back}</button>`}
      <div class="bt">${s.title}</div>${s.actions || ''}</header>` : '') + s.html;
  $('#tabs').innerHTML = TABS.map(([r, l, i]) => `<a href="#/${r}" class="${s.tab === r ? 'on' : ''}"><span class="ic">${I[i]}</span><span>${T(l)}</span></a>`).join('');
  $('#tabs').style.display = s.noTabs ? 'none' : '';
  if (h !== lastHash) window.scrollTo(0, 0);
  lastHash = h;
  if (s.mount) s.mount();
}
window.addEventListener('hashchange', render);

// ------------------------------------------------------------------ start
async function boot() {
  applyLook();
  const get = f => fetch(f).then(r => r.json());
  const [g, ui] = await Promise.all([get('ribhu.json'), get('ui_strings.json')]);
  loadStrings(ui); loadGita(g);
  U.checkIn();
  render();
  // refresh by itself at midnight (India time) and every minute on Today
  let day = dstr(todayA());
  setInterval(() => {
    const d = dstr(todayA());
    if (d !== day) { day = d; _shiva = null; U.checkIn(); render(); }
    else if (/^#?\/?(today)?$/.test(location.hash.replace('#/', '')) && window.drawSunLine) window.drawSunLine();
  }, 20000);
  matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', () => { if (U.theme === 0) { applyLook(); render(); } });
  if ('serviceWorker' in navigator) {
    const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').then(r => r.update()).catch(() => {});
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !boot.reloaded) { boot.reloaded = true; location.reload(); } });
  }
}
