// Daily practice: Trikal Sandhya, Naam Jaap, Pranayam, Yoga Asanas, guided Dhyana.
'use strict';

// ================================================================== Naam Jaap (108 beads a mala, 16 malas a day)
const Jaap = {
  BEADS: 108, TARGET: 16, CATCH_UP: 2,
  beads(a) { return P.get('jaap_d:' + dstr(a), 0); },
  malas(a) { return Math.floor(Jaap.beads(a) / Jaap.BEADS); },
  add(a, n) { const b = Jaap.beads(a); if (n > 0 && Math.floor((b + n) / Jaap.BEADS) > Math.floor(b / Jaap.BEADS)) DayLog.mark(); P.set('jaap_d:' + dstr(a), Math.max(0, b + n)); },
  get mantra() { return P.get('jaap_mantra', 0); }, set mantra(v) { P.set('jaap_mantra', v); },
  get catchUpOn() { return P.get('jaap_catchUp', true); }, set catchUpOn(v) { P.set('jaap_catchUp', v); },
  streak(a) { let d = Jaap.malas(a) > 0 ? a : addD(a, -1), n = 0; while (Jaap.malas(d) > 0 && n < 3650) { n++; d = addD(d, -1); } return n; },
  catchUpLeft(a) {
    let started = null; for (let i = 1; i <= 60; i++) { const d = addD(a, -i); if (Jaap.beads(d) > 0) started = d; }
    if (!started) return 0;
    let missed = 0, extra = 0;
    for (let i = 1; i <= 7; i++) { const d = addD(a, -i); if (epochDay(d) < epochDay(started)) continue; const m = Jaap.malas(d); if (m < Jaap.TARGET) missed += Jaap.TARGET - m; else extra += m - Jaap.TARGET; }
    extra += Math.max(0, Jaap.malas(a) - Jaap.TARGET); return Math.max(0, missed - extra);
  },
  goal(a) { if (!Jaap.catchUpOn) return Jaap.TARGET; const left = Jaap.catchUpLeft(a) + Math.max(0, Jaap.malas(a) - Jaap.TARGET); return Jaap.TARGET + Math.min(Jaap.CATCH_UP, left); },
};
let wakeLock = null;
async function keepAwake(on) { try { if (on && 'wakeLock' in navigator) wakeLock = await navigator.wakeLock.request('screen'); else if (!on && wakeLock) { await wakeLock.release(); wakeLock = null; } } catch {} }
const buzz = ms => { try { navigator.vibrate && navigator.vibrate(ms); } catch {} };

Screens.jaap = () => {
  const a = todayA(), beads = Jaap.beads(a), malas = Math.floor(beads / Jaap.BEADS), inMala = beads % Jaap.BEADS, goal = Jaap.goal(a), streak = Jaap.streak(a);
  const mantra = D.mantras[Jaap.mantra] || D.mantras[0], left = Jaap.catchUpLeft(a);
  const missedNudge = malas === 0 && Jaap.malas(addD(a, -1)) === 0 && Jaap.streak(addD(a, -2)) > 0;
  let dots = ''; const R = 45, br = 2 * Math.PI * R / Jaap.BEADS * .36;
  for (let k = 0; k < Jaap.BEADS; k++) { const g = -Math.PI / 2 + 2 * Math.PI * k / Jaap.BEADS, x = 50 + Math.cos(g) * R, y = 50 + Math.sin(g) * R;
    dots += k < inMala ? `<circle cx="${x}" cy="${y}" r="${br}" fill="var(--ink)"/>` : k === inMala ? `<circle cx="${x}" cy="${y}" r="${br * 1.5}" fill="var(--m)"/>` : `<circle cx="${x}" cy="${y}" r="${br}" fill="var(--pg)" stroke="var(--soft)" stroke-width=".35"/>`; }
  return { tab: 'today', title: CT('Naam Jaap'), html: `
    ${missedNudge ? `<div class="dk center sm" style="margin-top:0">${T("You missed yesterday — that's okay. Never miss twice: one mala today brings you back.")}</div>` : ''}
    <div class="hscroll mt8">${D.mantras.map((m, i) => `<button class="pill ${i === Jaap.mantra ? 'on' : ''}" onclick="Jaap.mantra=${i};render()">${T(m.name)}</button>`).join('')}</div>
    <div class="center mt12"><div class="sa" style="font-size:20px;line-height:1.5">${nl(tr(mantra.sa))}</div><div class="soft" style="font-size:13px">${nl(tr(mantra.tr))}</div></div>
    <div id="mala" style="position:relative;width:86%;max-width:380px;aspect-ratio:1;margin:14px auto 0;border-radius:50%;cursor:pointer;user-select:none;-webkit-user-select:none;touch-action:manipulation">
      <svg viewBox="0 0 100 100" style="position:absolute;inset:0;width:100%;height:100%"><circle cx="50" cy="50" r="${R}" fill="none" stroke="var(--soft)" stroke-opacity=".35" stroke-width=".4"/>${dots}</svg>
      <div style="position:absolute;inset:0;display:grid;place-items:center;text-align:center"><div>
        <div class="num" style="font-size:64px">${T(String(inMala))}</div><div class="soft s">${T(`of ${Jaap.BEADS}`)}</div>
        <div class="soft s mt8">${T('tap to chant')}</div></div></div></div>
    <div class="center mt12" style="font-weight:400;font-size:17px">${T(`${malas} of ${goal} malas`)}</div>
    <div class="row mt8" style="justify-content:center;gap:4px">${Array.from({ length: goal }, (_, k) => `<span style="width:10px;height:10px;border-radius:50%;${k < malas ? 'background:var(--ink)' : 'border:1px solid var(--soft)'}"></span>`).join('')}</div>
    ${malas >= goal ? `<div class="dk center mt12">${T(`Today's ${goal} malas are complete 🙏 Har Har Mahadev!`)}</div>` : ''}
    <div class="center mt12">${beads > 0 ? `<button class="pill" onclick="Jaap.add(todayA(),-1);render()">${T('Undo')}</button>` : ''}</div>
    <div class="card"><div style="font-weight:400">${T(streak > 0 ? `${streak}-day streak · one mala a day keeps it going` : 'Chant one mala today to start a streak')}</div></div>
    <div class="card row"><div class="f1"><div style="font-weight:400">${T('Catch up gently')}</div>
      <div class="s soft">${T(!Jaap.catchUpOn ? `Off — your goal stays at ${Jaap.TARGET} malas.` : left > 0 ? `${left} missed malas this week. We add just +${Jaap.CATCH_UP} a day until you're caught up.` : "You're all caught up for this week.")}</div></div>
      <label class="switch"><input type="checkbox" ${Jaap.catchUpOn ? 'checked' : ''} onchange="Jaap.catchUpOn=this.checked;render()"><span></span></label></div>`,
    mount() {
      keepAwake(true); onLeave(() => keepAwake(false));
      $('#mala').onclick = () => { const a = todayA(), before = Jaap.malas(a); Jaap.add(a, 1); const after = Jaap.malas(a); buzz(after > before ? 120 : 8);
        if (after > before) render(); else { const y = scrollY; render(); scrollTo(0, y); } };
    } };
};

// ================================================================== Pranayam
Screens.pranayam = i => {
  if (i != null) return pranaSession(+i);
  return { tab: 'today', title: CT('Pranayam'), html: D.pranayam.map((p, k) => `<a href="#/pranayam/${k}" class="rowcard">
      <div class="tile"><span style="font-weight:400;font-size:26px">${k + 1}</span></div>
      <div class="f1"><div style="font-weight:400;font-size:19px;letter-spacing:-.5px">${T(p.name)}</div><div class="sa" style="font-size:13px">${p.sa}</div>
        <div style="font-size:11px;line-height:1.45">${T(p.what)}</div><div style="font-weight:400;font-size:10px">${T('start →')}</div></div></a>`).join('') +
    `<p class="note">${T('Go gently. Skip bhastrika and kapalbhati if you are pregnant, or have high blood pressure, a heart condition, a hernia or recent surgery. Stop if you feel dizzy, and ask a doctor or yoga teacher if unsure.')}</p>` };
};
const shlokaCard = (kicker, title, list, src) => `<div class="dk" style="margin-top:0"><div class="soft" style="font-size:10px">${T(kicker)}</div>
  <div style="font-weight:400;font-size:20px;line-height:1.25;letter-spacing:-.5px">${T(title)}</div>
  ${list.map(r => find(r)).filter(Boolean).map(v => `<div class="sa mt8" style="font-size:15px;line-height:1.6">${nl(tr(v.sa))}</div><div style="font-size:11px;line-height:1.55;opacity:.85">${T(meaning(v))}</div>
    <a href="#/v/${v.key}" class="soft" style="display:block;font-size:9.5px;margin-bottom:6px">${T(`${src} ${v.ref} →`)}</a>`).join('')}</div>`;
function pranaSlotNow() { const sd = Astro.sunDay(todayA()), m = minsNow(); return m < sd.noon - 90 ? 0 : m < sd.set - 90 ? 1 : 2; }
function pranaSession(i) {
  const p = D.pranayam[i] || D.pranayam[D.pranayam.length - 1], last = i === D.pranayam.length - 1, mask = DayMask.get('pranayam');
  const pattern = r => Array.isArray(p.pattern) ? p.pattern : (r < 5 ? p.pattern.first5 : p.pattern.after);
  return { tab: 'today', title: CT(p.name), html: `
    ${last ? shlokaCard('Ribhu to Nidagha · on the breath', 'Still the breath, see the Self', D.pranayamShlokas, 'ribhu gita') + `
      <div class="card"><div style="font-weight:400;font-size:15px">${T('3 times a day')}</div><div style="font-size:10.5px">${T('Purak · Kumbhak · Rechak, ten times, at sunrise, noon and sunset')}</div>
      <div class="row mt8" style="gap:14px">${['sunrise', 'noon', 'sunset'].map((n, k) => `<div class="center"><div style="width:34px;height:34px;border-radius:50%;margin:0 auto;border:1.5px solid var(--ink);display:grid;place-items:center;${mask & (1 << k) ? 'background:var(--ink);color:var(--onink)' : ''}">${mask & (1 << k) ? '✓' : ''}</div><div class="xs mt4">${T(n)}</div></div>`).join('')}</div></div>` : ''}
    <div class="mt12">${p.how.map((h, k) => `<div style="font-size:12px;line-height:1.55">${T(`${k + 1}. ${h}`)}</div>`).join('')}</div>
    <div style="position:relative;width:240px;height:240px;margin:28px auto 0;display:grid;place-items:center">
      <div id="breath" style="position:absolute;inset:0;border-radius:50%;background:var(--in);transform:scale(.55);transition:transform 0s linear"></div>
      <div class="center" style="position:relative"><div id="blabel" style="font-weight:400;font-size:22px">${T('ready')}</div><div id="bround" class="soft s">${T(`round 1 of ${p.rounds}`)}</div></div></div>
    <div class="center mt16"><button id="bgo" class="go" style="padding:14px 36px;font-size:15px;border:0;cursor:pointer">${T('begin')}</button></div>`,
    mount() {
      let running = false, round = 0, finished = false, timer = null;
      const circle = $('#breath'), lab = $('#blabel'), rl = $('#bround'), b = $('#bgo');
      const stop = () => { running = false; clearTimeout(timer); keepAwake(false); b.textContent = tr(finished ? 'again' : 'begin'); };
      async function run() {
        keepAwake(true);
        while (running && round < p.rounds) {
          rl.textContent = tr(`round ${Math.min(round + 1, p.rounds)} of ${p.rounds}`);
          for (const [label, secs, grow] of pattern(round)) {
            if (!running) return; lab.textContent = tr(label);
            circle.style.transition = grow ? `transform ${secs}s linear` : grow === -1 || grow < 0 ? `transform ${secs}s linear` : 'none';
            if (grow > 0) circle.style.transform = 'scale(1)'; else if (grow < 0) circle.style.transform = 'scale(.55)';
            await new Promise(r => timer = setTimeout(r, secs * 1000));
          }
          round++;
        }
        if (!running) return;
        finished = true; lab.textContent = tr('done 🙏'); rl.textContent = tr(`round ${p.rounds} of ${p.rounds}`);
        if (last) { DayMask.or('pranayam', pranaSlotNow()); DayLog.mark(); }
        stop(); if (last) render();
      }
      b.onclick = () => { if (running) return stop(); if (finished) { round = 0; finished = false; } running = true; b.textContent = tr('stop'); run(); };
      onLeave(stop);
    } };
}

// ================================================================== Yoga asanas
const asanaTotal = a => a.steps.reduce((s, x) => s + x[1], 0);
const mins = s => `${Math.max(1, Math.floor((s + 30) / 60))} min`;
Screens.asanas = () => {
  const mask = DayMask.get('asana');
  return { tab: 'today', title: CT('Yoga Asanas'), html: shlokaCard('Ribhu on the body', 'Use the body, don\'t become it', D.asanaShlokas, 'ribhu gita') +
    D.asanas.map((a, i) => `<a href="#/asana/${i}" class="rowcard"><div class="tile"><span style="font-weight:400;font-size:26px">${mask & (1 << i) ? '✓' : i + 1}</span></div>
      <div class="f1"><div style="font-weight:400;font-size:19px;letter-spacing:-.5px">${T(a.name)}</div><div class="sa" style="font-size:13px">${a.sa}</div>
        <div style="font-size:11px;line-height:1.45">${T(a.what)}</div><div style="font-weight:400;font-size:10px">${T(`${mins(asanaTotal(a))} · start →`)}</div></div></a>`).join('') +
    `<p class="note">${T('Asanas as a sequence come from the hatha yoga tradition; the Ribhu Gita reminds you that you are the witness of the body, not the body. Never force a pose. If you have an injury, are pregnant, or have a heart or blood-pressure condition, ask a doctor or yoga teacher first.')}</p>` };
};
Screens.asana = i => {
  i = +i; const a = D.asanas[i] || D.asanas[0];
  return { tab: 'today', title: CT(a.name), html: `<div class="sa center" style="font-size:18px">${a.sa}</div>
    <div class="mt8">${a.how.map((h, k) => `<div style="font-size:12px;line-height:1.55">${T(`${k + 1}. ${h}`)}</div>`).join('')}</div>
    ${a.caution ? `<div class="soft mt8" style="font-size:10.5px">${T(a.caution)}</div>` : ''}
    <div style="position:relative;width:240px;height:240px;margin:28px auto 0">
      <svg viewBox="0 0 240 240" style="position:absolute;inset:0"><circle cx="120" cy="120" r="106" fill="none" stroke="var(--in)" stroke-width="14"/>
        <circle id="arc" cx="120" cy="120" r="106" fill="none" stroke="var(--ink)" stroke-width="14" stroke-linecap="round" stroke-dasharray="666 700" transform="rotate(-90 120 120)"/></svg>
      <div style="position:absolute;inset:28px;display:grid;place-items:center;text-align:center"><div>
        <div id="aleft" style="font-weight:400;font-size:44px">${a.steps[0][1]}</div><div id="alabel" style="font-size:13px">${T('ready')}</div>
        <div id="astep" class="soft" style="font-size:10px">${T(`step 1 of ${a.steps.length}`)}</div></div></div></div>
    <div class="center mt16"><button id="ago" class="go" style="padding:14px 36px;font-size:15px;border:0;cursor:pointer">${T('begin')}</button></div>`,
    mount() {
      let running = false, finished = false, step = 0, left10 = a.steps[0][1] * 10, t = null;
      const arc = $('#arc'), L = $('#aleft'), lab = $('#alabel'), st = $('#astep'), b = $('#ago'), C = 2 * Math.PI * 106;
      const show = () => { const s = a.steps[step]; const frac = finished ? 0 : left10 / (s[1] * 10); arc.setAttribute('stroke-dasharray', `${C * frac} ${C + 10}`);
        L.textContent = finished ? '🙏' : String(Math.ceil(left10 / 10)); lab.textContent = tr(finished ? 'done' : (running || step > 0) ? s[0] : 'ready'); st.textContent = finished ? '' : tr(`step ${step + 1} of ${a.steps.length}`); };
      const tick = () => { left10--; if (left10 <= 0) { step++; if (step >= a.steps.length) { step = a.steps.length - 1; finished = true; running = false; clearInterval(t); DayMask.or('asana', i); DayLog.mark(); keepAwake(false); b.textContent = tr('again'); buzz(200); } else { left10 = a.steps[step][1] * 10; buzz(60); } } show(); };
      b.onclick = () => { if (running) { running = false; clearInterval(t); keepAwake(false); b.textContent = tr('resume'); return; }
        if (finished) { finished = false; step = 0; left10 = a.steps[0][1] * 10; } running = true; keepAwake(true); b.textContent = tr('pause'); t = setInterval(tick, 100); show(); };
      onLeave(() => { clearInterval(t); keepAwake(false); });
    } };
};

// ================================================================== Dhyana (guided meditation, Gita chapter 6)
let dhyanaMin = 10;
function bell(times = 1) {
  try {
    const ctx = bell.ctx || (bell.ctx = new (window.AudioContext || window.webkitAudioContext)()); ctx.resume();
    for (let k = 0; k < times; k++) {
      const t0 = ctx.currentTime + k * 2.2;
      [[396, .55, .9], [396 * 2.76, .25, 1.6], [396 * 5.4, .12, 2.6]].forEach(([f, a, d]) => {
        const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f; o.type = 'sine';
        g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(a * .5, t0 + .01); g.gain.exponentialRampToValueAtTime(.0001, t0 + 4.5 * (1 / d) * 2.2);
        o.connect(g).connect(ctx.destination); o.start(t0); o.stop(t0 + 4.6);
      });
    }
  } catch {}
}
function speak(text) {
  try { if (!('speechSynthesis' in window)) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === 'hi' ? 'hi-IN' : lang === 'mr' ? 'mr-IN' : 'en-IN'; u.rate = .8; u.pitch = .95; speechSynthesis.speak(u); } catch {}
}
Screens.dhyana = () => {
  const voice = P.get('dhyana_voice', true), today = DayMask.get('dhyana');
  return { tab: 'today', title: CT('Dhyana'), html: shlokaCard('Ribhu on stillness', 'Rest as the silent Self', D.dhyanaShlokas, 'ribhu gita') + `
    <div id="dset" class="center mt16"><div class="soft" style="font-size:11px">${T('Hear · Breathe · Watch thoughts · Om · Silence')}</div>
      <div class="row mt12" style="justify-content:center;gap:8px">${[5, 10, 20].map(m => `<button class="chip ${dhyanaMin === m ? 'on' : ''}" onclick="dhyanaMin=${m};render()">${T(`${m} min`)}</button>`).join('')}</div>
      <div class="card row" style="text-align:left"><div class="f1"><div style="font-weight:400;font-size:13.5px">${T('Spoken guide')}</div><div class="soft" style="font-size:10px">${T('Off: only the bell and words on screen')}</div></div>
        <label class="switch"><input type="checkbox" ${voice ? 'checked' : ''} onchange="P.set('dhyana_voice',this.checked)"><span></span></label></div>
      ${today > 0 ? `<div class="soft mt8" style="font-weight:400;font-size:11px">${T(`${today} min today`)}</div>` : ''}</div>
    <div id="drun" class="center" style="display:none;margin-top:30px">
      <svg viewBox="0 0 60 90" style="width:60px;height:90px"><path id="flame" d="M30 8c8 16 18 24 18 40a18 18 0 0 1-36 0c0-16 10-24 18-40z" fill="var(--m)" opacity=".85"/><rect x="18" y="66" width="24" height="18" rx="4" fill="var(--ink)" opacity=".7"/></svg>
      <div id="dphase" class="soft mt8" style="font-size:11px"></div><div id="dline" class="mt8" style="font-size:15px;line-height:1.55;padding:0 8px;min-height:72px"></div>
      <div id="dleft" class="soft mt8" style="font-weight:400;font-size:13px"></div></div>
    <div class="center mt16"><button id="dgo" class="go" style="padding:14px 36px;font-size:15px;border:0;cursor:pointer">${T('begin')}</button></div>`,
    mount() {
      let running = false, timer = null, finished = false;
      const b = $('#dgo'), set = $('#dset'), run = $('#drun');
      const stop = () => { running = false; clearInterval(timer); keepAwake(false); try { speechSynthesis.cancel(); } catch {} b.textContent = tr(finished ? 'again' : 'begin'); if (!finished) { set.style.display = ''; run.style.display = 'none'; } };
      b.onclick = () => {
        if (running) return stop();
        running = true; finished = false; keepAwake(true); b.textContent = tr('stop'); set.style.display = 'none'; run.style.display = '';
        const total = dhyanaMin * 60, voice = P.get('dhyana_voice', true);
        // schedule: phase/line start times
        const plan = []; let at = 3;
        D.dhyana.forEach((p, pi) => { const span = Math.floor(total * p.weight), gap = Math.floor(span / p.lines.length);
          p.lines.forEach((l, li) => { plan.push({ at, pi, l }); at += li === p.lines.length - 1 ? span - gap * li : gap; }); });
        let el = 0, next = 0; bell();
        timer = setInterval(() => {
          el++;
          while (next < plan.length && plan[next].at <= el) { const s = plan[next]; if (s.pi > 0 && plan[next - 1].pi !== s.pi) bell();
            $('#dphase').textContent = tr(D.dhyana[s.pi].name); $('#dline').textContent = tr(s.l); if (voice) speak(tr(s.l)); next++; }
          const left = Math.max(0, total + 3 - el); $('#dleft').textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
          $('#flame').setAttribute('transform', `translate(30 48) scale(${1 + Math.sin(el / 2) * .03} ${1 + Math.cos(el / 3) * .04}) translate(-30 -48)`);
          if (el >= total + 3) { bell(3); finished = true; DayMask.add('dhyana', dhyanaMin); DayLog.mark(); $('#dphase').textContent = ''; $('#dline').textContent = tr('done 🙏'); $('#dleft').textContent = ''; stop(); }
        }, 1000);
      };
      onLeave(stop);
    } };
};

// ================================================================== Trikal Sandhya
let sandhyaSlot = null, sandhyaAudio = null;
const sandhyaOrders = {};
function sandhyaVerse(a, slot) {
  const key = a[0] + '-' + slot;
  if (!sandhyaOrders[key]) sandhyaOrders[key] = KRandom.shuffled(G.quotable, KRandom.ofLong(a[0] * 31 + slot * 7919 + 108));
  const list = sandhyaOrders[key], day = dayOfYear(a) - 1, used = new Set();
  for (let s = 0; s < slot; s++) used.add(sandhyaVerse(a, s).key);
  let i = day; while (used.has(list[i % list.length].key)) i++;
  return list[i % list.length];
}
Screens.sandhya = () => {
  const a = todayA(), dk = dstr(a); if (sandhyaSlot == null) sandhyaSlot = sandhyaNow();
  const s = D.sandhyaSlots[sandhyaSlot], v = sandhyaVerse(a, sandhyaSlot), done = U.sandhyaDone(dk, sandhyaSlot);
  const playing = sandhyaAudio && !sandhyaAudio.paused && sandhyaAudio.dataset.slot == sandhyaSlot;
  const prayers = D.sandhya[sandhyaSlot].map(p => p.verse ? { ...p, sa: find(p.verse).sa, tr: find(p.verse).tr, en: meaning(find(p.verse)) } : p);
  return { tab: 'today', title: CT('trikal sandhya'), html: `
    <div class="row gap8">${D.sandhyaSlots.map((t, i) => `<button class="pill f1 ${i === sandhyaSlot ? 'on' : ''}" style="box-shadow:3px 3px 0 var(--ink)" onclick="sandhyaSlot=${i};render()">${T((U.sandhyaDone(dk, i) ? '✓ ' : '') + t.name.toLowerCase())}</button>`).join('')}</div>
    <div class="dk center mt16" style="padding:22px 18px"><div class="soft" style="font-size:11px">${T(`${s.time.toLowerCase()} · ${fmtDate(a, { weekday: 'long', day: 'numeric', month: 'long' }).toLowerCase()}`)}</div>
      <div class="num" style="font-size:51px;line-height:1.2">${CT(s.name.toLowerCase())}</div><div class="sa" style="font-size:22px">${T(s.sa)}</div>
      <button class="pill mt12" onclick="sandhyaMusic()">${T(playing ? `pause ${s.musicLabel.toLowerCase()}` : `play ${s.musicLabel.toLowerCase()}`)}</button></div>
    <div class="card center" style="padding:20px 18px"><div class="soft" style="font-size:10px">${T(`ribhu gita ${v.ref}`)}</div>${uvacha(v)}
      <div class="sa" style="font-size:19px;line-height:1.6;color:var(--sa)">${nl(tr(v.sa))}</div><div class="translit mt8" style="font-size:14px">${nl(tr(v.tr))}</div>
      <div class="mt8" style="font-size:16px;line-height:1.5">${T(`“${meaning(v)}”`)}</div></div>
    ${prayers.map((p, n) => `<div class="card"><div class="row"><span class="num" style="font-size:30px">${T(String(n + 1).padStart(2, '0'))}</span><span class="f1" style="font-weight:400;font-size:13.5px;line-height:1.4">${CT(p.title.toLowerCase())}</span></div>
      <div class="sa center mt8" style="font-size:18px;line-height:1.6;color:var(--sa)">${nl(tr(p.sa))}</div><div class="translit center mt4" style="font-size:14px">${nl(tr(p.tr))}</div>
      <div class="mt8" style="font-size:15px;line-height:1.5">${T(p.en)}</div><div class="mt4" style="font-size:9.5px">${T(p.source.toLowerCase())}</div></div>`).join('')}
    ${wide(done ? `${s.name.toLowerCase()} sandhya done 🙏  tap to undo` : `mark ${s.name.toLowerCase()} sandhya done`, `U.setSandhyaDone('${dk}',${sandhyaSlot},${!done});render()`, done ? '' : 'solid')}
    <p class="center soft xs mt12">${T(`music: ${s.musicLabel.toLowerCase()} · royalty-free recording from pixabay`)}</p>`,
    mount() { onLeave(() => { if (sandhyaAudio && !location.hash.startsWith('#/sandhya')) { sandhyaAudio.pause(); sandhyaAudio = null; } }); } };
};
function sandhyaMusic() {
  const s = D.sandhyaSlots[sandhyaSlot];
  if (sandhyaAudio && sandhyaAudio.dataset.slot == sandhyaSlot) { if (sandhyaAudio.paused) sandhyaAudio.play(); else sandhyaAudio.pause(); render(); return; }
  if (sandhyaAudio) sandhyaAudio.pause();
  sandhyaAudio = new Audio(`../gita/audio/${s.music}.m4a`); sandhyaAudio.loop = true; sandhyaAudio.volume = .7; sandhyaAudio.dataset.slot = sandhyaSlot;
  sandhyaAudio.play().catch(() => {}); render();
}
