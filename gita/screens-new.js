// What the Android app added after the first web version: listen, word by word, purport, live this shloka, moods with Sakha's answer,
// the 7-day journey, the daily dilemma, life questions, learn by heart, sankalp, the Hindu calendar, Jyotish links, discoveries and the menu.
// Texts come from the app's own files (tools/sync_gita_app.py); wording here is the app's.
'use strict';

// ------------------------------------------------------------------ texts loaded when a screen first needs them
const X = {};
const lazyBusy = {};
/** The file's contents, or null while it loads; the screen draws again once it is here. */
function lazy(name) {
  if (X[name]) return X[name];
  if (!lazyBusy[name]) {
    const at = location.hash;
    lazyBusy[name] = fetch(name + '.json').then(r => { if (!r.ok) throw 0; return r.json(); }).then(j => { X[name] = j; if (location.hash === at) render(); }).catch(() => {}).finally(() => { lazyBusy[name] = null; });
  }
  return null;
}
const waiting = (tab, title) => ({ tab, title, html: '<p class="soft center" style="margin-top:30vh">…</p>' });
const secHead = (t, n) => `<div class="sec"><span class="t">${esc(L3(t))}</span>${n ? `<span class="n">${esc(L3(n))}</span>` : ''}</div>`;
const small3 = (en, hi, mr, cls = 'm') => `<div class="${cls}" style="font-size:10.5px;font-weight:400">${esc(L3([en, hi, mr]))}</div>`;
const gitaRef = k => L3([`Gita ${k}`, `गीता ${k}`, `गीता ${k}`]);
const ring = (f, size, text) => `<svg viewBox="0 0 46 46" style="width:${size}px;height:${size}px;flex:none"><circle cx="23" cy="23" r="20" fill="none" stroke="var(--in)" stroke-width="4"/>
  ${f > 0 ? `<circle cx="23" cy="23" r="20" fill="none" stroke="var(--m)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${125.66 * Math.min(1, f)} 200" transform="rotate(-90 23 23)"/>` : ''}
  <text x="23" y="26.5" text-anchor="middle" font-size="10" fill="var(--ink)">${esc(text)}</text></svg>`;
const verseBox = (v, sa) => `<div style="background:var(--in);border-radius:14px;padding:12px;margin-top:12px;cursor:pointer" onclick="openVerse('${v.key}')">${small3(gitaRef(v.key), gitaRef(v.key), gitaRef(v.key))}
  ${sa ? `<div class="sa center mt4" style="font-size:17px;line-height:1.6;color:var(--sa)">${nl(v.sa)}</div>` : ''}<div class="mt4" style="font-size:14px;line-height:1.55">${esc(cap(meaning(v)))}</div></div>`;

// ------------------------------------------------------------------ Listen: the recorded meaning, with the sentence being read marked
const canOgg = (() => { try { return !!new Audio().canPlayType('audio/ogg; codecs="opus"'); } catch { return false; } })();
function sentences(text) {
  const out = []; let from = 0;
  const add = to => { let a = from, b = to; while (a < b && /\s/.test(text[a])) a++; while (b > a && /\s/.test(text[b - 1])) b--; if (a < b && /[\p{L}\p{N}]/u.test(text.slice(a, b))) out.push([a, b]); from = to; };
  for (const m of text.matchAll(/[.!?।॥]+[”"'’)]*(?=\s|$)|\n+/g)) add(m.index + m[0].length);
  add(text.length); return out;
}
const Say = {
  a: null, id: null, loading: false, starts: [], at: -1,
  entry(key) { const t = X.voice_times; return (t && t[lang] && t[lang][key]) || null; },
  has(key, text) { const e = canOgg && Say.entry(key); return !!e && e[0] === text.length; },
  toggle(id, key) { if (Say.id === id) return Say.stop(); Say.stop();
    const e = Say.entry(key), n = sentences(meaning(find(key))).length, a = new Audio(`/voice/v1/${lang}/${key}.ogg`);
    Object.assign(Say, { a, id, loading: true, at: -1, starts: e && e.length === n + 2 ? e.slice(2) : [] });
    a.onplaying = () => { if (Say.a === a) { Say.loading = false; Say.paint(); } };
    a.ontimeupdate = () => { if (Say.a !== a) return; const ms = a.currentTime * 1000 + 120; let i = -1; Say.starts.forEach((s, k) => { if (ms >= s) i = k; }); if (i !== Say.at) { Say.at = i; Say.paint(); } };
    a.onended = () => { if (Say.a === a) Say.stop(); };
    const fail = () => { if (Say.a === a) { Say.stop(); toast(L3(['Connect to the internet to listen', 'सुनने के लिए इंटरनेट से जुड़ें', 'ऐकण्यासाठी इंटरनेटशी जोडा'])); } };
    a.onerror = fail; const p = a.play(); if (p) p.catch(fail); Say.paint(); },
  stop() { const a = Say.a; Say.a = Say.id = null; Say.at = -1; Say.loading = false; if (a) { a.pause(); a.removeAttribute('src'); } Say.paint(); },
  paint() {
    $$('[data-say]').forEach(b => { const on = b.dataset.say === Say.id; b.classList.toggle('on', on);
      b.lastElementChild.textContent = on ? (Say.loading ? L3(['loading…', 'आ रहा है…', 'येत आहे…']) : L3(['stop', 'रोकें', 'थांबवा'])) : L3(['listen', 'सुनें', 'ऐका']); });
    $$('[data-spoken]').forEach(t => { const on = t.dataset.spoken === Say.id; [...t.children].forEach((s, i) => s.classList.toggle('saying', on && i === Say.at)); });
  },
};
/** After every draw: a recording whose button is gone stops; otherwise its marks are put back. */
window.afterRender = () => { if (Say.id && !$$('[data-say]').some(b => b.dataset.say === Say.id)) Say.stop(); else if (Say.id) Say.paint(); };
const listenPill = (id, v) => { lazy('voice_times'); return Say.has(v.key, meaning(v)) ? `<button class="pill say" data-say="${id}" onclick="event.stopPropagation();Say.toggle('${id}','${v.key}')"><span class="ic">${I.sound}</span><span>${esc(L3(['listen', 'सुनें', 'ऐका']))}</span></button>` : ''; };
function spokenText(id, v) { const t = meaning(v), out = []; let p = 0; for (const [a, b] of sentences(t)) { if (a > p) out.push(esc(t.slice(p, a))); out.push(`<span>${esc(t.slice(a, b))}</span>`); p = b; } return `<span data-spoken="${id}">${out.join('')}${esc(t.slice(p))}</span>`; }

// ------------------------------------------------------------------ under each shloka
function wordsCard(key, base) {
  const w = (lazy('words') || {})[key]; if (!w || !w.length) return '';
  return `<div class="card mt16">${small3('word by word', 'शब्दार्थ', 'शब्दार्थ')}<div class="mt8" style="font-size:${base - 1}px;line-height:1.75">${w.map(p => p[2] ? `<span class="sa" style="color:var(--sa)">${esc(p[2])}</span> <span class="soft">(${esc(p[3])})</span>: ${esc(p[1])}` : `<span class="soft">${esc(p[0])}</span>: ${esc(p[1])}`).join(' · ')}</div></div>`;
}
function purportCard(key, base) {
  const p = (lazy('purports') || {})[key]; if (!p) return '';
  const t = p[LI()] || p[0]; if (!t) return '';
  return `<div class="card mt16">${small3('purport', 'तात्पर्य', 'तात्पर्य')}<div class="mt8" style="font-size:${base}px;line-height:1.7">${nl(t)}</div></div>`;
}
const STAGES = [['student', 'विद्यार्थी', 'विद्यार्थी'], ['householder', 'गृहस्थ', 'गृहस्थ'], ['elder', 'वरिष्ठ', 'ज्येष्ठ']];
function setStage(i) { P.set('lifeStage', i); const y = scrollY; render(); scrollTo(0, y); }
function liveCard(key, base, open) {
  const parts = (lazy('live_shlokas') || {})[key]; if (!parts || parts.length !== 3) return '';
  const st = P.get('lifeStage', -1), p = parts[st];
  return `<div class="card" style="border-radius:20px"><div class="row"><div class="f1">${small3('live this shloka', 'इस श्लोक को जिएँ', 'हा श्लोक जगा')}</div>${open ? `<span class="soft" style="font-size:10px">${T(key)}</span>` : ''}</div>
    <div class="soft mt4" style="font-size:11px">${esc(L3(['which stage of life are you in?', 'आप जीवन के किस आश्रम में हैं?', 'तुम्ही जीवनाच्या कोणत्या आश्रमात आहात?']))}</div>
    <div class="row wrap gap6 mt8">${STAGES.map((s, i) => `<button class="pill ${i === st ? 'on' : ''}" onclick="setStage(${i})">${esc(L3(s))}</button>`).join('')}</div>
    ${p ? `<div class="mt12" style="font-size:${base}px;line-height:1.6">${esc(p[0][LI()])}</div>
      <div class="mt12" style="background:var(--in);border-radius:12px;padding:10px 12px">${small3('try this today', 'आज यह करें', 'आज हे करा')}<div class="mt4" style="font-size:${base - 1}px;line-height:1.55">${esc(p[1][LI()])}</div></div>` : ''}
    ${open ? `<div style="text-align:right;margin-top:10px"><a class="soft" style="font-size:11.5px" href="#/read/${key.replace('.', '/')}">${esc(L3(['open the shloka →', 'श्लोक खोलें →', 'श्लोक उघडा →']))}</a></div>` : ''}</div>`;
}
function liveToday(vodKey, a) {
  const d = lazy('live_shlokas'); if (!d) return '';
  const keys = Object.keys(d).sort(keyCmp), k = d[vodKey] ? vodKey : keys[(epochDay(a) * 7) % keys.length];
  return liveCard(k, 14, true);
}

// ------------------------------------------------------------------ which Gita is being read (the verse of the day, plans and title follow it)
const Choice = {
  get id() { const i = P.get('gitaChoice', 'bg'); return i === 'bg' || MORE[i] ? i : 'bg'; },
  /** The chosen Gita if it isn't the Bhagavad Gita and is loaded. */
  g() { const i = Choice.id; if (i === 'bg') return null; if (!XG[i]) { if (!Choice.busy) { Choice.busy = true; xLoad(i).then(render).catch(() => {}).finally(() => { Choice.busy = false; }); } return null; } return XG[i]; },
  ask(i) {
    const n = i === 'bg' ? ['Bhagavad Gita', 'भगवद्गीता', 'भगवद्गीता'] : MORE[i].title;
    const d = dialog(`<h3>${esc(L3([`Read the ${n[0]}?`, `${n[1]} पढ़ें?`, `${n[2]} वाचायची?`]))}</h3><p class="sm" style="line-height:1.6;margin:0">${esc(L3([`Your verse of the day, reading plans and the title on Today will follow the ${n[0]}. You can switch any time from the Gita tab.`, `आपका आज का श्लोक, पाठ योजनाएँ और आज वाले पृष्ठ का शीर्षक ${n[1]} के अनुसार होंगे। गीता टैब से कभी भी बदल सकते हैं।`, `तुमचा आजचा श्लोक, वाचन योजना आणि आजच्या पानाचे शीर्षक ${n[2]} प्रमाणे असतील. गीता टॅबमधून कधीही बदलू शकता.`]))}</p>
      <div class="acts"><button class="tbtn" data-x="no">${esc(L3(['not now', 'अभी नहीं', 'आत्ता नाही']))}</button><button class="tbtn" data-x="ok">${esc(L3([`read the ${n[0]}`, `${n[1]} पढ़ें`, `${n[2]} वाचा`]))}</button></div>`);
    d.querySelector('[data-x=no]').onclick = () => d.remove();
    d.querySelector('[data-x=ok]').onclick = () => { P.set('gitaChoice', i); d.remove(); render(); };
  },
};
function chooserRow() {
  const sel = Choice.id, all = [['bg', ['Bhagavad Gita', 'भगवद्गीता', 'भगवद्गीता'], G.v.length], ...Object.entries(MORE).map(([i, m]) => [i, m.title, m.verses])];
  return secHead(['Choose your Gita', 'अपनी गीता चुनें', 'तुमची गीता निवडा']) + `<div class="hscroll" style="gap:10px;padding-top:10px">${all.map(([i, t, n]) => `<button onclick="${i === sel ? '' : `Choice.ask('${i}')`}" style="position:relative;flex:none;width:124px;text-align:left;background:var(--cd);border-radius:22px;padding:12px;cursor:pointer;border:2px solid ${i === sel ? 'var(--ink)' : 'transparent'}">
    ${i === sel ? `<span class="sticker" style="right:10px;transform:none">${esc(L3(['reading', 'पढ़ रहे हैं', 'वाचत आहात']))}</span>` : ''}<div class="sa" style="font-size:16px;white-space:nowrap">${esc(t[1])}</div><div style="font-size:12px;line-height:1.35;margin-top:2px">${esc(L3(t))}</div><div class="soft mt4" style="font-size:9.5px">${esc(L3([`${n} verses`, `${n} श्लोक`, `${n} श्लोक`]))}</div></button>`).join('')}</div>`;
}
function otherVerseCard(g) {
  const v = xToday(g), c = g.chapters.find(x => x.n === v.c), t = xTake(v), k = xBm(g.id, v.c, v.v), open = `#/xch/${g.id}/${v.c}/${v.v}`;
  return `<div class="hero" onclick="go('${open}')" style="cursor:pointer"><div class="row s"><span class="m">✦</span><span class="f1 soft" style="font-size:11px">${T('Verse of the day')}</span>
      <span class="soft" style="font-size:10px;max-width:170px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">${esc(L3([`Ch ${v.c}`, `अध्याय ${v.c}`, `अध्याय ${v.c}`]))} · ${esc(c.t[LI()])}</span></div>
    <div class="num" style="font-size:56px;margin-top:2px">${T(xRef(g, v.c, v.v))}</div><div class="sa center mt8" style="font-size:19px;line-height:1.6;color:var(--sa)">${nl(v.sa)}</div>
    <div class="center mt12 num" style="font-size:20px;line-height:1.35">“${esc(v.m[LI()])}”</div>${t ? `<div class="take"><div class="l">${T('takeaway')}</div><div class="t" style="font-size:17px">${esc(t)}</div></div>` : ''}
    <div class="row mt16" style="justify-content:center;gap:8px" onclick="event.stopPropagation()">${btn('read', 'book', `go('${open}')`)}${btn('share', 'share', `xShare('${g.id}',${v.c},'${v.v}')`)}${btn(null, U.isBm(k) ? 'heartF' : 'heart', `U.toggleBm('${k}');render()`)}</div></div>`;
}
// Plans for the other Gitas: a chapter a day, half a chapter a day for long ones, five verses a day when there is only one chapter.
function otherPlans(g) {
  const t = g.title, n = g.chapters.length, mk = (days, sub) => ({ key: g.id + '_' + days.length, title: [`${t[0]} in ${days.length} days`, `${t[1]} ${days.length} दिनों में`, `${t[2]} ${days.length} दिवसांत`], sub, days });
  if (n === 1) { const c = g.chapters[0], d = []; for (let i = 0; i < c.verses.length; i += 5) d.push({ c: c.n, from: i + 1, to: Math.min(i + 5, c.verses.length), t: c.t }); return [mk(d, ['Five verses a day', 'प्रतिदिन पाँच श्लोक', 'रोज पाच श्लोक'])]; }
  const out = [mk(g.chapters.map(c => ({ c: c.n, from: 1, to: c.verses.length, t: c.t })), ['One chapter a day', 'प्रतिदिन एक अध्याय', 'रोज एक अध्याय'])];
  if (n >= 10) out.push(mk(g.chapters.flatMap(c => { const m = Math.ceil(c.verses.length / 2); return [{ c: c.n, from: 1, to: m, t: c.t }, { c: c.n, from: m + 1, to: c.verses.length, t: c.t }].filter(x => x.from <= x.to); }), ['Half a chapter a day', 'प्रतिदिन आधा अध्याय', 'रोज अर्धा अध्याय']));
  return out;
}
const oDone = k => P.get('oplan_' + k, []);
function oOpen(key, i, h) { const d = oDone(key); if (!d.includes(i)) P.set('oplan_' + key, [...d, i]); DayLog.mark(); go(h); }
function otherPlanCard(g, p) {
  const plans = otherPlans(g); p = p || plans.find(x => oDone(x.key).length) || plans[0];
  const done = oDone(p.key); let next = p.days.findIndex((_, i) => !done.includes(i)); if (next < 0) next = p.days.length - 1;
  return `<a href="#/oplan/${p.key}" class="card" style="display:block;padding:18px"><div class="m" style="font-size:9px;letter-spacing:.8px">${esc(L3(['READING PLAN', 'पाठ योजना', 'वाचन योजना']))}</div><div style="font-size:15px;margin-top:3px">${esc(L3(p.title))}</div>
    <div class="soft" style="font-size:11px;margin:2px 0 10px">${esc(L3([`Day ${next + 1}`, `दिन ${next + 1}`, `दिवस ${next + 1}`]))} · ${esc(L3(p.days[next].t))}</div>${progress(done.length / p.days.length)}</a>`;
}
Screens.oplan = key => {
  const id = String(key).split('_')[0]; if (!MORE[id]) return Screens.plans(); if (!XG[id]) return xWait(id);
  const p = otherPlans(XG[id]).find(x => x.key === key); if (!p) return Screens.plans();
  const done = oDone(key);
  return { tab: 'explore', title: esc(L3(p.title)), html: `<p class="sm soft">${esc(L3(p.sub))} · ${esc(L3([`${done.length} of ${p.days.length} done`, `${p.days.length} में से ${done.length} पूरे`, `${p.days.length} पैकी ${done.length} पूर्ण`]))}</p>${progress(done.length / p.days.length)}
    ${p.days.map((d, i) => `<div class="card row" style="cursor:pointer;padding:14px 16px;margin-top:10px" onclick="oOpen('${key}',${i},'#/xch/${id}/${d.c}/${XG[id].chapters.find(c => c.n === d.c).verses[d.from - 1].v}')"><span class="num" style="font-size:24px;width:36px">${i + 1}</span><div class="f1"><div style="font-size:14px;line-height:1.35">${esc(L3(d.t))}</div><div class="soft xs">${esc(L3([`verses ${d.from} to ${d.to}`, `श्लोक ${d.from} से ${d.to}`, `श्लोक ${d.from} ते ${d.to}`]))}</div></div>${done.includes(i) ? '<span class="m">✓</span>' : '<span>→</span>'}</div>`).join('')}` };
};

// ------------------------------------------------------------------ moods, and Sakha's answer to a feeling
const MOODS = [['anxiety', 'Overthinking', 'अति-चिंतन', 'अतिविचार'], ['sadness', 'Sad', 'उदास', 'उदास'], ['heartbreak', 'Heartbroken', 'हृदय टूटा', 'मन तुटलेले'], ['failure', 'Failed', 'असफल', 'अपयशी'], ['purpose', 'Lost', 'भटका हुआ', 'हरवलेले'], ['laziness', 'Lazy', 'आलसी', 'आळशी'],
  ['comparison', 'Comparing', 'तुलना में', 'तुलना करतोय'], ['decision', "Can't decide", 'दुविधा में', 'द्विधा'], ['work_stress', 'Work pressure', 'काम का दबाव', 'कामाचा ताण'], ['family', 'Family trouble', 'घर में कलह', 'घरात वाद'], ['guilt', 'Guilty', 'अपराध-बोध', 'अपराधी वाटते'], ['sleep', 'Sleepless', 'नींद नहीं आती', 'झोप येत नाही'],
  ['money', 'Money worries', 'पैसों की चिंता', 'पैशांची काळजी'], ['hurt', 'Hurt', 'आहत', 'दुखावलेले'], ['study', 'Exam stress', 'पढ़ाई का तनाव', 'अभ्यासाचा ताण'], ['self_worth', 'Not enough', 'कमतर', 'कमी लेखलेले'], ['helpless', 'Helpless', 'असहाय', 'असहाय्य'], ['rejected', 'Rejected', 'ठुकराया हुआ', 'नाकारलेले'],
  ['loneliness_god', 'Far from God', 'भगवान से दूर', 'देवापासून दूर'], ['longing', 'Missing someone', 'किसी का स्मरण', 'कुणाची आठवण'], ['patience', 'Impatient', 'अधीर', 'अधीर'], ['change', 'Uncertain', 'अनिश्चित', 'अनिश्चित'], ['desire', 'Craving', 'लालसा', 'लालसा'], ['ego', 'Proud', 'अहंकार', 'अहंकार'],
  ['relationship', 'Relationship trouble', 'रिश्ते में तनाव', 'नात्यात ताण'], ['death_fear', 'Afraid of death', 'मृत्यु का भय', 'मृत्यूची भीती'], ['stress_tension', 'Stressed', 'तनाव में', 'तणावात'], ['people_trouble', 'Fed up with people', 'लोगों से त्रस्त', 'लोकांचा त्रास'], ['competition', 'Racing others', 'होड़ में', 'स्पर्धेत'], ['lost_everything', 'Lost everything', 'सब कुछ खो दिया', 'सगळं गमावलं'],
  ['no_devotion_feeling', 'Dry inside', 'भीतर से सूखा', 'आतून कोरडे'], ['real_happiness', 'Unfulfilled', 'अतृप्त', 'अतृप्त'], ['who_am_i', 'Searching', 'खोज में', 'शोधात'], ['time_left', 'Short of time', 'समय कम है', 'वेळ कमी आहे'], ['too_late', 'Too late', 'बहुत देर हो गई', 'खूप उशीर झाला'], ['faith_test', 'Doubting', 'संदेह में', 'शंकेत'],
  ['duty_conflict', 'Torn', 'उलझन में', 'गोंधळलेले'], ['gratitude', 'Thankful', 'कृतज्ञ', 'कृतज्ञ'], ['health', 'Unwell', 'अस्वस्थ', 'आजारी'], ['bad_company', 'Wrong company', 'कुसंगति में', 'चुकीच्या संगतीत'], ['meditation', 'Want stillness', 'शांति चाहिए', 'शांतता हवी'], ['spiritual_pride', 'Holier than others', 'धार्मिक अहंकार', 'धार्मिक अहंकार']];
const TOPIC_GUIDE = ['peace', 'fear', 'duty_conflict', 'anger', 'mind', 'gratitude', 'grief', 'anxiety', 'learn_everywhere', 'overwhelmed', 'criticised', 'joy_steady'];
const moodAll = () => [...Topics().map((t, i) => ({ id: 't' + i, guide: TOPIC_GUIDE[i] || 'peace', word: capTr(t.feeling.toLowerCase()), refs: t.refs })), ...MOODS.map(m => ({ id: m[0], guide: m[0], word: m[1 + LI()], refs: [] }))];
function moodDeck(a) { const all = moodAll(), s = floorMod(epochDay(a) * 14, all.length); return KRandom.shuffled(Array.from({ length: 14 }, (_, i) => all[(s + i) % all.length]), KRandom.ofLong(epochDay(a))); }
// nearby verses for each group of feelings, so a feeling chosen again on another day brings another verse
const NEED = [
  ['peace mind anxiety sleep stress_tension overwhelmed patience meditation health work_stress', '2.14 2.15 2.38 2.45 2.48 2.56 2.57 2.65 2.66 2.70 2.71 5.12 5.20 5.26 5.27 5.29 6.7 6.10 6.12 6.15 6.19 6.25 6.26 6.28 6.34 6.35 12.12 12.15 12.17 12.19 18.51 18.53 18.57 14.22 14.23 4.39 8.8 8.12 18.62'],
  ['fear failure helpless too_late change job_loss stage_fear lost_everything gajendra new_start study guilt money', '2.3 2.33 2.36 2.37 2.40 4.7 4.8 4.10 4.36 4.42 6.5 6.23 6.36 6.38 6.40 6.41 6.43 6.45 7.14 8.7 9.22 9.30 9.31 11.25 11.31 11.33 11.34 16.1 16.5 18.14 18.58 18.66 18.78'],
  ['grief sadness heartbreak longing death_fear suffering_meaning kunti_troubles rejected bharata_attachment', '2.12 2.13 2.16 2.17 2.20 2.22 2.23 2.24 2.25 2.27 2.28 2.30 5.29 7.7 7.26 8.5 8.16 8.20 9.7 9.17 9.18 10.20 11.32 13.28 13.32 15.7 18.64'],
  ['anger hurt family relationship people_trouble betrayal forgive criticised pingala_expectations jealousy children_worry ageing_parents prahlada_family religion_argument', '2.62 2.63 3.29 3.34 3.37 4.21 5.7 5.18 5.19 5.23 6.9 6.29 6.32 10.34 11.42 11.44 12.13 12.18 13.29 14.24 16.2 16.3 16.4 16.18 17.15 17.16 18.20'],
  ['desire phone_addiction bad_company real_happiness', '2.44 2.55 2.58 2.59 2.60 2.61 2.64 2.67 2.68 3.38 3.39 3.40 3.41 3.43 5.21 5.22 5.24 6.8 7.11 14.12 15.2 15.3 16.12 16.13 16.21 16.22 18.37 18.38'],
  ['duty_conflict laziness procrastination decision competition stuck_routine time_left rantideva purpose', '2.31 2.41 2.47 2.49 2.50 3.7 3.8 3.9 3.19 3.20 3.21 3.25 3.30 3.33 3.35 4.17 4.18 4.19 4.20 5.10 5.11 12.11 14.8 14.13 17.11 18.5 18.6 18.7 18.8 18.9 18.10 18.11 18.13 18.23 18.26 18.28 18.30 18.45 18.46 18.47 18.48 18.56'],
  ['who_am_i ego self_worth comparison approval spiritual_pride human_life learn_everywhere', '2.29 2.52 2.53 3.2 3.17 3.18 4.40 4.41 6.6 7.10 13.2 13.7 13.23 13.33 14.5 14.9 15.15 16.14 16.15 17.3 18.16 18.59 18.63'],
  ['loneliness_god faith_test no_devotion_feeling gratitude bhakti_how humble_gift joy_steady proof_god spiritual_young', '6.30 6.31 6.47 7.1 7.8 7.16 7.17 7.19 7.21 8.14 9.14 9.26 9.27 9.29 9.32 9.33 9.34 10.8 10.9 10.10 10.11 10.18 10.41 11.54 11.55 12.2 12.6 12.7 12.8 12.9 12.10 12.14 12.20 18.54 18.55 18.65 18.70 18.71 18.76 18.77'],
].map(([g, r]) => ({ g: g.split(' '), r: r.split(' ') }));
/** The first of [list] not shown in the last year; remembers it. */
function fresh(kind, list, day) { const seen = P.get('seen_' + kind, {}); for (const k in seen) if (day - seen[k] > 365) delete seen[k]; const got = list.find(x => seen[x] == null); if (got == null) return null; seen[got] = day; P.set('seen_' + kind, seen); return got; }
function feelingFor(m) {
  const g = GUIDE.find(x => x.id === m.guide); if (!g) return null;
  const today = dstr(todayA()), day = epochDay(todayA()), picks = P.get('feelPicks', {}); let p = picks[m.id];
  if (!p || p.d !== today) {
    const r = KRandom.ofLong(day), own = [...new Set([...m.refs, ...g.refs])].filter(find), near = KRandom.shuffled((NEED.find(n => n.g.includes(m.guide)) || NEED[0]).r, r);
    const v = fresh('verse', [...own, ...near, ...KRandom.shuffled(G.quotable.map(x => x.key), r)].filter(find), day) || own[0];
    p = { d: today, v, own: fresh('step', [m.guide], day) != null };
    for (const k in picks) if (picks[k].d !== today) delete picks[k]; picks[m.id] = p; P.set('feelPicks', picks);
  }
  const v = find(p.v); return v && { g: g.g, v: v.key, p: p.own ? g.p : v.take || g.p };
}
async function sayFeeling(id) {
  const m = moodAll().find(x => x.id === id); if (!m) return;
  try { await loadAI(); } catch { return toast(L3(['Please try again when you are online', 'ऑनलाइन होने पर फिर प्रयास करें', 'ऑनलाइन असताना पुन्हा प्रयत्न करा'])); }
  const f = feelingFor(m), q = L3([`My mind today: ${m.word}`, `आज मन का भाव: ${m.word}`, `आज मनाची भावना: ${m.word}`]);
  if (f && !(chat.length && chat[chat.length - 1].q === q)) { chat.push({ q, feel: f, live: { answer: `${f.g[LI()]}\n\n${gitaRef(f.v)}: ${meaning(find(f.v))}\n\n${f.p[LI()]}`, sources: [] } }); saveChat(); }
  go('#/ai'); if (location.hash === '#/ai') render();
}
const savedStep = () => P.get('smallStep', null);
function takeStep(i) { const f = chat[i].feel, s = savedStep(), t = dstr(todayA()); if (s && s.d === t && s.v === f.v) P.del('smallStep'); else P.set('smallStep', { d: t, t: f.p, v: f.v }); const y = scrollY; render(); setTimeout(() => scrollTo(0, y), 40); }
function feelBubble(m, i) {
  const f = m.feel, v = find(f.v), s = savedStep(), took = s && s.d === dstr(todayA()) && s.v === f.v;
  return `<div class="bubble-ai"><div class="soft" style="font-size:10px">${esc(L3(['sakha', 'सखा', 'सखा']))}</div><div class="mt4" style="font-size:14.5px;line-height:1.6">${esc(f.g[LI()])}</div>${v ? verseBox(v, true) : ''}
    <div class="mt12">${small3('one small step', 'एक छोटा क़दम', 'एक छोटे पाऊल')}</div><div class="mt4" style="font-size:14px;line-height:1.55">${esc(f.p[LI()])}</div>
    <button class="pill mt12 ${took ? 'on' : ''}" onclick="takeStep(${i})">${esc(took ? L3(["I'll try it ✓", 'आज करके देखेंगे ✓', 'आज करून बघू ✓']) : L3(["I'll try it today", 'आज करके देखेंगे', 'आज करून बघू']))}</button></div>`;
}
let stepSaid = 0;
function answerStep(yes) { const s = savedStep(); if (yes) P.del('smallStep'); else if (s) P.set('smallStep', { ...s, d: dstr(todayA()) }); stepSaid = yes ? 1 : 2; render(); }
function stepLine(a) {
  const s = savedStep(), due = s && s.d === dstr(addD(a, -1)); if (!due && !stepSaid) return '';
  const box = h => `<div class="card" style="border-radius:16px;padding:10px 14px">${h}</div>`;
  if (!due) return box(`<div style="font-size:13.5px;line-height:1.5">${esc(stepSaid === 1 ? L3(['Well done. No sincere effort is ever wasted.', 'बहुत अच्छा। सच्चा प्रयास कभी व्यर्थ नहीं जाता।', 'छान. प्रामाणिक प्रयत्न कधीच वाया जात नाही.']) : L3(["That's all right. It is there for you today.", 'कोई बात नहीं। आज फिर अवसर है।', 'हरकत नाही. आज पुन्हा संधी आहे.']))}</div>`);
  return box(`${small3("yesterday's step: did you try it?", 'कल का क़दम: क्या आपने करके देखा?', 'कालचे पाऊल: करून पाहिले का?')}<div class="mt4" style="font-size:13.5px;line-height:1.5">${esc(s.t[LI()])}</div>
    <div class="row mt8 gap8"><button class="pill" onclick="answerStep(true)">${esc(L3(['Yes', 'हाँ', 'हो']))}</button><button class="pill" onclick="answerStep(false)">${esc(L3(['Not yet', 'अभी नहीं', 'अजून नाही']))}</button></div>`);
}
function moodRow(a) {
  const f = festivals(true).find(x => epochDay(x.date) >= epochDay(a)), n = f ? daysBetween(a, f.date) : 99, name = f && f.name[LI()];
  const line = n === 0 ? L3([`Today is ${name}. `, `आज ${name} है। `, `आज ${name} आहे. `]) + (f.eka ? tr(f.gist[0]) : f.gist[LI()]) : n === 1 ? L3([`${name} is tomorrow.`, `कल ${name} है।`, `उद्या ${name} आहे.`]) : n <= 7 ? L3([`${name} is in ${n} days.`, `${name} ${n} दिन में है।`, `${name} ${n} दिवसांनी आहे.`]) : '';
  return `<div style="font-size:17px;margin:16px 2px 0">${T("How's your mind today?")}</div>${line ? `<div class="soft" style="font-size:11px;margin:2px 2px 0">${esc(line)}</div>` : ''}
    <div class="hscroll mt8">${moodDeck(a).map(m => `<button class="pill" style="background:var(--cd)" onclick="sayFeeling('${m.id}')">${esc(m.word)}</button>`).join('')}</div>`;
}
/** Asks once per visit, only on Today and not on a first visit; can be switched off here or in Settings. */
function moodGate() {
  if (EMBED || !P.get('moodGate', true) || U.list('checkins').length < 2 || !/^#?\/?(today)?$/.test(location.hash)) return;
  try { if (sessionStorage.getItem('ss.moodAsked')) return; sessionStorage.setItem('ss.moodAsked', '1'); } catch { return; }
  const d = dialog(''), box = d.firstElementChild; let more = false;
  const draw = () => {
    box.innerHTML = `<div class="sa center m" style="font-size:14px">॥ जय श्री कृष्ण ॥</div><div class="center mt8" style="font-size:19px;line-height:1.35">${esc(L3(["How's your mind right now?", 'अभी आपका मन कैसा है?', 'आत्ता तुमचे मन कसे आहे?']))}</div>
      <div class="soft center mt4" style="font-size:12px;line-height:1.5">${esc(L3(['Pick one and Krishna has a shloka for you.', 'एक चुनें, श्रीकृष्ण के पास आपके लिए एक श्लोक है।', 'एक निवडा, श्रीकृष्णांकडे तुमच्यासाठी एक श्लोक आहे.']))}</div>
      <div class="row wrap gap8 mt16" style="justify-content:center">${moodAll().slice(0, more ? 99 : Topics().length).map(m => `<button class="pill" data-m="${m.id}">${esc(m.word)}</button>`).join('')}<button class="pill" data-x="more" style="background:transparent;border-color:transparent">${esc(more ? L3(['fewer', 'कम', 'कमी']) : L3(['more feelings +', 'और भाव +', 'आणखी भावना +']))}</button></div>
      <div class="row mt16" style="justify-content:space-between"><button class="tbtn soft" data-x="off" style="font-size:11px">${esc(L3(["don't ask when I open", 'खोलने पर न पूछें', 'उघडल्यावर विचारू नका']))}</button><button class="tbtn" data-x="no">${esc(L3(['not now', 'अभी नहीं', 'आत्ता नाही']))}</button></div>`;
  };
  draw();
  box.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.m) { d.remove(); sayFeeling(b.dataset.m); } else if (b.dataset.x === 'more') { more = !more; draw(); } else { if (b.dataset.x === 'off') P.set('moodGate', false); d.remove(); } };
}

// ------------------------------------------------------------------ the 7-day journey
const J_FIRST = [
  [['Begin by asking', 'पूछने से आरंभ', 'विचारण्यापासून सुरुवात'], '2.7', ['What would you like Krishna to help you with this week?', 'इस सप्ताह आप श्रीकृष्ण से किस बात में सहायता चाहते हैं?', 'या आठवड्यात तुम्हाला श्रीकृष्णाची कशात मदत हवी आहे?']],
  [['You are more than the body', 'आप शरीर से बढ़कर हैं', 'तुम्ही शरीरापेक्षा मोठे आहात'], '2.20', ['What in you has stayed the same since childhood?', 'बचपन से आज तक आपके भीतर क्या नहीं बदला?', 'लहानपणापासून आजपर्यंत तुमच्यात काय बदलले नाही?']],
  [['Let feelings pass', 'भावों को गुज़रने दें', 'भावनांना जाऊ द्या'], '2.14', ['Which feeling came and went today?', 'आज कौन-सा भाव आया और चला गया?', 'आज कोणती भावना आली आणि गेली?']],
  [['Do your work, let go of the result', 'कर्म करें, फल छोड़ें', 'कर्म करा, फळ सोडा'], '2.47', ['Which result are you holding too tightly?', 'किस फल को आप बहुत कसकर पकड़े हैं?', 'कोणते फळ तुम्ही फार घट्ट धरून ठेवले आहे?']],
  [['Make a friend of your mind', 'मन को मित्र बनाएँ', 'मनाला मित्र बनवा'], '6.5', ['How would you speak to a friend who felt as you do today?', 'जो मित्र आज आपकी तरह महसूस करे, उससे आप कैसे बोलेंगे?', 'आज तुमच्यासारखे वाटणाऱ्या मित्राशी तुम्ही कसे बोलाल?']],
  [['Love makes it enough', 'प्रेम हो तो इतना ही बहुत है', 'प्रेम असेल तर एवढेच पुरे'], '9.26', ['What small thing can you offer with love today?', 'आज प्रेम से कौन-सी छोटी चीज़ अर्पण कर सकते हैं?', 'आज प्रेमाने कोणती छोटी गोष्ट अर्पण करू शकता?']],
  [['Take refuge', 'शरण में आएँ', 'शरण या'], '18.66', ['What can you hand over to Krishna tonight?', 'आज रात श्रीकृष्ण को क्या सौंप सकते हैं?', 'आज रात्री श्रीकृष्णाला काय सोपवू शकता?']]];
const J_ASK = [['Where did this verse meet your life today?', 'आज यह श्लोक आपके जीवन में कहाँ मिला?', 'आज हा श्लोक तुमच्या आयुष्यात कुठे भेटला?'], ['What is one thing it asks you to do?', 'यह आपसे कौन-सा एक काम करने को कहता है?', 'तो तुम्हाला कोणती एक गोष्ट करायला सांगतो?'], ['What does it ask you to let go of?', 'यह क्या छोड़ने को कहता है?', 'तो काय सोडायला सांगतो?'], ['Who around you needs this verse?', 'आपके आस-पास किसे इस श्लोक की ज़रूरत है?', 'तुमच्या आसपास कुणाला या श्लोकाची गरज आहे?'], ['Which word in it stays with you?', 'इसका कौन-सा शब्द आपके साथ रह जाता है?', 'यातला कोणता शब्द तुमच्यासोबत राहतो?'], ['When is this hardest for you?', 'यह आपके लिए कब सबसे कठिन होता है?', 'हे तुमच्यासाठी कधी सगळ्यात कठीण असते?'], ['How will you remember it next week?', 'अगले सप्ताह इसे कैसे याद रखेंगे?', 'पुढच्या आठवड्यात हे कसे लक्षात ठेवाल?']];
const Journey = {
  get s() { return P.get('journey', { n: 0, done: 0, last: -1 }); }, set s(v) { P.set('journey', v); },
  days(n) { if (n <= 0) return J_FIRST; const pool = G.quotable.filter(v => !J_FIRST.some(d => d[1] === v.key)), from = ((n - 1) * 7) % (pool.length - pool.length % 7); return pool.slice(from, from + 7).map((v, i) => [v.take || ['', '', ''], v.key, J_ASK[i]]); },
  today() { const s = Journey.s; return s.done > 0 && s.last === epochDay(todayA()); },
  mark() { const s = Journey.s; if (!Journey.today() && s.done < 7) { Journey.s = { ...s, done: s.done + 1, last: epochDay(todayA()) }; DayLog.mark(); } jOpen = null; render(); scrollTo(0, 0); },
  next() { Journey.s = { n: Journey.s.n + 1, done: 0, last: -1 }; jOpen = null; render(); scrollTo(0, 0); },
};
const jTitle = () => L3(['7-day Gita journey', '7 दिन की गीता यात्रा', '7 दिवसांची गीता यात्रा']);
function journeyCard() {
  const s = Journey.s, t = Journey.today(), fin = s.done >= 7, d = Journey.days(s.n)[t ? s.done - 1 : Math.min(s.done, 6)];
  return `<a href="#/journey" class="card row" style="border-radius:20px"><div class="f1"><div class="m" style="font-size:10.5px">${esc(jTitle())}</div><div style="font-size:15px;line-height:1.4;margin-top:4px">${esc(fin ? L3(['Journey complete', 'यात्रा पूरी हुई', 'यात्रा पूर्ण झाली']) : d[0][LI()])}</div>
    <div class="soft mt4" style="font-size:11px">${esc(fin ? L3(['start a new one →', 'नई यात्रा शुरू करें →', 'नवी यात्रा सुरू करा →']) : t ? L3(['done for today ✓', 'आज का हो गया ✓', 'आजचे झाले ✓']) : L3([`day ${s.done + 1} · about 3 minutes →`, `दिन ${s.done + 1} · लगभग 3 मिनट →`, `दिवस ${s.done + 1} · सुमारे 3 मिनिटे →`]))}</div></div>${ring(s.done / 7, 46, `${s.done}/7`)}</a>`;
}
let jOpen = null;
Screens.journey = () => {
  const s = Journey.s, t = Journey.today(), cur = t || s.done >= 7 ? s.done - 1 : s.done, o = jOpen == null || jOpen > cur ? cur : jOpen, d = Journey.days(s.n)[o], v = find(d[1]), tk = takeaway(v);
  return { tab: 'today', title: esc(jTitle()), html: `<div class="hscroll" style="align-items:center">${ring(s.done / 7, 46, `${s.done}/7`)}${Array.from({ length: cur + 1 }, (_, i) => `<button class="pill ${i === o ? 'on' : ''}" onclick="jOpen=${i};render()">${esc(L3([`day ${i + 1}`, `दिन ${i + 1}`, `दिवस ${i + 1}`]))}${i < s.done ? ' ✓' : ''}</button>`).join('')}</div>
    <div class="card"><div style="font-size:18px;line-height:1.4">${esc(d[0][LI()])}</div>${verseBox(v, true)}
      ${s.n === 0 && tk ? `<div class="mt16">${small3('carry this today', 'आज यह साथ रखें', 'आज हे सोबत ठेवा')}</div><div class="mt4" style="font-size:15px;line-height:1.55">${esc(tk)}</div>` : ''}
      <div class="mt16">${small3('sit with this for a minute', 'एक मिनट इस पर सोचें', 'एक मिनिट यावर विचार करा')}</div><div class="mt4" style="font-size:15px;line-height:1.55">${esc(d[2][LI()])}</div>
      ${o === s.done && !t ? `<button class="pill on mt16" onclick="Journey.mark()">${esc(L3(['done for today', 'आज का हो गया', 'आजचे झाले']))}</button>` : ''}</div>
    ${s.done >= 7 ? `<div class="mt16" style="font-size:15px;line-height:1.55">${esc(L3(['You walked all seven days. The next journey has seven new verses.', 'आपने सातों दिन पूरे किए। अगली यात्रा में सात नए श्लोक हैं।', 'तुम्ही सातही दिवस पूर्ण केले. पुढच्या यात्रेत सात नवे श्लोक आहेत.']))}</div><button class="pill on mt12" onclick="Journey.next()">${esc(L3(['start a new journey', 'नई यात्रा शुरू करें', 'नवी यात्रा सुरू करा']))}</button>`
      : t ? `<p class="sm soft">${esc(L3([`Day ${s.done + 1} opens tomorrow.`, `दिन ${s.done + 1} कल खुलेगा।`, `दिवस ${s.done + 1} उद्या उघडेल.`]))}</p>` : ''}` };
};

// ------------------------------------------------------------------ the daily dilemma
const dilemmaToday = () => { const d = lazy('dilemmas'); return d && d[floorMod(epochDay(todayA()), d.length)]; };
const dilemmaPick = () => { const p = P.get('dilemma', null); return p && p.d === dstr(todayA()) ? p.i : -1; };
function dilemmaCard() {
  const d = dilemmaToday(); if (!d) return '';
  return `<a href="#/dilemma" class="card" style="display:block">${small3("today's dilemma", 'आज की दुविधा', 'आजचा पेच')}<div class="mt4" style="font-size:15px;line-height:1.5">${esc(d.q[LI()])}</div>
    <div class="soft mt8" style="font-size:11px">${esc(dilemmaPick() >= 0 ? L3(['answered ✓ · a new one tomorrow', 'उत्तर दे दिया ✓ · कल नई', 'उत्तर दिले ✓ · उद्या नवा']) : L3(['what would you do? →', 'आप क्या करेंगे? →', 'तुम्ही काय कराल? →']))}</div></a>`;
}
function askSakha(q) { chatSend(q); go('#/ai'); }
Screens.dilemma = () => {
  const title = esc(L3(["Today's dilemma", 'आज की दुविधा', 'आजचा पेच'])), d = dilemmaToday(); if (!d) return waiting('explore', title);
  const p = dilemmaPick(), v = find(d.r), t = v && takeaway(v);
  return { tab: 'explore', title, html: `<div style="font-size:18px;line-height:1.5;margin:4px 2px 0">${esc(d.q[LI()])}</div>
    ${[d.a, d.c].map((o, i) => `<button class="card" style="display:block;width:100%;text-align:left;cursor:pointer;font-size:15px;line-height:1.5;border:1.5px solid ${p === i ? 'var(--ink)' : 'transparent'}" onclick="if(dilemmaPick()<0){P.set('dilemma',{d:dstr(todayA()),i:${i}});DayLog.mark();render()}">${esc(o[LI()])}${p === i ? `<div class="m mt8" style="font-size:11px">${esc(L3(['your choice', 'आपका चुनाव', 'तुमची निवड']))}</div>` : ''}</button>`).join('')}
    ${p >= 0 ? `<div class="card"><div class="soft" style="font-size:14px;line-height:1.5">${esc(p === d.b ? L3(['Your choice is close to what the Gita teaches.', 'आपका चुनाव गीता की सीख के निकट है।', 'तुमची निवड गीतेच्या शिकवणीच्या जवळ आहे.']) : L3(['Many of us would do the same. The Gita points to the other way.', 'हममें से कई यही करते। गीता दूसरी राह दिखाती है।', 'आपल्यापैकी अनेक जण हेच करतील. गीता दुसरी वाट दाखवते.']))}</div>${v ? verseBox(v) : ''}${t ? `<div class="mt12" style="font-size:15px;line-height:1.5">${esc(t)}</div>` : ''}
      <div class="row wrap gap8 mt12"><button class="pill" onclick="openVerse('${d.r}')">${esc(L3(['read the verse', 'श्लोक पढ़ें', 'श्लोक वाचा']))}</button><button class="pill" onclick="askSakha(dilemmaToday().q[LI()])">${esc(L3(['talk to Sakha', 'सखा से बात करें', 'सखाशी बोला']))}</button></div></div>
      <p class="sm soft">${esc(L3(['A new dilemma comes tomorrow.', 'कल एक नई दुविधा आएगी।', 'उद्या नवा पेच येईल.']))}</p>` : ''}` };
};

// ------------------------------------------------------------------ life questions, answered from the Gita
const qaToday = () => { const d = lazy('life_qa'); return d && (epochDay(todayA()) * 5) % d.items.length; };
function lifeQaCard() {
  const i = qaToday(); if (i == null) return ''; const n = X.life_qa.items.length;
  return `<a href="#/lifeqa" class="card" style="display:block"><div class="m" style="font-size:10px;letter-spacing:.5px">${esc(L3(['QUESTIONS AND ANSWERS', 'प्रश्न और उत्तर', 'प्रश्न आणि उत्तरे']))}</div><div style="font-size:17px;line-height:1.4;margin-top:6px">${esc(X.life_qa.items[i].q[LI()])}</div>
    <div class="soft mt8" style="font-size:11px">${esc(L3([`${n} life questions, answered from the Gita →`, `जीवन के ${n} प्रश्न, गीता से उत्तर →`, `आयुष्यातले ${n} प्रश्न, गीतेतून उत्तरे →`]))}</div></a>`;
}
let qaTopic = '', qaOpen = null;
Screens.lifeqa = () => {
  const title = esc(L3(['Questions and answers', 'प्रश्न और उत्तर', 'प्रश्न आणि उत्तरे'])), d = lazy('life_qa'); if (!d) return waiting('explore', title);
  const t = qaToday(); if (qaOpen == null) qaOpen = t;
  const shown = d.items.map((x, i) => [x, i]).filter(([x]) => !qaTopic || x.t === qaTopic).sort((a, b) => (b[1] === t) - (a[1] === t));
  return { tab: 'explore', title, html: `<div class="hscroll"><button class="pill ${qaTopic ? '' : 'on'}" onclick="qaTopic='';render()">${esc(L3(['All', 'सभी', 'सर्व']))}</button>${Object.entries(d.topics).map(([k, n]) => `<button class="pill ${qaTopic === k ? 'on' : ''}" onclick="qaTopic='${k}';render()">${esc(n[LI()])}</button>`).join('')}</div>
    ${shown.map(([x, i]) => `<div class="card" style="margin-top:10px"><button onclick="qaOpen=${qaOpen === i ? -1 : i};render()" aria-expanded="${qaOpen === i}" style="display:block;width:100%;text-align:left;background:none;border:0;padding:0;cursor:pointer;font-size:15px;line-height:1.45">${esc(x.q[LI()])}</button>
      ${qaOpen === i ? `<div class="mt12" style="font-size:14px;line-height:1.65">${esc(x.a[LI()])}</div><div class="mt12" style="background:var(--in);border-radius:12px;padding:12px">${small3('try this today', 'आज यह करें', 'आज हे करा')}<div class="mt4" style="font-size:12.5px;line-height:1.55">${esc(x.p[LI()])}</div></div>
        <div class="row wrap gap8 mt12">${x.r.map(r => `<button class="pill" style="font-size:11px" onclick="openVerse('${r}')">${esc(gitaRef(r))}</button>`).join('')}<button class="pill" style="font-size:11px" onclick="askSakha(X.life_qa.items[${i}].q[LI()])">${esc(L3(['ask Sakha', 'सखा से पूछें', 'सखाला विचारा']))}</button></div>` : ''}</div>`).join('')}
    <p class="note">${esc(L3(['Written by Selfsutras from the Bhagavad Gita. For health, legal or money matters, please also ask a qualified person.', 'भगवद्गीता के आधार पर सेल्फसूत्रास द्वारा लिखित। स्वास्थ्य, कानून या धन के विषय में योग्य व्यक्ति से भी पूछें।', 'भगवद्गीतेच्या आधारे सेल्फसूत्रासने लिहिलेले. आरोग्य, कायदा किंवा पैशाच्या बाबतीत तज्ज्ञ व्यक्तीलाही विचारा.']))}</p>` };
};

// ------------------------------------------------------------------ learn the shlokas by heart
const MEM = ['2.47', '2.20', '2.14', '2.62', '2.63', '3.21', '3.35', '4.7', '4.8', '6.5', '9.22', '9.26', '12.13', '15.7', '18.65', '18.66'];
const Mem = {
  keys() { const g = Choice.g(); if (!g) return MEM; const per = Math.max(1, Math.floor(30 / g.chapters.length)); return g.chapters.flatMap(c => c.verses.slice(0, per).map(v => xBm(g.id, c.n, v.v))).slice(0, 50); },
  v(k) { if (!k.startsWith('og:')) { const v = find(k); return v && { sa: v.sa, tr: v.tr, m: meaning(v), label: gitaRef(k) }; } const o = xResolve(k); return o && { sa: o.v.sa, tr: o.v.tr, m: o.v.m[LI()], label: `${o.g.title[LI()]} ${xRef(o.g, o.c.n, o.v.v)}` }; },
  lines(v) { return v.sa.split('\n').filter(l => l.trim() && !l.includes('उवाच')).map(l => l.replace(/[।॥|0-9०-९.,]/g, ' ').split(/\s+/).filter(Boolean)); },
  words(v) { return Mem.lines(v).flat(); },
  has(w, k) { return P.get('mem_' + w, []).includes(k); },
  mark(w, k) { const l = P.get('mem_' + w, []); if (!l.includes(k)) { P.set('mem_' + w, [...l, k]); DayLog.mark(); } },
  learnt() { return Mem.keys().filter(k => Mem.has('mastered', k)).length; },
  norm(s) { return s.replace(/[\s।॥|ंँः्ऽ\u200c\u200d.,!?]/g, '').replace(/ण/g, 'न').replace(/[षश]/g, 'स').replace(/ॠ/g, 'ऋ').replace(/व/g, 'ब').replace(/ा/g, '').replace(/ी/g, 'ि').replace(/ू/g, 'ु').replace(/ै/g, 'े').replace(/ौ/g, 'ो'); },
  common(a, b) { let best = 0; const p = new Array(b.length + 1).fill(0); for (let i = 0; i < a.length; i++) { let d = 0; for (let j = 0; j < b.length; j++) { const t = p[j + 1]; p[j + 1] = a[i] === b[j] ? d + 1 : 0; best = Math.max(best, p[j + 1]); d = t; } } return best; },
  /** Which words of the shloka were heard. Loose on purpose: a Hindi listener never spells Sanskrit exactly. */
  check(v, heard) { const h = Mem.norm(heard); return Mem.words(v).map(w => { const n = Mem.norm(w); return !n || Mem.common(n, h) >= Math.max(2, Math.round(n.length * .6)); }); },
};
let M = null;
Screens.memorise = key => {
  const title = esc(L3(['Learn the shlokas', 'श्लोक सीखें', 'श्लोक शिका']));
  if (Choice.id !== 'bg' && !Choice.g()) return waiting('me', title);
  const keys = Mem.keys();
  if (!key) {
    const n = Mem.learnt();
    return { tab: 'me', title, html: `<div class="m" style="font-size:14px">${esc(L3([`✦ ${n} of ${keys.length} shlokas mastered`, `✦ ${keys.length} में से ${n} श्लोक कंठस्थ`, `✦ ${keys.length} पैकी ${n} श्लोक पाठ`]))}</div><p class="sm soft" style="margin:4px 0 0">${esc(L3(['Read it, fill in the missing words, then say it aloud.', 'पढ़ें, छूटे शब्द भरें, फिर बोलकर सुनाएँ।', 'वाचा, राहिलेले शब्द भरा, मग मोठ्याने म्हणा.']))}</p>
      ${keys.map(k => { const v = Mem.v(k); return v ? `<a href="#/memorise/${encodeURIComponent(k)}" class="card row" style="border-radius:18px;padding:14px;margin-top:10px"><div class="f1"><div class="m" style="font-size:10px">${esc(v.label)}</div><div class="sa mt4" style="font-size:16px;line-height:1.5">${esc((Mem.lines(v)[0] || []).join(' '))}</div></div>${Mem.has('mastered', k) ? '<span class="m">✦</span>' : ''}${Mem.has('spoken', k) ? `<span class="ic m">${I.mic}</span>` : ''}</a>` : ''; }).join('')}` };
  }
  const v = Mem.v(key); if (!v) return Screens.memorise();
  const words = Mem.words(v);
  if (!M || M.key !== key) { const r = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]); M = { key, step: 0, blanks: r([...words.keys()].filter(i => words[i].length >= 3)).slice(0, 3), r, opts: null, heard: null, wrong: null }; }
  const s = M.step, fill = s >= 1 && s <= 3; let i = -1;
  if (fill && !M.opts) { const ans = words[M.blanks[s - 1]], pool = [...new Set(keys.filter(k => k !== key).flatMap(k => Mem.v(k) ? Mem.words(Mem.v(k)) : []).filter(w => w.length >= 3 && w !== ans))]; M.opts = M.r([...M.r(pool).slice(0, 3), ans]); }
  const sr = window.SpeechRecognition || window.webkitSpeechRecognition, pct = M.heard ? Math.floor(M.heard.filter(Boolean).length * 100 / M.heard.length) : 0;
  const nextK = keys.find(k => k !== key && !Mem.has('mastered', k));
  const body = s === 0 ? wide3(["I've read it twice →", 'दो बार पढ़ लिया →', 'दोनदा वाचला →'], 'memStep(1)')
    : fill ? `<div class="grid2 mt16">${M.opts.map(o => `<button class="card sa" style="margin:0;border:0;cursor:pointer;text-align:center;font-size:18px;${M.wrong === o ? 'opacity:.45;text-decoration:line-through' : ''}" onclick="memPick('${o}')">${esc(o)}</button>`).join('')}</div>`
    : s === 4 ? `<button class="card row" style="width:100%;border:0;cursor:pointer;text-align:left" onclick="memSpeak()" ${sr ? '' : 'disabled'}><span style="width:48px;height:48px;border-radius:50%;background:var(--m);display:grid;place-items:center;color:#242424"><span class="ic">${I.mic}</span></span><span class="f1"><span style="display:block;font-size:14px">${esc(M.listening ? L3(['Listening…', 'सुन रहा है…', 'ऐकत आहे…']) : L3(['Say it aloud', 'बोलकर सुनाएँ', 'मोठ्याने म्हणा']))}</span><span class="soft" style="font-size:11px">${esc(sr ? L3(['Words you get right turn gold', 'ठीक बोले शब्द सुनहरे हो जाएँगे', 'बरोबर शब्द सोनेरी होतील']) : L3(["This browser can't listen. Say it aloud to yourself, then finish.", 'यह ब्राउज़र सुन नहीं सकता। स्वयं बोलें, फिर पूरा करें।', 'हा ब्राउझर ऐकू शकत नाही. स्वतः मोठ्याने म्हणा, मग पूर्ण करा.']))}</span></span></button>
        ${M.heard ? `<div class="center mt12 sm">${esc(pct >= 60 ? L3([`${pct}% heard right. Well said!`, `${pct}% ठीक सुना गया। बहुत बढ़िया!`, `${pct}% बरोबर ऐकले. छान!`]) : L3([`${pct}% heard right. Try once more, slowly.`, `${pct}% ठीक सुना गया। एक बार और, धीरे-धीरे।`, `${pct}% बरोबर. पुन्हा एकदा, हळूहळू.`]))}</div>` : ''}
        ${sr ? `<p class="note">${esc(L3(["Your browser's Hindi listener checks loosely: Sanskrit sounds won't always match exactly.", 'ब्राउज़र का हिंदी श्रोता मोटे तौर पर जाँचता है: संस्कृत ध्वनियाँ सदा ठीक मेल नहीं खातीं।', 'ब्राउझरचा हिंदी श्रोता ढोबळ तपासतो: संस्कृत उच्चार नेहमी तंतोतंत जुळत नाहीत.']))}</p>` : ''}${wide3(['finish ✦', 'पूरा करें ✦', 'पूर्ण ✦'], 'memStep(5)')}`
    : `<p class="center sm soft" style="line-height:1.6">${esc(L3(["Say it once more tonight and again tomorrow morning: that's how it stays.", 'आज रात एक बार और, कल सुबह फिर से बोलें: ऐसे ही स्मरण रहता है।', 'आज रात्री पुन्हा एकदा, उद्या सकाळी परत म्हणा: असेच लक्षात राहते.']))}</p>${nextK ? wide3(['next shloka →', 'अगला श्लोक →', 'पुढचा श्लोक →'], `location.replace('#/memorise/${encodeURIComponent(nextK)}')`) : ''}${wide3(['practise again', 'फिर से अभ्यास', 'पुन्हा सराव'], 'M=null;render()')}`;
  return { tab: 'me', title: esc(v.label), html: `<div class="row" style="justify-content:center;gap:6px">${[0, 1, 2, 3, 4].map(k => `<span style="width:28px;height:6px;border-radius:6px;background:${k < s || s === 5 ? 'var(--m)' : 'var(--line)'}"></span>`).join('')}</div>
    <div class="soft center mt12" style="font-size:12px">${esc(s === 0 ? L3(['step 1 · read it slowly, twice', 'चरण 1 · धीरे-धीरे दो बार पढ़ें', 'पायरी 1 · हळूहळू दोनदा वाचा']) : fill ? L3([`step 2 · fill the missing word (${s} of 3)`, `चरण 2 · छूटा शब्द भरें (${s}/3)`, `पायरी 2 · राहिलेला शब्द भरा (${s}/3)`]) : s === 4 ? L3(['step 3 · say it aloud', 'चरण 3 · बोलकर सुनाएँ', 'पायरी 3 · मोठ्याने म्हणा']) : L3(['mastered ✦', 'कंठस्थ ✦', 'पाठ झाला ✦']))}</div>
    <div class="card center" style="padding:22px 14px">${Mem.lines(v).map(l => `<div class="sa" style="font-size:19px;line-height:1.75">${l.map(w => { i++; const b = fill && i === M.blanks[s - 1], g = (s === 4 && M.heard && M.heard[i]) || (fill && M.blanks.slice(0, s - 1).includes(i)), dim = s === 4 && M.heard && !M.heard[i]; return `<span style="padding:0 3px;${b ? 'background:var(--take);border-radius:8px;color:var(--m)' : g ? 'color:var(--m)' : dim ? 'opacity:.4' : ''}">${b ? '&nbsp;&nbsp;?&nbsp;&nbsp;' : esc(w)}</span>`; }).join(' ')}</div>`).join('')}
      ${s === 0 || s === 5 ? `<div class="translit mt12" style="font-size:12.5px;line-height:1.6">${nl(v.tr.split('\n').filter(l => !/uvāca/.test(l)).join('\n'))}</div><div class="mt12" style="font-size:14px;line-height:1.6">${esc(v.m)}</div>` : ''}</div>${body}` };
};
const wide3 = (t, f) => `<button class="wide" onclick="${f}">${esc(L3(t))}</button>`;
function memStep(n) { M.step = n; M.opts = null; M.wrong = null; render(); }
function memPick(o) { const v = Mem.v(M.key); if (o !== Mem.words(v)[M.blanks[M.step - 1]]) { M.wrong = o; return render(); } if (M.step === 3) Mem.mark('mastered', M.key); memStep(M.step + 1); }
function memSpeak() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR || M.listening) return;
  const me = M, r = new SR(); r.lang = 'hi-IN'; r.maxAlternatives = 3; r.continuous = false;
  r.onresult = e => { const all = [...e.results].flatMap(x => [...x].map(y => y.transcript)).join(' '); me.heard = Mem.check(Mem.v(me.key), all); if (me.heard.filter(Boolean).length >= me.heard.length * .6) Mem.mark('spoken', me.key); };
  r.onerror = e => { if (e.error !== 'aborted' && e.error !== 'no-speech') toast(L3(['The microphone is not available', 'माइक्रोफ़ोन उपलब्ध नहीं है', 'मायक्रोफोन उपलब्ध नाही'])); };
  r.onend = () => { me.listening = false; if (M === me && location.hash.startsWith('#/memorise/')) render(); };
  try { me.listening = true; r.start(); } catch { me.listening = false; } render(); addEventListener('hashchange', () => r.abort(), { once: true });
}

// ------------------------------------------------------------------ sankalp: small vows kept day by day
const S_PRESET = [['jaap', 40, '108 jaap · 40 days', '108 जाप · 40 दिन', '108 जप · 40 दिवस'], ['ekadashi', 24, 'Ekadashi vrat · one year', 'एकादशी व्रत · एक वर्ष', 'एकादशी व्रत · एक वर्ष'], ['daily', 21, 'Read the Gita daily · 21 days', 'प्रतिदिन गीता पाठ · 21 दिन', 'रोज गीता वाचन · 21 दिवस'],
  ['week', 18, '1 chapter a week · 18 weeks', 'हर सप्ताह 1 अध्याय · 18 सप्ताह', 'दर आठवड्याला 1 अध्याय · 18 आठवडे'], ['daily', 11, 'No phone after 10 pm · 11 days', 'रात 10 के बाद फ़ोन नहीं · 11 दिन', 'रात्री 10 नंतर फोन नाही · 11 दिवस']];
const Vow = {
  all() { return P.get('sankalp', []); }, save(l) { P.set('sankalp', l); const y = scrollY; render(); scrollTo(0, y); },
  add(kind, count, title) { Vow.save([...Vow.all(), { id: Date.now(), kind, count, title, start: dstr(todayA()), done: [], vrat: '' }]); vowAdd = false; render(); },
  day(s) { return daysBetween(parseD(s.start), todayA()); },
  eka(s) { return (Vow.ec[s.start + s.count] = Vow.ec[s.start + s.count] || Astro.ekadashis(parseD(s.start), s.count, 400).map(e => dstr(e.date))); }, ec: {},
  cells(s) { return s.kind === 'ekadashi' ? Vow.eka(s) : Array.from({ length: s.count }, (_, i) => s.kind === 'week' ? 'w' + i : dstr(addD(parseD(s.start), i))); },
  auto(s, k) { return s.kind === 'jaap' && Jaap.malas(parseD(k)) > 0; },
  done(s, k) { return s.done.includes(k) || Vow.auto(s, k); },
  n(s) { return Vow.cells(s).filter(k => Vow.done(s, k)).length; },
  cur(s) { const d = Vow.day(s); if (s.kind === 'week') { const w = Math.floor(d / 7); return w < s.count ? 'w' + w : null; } if (s.kind === 'ekadashi') return Vow.eka(s).filter(k => k <= dstr(todayA())).pop() || null; return d < s.count ? dstr(todayA()) : null; },
  open(s, k) { return s.kind === 'week' ? +k.slice(1) <= Math.floor(Vow.day(s) / 7) : k <= dstr(todayA()); },
  toggle(id, k) { Vow.save(Vow.all().map(s => s.id === id && Vow.open(s, k) && !Vow.auto(s, k) ? { ...s, done: s.done.includes(k) ? s.done.filter(x => x !== k) : [...s.done, k] } : s)); DayLog.mark(); },
  vrat(id, v) { Vow.save(Vow.all().map(s => s.id === id ? { ...s, vrat: s.vrat === v ? '' : v } : s)); },
  title(s) { return Array.isArray(s.title) ? L3(s.title) : s.title; },
  remove(id) { const s = Vow.all().find(x => x.id === id), d = dialog(`<h3>${esc(L3(['Remove this sankalp?', 'यह संकल्प हटाएँ?', 'हा संकल्प काढायचा?']))}</h3><p class="sm">${esc(Vow.title(s))}</p><div class="acts"><button class="tbtn" data-x="no">${esc(L3(['keep', 'रखें', 'ठेवा']))}</button><button class="tbtn" data-x="ok">${esc(L3(['remove', 'हटाएँ', 'काढा']))}</button></div>`);
    d.querySelector('[data-x=no]').onclick = () => d.remove(); d.querySelector('[data-x=ok]').onclick = () => { d.remove(); Vow.save(Vow.all().filter(x => x.id !== id)); }; },
};
function sankalpCard() {
  const l = Vow.all(), s = l.find(x => Vow.n(x) < x.count) || l[0], n = s && Vow.n(s);
  return `<a href="#/sankalp" class="card row"><div class="f1"><div class="m" style="font-size:10px">${esc(L3(['my sankalp', 'मेरा संकल्प', 'माझा संकल्प']))}</div><div style="font-size:16px;line-height:1.35">${esc(s ? Vow.title(s) : L3(['Take a small vow', 'एक छोटा संकल्प लें', 'एक छोटा संकल्प घ्या']))}</div>
    <div class="soft" style="font-size:11px">${esc(s ? L3([`${n} of ${s.count} kept`, `${s.count} में से ${n} पूरे`, `${s.count} पैकी ${n} पूर्ण`]) + (l.length > 1 ? L3([` · ${l.length} vows`, ` · ${l.length} संकल्प`, ` · ${l.length} संकल्प`]) : '') : L3(['108 jaap, Ekadashi vrat, a chapter a week…', '108 जाप, एकादशी व्रत, हर सप्ताह एक अध्याय…', '108 जप, एकादशी व्रत, दर आठवड्याला एक अध्याय…']))}</div></div>${s ? ring(n / s.count, 52, Math.floor(n * 100 / s.count) + '%') : '<span>→</span>'}</a>`;
}
let vowAdd = false, vowDays = 21, vowText = '';
function vowOwn() { const t = vowText.trim(); if (!t) return; vowText = ''; Vow.add('daily', vowDays, [`${t} · ${vowDays} days`, `${t} · ${vowDays} दिन`, `${t} · ${vowDays} दिवस`]); }
Screens.sankalp = () => {
  const l = Vow.all(), today = dstr(todayA());
  return { tab: 'me', title: esc(L3(['My sankalp', 'मेरा संकल्प', 'माझा संकल्प'])), html: `<p class="sm soft" style="margin:0">${esc(L3(['Small promises, kept daily. Tap a square to mark it.', 'छोटे संकल्प, प्रतिदिन निभाए। चिह्न लगाने के लिए खाने पर टैप करें।', 'छोटी वचने, रोज पाळलेली. खूण करण्यासाठी चौकोनावर टॅप करा.']))}</p>
    ${l.map(s => { const cells = Vow.cells(s), n = Vow.n(s), cur = Vow.cur(s), d = Vow.day(s), nx = s.kind === 'ekadashi' && cells.find(k => k >= today);
      const sub = n >= s.count ? L3(['Complete · Hari bol!', 'पूर्ण · हरि बोल!', 'पूर्ण · हरी बोला!']) : s.kind === 'ekadashi' ? L3([`${n} kept`, `${n} पूरे`, `${n} पूर्ण`]) + (nx ? L3([' · next ', ' · अगली ', ' · पुढील ']) + dateLabel(parseD(nx)) : '') : s.kind === 'week' ? L3(['week', 'सप्ताह', 'आठवडा']) + ` ${Math.min(s.count, Math.floor(d / 7) + 1)} · ` + L3([`${n} done`, `${n} पूरे`, `${n} पूर्ण`]) : L3([`day ${Math.min(s.count, d + 1)} · ${s.count - n} to go`, `दिन ${Math.min(s.count, d + 1)} · ${s.count - n} शेष`, `दिवस ${Math.min(s.count, d + 1)} · ${s.count - n} बाकी`]);
      return `<div class="card"><div class="row"><div class="f1"><div style="font-size:15px;line-height:1.35">${esc(Vow.title(s))}</div><div class="soft" style="font-size:11px">${esc(sub)}</div></div>${ring(n / s.count, 54, Math.floor(n * 100 / s.count) + '%')}</div>
        ${s.kind === 'jaap' ? `<div class="soft mt4" style="font-size:10.5px;line-height:1.5">${esc(L3(['Days fill in by themselves when you finish a mala in Naam jaap.', 'नाम जाप में माला पूरी होते ही दिन अपने आप भर जाता है।', 'नाम जपात माळ पूर्ण झाली की दिवस आपोआप भरतो.']))}</div>` : ''}
        <div class="mt12" style="display:grid;grid-template-columns:repeat(10,1fr);gap:4px">${cells.map((k, i) => `<button aria-label="${i + 1}" aria-pressed="${Vow.done(s, k)}" ${Vow.open(s, k) ? `onclick="Vow.toggle(${s.id},'${k}')"` : 'disabled'} style="aspect-ratio:1;border:0;padding:0;border-radius:6px;background:${Vow.done(s, k) ? 'var(--m)' : k === cur ? 'var(--ink)' : 'var(--in)'}"></button>`).join('')}</div>
        ${s.kind === 'ekadashi' ? `<div class="row wrap gap6 mt12">${[['nirjala', 'निर्जल', 'निर्जळ'], ['phalahar', 'फलाहार', 'फलाहार'], ['one meal', 'एक भोजन', 'एकभुक्त']].map(v => `<button class="pill ${s.vrat === v[0] ? 'on' : ''}" style="font-size:11px" onclick="Vow.vrat(${s.id},'${v[0]}')">${esc(L3(v))}</button>`).join('')}</div>` : ''}
        <div class="row mt12">${cur && !Vow.done(s, cur) && s.kind !== 'jaap' ? `<button class="pill" style="background:var(--m);color:#242424;border-color:transparent" onclick="Vow.toggle(${s.id},'${cur}')">${esc(s.kind === 'week' ? L3(['mark this week ✓', 'यह सप्ताह ✓', 'हा आठवडा ✓']) : s.kind === 'ekadashi' ? L3(['I kept this Ekadashi ✓', 'यह एकादशी रखी ✓', 'ही एकादशी केली ✓']) : L3(['mark today ✓', 'आज ✓', 'आज ✓']))}</button>` : ''}<span class="f1"></span><button class="tbtn soft" style="font-size:11px" onclick="Vow.remove(${s.id})">${esc(L3(['remove', 'हटाएँ', 'काढा']))}</button></div></div>`; }).join('')}
    ${!vowAdd && l.length ? wide3(['+ new sankalp', '+ नया संकल्प', '+ नवीन संकल्प'], 'vowAdd=true;render()') : `<div class="card">${small3('choose a vow', 'संकल्प चुनें', 'संकल्प निवडा')}${S_PRESET.map((p, i) => `<button class="row" style="width:100%;text-align:left;background:none;border:1px solid var(--line);border-radius:14px;padding:11px 14px;margin-top:6px;cursor:pointer" onclick="Vow.add('${p[0]}',${p[1]},S_PRESET[${i}].slice(2))"><span class="f1" style="font-size:13px">${esc(L3(p.slice(2)))}</span><span class="m">+</span></button>`).join('')}
      <div class="mt16">${small3('or your own', 'या अपना', 'किंवा स्वतःचा')}</div><input type="text" class="mt8" maxlength="40" value="${esc(vowText)}" oninput="vowText=this.value" placeholder="${esc(L3(['e.g. Hanuman Chalisa daily', 'जैसे, प्रतिदिन हनुमान चालीसा', 'उदा. रोज हनुमान चालीसा']))}">
      <div class="row wrap gap6 mt8">${[7, 11, 21, 40, 108].map(n => `<button class="pill ${n === vowDays ? 'on' : ''}" style="font-size:11px" onclick="vowDays=${n};render()">${esc(L3([`${n} days`, `${n} दिन`, `${n} दिवस`]))}</button>`).join('')}</div>${wide3(['take this sankalp', 'यह संकल्प लें', 'हा संकल्प घ्या'], 'vowOwn()')}</div>`}
    <div class="card"><div class="m" style="font-size:10px">${esc(gitaRef('6.17'))}</div><div class="mt4" style="font-size:14px;line-height:1.5">${esc(L3(['One who is moderate in food and rest, in work, in sleep and waking, finds the yoga that ends sorrow.', 'जो आहार-विहार, कर्म, सोने और जागने में संतुलित है, उसे दुःख मिटाने वाला योग मिलता है।', 'जो आहार-विहार, कर्म, झोप आणि जागरण यांत संतुलित असतो, त्याला दुःख नाहीसे करणारा योग मिळतो.']))}</div></div>` };
};

// ------------------------------------------------------------------ Hindu calendar
const Cal = {
  MN: 'Chaitra Vaishakha Jyeshtha Ashadha Shravana Bhadrapada Ashwin Kartika Margashirsha Pausha Magha Phalguna'.split(' '),
  d() { return X.calendar[lang] || X.calendar.en; }, nm() { return Cal.d().names; },
  tithi(t) { const n = Cal.nm(); return t === 14 ? (n ? n.P : 'Purnima') : t === 29 ? (n ? n.A : 'Amavasya') : (n ? n.T : Astro.TITHI)[t % 15]; },
  paksha(t) { const n = Cal.nm(); return n ? n[t < 15 ? 'sh' : 'kr'] : t < 15 ? 'Shukla paksha' : 'Krishna paksha'; },
  month(d) { const n = Cal.nm(); return (n ? n.MN : Cal.MN)[lang === 'hi' && d.tithi > 14 && !d.adhik ? (d.month + 1) % 12 : d.month]; },
  monthLong(d) { const w = d.tithi > 14 && !d.adhik, n = Cal.nm(), x = (d.month + 1) % 12; return lang === 'hi' ? (d.adhik ? 'अधिक ' : '') + Cal.month(d) + (w ? ` (महाराष्ट्र में ${n.MN[d.month]})` : '') : lang === 'mr' ? (d.adhik ? 'अधिक ' : '') + Cal.month(d) + (w ? ` (उत्तर भारतात ${n.MN[x]})` : '') : (d.adhik ? 'Adhik ' : '') + Cal.MN[d.month] + (w ? ` (${Cal.MN[x]} in the north)` : ''); },
  nak(i) { const n = Cal.nm(); return (n ? n.NK : Astro.NAKS)[i]; },
  pradosh(a) { const i = new Date(Date.UTC(a[0], a[1] - 1, a[2])).getUTCDay(); return lang === 'en' ? ['Ravi', 'Som', 'Bhauma', 'Budh', 'Guru', 'Shukra', 'Shani'][i] + ' Pradosh' : ['रवि', 'सोम', 'भौम', 'बुध', 'गुरु', 'शुक्र', 'शनि'][i] + ' प्रदोष'; },
};
function moonSvg(el, size, dark = 'var(--line)') {
  const k = Math.cos(el * Math.PI / 180), wax = el < 180, rx = 10 * Math.abs(k), s1 = wax ? 1 : 0, s2 = (k > 0) === wax ? 0 : 1;
  return `<svg viewBox="0 0 20 20" style="width:${size}px;height:${size}px;flex:none;display:block" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="${dark}"/><path d="M10 0A10 10 0 0 ${s1} 10 20A${rx} 10 0 0 ${s2} 10 0Z" fill="var(--m)"/></svg>`;
}
let calYm = null, calSel = null;
const calMin = 2026 * 12 + 11;
function calGo(n) { const t = todayA(), cap = t[0] * 12 + t[1] - 1 + 12; if (n == null) { calYm = null; calSel = null; } else { calYm = Math.max(calMin, Math.min(cap, calYm + n)); calSel = [Math.floor(calYm / 12), calYm % 12 + 1, 1]; } const y = scrollY; render(); scrollTo(0, y); }
function calPick(d) { calSel = [Math.floor(calYm / 12), calYm % 12 + 1, d]; const y = scrollY; render(); scrollTo(0, y); }
function shivaBox(s) {
  const t = Astro.shivaTimes(s), pr = s.kind === 'pradosh', to = L3([' to ', ' से ', ' ते ']), at = x => `${fmtDate(ymdMs(x), { day: 'numeric', month: 'short' })}, ${clockMs(x)}`;
  return `<div class="mt12" style="background:var(--in);border-radius:16px;padding:14px">${pr ? small3('pradosh vrat', 'प्रदोष व्रत', 'प्रदोष व्रत') : small3('shivaratri vrat', 'शिवरात्रि व्रत', 'शिवरात्री व्रत')}
    <div class="soft mt8" style="font-size:10px">${esc(pr ? L3(['Pradosh kaal, time for puja', 'प्रदोष काल, पूजा का समय', 'प्रदोष काळ, पूजेची वेळ']) : L3(['Nishita kaal, time for puja', 'निशीथ काल, पूजा का समय', 'निशीथ काळ, पूजेची वेळ']))}</div><div style="font-size:17px">${esc(clockMs(t.from) + to + clockMs(t.to))}</div>
    <div class="soft mt8" style="font-size:10px">${esc(pr ? L3(['Trayodashi', 'त्रयोदशी', 'त्रयोदशी']) : L3(['Krishna Chaturdashi', 'कृष्ण चतुर्दशी', 'कृष्ण चतुर्दशी']))}</div><div class="sm">${esc(at(t.tithiFrom) + to + at(t.tithiTo))}</div>
    <div class="mt8" style="font-size:13px;line-height:1.55">${esc(pr ? L3(['Fast through the day as your health allows. At dusk, light a lamp, offer Shiva water and bilva leaves, chant Om Namah Shivaya, and eat after the puja.', 'स्वास्थ्य के अनुसार दिन भर उपवास रखें। संध्या को दीप जलाएँ, शिव जी को जल और बिल्वपत्र अर्पित करें, ॐ नमः शिवाय जपें और पूजा के बाद भोजन करें।', 'तब्येतीनुसार दिवसभर उपवास करा. संध्याकाळी दिवा लावा, शिवाला पाणी आणि बेलाची पाने अर्पण करा, ॐ नमः शिवाय जपा आणि पूजेनंतर जेवण करा.'])
      : L3(['Fast through the day as your health allows. At midnight, offer Shiva water and bilva leaves and chant Om Namah Shivaya. The fast ends the next morning.', 'स्वास्थ्य के अनुसार दिन भर उपवास रखें। मध्यरात्रि को शिव जी को जल और बिल्वपत्र अर्पित करें और ॐ नमः शिवाय जपें। व्रत अगली सुबह पूर्ण होता है।', 'तब्येतीनुसार दिवसभर उपवास करा. मध्यरात्री शिवाला पाणी आणि बेलाची पाने अर्पण करा आणि ॐ नमः शिवाय जपा. उपवास दुसऱ्या दिवशी सकाळी सुटतो.']))}</div></div>`;
}
Screens.hinducal = () => {
  const title = esc(L3(['Hindu calendar', 'हिंदू पंचांग', 'हिंदू पंचांग'])); if (!lazy('calendar')) return waiting('me', title);
  const t = todayA(); if (calYm == null) calYm = t[0] * 12 + t[1] - 1; if (!calSel) calSel = t;
  const y = Math.floor(calYm / 12), mo = calYm % 12 + 1, len = new Date(Date.UTC(y, mo, 0)).getUTCDate(), lead = new Date(Date.UTC(y, mo - 1, 1)).getUTCDay();
  const days = Array.from({ length: len }, (_, i) => Astro.calDay([y, mo, i + 1])), from = addD([y, mo, 1], -2), marks = {};
  const put = (a, m) => { const k = dstr(a); (marks[k] = marks[k] || []).push(m); };
  Astro.ekadashis(from, 9, 36).forEach(e => put(e.date, { k: 'e', n: lang === 'en' ? `${e.name} Ekadashi` : `${(D.ekadashiInfo[e.name] || {}).hi || e.name} एकादशी` }));
  const shiva = Astro.shivaDays(from, 35).filter(s => s.kind !== 'maha'); shiva.forEach(s => put(s.date, { k: 's', s, n: s.kind === 'pradosh' ? Cal.pradosh(s.date) : L3(['Masik Shivaratri', 'मासिक शिवरात्रि', 'मासिक शिवरात्री']) }));
  const fest = a => Cal.d().fest[dstr(a)], m0 = Cal.month(days[0]), m1 = Cal.month(days[len - 1]), cap = t[0] * 12 + t[1] + 11;
  const cell = d => { const k = dstr(d.date), sel = k === dstr(calSel), now = k === dstr(t), mk = marks[k] || [], f = fest(d.date);
    return `<button onclick="calPick(${d.date[2]})" aria-pressed="${sel}" aria-label="${esc(dateLabel(d.date))}, ${esc(Cal.tithi(d.tithi))}" style="aspect-ratio:.78;min-width:0;overflow:hidden;border-radius:12px;padding:4px 1px;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:space-evenly;border:1.5px solid ${now ? 'var(--ink)' : 'transparent'};background:${sel ? 'var(--ink)' : f ? 'color-mix(in srgb,var(--m) 22%,transparent)' : 'transparent'};color:${sel ? 'var(--onink)' : mk.some(x => x.k === 'e') ? 'var(--m)' : 'var(--ink)'}">
      <span style="font-size:14px;line-height:1">${d.date[2]}</span>${moonSvg(d.elong, 13, sel ? 'rgba(127,127,127,.5)' : undefined)}<span style="font-size:${lang === 'en' ? 6.5 : 7.5}px;line-height:1.7;max-width:100%;overflow:hidden;white-space:nowrap">${esc(Cal.tithi(d.tithi))}</span><span style="width:4px;height:4px;border-radius:50%;background:${mk.some(x => x.k === 's') ? 'currentColor' : 'transparent'}"></span></button>`; };
  const s = Astro.calDay(calSel), sf = fest(calSel), sm = marks[dstr(calSel)] || [], isT = dstr(calSel) === dstr(t), nm = Cal.tithi(s.tithi), to = L3([' to ', ' से ', ' ते ']);
  const note = (sf && sf[2]) || (s.tithi % 15 === 10 && !sm.some(x => x.k === 'e') ? L3([`By the Vaishnava rule, the Ekadashi fast is kept ${isT ? 'tomorrow' : 'the next day'}.`, isT ? 'वैष्णव नियम से एकादशी का व्रत कल है।' : 'वैष्णव नियम से एकादशी का व्रत अगले दिन है।', isT ? 'वैष्णव नियमानुसार एकादशीचा उपवास उद्या आहे.' : 'वैष्णव नियमानुसार एकादशीचा उपवास दुसऱ्या दिवशी आहे.']) : null);
  const leg = (c, a) => `<span class="row" style="gap:5px"><i style="width:9px;height:9px;border-radius:50%;background:${c}"></i>${esc(L3(a))}</span>`;
  const mine = shiva.filter(x => x.kind === 'pradosh' && x.date[1] === mo);
  return { tab: 'me', title, html: `<div class="row" style="gap:6px"><div class="f1"><div style="font-size:21px;line-height:1.25">${esc(fmtDate([y, mo, 1], { month: 'long', year: 'numeric' }))}</div><div class="soft" style="font-size:12px">${esc(m0 === m1 ? m0 : m0 + to + m1)}</div></div>
      <button class="chip" aria-label="${T('Back')}" ${calYm <= calMin ? 'disabled style="opacity:.25"' : ''} onclick="calGo(-1)">‹</button><button class="chip" onclick="calGo()">${esc(L3(['today', 'आज', 'आज']))}</button><button class="chip" aria-label="${T('next →')}" ${calYm >= cap ? 'disabled style="opacity:.25"' : ''} onclick="calGo(1)">›</button></div>
    <div class="card" style="padding:8px"><div style="display:grid;grid-template-columns:repeat(7,1fr);gap:3px">${Array.from({ length: 7 }, (_, i) => `<div class="soft center" style="font-size:10px;padding:4px 0">${esc(fmtDate([2026, 11, i + 1], { weekday: 'short' }))}</div>`).join('')}${'<span></span>'.repeat(lead)}${days.map(cell).join('')}</div></div>
    <div class="row wrap soft mt12" style="font-size:10px;gap:14px">${leg('color-mix(in srgb,var(--m) 35%,transparent)', ['festival', 'त्योहार', 'सण'])}${leg('var(--m)', ['ekadashi', 'एकादशी', 'एकादशी'])}${leg('var(--soft)', ['pradosh · shivaratri', 'प्रदोष · शिवरात्रि', 'प्रदोष · शिवरात्री'])}</div>
    <div class="card" style="padding:18px"><div class="m" style="font-size:11px">${esc((isT ? L3(['Today, ', 'आज, ', 'आज, ']) : '') + fmtDate(calSel, { weekday: 'long', day: 'numeric', month: 'long' }))}</div>
      <div class="row mt12" style="gap:14px">${moonSvg(s.elong, 52)}<div class="f1"><div style="font-size:21px;line-height:1.3">${esc(sf ? sf[0] : nm)}</div><div class="soft" style="font-size:12px">${esc((sf ? nm + ', ' : '') + Cal.paksha(s.tithi))}</div><div class="soft" style="font-size:12px">${esc(Cal.monthLong(s))}</div></div></div>
      ${sm.length ? `<div class="row wrap gap6 mt12">${sm.map(x => `<span style="border-radius:99px;padding:3px 10px;font-size:10px;${x.k === 'e' ? 'background:var(--m);color:#242424' : 'background:var(--in)'}">${esc(x.n)}</span>`).join('')}</div>` : ''}${sm.filter(x => x.s).map(x => shivaBox(x.s)).join('')}
      <div class="mt12" style="background:var(--in);border-radius:16px;padding:14px"><div class="m" style="font-size:10px">${esc(isT ? L3(["today's lore", 'आज की कथा', 'आजची गोष्ट']) : L3(['the lore', 'इस दिन की कथा', 'या दिवसाची गोष्ट']))}</div><div class="mt4" style="font-size:14.5px;line-height:1.6">${esc(sf ? sf[1] : Cal.d().tf[s.tithi][((s.lunation % 3) + 3) % 3])}</div></div>
      <div class="soft mt16" style="font-size:12px">${esc(L3([`Moon in ${Cal.nak(s.nak)}.`, `चंद्र ${Cal.nak(s.nak)} नक्षत्र में।`, `चंद्र ${Cal.nak(s.nak)} नक्षत्रात.`]))}</div><div class="mt4" style="font-size:13.5px;line-height:1.55">${esc(Cal.d().nf[s.nak])}</div>
      <div class="grid2 mt16" style="gap:10px">${[[L3(['Sunrise', 'सूर्योदय', 'सूर्योदय']), fmtMin(s.rise)], [L3(['Sunset', 'सूर्यास्त', 'सूर्यास्त']), fmtMin(s.set)], [L3([`${nm} ends`, `${nm} समाप्ति`, `${nm} समाप्ती`]), `${fmtDate(ymdMs(s.tithiEnd), { day: 'numeric', month: 'short' })}, ${clockMs(s.tithiEnd)}`], [L3(['Rahu kaal', 'राहु काल', 'राहू काळ']), fmtMin(s.rahu[0]) + to + fmtMin(s.rahu[1])]].map(([a, b]) => `<div><div class="soft" style="font-size:10px">${esc(a)}</div><div style="font-size:13px">${esc(b)}</div></div>`).join('')}</div>
      ${note ? `<p class="note" style="margin-bottom:0">${esc(note)}</p>` : ''}</div>
    ${mine.length ? `<div class="card" style="padding:18px">${small3('pradosh this month', 'इस मास के प्रदोष', 'या महिन्यातील प्रदोष')}${mine.map(x => `<button class="row" style="width:100%;background:none;border:0;padding:0;text-align:left;cursor:pointer;margin-top:10px" onclick="calPick(${x.date[2]})"><span class="num" style="font-size:20px;width:38px">${x.date[2]}</span><span class="f1"><span style="display:block;font-size:13px">${esc(Cal.pradosh(x.date))}</span><span class="soft" style="font-size:11px">${esc(L3(['Pradosh kaal ', 'प्रदोष काल ', 'प्रदोष काळ ']) + clockMs(Astro.shivaTimes(x).from) + to + clockMs(Astro.shivaTimes(x).to))}</span></span></button>`).join('')}</div>` : ''}
    <p class="note">${esc(L3(['Worked out on your device for central India (IST). Festival dates as most of India keeps them; local calendars can differ by a day.', 'मध्य भारत (IST) के लिए आपके उपकरण पर गणना। त्योहार की तिथियाँ अधिकांश भारत के अनुसार; स्थानीय पंचांग में एक दिन का अंतर हो सकता है।', 'मध्य भारतासाठी (IST) तुमच्या उपकरणावर गणना. सणांच्या तारखा बहुतेक भारताप्रमाणे; स्थानिक पंचांगात एक दिवसाचा फरक असू शकतो.']))}</p>` };
};

// ------------------------------------------------------------------ Jyotish and bhakti live on their own Selfsutras pages
const linkCard = (h, t, s) => `<a href="${h}" class="card row" style="padding:14px 16px;margin-top:10px"><div class="f1"><div style="font-size:15px;line-height:1.35">${esc(L3(t))}</div><div class="soft mt4" style="font-size:11px;line-height:1.45">${esc(L3(s))}</div></div><span>→</span></a>`;
Screens.jyotish = () => ({ tab: 'jyotish', html: `<div style="font-size:24px;margin:8px 2px 0">${esc(L3(['Jyotish', 'ज्योतिष', 'ज्योतिष']))}</div><div class="soft" style="font-size:11px;margin:0 2px">${esc(L3(['tradition and belief, kept apart from astronomy', 'परंपरा और आस्था, खगोल विज्ञान से अलग', 'परंपरा आणि श्रद्धा, खगोलशास्त्रापासून वेगळे']))}</div>
  ${linkCard('/kundali/', ['Kundali', 'कुंडली', 'कुंडली'], ['Birth chart, 16 vargas, Shadbala and dashas', 'जन्म कुंडली, 16 वर्ग, षड्बल और दशाएँ', 'जन्मकुंडली, 16 वर्ग, षड्बल आणि दशा'])}${linkCard('/rashifal/', ["Today's rashifal", 'आज का राशिफल', 'आजचे राशिभविष्य'], ['All 12 rashis', 'सभी 12 राशियाँ', 'सर्व 12 राशी'])}${linkCard('/gun-milan/', ['Gun milan', 'गुण मिलान', 'गुणमिलन'], ['Kundali matching out of 36 gunas', '36 गुणों में कुंडली मिलान', '36 गुणांत कुंडली जुळवणी'])}${linkCard('/mangal-dosha/', ['Mangal dosha', 'मंगल दोष', 'मंगळ दोष'], ['With the traditional cancellations', 'पारंपरिक भंग नियमों सहित', 'पारंपरिक भंग नियमांसह'])}
  ${linkCard('/numerology/', ['Numerology', 'अंक ज्योतिष', 'अंकशास्त्र'], ['Mulank, Bhagyank and your name', 'मूलांक, भाग्यांक और आपका नाम', 'मूलांक, भाग्यांक आणि तुमचे नाव'])}${linkCard('/samudrika/', ['Samudrika Shastra', 'सामुद्रिक शास्त्र', 'सामुद्रिक शास्त्र'], ['Palm, foot and face, from Brihat Samhita', 'हाथ, पैर और मुख, बृहत् संहिता से', 'हात, पाय आणि चेहरा, बृहत् संहितेतून'])}${linkCard('/muhurat/', ['Shubh muhurat', 'शुभ मुहूर्त', 'शुभ मुहूर्त'], ['Vivah, griha pravesh, mundan, vehicle', 'विवाह, गृह प्रवेश, मुंडन, वाहन', 'विवाह, गृहप्रवेश, मुंडन, वाहन'])}${linkCard('/nakshatra/', ['The 28 nakshatras', '28 नक्षत्र', '28 नक्षत्रे'], ['Deities, stars and Moon dates', 'देवता, तारे और चंद्र तिथियाँ', 'देवता, तारे आणि चंद्र तारखा'])}${linkCard('/baby-names/', ['Baby names', 'शिशु के नाम', 'बाळाची नावे'], ['By nakshatra and rashi, with meanings', 'नक्षत्र और राशि अनुसार, अर्थ सहित', 'नक्षत्र आणि राशीनुसार, अर्थासह'])}` });
Screens.discoveries = () => {
  const title = esc(L3(['Discoveries', 'खोजें', 'शोध'])), f = X.discoveries; if (!f) { fetch('/discoveries/feed.json', { cache: 'no-cache' }).then(r => r.json()).then(j => { X.discoveries = j; render(); }).catch(() => { X.discoveries = { items: [] }; render(); }); return waiting('me', title); }
  return { tab: 'me', title, html: `<p class="sm soft" style="line-height:1.6;margin-top:0">${esc(L3(['News about ancient India: excavations, inscriptions, manuscripts, ancient astronomy and DNA. Tap a headline to read it on the news site.', 'प्राचीन भारत के समाचार: उत्खनन, शिलालेख, पांडुलिपियाँ, प्राचीन खगोल और डीएनए। पूरा समाचार पढ़ने के लिए शीर्षक पर टैप करें।', 'प्राचीन भारताच्या बातम्या: उत्खनन, शिलालेख, हस्तलिखिते, प्राचीन खगोल आणि डीएनए. पूर्ण बातमी वाचण्यासाठी शीर्षकावर टॅप करा.']))}</p>
    ${f.items.length ? f.items.filter(x => /^https:\/\//.test(x.u)).map(x => `<a href="${esc(x.u)}" target="_blank" rel="noopener" class="card" style="display:block;margin-top:10px"><div style="font-size:14.5px;line-height:1.45">${esc(x.t)}</div><div class="soft mt8" style="font-size:10.5px">${esc(x.s)} · ${esc(fmtDate(parseD(x.d), { day: 'numeric', month: 'short', year: 'numeric' }))}</div></a>`).join('') : `<p class="center sm soft">${esc(L3(['Nothing yet. Connect to the internet and check back tomorrow.', 'अभी कुछ नहीं। इंटरनेट से जुड़ें और कल फिर देखें।', 'अजून काही नाही. इंटरनेटशी जोडा आणि उद्या पुन्हा पाहा.']))}</p>`}` };
};

// ------------------------------------------------------------------ the menu behind the three lines on Today
function openMenu() {
  const h = nowIST().getUTCHours(), hi = h >= 4 && h < 12 ? L3(['Suprabhat', 'सुप्रभात', 'शुभ सकाळ']) : h >= 12 && h < 18 ? L3(['Radhe Radhe', 'राधे राधे', 'राधे राधे']) : L3(['Jai Shri Krishna', 'जय श्री कृष्ण', 'जय श्री कृष्ण']);
  const f = festivals(true).find(x => epochDay(x.date) >= epochDay(todayA()));
  const groups = [
    [['Practice', 'साधना', 'साधना'], [['spa', ['Naam jaap', 'नाम जाप', 'नाम जप'], '#/jaap', String(Jaap.malas(todayA()))], ['check', ['My sankalp', 'मेरा संकल्प', 'माझा संकल्प'], '#/sankalp'], ['yoga', ['Dhyana', 'ध्यान', 'ध्यान'], '#/dhyana'], ['air', ['Pranayam', 'प्राणायाम', 'प्राणायाम'], '#/pranayam'], ['yoga', ['Asana', 'आसन', 'आसन'], '#/asanas'], ['book', ['Learn the shlokas', 'श्लोक सीखें', 'श्लोक शिका'], '#/memorise', `${Mem.learnt()}/${Mem.keys().length}`]]],
    [['Bhakti', 'भक्ति', 'भक्ती'], [['sound', ['Aarti, chalisa & mantras', 'आरती, चालीसा और मंत्र', 'आरती, चालीसा आणि मंत्र'], '/stotra/'], ['gitaTab', ['Narada Bhakti Sutra', 'नारद भक्ति सूत्र', 'नारद भक्तिसूत्र'], '#/narada']]],
    [['Calendar', 'पंचांग', 'पंचांग'], [['sun', ['Hindu calendar', 'हिंदू पंचांग', 'हिंदू पंचांग'], '#/hinducal'], ['star', ['Festivals & Ekadashi', 'त्योहार और एकादशी', 'सण आणि एकादशी'], '#/festivals', f && countdown(f.date)]]],
    [['Learn and play', 'सीखें और खेलें', 'शिका आणि खेळा'], [['spark', ['Quiz & challenges', 'प्रश्नोत्तरी और चुनौतियाँ', 'प्रश्नमंजुषा आणि आव्हाने'], '#/levels'], ['goto', ['Reading plans', 'पाठ योजनाएँ', 'वाचन योजना'], '#/plans'], ['explore', ['Ancient India discoveries', 'प्राचीन भारत की खोजें', 'प्राचीन भारताचे शोध'], '#/discoveries']]],
    [['Community', 'समुदाय', 'समुदाय'], [...(DX.on ? [['note', ["Today's shloka discussion", 'आज की श्लोक चर्चा', 'आजची श्लोक चर्चा'], '#/discuss']] : []), ['share', ["Share today's shloka", 'आज का श्लोक साझा करें', 'आजचा श्लोक शेअर करा'], 'javascript:shareToday()'], ['person', ['Invite friends', 'मित्रों को बुलाएँ', 'मित्रांना बोलवा'], 'javascript:inviteFriends()']]],
    [['App', 'ऐप', 'ॲप'], [['gear', ['Settings', 'सेटिंग्स', 'सेटिंग्ज'], '#/settings'], ['info', ['Privacy & about', 'गोपनीयता और परिचय', 'गोपनीयता आणि माहिती'], '#/legal']]]];
  const d = dialog(''); d.style.placeItems = 'stretch start'; d.style.padding = '0'; const b = d.firstElementChild; Object.assign(b.style, { maxWidth: '300px', width: '84vw', maxHeight: 'none', height: '100%', borderRadius: '0 24px 24px 0', background: 'var(--pg)' });
  b.innerHTML = `<div class="sa m" style="font-size:16px;padding-top:env(safe-area-inset-top)">${esc(hi)}</div>${groups.map(([t, items]) => `<div class="soft" style="font-size:10px;margin:14px 8px 2px">${esc(L3(t))}</div>${items.map(([i, l, h2, n]) => `<a href="${h2}" class="row" style="padding:9px 8px;border-radius:12px"><span class="ic" style="width:19px;height:19px">${I[i]}</span><span class="f1" style="font-size:13px">${esc(L3(l))}</span>${n ? `<span style="font-size:9.5px;background:var(--in);border-radius:99px;padding:2px 8px">${esc(n)}</span>` : ''}</a>`).join('')}`).join('')}`;
}
function shareToday() { const g = Choice.g(); if (g) { const v = xToday(g); xShare(g.id, v.c, v.v); } else shareText(verseOfDay()); }
async function inviteFriends() { const text = L3(['Read the Bhagavad Gita with me, free: ', 'मेरे साथ भगवद्गीता पढ़ें, निःशुल्क: ', 'माझ्यासोबत भगवद्गीता वाचा, मोफत: ']) + location.origin + '/gita/'; try { if (navigator.share) await navigator.share({ text }); else { await navigator.clipboard.writeText(text); toast(tr('Copied')); } } catch {} }
Object.assign(I, {
  sound: '<svg viewBox="0 0 24 24"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>',
  mic: '<svg viewBox="0 0 24 24"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.9V21h2v-3.1A7 7 0 0 0 19 11z"/></svg>',
  menu: '<svg viewBox="0 0 24 24"><path d="M3 18h18v-2H3zm0-5h18v-2H3zm0-7v2h18V6z"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M19 3H5a2 2 0 0 0-2 2v14c0 1.1.9 2 2 2h14a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2zm-9 14-5-5 1.4-1.4L10 14.2l7.6-7.6L19 8z"/></svg>',
});
