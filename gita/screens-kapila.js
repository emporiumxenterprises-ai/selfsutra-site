// ================================================================== Kapila Gita (Shrimad Bhagavatam 3.25-3.33), same data as the Android app
let KAPILA = null;
const loadKapila = () => fetch('kapila.json').then(r => r.json()).then(d => { KAPILA = d; });
const kRead = () => { try { return JSON.parse(localStorage.getItem('gita.kapilaRead') || '[]'); } catch { return []; } };
const kMark = k => { try { const s = new Set(kRead()); s.add(k); localStorage.setItem('gita.kapilaRead', JSON.stringify([...s])); } catch {} };
Screens.kapila = () => {
  if (!KAPILA) { loadKapila().then(render); return { tab: 'gita', title: CT('Kapila Gita'), html: '<p class="soft center" style="margin-top:30vh">…</p>' }; }
  const read = new Set(kRead()), all = KAPILA.chapters.reduce((a, c) => a + c.verses.length, 0);
  return { tab: 'gita', title: esc(KAPILA.title[LI()]), html: `
    <div class="dk" style="margin-top:0"><div style="font-weight:400;font-size:18px;line-height:1.35">${esc(KAPILA.sub[LI()])}</div>
      <div class="sm soft mt4">${esc(KAPILA.src[LI()])}</div>
      <div class="row mt12" style="align-items:flex-end;gap:8px"><span class="num" style="font-size:40px">${T(String(read.size))}</span><span style="font-size:12px;padding-bottom:6px">${esc(L3([`of ${all} verses read`, `${all} में से श्लोक पढ़े`, `${all} पैकी श्लोक वाचले`]))}</span></div>
      <div class="mt8">${progress(read.size / all)}</div></div>
    ${KAPILA.chapters.map(c => { const here = c.verses.filter(v => read.has(c.ref + '.' + v.v)).length;
      return `<a href="#/kchapter/${c.n}" class="card" style="display:block">
        <div class="row" style="gap:12px;align-items:flex-start"><span class="num" style="font-size:38px;width:48px;flex:none">${T(String(c.n).padStart(2, '0'))}</span>
        <div class="f1"><div class="soft" style="font-size:10px">${esc(L3(['Bhagavatam ', 'भागवत ', 'भागवत ']) + c.ref)}</div><div style="font-weight:400;font-size:15px;line-height:1.35">${esc(c.t[LI()])}</div>
          <div class="sm soft mt4" style="line-height:1.5;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(c.s[LI()])}</div>
          <div class="mt4" style="font-size:9.5px">${esc(here ? `${here} / ${c.verses.length}` : L3([`${c.verses.length} verses →`, `${c.verses.length} श्लोक →`, `${c.verses.length} श्लोक →`]))}</div></div></div></a>`; }).join('')}` };
};
Screens.kchapter = n => {
  if (!KAPILA) { loadKapila().then(render); return { tab: 'gita', title: CT('Kapila Gita'), html: '<p class="soft center" style="margin-top:30vh">…</p>' }; }
  const c = KAPILA.chapters.find(x => x.n === +n); if (!c) return Screens.kapila();
  const read = new Set(kRead());
  return { tab: 'gita', title: esc(KAPILA.title[LI()] + ' · ' + c.n), html: `
    <div class="dk" style="margin-top:0;padding:20px"><div class="soft" style="font-size:10px">${esc(L3(['Shrimad Bhagavatam ', 'श्रीमद्भागवत ', 'श्रीमद्भागवत ']) + c.ref)}</div>
      <div style="font-weight:400;font-size:18.5px;line-height:1.35">${esc(c.t[LI()])}</div><div class="sm mt8 soft" style="line-height:1.6">${esc(c.s[LI()])}</div></div>
    ${c.verses.map(v => { const k = c.ref + '.' + v.v;
      return `<div class="card" id="kv${esc(v.v)}"><div class="row" style="gap:10px;align-items:baseline"><span class="num" style="font-size:24px">${T(String(v.v))}</span>${read.has(k) ? '<span class="sm soft">✓</span>' : ''}</div>
        ${U.showSa ? `<div class="sa mt4" style="font-size:16px;line-height:1.6">${esc(v.sa)}</div><div class="soft mt4" style="font-size:11.5px;font-style:italic;line-height:1.5">${esc(v.tr)}</div>` : ''}
        <div class="mt8" style="font-size:calc(14.5px * var(--fs));line-height:1.6">${esc(v.m[LI()])}</div>
        <details class="mt8" ontoggle="this.open&&kMark('${k}')"><summary class="soft" style="font-size:11px;cursor:pointer">${esc(L3(['purport', 'भावार्थ', 'भावार्थ']))}</summary>
          <div class="sm mt4" style="line-height:1.65">${esc(v.p[LI()])}</div></details></div>`; }).join('')}
    <div class="row mt12" style="justify-content:space-between">${c.n > 1 ? `<a class="pill" href="#/kchapter/${c.n - 1}">← ${T(String(c.n - 1))}</a>` : '<span></span>'}${c.n < KAPILA.chapters.length ? `<a class="pill" href="#/kchapter/${c.n + 1}">${T(String(c.n + 1))} →</a>` : ''}</div>`,
    mount() { c.verses.forEach(v => kMark(c.ref + '.' + v.v)); } };
};
