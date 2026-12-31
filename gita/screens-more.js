// ================================================================== more Gitas (Avadhuta Gita, Jivanmukta Gita, and any Gita added later)
// Each Gita is one JSON file in this folder: {id, title[3], sub[3], src[3], total, chapters:[{n, ref, sa, t[3], s[3], verses:[{v, sa, tr, m[3], t[3]}]}]}.
// Add a new one to MORE below; it gets its own reader, verse of the day, progress and quiz with no other code.
const MORE = {
  avadhuta: { file: 'avadhuta.json', by: ['Bhagavan Dattatreya', 'भगवान दत्तात्रेय', 'भगवान दत्तात्रेय'] },
  jivanmukta: { file: 'jivanmukta.json', by: ['Bhagavan Dattatreya', 'भगवान दत्तात्रेय', 'भगवान दत्तात्रेय'] },
};
const XG = {};
const xLoad = id => fetch(MORE[id].file).then(r => r.json()).then(d => { XG[id] = d; });
const xKey = id => 'gita.read.' + id;
const xRead = id => { try { return JSON.parse(localStorage.getItem(xKey(id)) || '[]'); } catch { return []; } };
const xMark = (id, k) => { try { const s = new Set(xRead(id)); s.add(k); localStorage.setItem(xKey(id), JSON.stringify([...s])); } catch {} };
const xAll = g => g.chapters.flatMap(c => c.verses.map(v => ({ ...v, c: c.n })));
const xWait = id => { xLoad(id).then(render); return { tab: 'gita', title: CT('Gita'), html: '<p class="soft center" style="margin-top:30vh">…</p>' }; };
function xToday(g) { const all = xAll(g), d = new Date(Date.now() + 198e5), n = Math.floor(d.getTime() / 864e5); return all[(n * 7919) % all.length]; }
function xShare(id, c, v) {
  const g = XG[id], x = g.chapters.find(q => q.n === c).verses.find(q => q.v === v);
  const text = `“${x.m[LI()]}”\n— ${g.title[LI()]} ${g.chapters.length > 1 ? c + '.' : ''}${v}\n\n${location.origin}/gita/#/xch/${id}/${c}`;
  try { if (navigator.share) navigator.share({ text }); else navigator.clipboard.writeText(text).then(() => toast(tr('Copied'))); } catch {}
}
const xRef = (g, c, v) => (g.chapters.length > 1 ? c + '.' : '') + v;

Screens.xgita = id => {
  if (!MORE[id]) return Screens.gita();
  const g = XG[id]; if (!g) return xWait(id);
  const read = new Set(xRead(id)), all = g.total, vd = xToday(g), best = +(localStorage.getItem('gita.quiz.' + id) || 0);
  const one = g.chapters.length === 1;
  return { tab: 'gita', title: esc(g.title[LI()]), html: `
    <div class="dk" style="margin-top:0"><div style="font-weight:400;font-size:18px;line-height:1.35">${esc(g.sub[LI()])}</div>
      <div class="sm soft mt4">${esc(g.src[LI()])}</div>
      <div class="row mt12" style="align-items:flex-end;gap:8px"><span class="num" style="font-size:40px">${T(String(read.size))}</span><span style="font-size:12px;padding-bottom:6px">${esc(L3([`of ${all} verses read`, `${all} में से श्लोक पढ़े`, `${all} पैकी श्लोक वाचले`]))}</span></div>
      <div class="mt8">${progress(read.size / all)}</div></div>
    <a href="#/xch/${id}/${vd.c}" class="hero" style="display:block;cursor:pointer"><div class="soft" style="font-size:11px"><span class="m">✦</span> ${esc(L3(['verse of the day', 'आज का श्लोक', 'आजचा श्लोक']))} · ${esc(xRef(g, vd.c, vd.v))}</div>
      <div class="sa center mt8" style="font-size:17px;line-height:1.6;color:var(--sa)">${nl(vd.sa)}</div>
      <div class="num center mt12" style="font-size:18px;line-height:1.35">“${esc(vd.m[LI()])}”</div>
      <div class="soft center mt8 sm">${esc(vd.t[LI()])}</div></a>
    <a href="#/xquiz/${id}" class="card row" style="padding:14px 16px"><div class="f1"><div style="font-weight:400;font-size:15px">${esc(L3([`${g.title[0]} quiz`, `${g.title[1]} प्रश्नोत्तरी`, `${g.title[2]} प्रश्नमंजूषा`]))}</div>
      <div class="soft xs">${esc(L3(['10 questions from the verses', 'श्लोकों से 10 प्रश्न', 'श्लोकांतून 10 प्रश्न']))}${best ? ' · ' + esc(L3(['best', 'सर्वश्रेष्ठ', 'सर्वोत्तम'])) + ' ' + T(`${best}/10`) : ''}</div></div><span class="go">→</span></a>
    ${g.chapters.map(c => { const here = c.verses.filter(v => read.has(c.n + '.' + v.v)).length;
      return `<a href="#/xch/${id}/${c.n}" class="card" style="display:block">
        <div class="row" style="gap:12px;align-items:flex-start"><span class="num" style="font-size:38px;width:48px;flex:none">${T(String(c.n).padStart(2, '0'))}</span>
        <div class="f1"><div class="sa soft" style="font-size:12px">${esc(c.sa)}</div><div style="font-weight:400;font-size:15px;line-height:1.35">${esc(c.t[LI()])}</div>
          <div class="sm soft mt4" style="line-height:1.5;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(c.s[LI()])}</div>
          <div class="mt4" style="font-size:9.5px">${esc(here ? `${here} / ${c.verses.length}` : L3([`${c.verses.length} verses →`, `${c.verses.length} श्लोक →`, `${c.verses.length} श्लोक →`]))}</div></div></div></a>`; }).join('')}
    <p class="note center">${esc(L3(['Sanskrit text is ancient and in the public domain. Translations and takeaways are our own writing.', 'संस्कृत पाठ प्राचीन और सार्वजनिक है। अनुवाद और सार हमारे अपने लेखन हैं।', 'संस्कृत पाठ प्राचीन व सार्वजनिक आहे. भाषांतर व सार आमचे स्वतःचे लेखन आहे.']))}</p>` };
};

Screens.xch = (id, n) => {
  if (!MORE[id]) return Screens.gita();
  const g = XG[id]; if (!g) return xWait(id);
  const c = g.chapters.find(x => x.n === +n); if (!c) return Screens.xgita(id);
  const read = new Set(xRead(id)), many = g.chapters.length > 1;
  return { tab: 'gita', title: esc(g.title[LI()] + (many ? ' · ' + c.n : '')), html: `
    <div class="dk" style="margin-top:0;padding:20px"><div class="sa soft" style="font-size:12px">${esc(c.sa)}</div>
      <div style="font-weight:400;font-size:18.5px;line-height:1.35">${esc(c.t[LI()])}</div><div class="sm mt8 soft" style="line-height:1.6">${esc(c.s[LI()])}</div></div>
    ${c.verses.map(v => { const k = c.n + '.' + v.v;
      return `<div class="card" id="xv${v.v}"><div class="row" style="gap:10px;align-items:baseline"><span class="num f1" style="font-size:24px">${T(xRef(g, c.n, v.v))}</span>${read.has(k) ? '<span class="sm soft">✓</span>' : ''}
          <button class="pill" style="font-size:10px;padding:5px 10px" onclick="xShare('${id}',${c.n},${v.v})">${esc(L3(['share', 'शेयर करें', 'शेअर करा']))}</button></div>
        ${U.showSa ? `<div class="sa mt4" style="font-size:16px;line-height:1.6">${nl(v.sa)}</div><div class="soft mt4" style="font-size:11.5px;font-style:italic;line-height:1.5">${nl(v.tr)}</div>` : ''}
        <div class="mt8" style="font-size:calc(14.5px * var(--fs));line-height:1.6">${esc(v.m[LI()])}</div>
        <div class="mt8" style="background:var(--in);border-radius:12px;padding:10px 12px"><div class="soft" style="font-size:10px">${esc(L3(['take this with you', 'साथ ले जाइए', 'सोबत घेऊन जा']))}</div><div class="sm" style="line-height:1.5">${esc(v.t[LI()])}</div></div></div>`; }).join('')}
    <div class="row mt12" style="justify-content:space-between">${c.n > 1 ? `<a class="pill" href="#/xch/${id}/${c.n - 1}">← ${T(String(c.n - 1))}</a>` : `<a class="pill" href="#/xgita/${id}">← ${esc(g.title[LI()])}</a>`}${c.n < g.chapters.length ? `<a class="pill" href="#/xch/${id}/${c.n + 1}">${T(String(c.n + 1))} →</a>` : `<a class="pill" href="#/xquiz/${id}">${esc(L3(['quiz →', 'प्रश्नोत्तरी →', 'प्रश्नमंजूषा →']))}</a>`}</div>`,
    mount() { c.verses.forEach(v => xMark(id, c.n + '.' + v.v)); } };
};

// quiz: built from the verses themselves, so every Gita added to MORE gets one
let XQ = null;
function xNewQuiz(id) {
  const g = XG[id], all = xAll(g), pick = (arr, k) => arr.slice().sort(() => Math.random() - .5).slice(0, k);
  const many = g.chapters.length > 1;
  XQ = { id, i: 0, score: 0, ans: null, qs: pick(all, 10).map((v, n) => {
    if (many && n % 3 === 2) { // which chapter is this verse from?
      const opts = pick(g.chapters.filter(c => c.n !== v.c), 3).concat(g.chapters.find(c => c.n === v.c)).sort(() => Math.random() - .5);
      return { kind: 'ch', v, opts: opts.map(c => ({ txt: c.t, ok: c.n === v.c })) };
    }
    const wrong = pick(all.filter(x => x.t[0] !== v.t[0]), 3);
    return { kind: 't', v, opts: wrong.concat(v).sort(() => Math.random() - .5).map(x => ({ txt: x.t, ok: x === v })) };
  }) };
}
function xAnswer(k) { if (!XQ || XQ.ans != null) return; XQ.ans = k; if (XQ.qs[XQ.i].opts[k].ok) XQ.score++; const y = scrollY; render(); scrollTo(0, y); }
function xNext() { XQ.i++; XQ.ans = null; if (XQ.i >= XQ.qs.length) { const key = 'gita.quiz.' + XQ.id; try { if (XQ.score > +(localStorage.getItem(key) || 0)) localStorage.setItem(key, XQ.score); } catch {} } render(); }
Screens.xquiz = id => {
  if (!MORE[id]) return Screens.gita();
  const g = XG[id]; if (!g) return xWait(id);
  if (!XQ || XQ.id !== id) xNewQuiz(id);
  const title = esc(L3([`${g.title[0]} quiz`, `${g.title[1]} प्रश्नोत्तरी`, `${g.title[2]} प्रश्नमंजूषा`]));
  if (XQ.i >= XQ.qs.length) {
    const s = XQ.score;
    return { tab: 'gita', title, html: `<div class="dk center" style="padding:26px 18px"><div class="soft s">${esc(L3(['your score', 'आपके अंक', 'तुमचे गुण']))}</div><div class="num" style="font-size:64px">${T(`${s}/10`)}</div>
      <div class="mt8" style="font-size:14px">${esc(L3([s >= 8 ? 'Wonderful. The teaching is with you.' : s >= 5 ? 'Good. Read a chapter and try again.' : 'A fresh start. Read a little, then play again.', s >= 8 ? 'अद्भुत। उपदेश आपके साथ है।' : s >= 5 ? 'अच्छा। एक अध्याय पढ़कर फिर खेलें।' : 'नई शुरुआत। थोड़ा पढ़ें, फिर खेलें।', s >= 8 ? 'अप्रतिम. उपदेश तुमच्यासोबत आहे.' : s >= 5 ? 'छान. एक अध्याय वाचून पुन्हा खेळा.' : 'नवी सुरुवात. थोडे वाचा, मग पुन्हा खेळा.']))}</div></div>
      <div class="row gap8 mt12" style="justify-content:center"><button class="pill on" onclick="xNewQuiz('${id}');render()">${esc(L3(['play again', 'फिर खेलें', 'पुन्हा खेळा']))}</button><a class="pill" href="#/xgita/${id}">${esc(g.title[LI()])} →</a></div>` };
  }
  const q = XQ.qs[XQ.i], v = q.v, done = XQ.ans != null;
  const ask = q.kind === 'ch' ? L3(['Which chapter is this verse from?', 'यह श्लोक किस अध्याय का है?', 'हा श्लोक कोणत्या अध्यायातील आहे?']) : L3(['Which takeaway belongs to this verse?', 'इस श्लोक का सार कौन-सा है?', 'या श्लोकाचे सार कोणते?']);
  return { tab: 'gita', title, html: `
    <div class="soft center" style="font-size:11px">${T(`${XQ.i + 1}/10`)} · ${esc(L3(['score', 'अंक', 'गुण']))} ${T(String(XQ.score))}</div>
    <div class="card"><div class="sa" style="font-size:15px;line-height:1.6">${nl(v.sa)}</div><div class="mt8" style="font-size:14px;line-height:1.6">${esc(v.m[LI()])}</div></div>
    <div style="font-weight:400;font-size:16px;margin:14px 2px 8px">${esc(ask)}</div>
    <div class="col" style="gap:8px">${q.opts.map((o, k) => { const st = done ? (o.ok ? 'background:var(--ink);color:var(--onink)' : k === XQ.ans ? 'opacity:.45;text-decoration:line-through' : 'opacity:.6') : '';
      return `<button class="card" style="text-align:left;margin:0;border:0;cursor:pointer;font:inherit;font-size:14px;line-height:1.45;${st}" onclick="xAnswer(${k})">${esc(o.txt[LI()])}</button>`; }).join('')}</div>
    ${done ? `<div class="soft sm mt8">${esc(xRef(g, v.c, v.v))} · ${esc(v.t[LI()])}</div><div class="row mt12" style="justify-content:flex-end"><button class="pill on" onclick="xNext()">${esc(L3(['next →', 'अगला →', 'पुढे →']))}</button></div>` : ''}` };
};
