// Explore: practice cards, quiz levels, finish the verse, word hunt, verse pics, reading plans, glossary, topics.
'use strict';
const QUIZ_LEVEL = 10;
const quizLevels = () => Math.ceil(D.quiz.length / QUIZ_LEVEL);
const qq = a => ({ q: a[0], options: a[1], answer: a[2], ref: a[3] });

Screens.explore = () => {
  const stars = U.stars(), L = quizLevels();
  let open = 0; for (let i = 0; i < L; i++) if (i === 0 || (stars[i - 1] || 0) >= 1) open++;
  const qs = stars[open - 1] || 0, jaap = Jaap.malas(todayA());
  const tiles = [
    ['quiz\nlevels', open < L ? `can you beat lvl ${open + 1}? →` : `all ${L} levels open →`, '#/levels', null, (`lvl ${open} ` + '★'.repeat(qs)).trim()],
    ['finish\nthe verse', null, '#/quiz/verse/0', null, null, 'ahaṃ brahmā___'],
    ['ask the\nribhu gita', 'any question on your mind →', '#/ask', null, 'new'],
    ['word\nhunt', 'find the hidden words →', '#/wordsearch'],
    ['verse\npics', 'make it aesthetic →', '#/maker/9/51'],
    ['reading\nplans', `${Plans().length} reading plans →`, '#/plans'],
    ['learn the\nlingo', `${D.glossary.length} sanskrit words →`, '#/glossary', 'ब्रह्म'],
  ];
  const card = (k, t, sub, h) => `<a href="${h}" class="card" style="display:block;padding:18px">
    <div class="soft" style="font-size:11px">${T(k)}</div><div style="font-weight:400;font-size:26px;line-height:1.2;letter-spacing:-.5px">${T(t)}</div>
    <div style="font-size:10px;line-height:1.5;opacity:.85">${T(sub)}</div></a>`;
  return { tab: 'explore', html: `
    <div style="font-size:24px;margin:8px 2px">${T('Explore')}</div>
    <a href="#/jaap" class="card center" style="display:block;padding:20px 18px"><div class="soft" style="font-size:11px">${T('Daily practice')}</div>
      <div style="font-weight:400;font-size:26px;letter-spacing:-.5px">${T('Naam jaap')}</div>
      <div class="row mt8" style="justify-content:center;gap:4px">${Array.from({ length: Jaap.TARGET }, (_, k) => `<span style="width:10px;height:10px;border-radius:50%;${k < jaap ? 'background:var(--ink)' : 'border:1px solid var(--soft)'}"></span>`).join('')}</div>
      <span class="mt8" style="display:inline-block;border:1px solid var(--soft);border-radius:99px;padding:4px 12px;font-size:10px;font-weight:400;margin-top:10px">${T(jaap === 0 ? '16 malas a day · start chanting →' : `${jaap} of ${Jaap.TARGET} malas today · continue →`)}</span></a>
    ${card('Breath', 'Pranayam', 'Bhastrika · Kapalbhati · Anulom Vilom · Bhramari · Purak Kumbhak Rechak', '#/pranayam')}
    ${card('Mind', 'Dhyana', 'Guided meditation · 5, 10 or 20 minutes', '#/dhyana')}
    ${card('Body', 'Yoga Asanas', 'Surya Namaskar · Vrikshasana · Trikonasana · Bhujangasana · Shavasana and more', '#/asanas')}
    <div class="grid2 mt16" style="row-gap:20px">${tiles.map(([t, sub, h, top, tag, prev], i) => `<a href="${h}" style="position:relative;display:flex;flex-direction:column;justify-content:flex-end;height:140px;padding:14px;border-radius:16px;background:var(--in);border:2px solid var(--ink);box-shadow:4px 4px 0 var(--ink)">
      ${tag ? `<span class="sticker" style="${i % 2 ? 'left:14px;right:auto;transform:rotate(-5deg)' : 'right:14px;transform:rotate(6deg)'}">${T(tag)}</span>` : ''}
      ${top ? `<div class="sa" style="font-size:18.5px">${T(top)}</div>` : ''}
      <div style="font-weight:400;font-size:19.5px;line-height:1.2;letter-spacing:-.5px">${nl(capTr(t))}</div>
      ${prev ? `<div class="num mt4" style="font-size:13px">${T(prev)}</div>` : `<div class="mt4" style="font-size:10px;opacity:.8">${T(sub)}</div>`}</a>`).join('')}</div>
    <div class="h2">${CT('verses by topic')}</div>
    ${Topics().map((t, i) => `<a href="#/topic/${i}" class="rowcard"><div class="tile"><div><div style="font-size:8px;opacity:.75">${T('i feel')}</div>
      <div style="font-weight:400;font-size:${t.feeling.length >= 9 ? 11 : 13}px">${esc(capTr(t.feeling.toLowerCase()))}</div></div></div>
      <div class="f1"><div style="font-weight:400;font-size:22px;line-height:1.2;letter-spacing:-.5px">${esc(cap(tr(t.title)))}</div><div style="font-size:11px">${esc(cap(tr(t.subtitle)))}</div>
      <div style="font-weight:400;font-size:10px">${T(`${t.refs.length} verses →`)}</div></div></a>`).join('')}` };
};

Screens.topic = i => {
  const t = Topics()[+i]; if (!t) return Screens.explore();
  return { tab: 'explore', title: CT(t.title), html: `
    <div class="card center" style="margin-top:0;padding:24px 18px"><div style="font-size:12px">${T('i feel')}</div><div class="num" style="font-size:47px;line-height:1.25">${esc(capTr(t.feeling.toLowerCase()))}</div>
      <div style="font-weight:400;font-size:12px">${T(`${t.title.toLowerCase()} · ${t.refs.length} verses`)}</div><div style="font-size:10px">${T(t.subtitle.toLowerCase())}</div></div>
    ${t.refs.map(find).filter(Boolean).map(v => `<div class="card"><div class="num" style="font-size:34px">${T(v.ref)}</div><div class="mt4">${uvacha(v, 'left')}</div>
      <div class="sa" style="font-size:17px;line-height:1.55">${nl(tr(v.sa))}</div><div class="mt8" style="font-size:16px;line-height:1.5">“${esc(meaning(v))}”</div>
      <div class="row mt12 gap8">${btn('read', 'book', `openVerse('${v.key}')`)}${btn(null, 'image', `go('#/maker/${v.c}/${v.v}')`)}${btn('share', 'share', `shareText(find('${v.key}'))`)}</div></div>`).join('')}` };
};

// ------------------------------------------------------------------ reading plans
function planBeads(total, done) {
  const W = 300, r = Math.min(4.5, W / (total * 2.8)), y = 8;
  let s = `<svg viewBox="0 0 ${W} 16" style="width:100%;height:16px"><line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="var(--ink)" stroke-opacity=".35" stroke-width="1.2"/>`;
  for (let k = 0; k < total; k++) { const x = total === 1 ? W / 2 : r * 1.8 + (W - r * 3.6) * k / (total - 1);
    s += k < done ? `<circle cx="${x}" cy="${y}" r="${r}" fill="var(--ink)"/>` : k === done ? `<circle cx="${x}" cy="${y}" r="${r * 1.7}" fill="#ECECEC"/><circle cx="${x}" cy="${y}" r="${r * 1.15}" fill="#242424"/>`
      : `<circle cx="${x}" cy="${y}" r="${r}" fill="#ECECEC" stroke="var(--ink)" stroke-opacity=".5" stroke-width="1.2"/>`; }
  return s + '</svg>';
}
Screens.plans = () => ({ tab: 'explore', title: CT('reading plans'), html: `<p class="sm soft">${T('pick a plan. one small read a day.')}</p>` + Plans().map((p, idx) => {
  const done = U.planProgress(p), total = p.days.length;
  const tag = done >= total ? 'done ✓' : done > 0 ? 'in progress' : idx === 0 ? 'most popular' : total <= 3 ? 'quick' : null;
  return `<a href="#/plan/${p.id}" class="card row" style="margin-top:20px;padding:18px">${tag ? sticker(tag, idx % 2 ? 'transform:rotate(-5deg)' : '') : ''}
    <div class="f1"><div style="font-weight:400;font-size:18px;line-height:1.25;letter-spacing:-.4px">${CT(p.title.toLowerCase())}</div><div style="font-size:10px;margin-top:3px">${T(p.subtitle.toLowerCase())}</div>
      <div class="mt12">${planBeads(total, done)}</div><div class="mt8" style="font-weight:400;font-size:10px">${T(done === 0 ? 'start →' : done >= total ? 'completed ✓' : `${done} of ${total} done · continue →`)}</div></div>
    <div class="center"><div class="num" style="font-size:47px">${T(String(total))}</div><div style="font-size:10px">${T('days')}</div></div></a>`; }).join('') });
Screens.plan = id => {
  const p = Plans().find(x => x.id === id); if (!p) return Screens.plans();
  const done = U.planProgress(p);
  return { tab: 'explore', title: CT(p.title), html: `
    <div class="dk center" style="margin-top:0;padding:20px 18px"><div class="soft" style="font-size:11px">${T(p.subtitle.toLowerCase())}</div>
      <div style="font-weight:400;font-size:26px;line-height:1.25;letter-spacing:-.5px">${T(p.title)}</div><div class="mt12">${planBeads(p.days.length, done)}</div>
      <div class="mt8" style="font-weight:400;font-size:11px">${T(`${done} of ${p.days.length} days done`)}</div></div>
    ${p.days.map((d, i) => { const ok = U.planDone(p.id, i); return `<a href="#/planday/${p.id}/${i}" class="card row" style="margin-top:8px;padding:12px 16px">
      <span style="width:36px;height:36px;border-radius:50%;border:1.5px solid var(--ink);display:grid;place-items:center;font-weight:400;font-size:12px;${ok ? 'background:var(--ink);color:var(--onink)' : ''}">${T(ok ? '✓' : String(i + 1))}</span>
      <div class="f1"><div style="font-size:10px">${T(`day ${i + 1}`)}</div><div style="font-weight:400;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(capTr(d.title.toLowerCase()))}</div></div>
      <span style="font-weight:400;font-size:15px">→</span></a>`; }).join('')}` };
};
Screens.planday = (id, day) => {
  const p = Plans().find(x => x.id === id); if (!p) return Screens.plans(); day = +day; const d = p.days[day]; if (!d) return Screens.plan(id);
  const vs = d.refs.flatMap(expand), ok = U.planDone(id, day);
  vs.forEach(v => U.markRead(v.key));
  return { tab: 'explore', title: CT(`Day ${day + 1}`), html: `<div style="font-size:20px;margin:4px 0 8px">${T(d.title)}</div>
    ${vs.map(v => `<div style="padding:12px 0;border-bottom:.5px solid var(--line);cursor:pointer" onclick="openVerse('${v.key}')"><div class="m" style="font-weight:400">${T(v.ref)}</div>
      ${U.showSa ? `${uvacha(v, 'left')}<div class="sa soft" style="font-size:17px;line-height:1.6">${nl(tr(v.sa))}</div>` : ''}
      <div style="font-size:calc(16px * var(--fs));line-height:var(--ls)">${esc(meaning(v))}</div></div>`).join('')}
    ${wide(ok ? 'Mark as not done' : `Mark day ${day + 1} complete ✓`, `U.setPlanDay('${id}',${day},${!ok});${ok ? 'render()' : 'history.back()'}`, 'solid')}` };
};

// ------------------------------------------------------------------ glossary
Screens.glossary = () => {
  const today = wordOfDay();
  return { tab: 'explore', title: CT('learn the lingo'), html: D.glossary.map(g => { const isT = g[0] === today.word;
    return `<a class="rowcard" style="position:relative;${isT ? 'margin-top:18px;' + (isDark() ? '' : 'background:#ECECEC') : ''}" onclick="openVerse('${g[3]}')">${isT ? sticker("today's word") : ''}
      <div class="tile"><span class="sa" style="font-size:17px">${T(g[1])}</span></div>
      <div class="f1"><div style="font-weight:400;font-size:22px;letter-spacing:-.5px">${T(cap(g[0].toLowerCase()))}</div><div style="font-size:11px;line-height:1.5">${T(cap(g[2]))}</div>
        <div style="font-weight:400;font-size:10px">${T(`see it in ${g[3]} →`)}</div></div></a>`; }).join('') };
};

// ------------------------------------------------------------------ quiz
const LEVEL_NAMES = ['The basics', 'People & places', 'The chapters', 'Famous verses', 'Deeper wisdom', 'Master'];
Screens.levels = () => {
  const st = U.stars();
  return { tab: 'explore', title: CT('quiz levels'), html: `<p class="sm soft">${T('get 6 of 10 right to unlock the next level.')}</p>` +
    Array.from({ length: quizLevels() }, (_, l) => { const s = st[l] || 0, open = l === 0 || (st[l - 1] || 0) >= 1;
      return `<a ${open ? `href="#/quiz/level/${l}"` : ''} class="card row" style="margin-top:20px;${open ? '' : 'opacity:.5'}">
        ${s === 3 ? sticker('perfect') : open && s === 0 ? sticker('up next') : ''}
        <span style="width:48px;height:48px;border-radius:50%;border:2px solid var(--ink);display:grid;place-items:center">${open ? `<span class="num" style="font-size:28px">${T(String(l + 1))}</span>` : ic('lock')}</span>
        <div class="f1"><div style="font-size:10px">${T(`lvl ${l + 1}`)}</div><div style="font-weight:400;font-size:16px">${CT((LEVEL_NAMES[l] || `Level ${l + 1}`).toLowerCase())}</div></div>
        <span class="m" style="font-size:22px">${'★'.repeat(s)}${'☆'.repeat(3 - s)}</span></a>`; }).join('') };
};
function shuffleOpts(q, r) { const order = KRandom.shuffled([...q.options.keys()], r); return { ...q, options: order.map(i => q.options[i]), answer: order.indexOf(q.answer) }; }
function verseChallenge() {
  const stop = new Set(['which', 'their', 'there', 'these', 'those', 'about', 'would', 'shall', 'should', 'being', 'every', 'other', 'through']);
  const en = lang === 'en', rnd = a => a[Math.floor(Math.random() * a.length)];
  const words = v => en ? (v.en.match(/[A-Za-z]{6,}/g) || []).filter(w => !stop.has(w.toLowerCase())) : [...new Set(meaning(v).match(/[\p{L}\p{M}]{5,}/gu) || [])];
  const Cap = w => w.toLowerCase().replace(/^./, c => c.toUpperCase());
  for (;;) {
    const v = rnd(G.quotable), c = words(v); if (!c.length) continue;
    const ans = rnd(c), others = new Set();
    while (others.size < 3) { const w = rnd(words(rnd(G.quotable)) || []); if (w && w.toLowerCase() !== ans.toLowerCase()) others.add(Cap(w)); }
    const opts = [...others, Cap(ans)].sort(() => Math.random() - .5);
    const blank = en ? v.en.replace(new RegExp('\\b' + ans + '\\b'), '_____') : meaning(v).replace(ans, '_____');
    return { q: `“${blank}”`, options: opts, answer: opts.findIndex(o => o.toLowerCase() === ans.toLowerCase()), ref: v.key, verse: true };
  }
}
let Q = null;
Screens.quiz = (mode, level) => {
  level = +level || 0;
  const key = mode + '/' + level;
  if (!Q || Q.key !== key) {
    const a = todayA(), ed = epochDay(a);
    const qs = mode === 'level' ? D.quiz.slice(level * QUIZ_LEVEL, level * QUIZ_LEVEL + QUIZ_LEVEL).map(qq).map(q => shuffleOpts(q, KRandom.ofInt(0 * 31 + level)))
      : mode === 'verse' ? Array.from({ length: 10 }, verseChallenge)
      : KRandom.shuffled(D.quiz, KRandom.ofLong(ed)).slice(0, 5).map(qq).map(q => shuffleOpts(q, KRandom.ofLong(ed)));
    Q = { key, mode, level, qs, i: 0, score: 0, picked: null, round: 0, recorded: false };
  }
  const title = mode === 'level' ? `Level ${level + 1}` : mode === 'verse' ? 'Complete the verse' : 'Quiz of the day';
  const n = Q.qs.length;
  if (Q.i >= n) {
    const stars = Q.score === n ? 3 : Q.score >= n * .8 ? 2 : Q.score >= n * .6 ? 1 : 0;
    if (!Q.recorded) { Q.recorded = true; U.quizAttempts = U.quizAttempts + 1; if (mode === 'level') U.setStars(level, stars); if (mode === 'daily') U.dailyQuizDate = dstr(todayA()); }
    return { tab: 'explore', title: CT(title), html: `<div class="dk center" style="padding:28px 0;margin-top:0">
      <div style="font-weight:400;font-size:15.5px">${T(Q.score === n ? 'no notes. perfect.' : stars >= 2 ? 'you ate that.' : stars === 1 ? 'nice, you passed.' : 'keep learning, you got this.')}</div>
      <div class="num" style="font-size:71px;line-height:1.2">${T(`${Q.score}/${n}`)}</div>${mode === 'level' ? `<div class="m" style="font-size:34px">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>` : ''}</div>
      ${wide('play again', 'quizAgain()')}${mode === 'level' && stars >= 1 && level + 1 < quizLevels() ? wide('next level →', `Q=null;location.replace('#/quiz/level/${level + 1}')`, 'solid') : ''}` };
  }
  const q = Q.qs[Q.i], p = Q.picked;
  return { tab: 'explore', title: CT(title), html: `
    <div class="row"><span class="f1" style="font-weight:400;font-size:12px">${T(`q${Q.i + 1}/${n}`)}</span><span class="sticker" style="position:static;transform:rotate(4deg)">${T(`score ${Q.score}`)}</span></div>
    <div class="mt8">${progress((Q.i + 1) / n)}</div>
    <div class="mt12 ${q.verse ? 'num' : ''}" style="${q.verse ? 'font-size:22px;line-height:1.4' : 'font-weight:400;font-size:18.5px;line-height:1.45;letter-spacing:-.3px'}">${T(q.q)}</div>
    ${q.options.map((o, i) => { const right = p != null && i === q.answer, wrong = p != null && i === p && i !== q.answer;
      return `<button class="card row" style="width:100%;border:0;text-align:left;cursor:pointer;${right ? 'background:var(--ink);color:var(--onink)' : wrong ? `background:${isDark() ? '#313131' : '#D9D9D9'}` : ''}" onclick="quizPick(${i})">
        <span class="num" style="font-size:20.5px;width:28px">${T('abcd'[i])}</span><span class="f1" style="font-size:13px;font-weight:300">${T(o)}</span><span style="font-weight:400">${right ? '✓' : wrong ? '✗' : ''}</span></button>`; }).join('')}
    ${p != null ? `${q.ref && find(q.ref) ? `<div class="dk" style="padding:14px"><div style="font-weight:400;font-size:11px">${T(`from ribhu gita ${refOf(q.ref)}`)}</div>
      <div class="mt4" style="font-size:12px;display:-webkit-box;-webkit-line-clamp:5;-webkit-box-orient:vertical;overflow:hidden">${esc(meaning(find(q.ref)))}</div></div>` : ''}
      ${wide(Q.i === n - 1 ? 'see score →' : 'next →', 'quizNext()')}` : ''}` };
};
function quizPick(i) { if (Q.picked != null) return; Q.picked = i; if (i === Q.qs[Q.i].answer) Q.score++; render(); }
function quizNext() { Q.i++; Q.picked = null; render(); }
function quizAgain() {
  Q.round++; const r = Q.round, a = todayA(), ed = epochDay(a);
  Q.qs = Q.mode === 'level' ? D.quiz.slice(Q.level * QUIZ_LEVEL, Q.level * QUIZ_LEVEL + QUIZ_LEVEL).map(qq).map(q => shuffleOpts(q, KRandom.ofInt(r * 31 + Q.level)))
    : Q.mode === 'verse' ? Array.from({ length: 10 }, verseChallenge) : KRandom.shuffled(D.quiz, KRandom.ofLong(ed)).slice(0, 5).map(qq).map(q => shuffleOpts(q, KRandom.ofLong(ed)));
  Q.i = 0; Q.score = 0; Q.picked = null; Q.recorded = false; render();
}

// ------------------------------------------------------------------ word hunt
const SEARCH_WORDS = ['BRAHMAN', 'ATMAN', 'SHIVA', 'RIBHU', 'NIDAGHA', 'SKANDA', 'MAYA', 'MOKSHA', 'JNANA', 'CHIT', 'ANANDA', 'MANAS', 'BUDDHI', 'GURU', 'KAILASA', 'TURIYA', 'PRANAVA', 'SAMSARA', 'ADVAITA', 'SATYA', 'PEACE', 'SELF', 'BLISS', 'OM'];
let WS = null;
function makePuzzle(size = 10, count = 8) {
  const grid = Array.from({ length: size }, () => Array(size).fill(' ')), placed = {}, dirs = [[0, 1], [1, 0], [1, 1], [-1, 1]];
  const R = n => Math.floor(Math.random() * n);
  for (const w of SEARCH_WORDS.slice().sort(() => Math.random() - .5)) {
    if (Object.keys(placed).length >= count) break; if (w.length > size) continue;
    for (let t = 0; t < 80 && !placed[w]; t++) {
      const [dr, dc] = dirs[R(4)], r0 = R(size), c0 = R(size), cells = [...w].map((_, i) => [r0 + dr * i, c0 + dc * i]);
      if (cells.every(([r, c], i) => r >= 0 && r < size && c >= 0 && c < size && (grid[r][c] === ' ' || grid[r][c] === w[i]))) { cells.forEach(([r, c], i) => grid[r][c] = w[i]); placed[w] = cells; }
    }
  }
  const letters = 'ABCDEFGHIJKLMNOPRSTUVY';
  for (const row of grid) for (let c = 0; c < size; c++) if (row[c] === ' ') row[c] = letters[R(letters.length)];
  return { size, grid, words: placed, found: [], start: null, drag: null, miss: false };
}
Screens.wordsearch = () => {
  if (!WS) WS = makePuzzle();
  const p = WS, foundCells = new Set(p.found.flatMap(w => p.words[w].map(c => c.join(','))));
  const sel = p.start ? new Set(wsLine(p.start, p.drag || p.start).map(c => c.join(','))) : new Set();
  const all = Object.keys(p.words).sort();
  return { tab: 'explore', title: CT('word hunt'), html: `
    <p class="sm soft">${T('slide across a word, or tap its first letter and then its last letter.')}</p>
    <div class="card" style="padding:8px;touch-action:none;user-select:none;-webkit-user-select:none" id="wsg">
      <div style="display:grid;grid-template-columns:repeat(${p.size},1fr);gap:4px">${p.grid.map((row, r) => row.map((ch, c) => { const k = r + ',' + c;
        return `<div data-r="${r}" data-c="${c}" style="aspect-ratio:1;display:grid;place-items:center;border-radius:6px;font-weight:400;font-size:13.5px;font-family:Unbounded,sans-serif !important;
          background:${sel.has(k) ? 'var(--m)' : foundCells.has(k) ? 'var(--found)' : 'var(--in)'};color:${sel.has(k) ? '#242424' : 'var(--ink)'}">${ch}</div>`; }).join('')).join('')}</div></div>
    <div class="mt12" style="font-weight:400;font-size:15.5px">${T(`found ${p.found.length} of ${all.length}`)}${p.miss ? '  ·  ' + T('not a word, try again') : ''}</div>
    <div class="row wrap gap8 mt8">${all.map(w => { const hit = p.found.includes(w); return `<span style="border:1.5px solid var(--ink);border-radius:99px;padding:5px 10px;font-size:11px;font-weight:400;font-family:Unbounded,sans-serif !important;${hit ? 'background:var(--found);text-decoration:line-through' : ''}">${hit ? '✓ ' : ''}${w}</span>`; }).join('')}</div>
    ${p.found.length === all.length ? `<div class="mt12" style="font-weight:400;font-size:15.5px">${T('found them all. well played')}</div>` : ''}
    ${wide('new puzzle', 'WS=null;render()')}`,
    mount() {
      const g = $('#wsg'); let dragging = false, moved = false;
      const cellAt = e => { for (const d of g.querySelectorAll('[data-r]')) { const r = d.getBoundingClientRect(); if (e.clientX >= r.left - 2 && e.clientX <= r.right + 2 && e.clientY >= r.top - 2 && e.clientY <= r.bottom + 2) return [+d.dataset.r, +d.dataset.c]; } return null; };
      g.onpointerdown = e => { const c = cellAt(e); if (!c) return; e.preventDefault(); dragging = true; moved = false; WS.tapStart = WS.start; WS.start = c; WS.drag = c; WS.miss = false; try { g.setPointerCapture(e.pointerId); } catch {} paint(); };
      g.onpointermove = e => { if (!dragging) return; const c = cellAt(e); if (c && (c[0] !== WS.drag[0] || c[1] !== WS.drag[1])) { WS.drag = c; moved = true; paint(); } };
      g.onpointerup = () => { if (!dragging) return; dragging = false;
        const s = WS.start, e2 = WS.drag;
        if (moved && (s[0] !== e2[0] || s[1] !== e2[1])) { WS.miss = !wsTry(s, e2); WS.start = null; WS.drag = null; }
        else { // a tap: first letter, then last letter
          const prev = WS.tapStart;
          if (prev && !(prev[0] === s[0] && prev[1] === s[1])) { if (wsTry(prev, s)) { WS.start = null; } else { WS.miss = true; WS.start = s; } }
          else if (prev && prev[0] === s[0] && prev[1] === s[1]) WS.start = null;
          WS.drag = null; }
        render(); };
      function paint() { const sel = new Set(wsLine(WS.start, WS.drag).map(c => c.join(','))); g.querySelectorAll('[data-r]').forEach(d => { const k = d.dataset.r + ',' + d.dataset.c; if (sel.has(k)) { d.style.background = 'var(--m)'; d.style.color = '#242424'; } else { const f = WS.found.some(w => WS.words[w].some(c => c.join(',') === k)); d.style.background = f ? 'var(--found)' : 'var(--in)'; d.style.color = 'var(--ink)'; } }); }
    } };
};
function wsLine(a, b) {
  const dr = b[0] - a[0], dc = b[1] - a[1];
  if (!(dr === 0 || dc === 0 || Math.abs(dr) === Math.abs(dc))) return [a];
  const n = Math.max(Math.abs(dr), Math.abs(dc)), sr = Math.sign(dr), sc = Math.sign(dc);
  return Array.from({ length: n + 1 }, (_, i) => [a[0] + sr * i, a[1] + sc * i]);
}
function wsTry(a, b) {
  const eq = (x, y) => x[0] === y[0] && x[1] === y[1];
  const hit = Object.entries(WS.words).find(([w, cells]) => !WS.found.includes(w) && ((eq(cells[0], a) && eq(cells[cells.length - 1], b)) || (eq(cells[cells.length - 1], a) && eq(cells[0], b))));
  if (hit) WS.found.push(hit[0]); return !!hit;
}

// ------------------------------------------------------------------ verse pics (same four designs as the app, drawn on a canvas)
const MK = { tpl: 0, story: true, sa: true, en: true, key: null };
const TPL = ['shloka', 'big type', 'chat', 'receipt'];
Screens.maker = (c, v) => {
  const k = c + '.' + v; if (MK.key == null || MK.from !== k) { MK.key = find(k) ? k : verseOfDay().key; MK.from = k; }
  const chip = (l, on, fn) => `<button class="chip ${on ? 'on' : ''}" onclick="${fn}">${T(l)}</button>`;
  return { tab: 'explore', title: CT('verse pics'), html: `
    <div class="center"><canvas id="pic" style="width:${MK.story ? 72 : 90}%;border-radius:18px;border:2px solid var(--ink)"></canvas></div>
    <div class="mt12" style="font-weight:400;font-size:13.5px">${CT('template')}</div>
    <div class="hscroll mt8">${TPL.map((n, i) => chip(n, MK.tpl === i, `MK.tpl=${i};render()`)).join('')}</div>
    <div class="mt12" style="font-weight:400;font-size:13.5px">${CT('size')}</div>
    <div class="row gap8 mt8">${chip('story 9:16', MK.story, 'MK.story=true;render()')}${chip('post 4:5', !MK.story, 'MK.story=false;render()')}</div>
    <div class="row gap8 mt12 wrap">${MK.tpl !== 3 ? chip('sanskrit', MK.sa, 'if(MK.en||!MK.sa){MK.sa=!MK.sa};render()') : ''}${chip('english', MK.en, 'if(MK.sa||!MK.en||MK.tpl===3){MK.en=!MK.en};render()')}
      ${chip('random verse', false, 'MK.key=randomQuote().key;render()')}</div>
    <div class="grid2 mt16">${btn('share', 'share', 'sharePic()', 'style="height:46px;justify-content:center"')}${btn('save to gallery', null, 'savePic()', 'style="height:46px;justify-content:center"')}</div>`,
    async mount() { await document.fonts.ready; drawPic($('#pic')); } };
};
function wrapText(x, text, maxW) { // returns lines, keeping explicit line breaks
  const out = [];
  for (const para of String(text).split('\n')) {
    const words = para.split(' '); let line = '';
    for (const w of words) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; }
    out.push(line);
  }
  return out;
}
function fitText(x, text, font, start, maxW, maxH, lh = 1.1) {
  let size = start;
  for (;;) { x.font = font(size); const lines = wrapText(x, text, maxW); const h = lines.length * size * lh; if (h <= maxH || size < 20) return { lines, size, h, lh }; size *= 0.92; }
}
function drawLines(x, f, left, top, width, align = 'left', color) {
  x.textAlign = align; x.textBaseline = 'top'; if (color) x.fillStyle = color;
  const ax = align === 'center' ? left + width / 2 : left;
  f.lines.forEach((l, i) => x.fillText(l, ax, top + i * f.size * f.lh));
}
function punch(v) {
  const c = D.punch[v.ref];
  if (c) return { line: tr(c.line), take: tr(c.take), items: c.items.map(p => [tr(p[0]), tr(p[1])]), total: tr(c.total), curated: true };
  const first = meaning(v).split(/(?<=[;.:!?])\s/)[0].trim().replace(/[;:,]+$/, '');
  let line = (first.length > 80 ? first.slice(0, 78).replace(/\s\S*$/, '') + '…' : first).toLowerCase(); if (!/[.…]$/.test(line)) line = tr(line + '.');
  return { line, take: tr('read it slowly. let it sink in.'), items: [[tr('wisdom'), tr('1x')], [tr('doubt'), tr('0x')]], total: tr('clarity'), curated: false };
}
function drawPic(cv) {
  if (!cv) return;
  const v = find(MK.key), w = 1080, h = MK.story ? 1920 : 1350; cv.width = w; cv.height = h;
  const x = cv.getContext('2d'), p = punch(v), deva = lang !== 'en';
  const F = { sa: s => `${s}px 'Yatra One'`, serif: s => deva ? `${s}px 'Yatra One'` : `${s}px Tinos`, bold: s => deva ? `${s}px 'Yatra One'` : `400 ${s}px Unbounded`,
    medium: s => deva ? `${s}px 'Yatra One'` : `300 ${s}px Unbounded`, mono: s => deva ? `${s}px 'Yatra One'` : `${s}px ui-monospace, Menlo, monospace` };
  const INK = '#242424', CREAM = '#ECECEC', ref = tr(`ribhu gita ${v.ref}`);
  const text = (t, font, color, xx, yy, align = 'left') => { x.font = font; x.fillStyle = color; x.textAlign = align; x.textBaseline = 'alphabetic'; x.fillText(t, xx, yy); };
  const mean = meaning(v), sa = tr(v.sa);
  if (MK.tpl === 0) { // shloka on paper
    x.fillStyle = CREAM; x.fillRect(0, 0, w, h); const m = 120, W = w - 2 * m;
    const fs = (MK.sa || !MK.en) ? fitText(x, sa, F.sa, 72, W, h * 0.42, 1.25) : null, fm = (MK.en || !MK.sa) ? fitText(x, mean, F.medium, 44, W, h * 0.3, 1.3) : null;
    const gap = fs && fm ? 110 : 0, total = (fs ? fs.h : 0) + (fm ? fm.h : 0) + gap; let y = (h - total) / 2 - 30;
    if (fs) { x.font = F.sa(fs.size); drawLines(x, fs, m, y, W, 'center', INK); y += fs.h; }
    if (fs && fm) { x.fillStyle = INK; x.fillRect(w / 2 - 45, y + gap / 2 - 2, 90, 4); y += gap; }
    if (fm) { x.font = F.medium(fm.size); drawLines(x, fm, m, y, W, 'center', INK); }
    text(ref, F.medium(32), '#5F5F5F', w / 2, h - 100, 'center');
  } else if (MK.tpl === 1) { // big type
    x.fillStyle = INK; x.fillRect(0, 0, w, h); const m = 100, soft = '#7D7D7D';
    text(v.ref, F.medium(44), soft, m, 150);
    const big = fitText(x, p.curated ? p.take : p.line, F.bold, 150, w - 2 * m, h * 0.55, 0.98); const top = (h - big.h) / 2 - 40;
    x.font = F.bold(big.size); drawLines(x, big, m, top, w - 2 * m, 'left', CREAM);
    if (MK.sa) { const f = fitText(x, sa.split('\n')[0], F.sa, 44, w - 2 * m, h * 0.1); x.font = F.sa(f.size); drawLines(x, f, m, top + big.h + 50, w - 2 * m, 'left', soft); }
    text(tr('ribhu gita'), F.medium(36), soft, m, h - 110); text('ऋ', F.sa(76), CREAM, w - m, h - 100, 'right');
  } else if (MK.tpl === 2) { // chat with Ribhu
    x.fillStyle = INK; x.fillRect(0, 0, w, h); const m = 80;
    x.fillStyle = CREAM; x.beginPath(); x.arc(m + 50, 170, 50, 0, 7); x.fill(); text('ऋ', F.sa(52), INK, m + 50, 188, 'center');
    text(L3(['ribhu', 'ऋभु']), F.bold(44), CREAM, m + 125, 165); text(tr('online'), F.medium(30), '#7D7D7D', m + 125, 212);
    x.fillStyle = '#404040'; x.fillRect(m, 280, w - 2 * m, 2);
    const t = Topics().find(tt => tt.refs.some(r => find(r) === v)), ask = t ? L3([`ribhu, i feel ${t.feeling.toLowerCase()}`, `ऋभु, मन ${tr(t.feeling.toLowerCase())} है`]) : L3(['ribhu, who am i?', 'ऋभु, मैं कौन हूँ?']);
    const answer = (p.curated ? p.take : p.line) + (MK.en && p.curated ? '\n\n' + p.line : '') + `  — ${v.ref}`;
    const maxW = w * 0.72;
    x.font = F.medium(46); const qL = { lines: wrapText(x, ask, maxW - 80), size: 46, lh: 1.15 }; qL.h = qL.lines.length * 46 * 1.15;
    const aL = fitText(x, answer, F.medium, 50, maxW - 80, h * 0.4, 1.15);
    const bubble = (L, font, right, top, fill, color) => { x.font = font(L.size); const bw = Math.max(...L.lines.map(l => x.measureText(l).width)) + 80, left = right ? w - m - bw : m, bh = L.h + 60;
      x.fillStyle = fill; x.beginPath(); x.roundRect(left, top, bw, bh, 46); x.fill(); if (right) x.fillRect(left + bw - 40, top + bh - 40, 40, 40); else x.fillRect(left, top + bh - 40, 40, 40);
      drawLines(x, L, left + 40, top + 30, bw - 80, 'left', color); return top + bh; };
    let y = Math.max(340, (h - (qL.h + aL.h + 220)) / 2);
    y = bubble(qL, F.medium, false, y, '#4D4D4D', CREAM) + 60; y = bubble(aL, F.medium, true, y, CREAM, INK) + 26;
    text(tr('seen ✓'), F.medium(30), '#7D7D7D', w - m, y + 30, 'right'); text(`${ref} · ${L3(['ribhu daily', 'ऋभु दैनिक'])}`, F.medium(32), '#7D7D7D', w / 2, h - 90, 'center');
  } else { // receipt
    x.fillStyle = CREAM; x.fillRect(0, 0, w, h); const left = 120, right = w - 120, inner = right - left - 100, dash = Array(18).fill('-').join(' ');
    const today = todayA(), lines = [[L3(['RIBHU DAILY', 'ऋभु दैनिक']), 'c'], [tr(`order #${v.ref}`), 'c'], [`${String(today[2]).padStart(2, '0')}.${String(today[1]).padStart(2, '0')}.${today[0]}`, 'c'], [dash, 'c'], ...p.items, [dash, 'c'], [tr('total'), p.total], [dash, 'c']];
    const en = MK.en ? (() => { x.font = F.mono(36); const ls = wrapText(x, tr(`“${mean}”`), inner); return { lines: ls, size: 36, lh: 1.2, h: ls.length * 36 * 1.2 }; })() : null;
    const lh = 66, contentH = lines.length * lh + (en ? en.h : 0) + 260, top = Math.max(80, (h - contentH) / 2), bottom = top + contentH;
    x.fillStyle = '#FFFFFF'; x.beginPath(); x.moveTo(left, top); x.lineTo(right, top); x.lineTo(right, bottom); let xx = right, up = true; while (xx > left) { xx -= 30; x.lineTo(Math.max(left, xx), up ? bottom - 22 : bottom); up = !up; } x.closePath(); x.fill();
    let y = top + 90;
    for (const [a, b] of lines) { if (b === 'c') text(a, a === L3(['RIBHU DAILY', 'ऋभु दैनिक']) ? (deva ? F.mono(56) : 'bold 56px ui-monospace, Menlo, monospace') : F.mono(44), INK, w / 2, y, 'center');
      else { const bold = a === tr('total'), f = bold ? (deva ? F.mono(48) : 'bold 48px ui-monospace, Menlo, monospace') : F.mono(44); text(a, f, INK, left + 50, y); text(b || '', f, INK, right - 50, y, 'right'); } y += lh; }
    if (en) { x.font = F.mono(36); drawLines(x, en, left + 50, y - 50, inner, 'center', INK); y += en.h; }
    text(tr('thank you, come again'), F.mono(44), INK, w / 2, y + 50, 'center');
    x.fillStyle = INK; let bx = left + 150, k = 0; while (bx < right - 150) { const bw = (k * 7 + v.v) % 3 === 0 ? 8 : 4; x.fillRect(bx, y + 90, bw, 70); bx += bw + 7; k++; }
    text(ref, F.medium(32), INK, w / 2, h - 70, 'center');
  }
}
const picName = () => `ribhu_${MK.key.replace('.', '_')}_${TPL[MK.tpl].replace(' ', '')}.png`;
function picBlob() { return new Promise(r => $('#pic').toBlob(r, 'image/png')); }
async function sharePic() {
  const b = await picBlob(), f = new File([b], picName(), { type: 'image/png' });
  try { if (navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f] }); return; } } catch { return; }
  savePic();
}
async function savePic() { const b = await picBlob(), a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = picName(); a.click(); }
