// Today, Gita (chapters, reader, search), Me (saved, settings, legal), festivals, Narada Bhakti Sutra.
'use strict';

// ================================================================== TODAY
const sandhyaNow = () => { const h = nowIST().getUTCHours(); return h >= 3 && h <= 10 ? 0 : h >= 11 && h <= 15 ? 1 : 2; };

Screens.today = () => {
  const a = todayA(), sd = Astro.sunDay(a), m = minsNow(), pc = Astro.panchang(Date.now());
  const hero = verseOfDay(a), other = Choice.g();
  const gist = D.punch[hero.key], takeLine = takeaway(hero) || (gist && tr(gist.line));
  const season = pc.sankranti >= 0 ? (pc.sankranti === 0 ? tr('Makar Sankranti today') : pc.sankranti === 1 ? tr('Makar Sankranti tomorrow') : tr(`Makar Sankranti in ${pc.sankranti} days`)) : tr(pc.ritu);
  // the day's own tithi (at sunrise), the same as in the Hindu calendar
  const ti = Astro.calDay(a).tithi, paksha = [tr(ti < 15 ? 'Shukla paksha' : 'Krishna paksha'), tr(ti === 14 ? 'Purnima' : ti === 29 ? 'Amavasya' : Astro.TITHI[ti % 15]), tr(`Moon in ${pc.nak}`)].join(' · ');
  const dk = dstr(a), sandhya = [0, 1, 2].filter(i => U.sandhyaDone(dk, i)).length, malas = Jaap.malas(a);
  const slot = sandhyaNow(), sDue = !U.sandhyaDone(dk, slot), prana = popcount(DayMask.get('pranayam'));
  const left = [sDue, malas < Jaap.TARGET, prana < 3].filter(Boolean).length;
  const eka = ekaNext(a), word = wordOfDay(a), last = U.lastRead && find(U.lastRead);
  const plans = Plans(), active = plans.find(p => { const d = U.planProgress(p); return d >= 1 && d < p.days.length; }) || plans[0];
  const doneQuiz = U.dailyQuizDate === dk, saved = U.isBm(hero.key);
  const ch = chapter(hero.c);
  return { tab: 'today', html: `
  <div style="position:relative;min-height:58px;padding:0 46px" class="center">
    <div class="sa m" style="font-size:12px">॥ जय श्री कृष्ण ॥</div>
    <div class="sa" style="font-size:clamp(21px,7.4vw,30px);line-height:1.3">${esc(other ? other.title[1] : 'श्रीमद्भगवद्गीता')}</div>
    <button class="iconbtn" style="position:absolute;left:-8px;top:9px" onclick="openMenu()" aria-label="${T('Menu')}">${I.menu}</button>
    <span class="row" style="position:absolute;right:-6px;top:9px;gap:0">
      <button class="iconbtn" style="width:34px" onclick="go('#/search')" aria-label="${T('Search')}">${I.search}</button>
      <button class="iconbtn" onclick="go('#/me')" aria-label="${T('me')}" style="width:30px;height:30px;border:2px solid var(--m);background:var(--cd)"><span class="ic" style="width:18px;height:18px">${I.person}</span></button>
    </span>
  </div>
  <canvas id="sunline" style="width:100%;height:34px"></canvas>
  <div class="center m" style="font-size:11px;line-height:1.5">${esc(paksha)}</div>
  <div class="center soft" style="font-size:11.5px">${esc(tr(fmtDate(a, { weekday: 'long', day: 'numeric', month: 'long' })))} · ${esc(season)}</div>

  ${moodRow(a)}

  ${other ? otherVerseCard(other) : `
  <div class="hero" onclick="openVerse('${hero.key}')" style="cursor:pointer">
    <div class="row s"><span class="m">✦</span><span class="f1 soft" style="font-size:11px">${T('Verse of the day')}</span>
      <span class="soft" style="font-size:10px;max-width:160px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">${T(`Ch ${hero.c} · ${ch.en.toLowerCase()}`)}</span></div>
    <div class="row" style="margin-top:2px"><span class="num f1" style="font-size:56px">${T(hero.key)}</span>${listenPill('today' + hero.key, hero)}</div>
    <div class="mt8">${uvacha(hero)}</div>
    <div class="sa center" style="font-size:19px;line-height:1.6;color:var(--sa)">${nl(tr(hero.sa))}</div>
    <div class="center mt12 num" style="font-size:20px;line-height:1.35">“${spokenText('today' + hero.key, hero)}”</div>
    ${takeLine ? `<div class="take"><div class="l">${T('takeaway')}</div><div class="t" style="font-size:17px">${esc(tr(takeLine))}</div></div>` : ''}
    <div class="row mt16" style="justify-content:center;gap:8px" onclick="event.stopPropagation()">
      ${btn('read', 'book', `openVerse('${hero.key}')`)}${btn('share', 'share', `shareText(find('${hero.key}'))`)}${btn(null, 'image', `go('#/maker/${hero.c}/${hero.v}')`)}
      ${btn(null, saved ? 'heartF' : 'heart', `U.toggleBm('${hero.key}');render()`)}
    </div>
  </div>`}
  ${other ? '' : liveToday(hero.key, a)}
  ${discussCard()}
  ${stepLine(a)}
  ${Journey.s.done < 7 || Journey.today() ? journeyCard() : ''}

  <div class="card" style="padding:10px 0;border-radius:20px"><div class="row" style="gap:0">
    ${[[U.streak(a), 'streak', '#/me'], [`${malas}/${Jaap.TARGET}`, 'malas', '#/jaap'], [`${sandhya}/3`, 'sandhya', '#/sandhya'], [U.quizAttempts, 'quizzes', '#/quiz/daily/0']]
      .map(([n, l, h]) => `<a href="${h}" class="f1 center" style="padding:4px 0"><div style="font-size:17px;font-weight:400">${T(String(n))}</div><div class="soft s">${T(l)}</div></a>`).join('')}
  </div></div>

  <a href="#/ai" class="row" style="margin-top:12px;background:${isDark() ? '#404040' : '#fff'};border-radius:99px;padding:10px 16px">
    <span class="f1 soft sm">${esc(L3(['ask anything on your mind…', 'मन में जो भी प्रश्न हो, पूछें…', 'मनात जो प्रश्न असेल, विचारा…']))}</span><span class="ic m">${I.spark}</span></a>

  <div class="sec"><span class="t">${T("Today's practice")}</span><span class="n">${T(left === 0 ? 'all done ✓' : `${left} left`)}</span></div>
  <div class="hscroll">
    ${practiceTile('Sandhya', `${D.sandhyaSlots[slot].name.toLowerCase()} · ${sDue ? 'now' : 'done'}`, sDue, null, 'play', '#/sandhya')}
    ${practiceTile('Naam jaap', `${malas}/${Jaap.TARGET} malas`, false, Math.min(1, malas / Jaap.TARGET), null, '#/jaap')}
    ${practiceTile('Pranayam', `${prana}/3 today`, false, prana / 3, 'air', '#/pranayam')}
    ${practiceTile('Yoga asanas', '10 asanas', false, null, 'yoga', '#/asanas')}
    ${practiceTile('Dhyana', 'guided meditation', false, null, 'spa', '#/dhyana')}
  </div>

  <div class="sec"><span class="t">${T('Quiz of the day')}</span><span class="n">${T('30 sec')}</span></div>
  <a href="#/quiz/daily/0" class="card row" style="margin-top:0;border-radius:20px">
    <span class="f1 sm">${T(doneQuiz ? 'done for today ✓ flex it' : '5 questions · can you get 5/5?')}</span><span class="go">${T(doneQuiz ? 'again →' : 'start →')}</span></a>

  <div class="grid2 mt12">
    <a href="#/glossary" class="card" style="margin:0;border-radius:20px;padding:14px">
      <div class="soft s">${T('Word of the day')}</div>
      <div style="font-weight:400;font-size:${word.word.length > 9 ? 15 : 18}px;margin-top:4px;white-space:nowrap">${T(cap(word.word.toLowerCase()))}</div>
      <div class="sa" style="font-size:14px">${T(word.sa)}</div>
      <div class="soft s" style="line-height:1.35">${T(word.meaning.toLowerCase())}</div></a>
    <a href="#/festivals" class="card" style="margin:0;border-radius:20px;padding:14px">
      ${eka ? `<div class="soft s" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${T(ekaTitle(eka))}</div>
        <div class="m" style="font-weight:400;font-size:18px;margin-top:4px">${T(daysBetween(a, eka.date) === 0 ? 'today' : daysBetween(a, eka.date) === 1 ? 'tomorrow' : `in ${daysBetween(a, eka.date)} days`)}</div>
        <div class="soft s">${T(dateLabel(eka.date))}</div>
        <div class="tl xs mt4">${T('parana')} ${esc(paranaText(eka))}</div>` : `<div style="font-weight:400;font-size:18px">${T('Festivals')}</div>`}</a>
  </div>

  <div class="sec"><span class="t">${T(last ? 'Continue reading' : 'Start reading')}</span></div>
  ${last ? `<div class="card row" style="margin-top:0;border-radius:20px;cursor:pointer" onclick="openVerse('${last.key}')">
    <div class="f1"><div style="font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${T(`Ch ${last.c} · ${chapter(last.c).en}`)}</div>
      <div class="soft s">${T(`verse ${last.v} of ${chapter(last.c).count}`)}</div><div class="mt8">${progress(last.v / chapter(last.c).count, 'thin')}</div></div>
    ${btn('continue →', null, `openVerse('${last.key}')`)}</div>` : ''}
  ${other ? otherPlanCard(other) : malaPlanCard(active)}
  <div class="center mt8"><a href="#/plans" class="soft sm" style="font-weight:400">${T('see all reading plans →')}</a></div>
  <p class="note center">${esc(L3(['Times are for central India. Works offline once opened. On iPhone: Share → Add to Home Screen.', 'समय मध्य भारत के अनुसार। एक बार खोलने के बाद बिना इंटरनेट चलता है। iPhone पर: Share → Add to Home Screen।', 'वेळा मध्य भारतासाठी. एकदा उघडल्यावर इंटरनेटशिवाय चालते. iPhone वर: Share → Add to Home Screen.']))}</p>`,
  mount() { drawSunLine(); const r = () => drawSunLine(); addEventListener('resize', r); onLeave(() => removeEventListener('resize', r)); } };
};
const popcount = n => { let c = 0; while (n) { c += n & 1; n >>= 1; } return c; };
function practiceTile(title, status, hl, prog, icon, href) {
  const ring = prog != null ? `<svg viewBox="0 0 40 40" style="position:absolute;inset:0"><circle cx="20" cy="20" r="18" fill="none" stroke="var(--in)" stroke-width="3.5"/>
    ${prog > 0 ? `<circle cx="20" cy="20" r="18" fill="none" stroke="var(--m)" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="${113.1 * prog} 200" transform="rotate(-90 20 20)"/>` : ''}</svg>` : '';
  return `<a href="${href}" style="flex:none;width:104px;background:var(--cd);border-radius:18px;padding:12px 6px;text-align:center;border:1.5px solid ${hl ? 'var(--m)' : 'transparent'}">
    <div style="position:relative;width:40px;height:40px;margin:0 auto;display:grid;place-items:center;border-radius:50%;background:${hl ? 'var(--m)' : prog != null ? 'transparent' : 'var(--in)'}">${ring}
      ${icon ? `<span class="ic" style="color:${hl ? '#242424' : 'var(--ink)'}">${I[icon]}</span>` : `<span style="font-size:10px;font-weight:400;position:relative">${T(Math.round((prog || 0) * 100) + '%')}</span>`}</div>
    <div class="mt8" style="font-size:12px;font-weight:400;white-space:nowrap">${T(title)}</div>
    <div class="soft" style="font-size:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${T(status)}</div></a>`;
}
function beadsSvg(total, done, current, big) {
  const W = 300, H = big ? 26 : 16, r = Math.min(big ? 6 : 4.5, W / (total * 2.6)), R = r * 1.7, l = R, rt = W - R, y = H / 2;
  let s = `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:${H}px" preserveAspectRatio="none"><line x1="0" y1="${y}" x2="${W}" y2="${y}" stroke="var(--soft)" stroke-opacity=".5" stroke-width="1.5"/>`;
  for (let k = 0; k < total; k++) {
    const x = total === 1 ? W / 2 : l + (rt - l) * k / (total - 1);
    if (k === current && done < total) s += `<circle cx="${x}" cy="${y}" r="${R}" fill="#ECECEC"/><circle cx="${x}" cy="${y}" r="${R - 2.5}" fill="#242424"/>`;
    else if (k < done || (current == null && k < done)) s += `<circle cx="${x}" cy="${y}" r="${r}" fill="var(--ink)"/>`;
    else s += `<circle cx="${x}" cy="${y}" r="${r}" fill="var(--pg)" stroke="var(--soft)" stroke-width="1.3"/>`;
  }
  return s + '</svg>';
}
function malaPlanCard(plan) {
  const total = plan.days.length, done = U.planProgress(plan);
  let cur = plan.days.findIndex((_, i) => !U.planDone(plan.id, i)); if (cur < 0) cur = total - 1;
  const day = plan.days[cur];
  let beads = `<svg viewBox="0 0 300 26" style="width:100%;height:26px"><line x1="0" y1="13" x2="300" y2="13" stroke="var(--soft)" stroke-opacity=".4" stroke-width="1.5"/>`;
  const small = Math.min(6, 300 / (total * 2.6)), big = small * 1.7;
  for (let k = 0; k < total; k++) {
    const x = total === 1 ? 150 : big + (300 - 2 * big) * k / (total - 1);
    if (k === cur && done < total) beads += `<circle cx="${x}" cy="13" r="${big}" fill="#ECECEC"/><circle cx="${x}" cy="13" r="${big - 3}" fill="#242424"/>`;
    else if (U.planDone(plan.id, k)) beads += `<circle cx="${x}" cy="13" r="${small}" fill="var(--ink)"/>`;
    else beads += `<circle cx="${x}" cy="13" r="${small}" fill="var(--pg)" stroke="var(--soft)" stroke-opacity=".6" stroke-width="1.5"/>`;
  }
  beads += '</svg>';
  return `<a href="#/plan/${plan.id}" class="card" style="display:block;padding:18px">
    <div style="font-size:16px">${T(plan.title)}</div>
    <div style="font-size:16px;margin:3px 0 12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${T(`Day ${cur + 1} · ${day.title}`)}</div>${beads}
    <div class="row mt12"><span class="f1 s">${T(done === 0 ? plan.subtitle : `${done} of ${total} done · ${day.refs.length} verses today`)}</span><span class="go">${T(done === 0 ? 'start →' : 'continue →')}</span></div></a>`;
}
// the sun line: sunrise to sunset with rahu kaal, abhijit, Ekadashi tithi and parana, sandhya glow, beads, sun or moon
function drawSunLine() {
  const c = $('#sunline'); if (!c) return;
  const a = todayA(), sd = Astro.sunDay(a), m = minsNow(), rh = Astro.rahu(a, sd), ab = Astro.abhijit(sd);
  const dpr = devicePixelRatio || 1, W = c.clientWidth, H = 34; c.width = W * dpr; c.height = H * dpr;
  const x = c.getContext('2d'); x.scale(dpr, dpr);
  const css = getComputedStyle(document.documentElement), col = n => css.getPropertyValue(n).trim();
  const soft = col('--soft'), faint = '#7D7D7D', sun = col('--m'), tulsi = col('--tulsi'), pg = col('--pg'), moonC = isDark() ? '#E8ECF2' : '#8A93A3';
  const y = H / 2, x0 = 8, x1 = W - 8, X = mm => x0 + (x1 - x0) * Math.min(1, Math.max(0, (mm - sd.rise) / (sd.set - sd.rise)));
  const font = lang === 'en' ? "300 8px Unbounded" : "8px 'Yatra One'";
  const placed = [];
  const label = (s, xx, above, cc, align = 0) => {
    x.font = font; const w = x.measureText(s).width, h = 9;
    let lx = align === -1 ? xx : align === 1 ? xx - w : xx - w / 2; lx = Math.max(0, Math.min(W - w, lx));
    const ly = above ? y - 4 - h : y + 4;
    const r = [lx - 2, ly, lx + w + 2, ly + h];
    if (placed.some(p => !(r[2] < p[0] || r[0] > p[2] || r[3] < p[1] || r[1] > p[3]))) return;
    placed.push(r); x.fillStyle = cc; x.textBaseline = 'top'; x.fillText(s, lx, ly);
  };
  const band = (aa, bb, cc, al) => { if (bb <= sd.rise || aa >= sd.set) return; x.globalAlpha = al; x.strokeStyle = cc; x.lineWidth = 4; x.lineCap = 'round'; x.beginPath(); x.moveTo(X(aa), y); x.lineTo(X(bb), y); x.stroke(); x.globalAlpha = 1; };
  x.strokeStyle = faint; x.lineWidth = 1.5; x.setLineDash([3, 6]); x.beginPath(); x.moveTo(x0, y); x.lineTo(x1, y); x.stroke(); x.setLineDash([]);
  label(clk(sd.rise), x0, true, soft, -1); label(tr('sunrise'), x0, false, faint, -1);
  label(clk(sd.set), x1, true, soft, 1); label(tr('sunset'), x1, false, faint, 1);
  const dk = dstr(a), mins = t => { const d = new Date(t + Astro.IST * 60000); return d.getUTCHours() * 60 + d.getUTCMinutes(); };
  const ekaT = Ekadashis().find(e => epochDay(ymdMs(e.start)) <= epochDay(a) && epochDay(ymdMs(e.end)) >= epochDay(a));
  if (ekaT) {
    const s0 = dstr(ymdMs(ekaT.start)) === dk ? mins(ekaT.start) : 0, s1 = dstr(ymdMs(ekaT.end)) === dk ? mins(ekaT.end) : 1440;
    band(s0, s1, tulsi, .45);
    const ca = Math.max(sd.rise, Math.min(sd.set, s0)), cb = Math.max(sd.rise, Math.min(sd.set, s1));
    if (cb > ca) {
      const txt = s0 > sd.rise && s1 < sd.set ? `${clk(s0)}–${clk(s1)}` : s0 > sd.rise ? tr(`tithi from ${clk(s0)}`) : s1 < sd.set ? tr(`tithi till ${clk(s1)}`) : tr('all day');
      label(txt, (X(ca) + X(cb)) / 2, true, tulsi); label(tr('ekadashi'), (X(ca) + X(cb)) / 2, false, tulsi);
    }
  }
  const pe = ekaParanaOn(a);
  if (pe) { const p0 = mins(pe.paranaFrom), p1 = mins(pe.paranaTo); band(p0, p1, tulsi, .6); label(`${clk(p0)}–${clk(p1)}`, (X(p0) + X(p1)) / 2, true, tulsi); label(tr('parana'), (X(p0) + X(p1)) / 2, false, tulsi); }
  band(rh[0], rh[1], soft, .25); band(ab[0], ab[1], sun, .4);
  [[tr('rahu kaal'), rh, soft], [tr('abhijit'), ab, sun]].forEach(([n, r, cc]) => { const cx = (X(r[0]) + X(r[1])) / 2; label(`${clk(r[0])}–${clk(r[1])}`, cx, true, cc); label(n, cx, false, cc); });
  const win = [[sd.rise - 60, sd.rise + 120], [sd.noon - 60, sd.noon + 60], [sd.set - 60, sd.set + 120]];
  [sd.rise, sd.noon, sd.set].forEach((mm, i) => { if (!U.sandhyaDone(dk, i) && m >= win[i][0] && m <= win[i][1]) {
    x.fillStyle = sun; x.globalAlpha = .22; x.beginPath(); x.arc(X(mm), y, 6, 0, 7); x.fill(); x.globalAlpha = 1; x.beginPath(); x.arc(X(mm), y, 2.6, 0, 7); x.fill(); } });
  for (const t of DayLog.times()) { const p = X(t); x.fillStyle = pg; x.beginPath(); x.arc(p, y, 3.4, 0, 7); x.fill(); x.fillStyle = sun; x.beginPath(); x.arc(p, y, 2.4, 0, 7); x.fill(); }
  if (m >= sd.rise && m < sd.set) {
    const p = X(m); x.fillStyle = pg; x.beginPath(); x.arc(p, y, 7, 0, 7); x.fill(); x.fillStyle = sun; x.beginPath(); x.arc(p, y, 4, 0, 7); x.fill();
    x.strokeStyle = sun; x.lineWidth = 1.2; x.lineCap = 'round'; for (let k = 0; k < 8; k++) { const g = k * Math.PI / 4; x.beginPath(); x.moveTo(p + Math.cos(g) * 5.5, y + Math.sin(g) * 5.5); x.lineTo(p + Math.cos(g) * 7.5, y + Math.sin(g) * 7.5); x.stroke(); }
  } else {
    const nl = 1440 - sd.set + sd.rise, f = Math.min(1, Math.max(0, (m >= sd.set ? m - sd.set : m + 1440 - sd.set) / nl)), p = x0 + (x1 - x0) * f;
    x.fillStyle = pg; x.beginPath(); x.arc(p, y, 7, 0, 7); x.fill(); x.fillStyle = moonC; x.globalAlpha = .18; x.beginPath(); x.arc(p, y, 7, 0, 7); x.fill(); x.globalAlpha = 1;
    x.beginPath(); x.arc(p, y, 4.5, 0, 7); x.fill(); x.fillStyle = pg; x.beginPath(); x.arc(p + 2, y - 1.4, 3.8, 0, 7); x.fill();
  }
}
window.drawSunLine = drawSunLine;

// ================================================================== GITA: chapters
Screens.gita = () => {
  const og = Choice.g(); if (og) return xHome(og.id, true);
  const read = U.read(), total = G.v.length;
  return { tab: 'gita', noBack: true, title: CT('Bhagavad Gita'), actions: `<button class="iconbtn" onclick="go('#/search')" aria-label="${T('Search')}">${I.search}</button>`, html: `${chooserRow()}<div style="height:12px"></div>
    <div class="dk" style="margin-top:0"><div class="row" style="align-items:flex-end;gap:8px"><span class="num" style="font-size:46px">${T(String(read.length))}</span>
      <span style="font-weight:400;font-size:13px;padding-bottom:7px">${T(`of ${total} verses read`)}</span></div><div class="mt8">${progress(read.length / total)}</div></div>
    <div class="grid2 mt12">${G.ch.map(c => {
      const here = read.filter(k => k.startsWith(c.n + '.')).length, pct = Math.floor(here * 100 / c.count);
      const tag = here >= c.count ? 'done ✓' : here > 0 ? `${pct}%` : c.n === 2 ? 'start here' : c.n === 12 ? 'fan fav' : c.n === 18 ? 'finale' : null;
      return `<a href="#/chapter/${c.n}" class="card" style="margin:8px 0 0;aspect-ratio:.8;display:flex;flex-direction:column;padding:14px">
        ${tag ? sticker(tag, 'right:14px;transform:none') : ''}
        <div class="num" style="font-size:50px">${T(String(c.n).padStart(2, '0'))}</div><div class="f1"></div>
        <div class="sa" style="font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${T(c.sa)}</div>
        <div style="font-weight:400;font-size:13.5px;line-height:1.3;letter-spacing:-.3px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden">${CT(c.en.toLowerCase())}</div>
        <div class="mt4" style="font-size:9.5px">${T(here === 0 ? `${c.count} verses →` : `${here} / ${c.count} read →`)}</div>
        ${here > 0 ? `<div class="prog mt4" style="height:5px;border-width:1px"><div style="width:${pct}%"></div></div>` : ''}</a>`; }).join('')}</div>
` };
};
Screens.chapter = n => {
  n = +n; const c = chapter(n); if (!c) return Screens.gita();
  const read = new Set(U.read()), here = versesOf(n).filter(v => read.has(v.key)).length, hl = U.highlights();
  return { tab: 'gita', title: CT(`chapter ${n}`), html: `
    <div class="dk" style="margin-top:0;padding:20px"><div class="num" style="font-size:64px">${T(String(n).padStart(2, '0'))}</div>
      <div class="sa" style="font-size:15.5px">${T(c.sa)}</div><div style="font-weight:400;font-size:18.5px;line-height:1.35">${CT(c.en.toLowerCase())}</div>
      <div class="sm mt8 soft" style="line-height:1.6">${T(c.summary)}</div>
      <div class="mt12" style="font-size:10px;font-weight:400">${T(`${here} / ${c.count} read`)}</div><div class="mt4">${progress(here / c.count)}</div></div>
    <div style="margin:12px -16px 0">${versesOf(n).map(v => `<div class="vrow row ${hl[v.key] != null ? 'hl' : ''}" style="align-items:flex-start" onclick="openVerse('${v.key}')">
      <span class="num" style="font-size:28px;width:46px;flex:none">${T(String(v.v))}</span>
      <div class="f1">${U.showSa ? `<div class="sa soft" style="font-size:16px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${T(v.sa.split('\n')[0])}</div>` : ''}
        <div style="font-size:calc(12.5px * var(--fs));line-height:1.5;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden">${esc(meaning(v))}</div></div>
      <div class="col" style="align-items:flex-end">${U.isBm(v.key) ? `<span class="ic" style="width:18px;height:18px">${I.bmF}</span>` : ''}${read.has(v.key) ? '<span class="sm">✓</span>' : ''}</div></div>`).join('')}</div>` };
};

// ================================================================== reader
Screens.read = (c, v) => {
  c = +c; v = +v; const list = versesOf(c); if (!list.length) return Screens.gita();
  const cur = list.find(x => x.v === v) || list[0], i = list.indexOf(cur), count = chapter(c).count;
  U.lastRead = cur.key; U.markRead(cur.key);
  const base = 14.5 * U.fontScale, note = U.notes()[cur.key], hl = U.highlights()[cur.key] != null, t = takeaway(cur);
  const head = L3(['translation', 'हिंदी अर्थ', 'मराठी अर्थ']);
  const prev = list[i - 1], next = list[i + 1];
  const nextCh = !next && c < 18 ? `#/read/${c + 1}/1` : null, prevCh = !prev && c > 1 ? `#/read/${c - 1}/${chapter(c - 1).count}` : null;
  return { tab: 'gita', title: `${T(`ch ${c} · verse ${cur.v}`)}<small>${T(chapter(c).en.toLowerCase())}</small>`,
    actions: `<button class="iconbtn" onclick="gotoDialog()" aria-label="${T('Go to verse')}">${I.goto}</button>`, html: `
    <div id="vp" class="${hl ? 'hl' : ''}" style="border-radius:18px;padding:4px 2px 8px">
      <div class="row" style="align-items:flex-end"><span class="num f1" style="font-size:64px">${T(cur.key)}</span><span style="font-weight:400;font-size:11px;padding-bottom:10px">${T(`${cur.v} / ${count}`)}</span></div>
      <div class="mt8" style="height:7px;border:1.5px solid var(--ink);border-radius:99px;overflow:hidden"><div style="height:100%;background:var(--ink);width:${cur.v / count * 100}%"></div></div>
      ${U.showSa ? `<div class="dk" style="margin-top:26px;padding:22px 18px;text-align:center">
          <span class="sticker sa" style="left:18px;right:auto;transform:none;font-size:12px">॥ श्लोक ॥</span>
          ${uvacha(cur).replace('font-size:13px', '')}
          <div class="sa" style="font-size:calc(${base + 7.5}px);line-height:var(--ls)">${nl(tr(cur.sa))}</div>
          ${U.showTr ? `<div class="translit mt12" style="font-size:${base - 3}px;line-height:var(--ls)">${nl(tr(cur.tr))}</div>` : ''}</div>`
        : U.showTr ? `<div class="translit center mt16" style="font-size:${base - 2}px;line-height:var(--ls)">${nl(tr(cur.tr))}</div>` : ''}
      <div class="row mt16"><span class="f1" style="font-weight:400;font-size:11px">${esc(tr(head))}</span>${listenPill('read' + cur.key, cur)}</div>
      <div class="mt4" style="font-size:${lang === 'en' ? base : base + 1.5}px;line-height:var(--ls)">${spokenText('read' + cur.key, cur)}</div>
      ${wordsCard(cur.key, base)}
      ${t ? `<div class="take mt16"><div class="l">${T('takeaway')}</div><div class="t">${esc(t)}</div></div>` : ''}
      ${liveCard(cur.key, base)}${purportCard(cur.key, base)}
      ${note ? `<div class="card mt16"><div style="font-weight:400;font-size:11px">${T('my note')}</div><div style="font-size:${base - 2}px">${nl(note)}</div></div>` : ''}
      <div class="row mt16" style="justify-content:space-between">
        ${prev ? `<a class="pill" href="#/read/${c}/${prev.v}">← ${T(prev.key)}</a>` : prevCh ? `<a class="pill" href="${prevCh}">← ${T(`chapter ${c - 1}`)}</a>` : '<span></span>'}
        <a class="pill" href="#/chapter/${c}">${T(`chapter ${c}`)}</a>
        ${next ? `<a class="pill" href="#/read/${c}/${next.v}">${T(next.key)} →</a>` : nextCh ? `<a class="pill" href="${nextCh}">${T(`chapter ${c + 1}`)} →</a>` : '<span></span>'}</div>
      <div class="center soft mt12" style="font-size:10px">${T('← swipe for the next verse →')}</div>
    </div>
    <div style="position:fixed;left:0;right:0;bottom:calc(58px + env(safe-area-inset-bottom));z-index:8;background:var(--pg);padding:10px 12px;display:flex;justify-content:space-evenly;max-width:640px;margin:0 auto">
      ${btn(U.isBm(cur.key) ? 'saved' : 'save', U.isBm(cur.key) ? 'bmF' : 'bm', `U.toggleBm('${cur.key}');render()`)}
      ${btn(null, 'pen', `hlDialog('${cur.key}')`)}${btn(null, 'note', `noteDialog('${cur.key}')`)}
      ${btn(null, 'image', `go('#/maker/${c}/${cur.v}')`)}${btn('share', 'share', `shareText(find('${cur.key}'))`)}</div>
    <div style="height:60px"></div>`,
    mount() {
      let sx = null, sy = null; const el = $('#app');
      const ts = e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; };
      const te = e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
        if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) { const h = dx < 0 ? (next ? `#/read/${c}/${next.v}` : nextCh) : (prev ? `#/read/${c}/${prev.v}` : prevCh); if (h) location.replace(h); } };
      const kd = e => { if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return; if (e.key === 'ArrowRight' && (next || nextCh)) location.replace(next ? `#/read/${c}/${next.v}` : nextCh); if (e.key === 'ArrowLeft' && (prev || prevCh)) location.replace(prev ? `#/read/${c}/${prev.v}` : prevCh); };
      el.addEventListener('touchstart', ts, { passive: true }); el.addEventListener('touchend', te); addEventListener('keydown', kd);
      onLeave(() => { el.removeEventListener('touchstart', ts); el.removeEventListener('touchend', te); removeEventListener('keydown', kd); });
    } };
};
function dialog(html) { const d = document.createElement('div'); d.className = 'dlg'; d.innerHTML = `<div>${html}</div>`; d.onclick = e => { if (e.target === d) d.remove(); }; document.body.appendChild(d); onLeave(() => d.remove()); return d; }
function hlDialog(k) {
  const d = dialog(`<h3>${k.startsWith('og:') ? CT('Highlight') : CT(`Highlight ${k}`)}</h3><div class="row gap12">${[0, 1, 2, 3, 4].map(i => `<button aria-label="highlight" style="width:40px;height:40px;border-radius:50%;background:rgba(36,36,36,.35);border:${U.highlights()[k] === i ? '3px solid var(--ink)' : '0'};cursor:pointer" data-i="${i}"></button>`).join('')}</div>
    <div class="acts"><button class="tbtn" data-x="rm">${T('Remove')}</button><button class="tbtn" data-x="ok">${T('Done')}</button></div>`);
  d.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { U.setHl(k, +b.dataset.i); d.remove(); render(); });
  d.querySelector('[data-x=rm]').onclick = () => { U.setHl(k, null); d.remove(); render(); };
  d.querySelector('[data-x=ok]').onclick = () => d.remove();
}
function noteDialog(k) {
  const d = dialog(`<h3>${k.startsWith('og:') ? CT('Note') : CT(`Note on ${k}`)}</h3><textarea placeholder="${T('Write your reflection…')}">${esc(U.notes()[k] || '')}</textarea>
    <div class="acts"><button class="tbtn" data-x="no">${T('Cancel')}</button><button class="tbtn" data-x="ok">${T('Save')}</button></div>`);
  d.querySelector('[data-x=no]').onclick = () => d.remove();
  d.querySelector('[data-x=ok]').onclick = () => { U.setNote(k, d.querySelector('textarea').value); d.remove(); render(); };
}
function gotoDialog() {
  const d = dialog(`<h3>${CT('Go to verse')}</h3><label class="s soft">${T('Chapter (1-18)')}</label><input type="number" inputmode="numeric" id="gc" min="1" max="18">
    <label class="s soft mt8" style="display:block" id="gvl">${T('Verse')}</label><input type="number" inputmode="numeric" id="gv" value="1" min="1">
    <div class="acts"><button class="tbtn" data-x="no">${T('Cancel')}</button><button class="tbtn" data-x="ok" disabled>${T('Go')}</button></div>`);
  const gc = d.querySelector('#gc'), gv = d.querySelector('#gv'), ok = d.querySelector('[data-x=ok]');
  const chk = () => { const c = chapter(+gc.value); d.querySelector('#gvl').textContent = c ? tr(`Verse (1-${c.count})`) : tr('Verse'); ok.disabled = !(c && find(`${c.n}.${+gv.value}`)); };
  gc.oninput = gv.oninput = chk; gc.focus();
  d.querySelector('[data-x=no]').onclick = () => d.remove();
  ok.onclick = () => { d.remove(); go(`#/read/${+gc.value}/${+gv.value}`); };
}

// ================================================================== search
let lastQuery = '';
function verseRow(v, extra) {
  return `<div class="vrow ${U.highlights()[v.key] != null ? 'hl' : ''}" onclick="openVerse('${v.key}')"><div style="font-weight:400;font-size:11px">${T(`gita ${v.key}`)}</div>
    <div style="font-size:13px;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden">${esc(meaning(v))}</div>
    ${extra ? `<div class="soft" style="font-size:13px">✎ ${esc(extra)}</div>` : ''}</div>`;
}
Screens.search = () => ({ tab: 'gita', title: CT('Search'), html: `
  <input type="search" id="q" value="${esc(lastQuery)}" placeholder="${T('Words like “karma”, “mind”, or 2.47')}" autocomplete="off">
  <div id="sr"></div>`,
  mount() { const q = $('#q'), out = () => { lastQuery = q.value; const r = search(q.value);
      $('#sr').innerHTML = q.value.trim() ? `<p class="sm" style="margin:10px 0">${T(`${r.length} verses found`)}</p><div style="margin:0 -16px">${r.slice(0, 300).map(v => verseRow(v)).join('')}</div>`
        : `<p class="sm soft" style="margin:10px 0">${T('Try: peace, anger, duty, soul, devotion, yoga')}</p>`; };
    q.oninput = out; out(); setTimeout(() => q.focus(), 50); } });

// ================================================================== ME
// books on the Me tab: [title, line, store, link]
const MY_BOOKS = [
  [['The Golden Lid', 'सुनहरा ढक्कन', 'सोनेरी झाकण'], ['Isha Upanishad for kids, 8 to 12', 'बच्चों के लिए ईश उपनिषद, 8 से 12', 'मुलांसाठी ईश उपनिषद, 8 ते 12'], 'Google Play', 'https://play.google.com/store/books/details?id=5x1BEgAAQBAJ'],
  [['The Blade of Grass', 'घास का तिनका', 'गवताची काडी'], ['Kena Upanishad for kids', 'बच्चों के लिए केन उपनिषद', 'मुलांसाठी केन उपनिषद'], 'Google Play', 'https://play.google.com/store/books/details?id=iGlDEgAAQBAJ'],
  [['The Upside-Down Tree', 'उल्टा पेड़', 'उलटे झाड'], ['Katha Upanishad for kids', 'बच्चों के लिए कठ उपनिषद', 'मुलांसाठी कठ उपनिषद'], 'Google Play', 'https://play.google.com/store/books/details?id=jUVEEgAAQBAJ'],
  [['The Glimmer Practice', 'द ग्लिमर प्रैक्टिस', 'द ग्लिमर प्रॅक्टिस'], ['Small daily joys', 'रोज़ की छोटी खुशियाँ', 'रोजचे छोटे आनंद'], 'Google Play', 'https://play.google.com/store/books/details?id=900wEgAAQBAJ'],
  [['Ribhu Gita', 'ऋभु गीता', 'ऋभु गीता'], ['The full teaching, in English', 'पूरी शिक्षा, अंग्रेज़ी में', 'संपूर्ण शिकवण, इंग्रजीत'], 'Kindle', '/books/#ribhu'],
  [['Taoist Wisdom Stories', 'ताओ ज्ञान कथाएँ', 'ताओ ज्ञानकथा'], ['Five short books', 'पाँच छोटी पुस्तकें', 'पाच छोटी पुस्तके'], 'Kindle', '/books/#taoist'],
  [['Stoic Wisdom Stories', 'स्टोइक ज्ञान कथाएँ', 'स्टोइक ज्ञानकथा'], ['Epictetus, Seneca, Marcus', 'एपिक्टेटस, सेनेका, मार्कस', 'एपिक्टेटस, सेनेका, मार्कस'], 'Kindle', '/books/#stoic'],
  [['The Way of the Koan', 'कोआन का मार्ग', 'कोआनचा मार्ग'], ['Zen stories', 'ज़ेन कथाएँ', 'झेन कथा'], 'Kindle', '/books/#koan'],
];
Screens.me = () => {
  const st = U.streak(), plansDone = Plans().filter(p => U.planProgress(p) === p.days.length).length, stars = Object.values(U.stars()).reduce((a, b) => a + b, 0);
  const f = D.festivals.map(x => ({ ...x, d: parseD(x.date) })).find(x => epochDay(x.d) >= epochDay(todayA()));
  const cd = Astro.calDay(todayA());
  const tag = st >= 7 ? 'on fire' : st >= 3 ? 'locked in' : st >= 1 ? 'keep going' : 'start today';
  const row = (icon, label, count, href) => `<a href="${href}" class="card row" style="padding:14px 16px;margin-top:10px"><span class="ic">${I[icon]}</span>
    <span class="f1" style="font-weight:400;font-size:14.5px">${T(label)}</span>${count != null ? `<span style="border:1.5px solid var(--ink);border-radius:99px;padding:1px 10px;font-size:11px;font-weight:400">${T(String(count))}</span>` : ''}<span style="font-weight:400">→</span></a>`;
  return { tab: 'me', html: `
    <div style="font-size:24px;margin:8px 2px">${T('My Gita')}</div>
    <div class="dk center" style="padding:20px 18px;margin-top:8px">${sticker(tag)}
      <div class="soft s">${T('your streak')}</div><div class="num" style="font-size:71px;line-height:1.15">${T(String(st))}</div>
      <div style="font-weight:400;font-size:13.5px">${T(st === 1 ? 'day in a row' : 'days in a row')}</div>
      <div class="row mt16" style="justify-content:space-evenly">${[[U.bestStreak(), 'best streak'], [U.read().length, 'verses read'], [U.list('checkins').length, 'days opened']]
        .map(([v, l]) => `<div><div style="font-weight:400;font-size:18.5px">${T(String(v))}</div><div class="soft xs">${T(l)}</div></div>`).join('')}</div></div>
    <div class="grid2 mt12"><a href="#/levels" class="card" style="margin:0"><div style="font-weight:400;font-size:25px">${T(`${stars} ★`)}</div><div class="s">${T('quiz stars')}</div></a>
      <a href="#/plans" class="card" style="margin:0"><div style="font-weight:400;font-size:25px">${T(String(plansDone))}</div><div class="s">${T('plans finished')}</div></a></div>
    ${secHead(['Your practice', 'आपकी साधना', 'तुमची साधना'])}${sankalpCard()}
    <div class="grid2 mt12"><a href="/stotra/" class="card" style="margin:0"><span class="ic">${I.sound}</span><div class="mt4" style="font-size:13.5px;line-height:1.35">${esc(L3(['Aarti & chalisa', 'आरती और चालीसा', 'आरती आणि चालीसा']))}</div><div class="soft mt4" style="font-size:10px">${esc(L3(['aartis, chalisas & mantras →', 'आरती, चालीसा और मंत्र →', 'आरती, चालीसा आणि मंत्र →']))}</div></a>
      <a href="#/memorise" class="card" style="margin:0"><span class="ic">${I.book}</span><div class="mt4" style="font-size:13.5px;line-height:1.35">${esc(L3(['Learn the shlokas', 'श्लोक सीखें', 'श्लोक शिका']))}</div><div class="soft mt4" style="font-size:10px">${esc(L3([`${Mem.learnt()} of ${Mem.keys().length} learnt →`, `${Mem.keys().length} में से ${Mem.learnt()} कंठस्थ →`, `${Mem.keys().length} पैकी ${Mem.learnt()} पाठ →`]))}</div></a></div>
    ${secHead(['Calendar', 'पंचांग', 'पंचांग'])}
    <div class="grid2"><a href="#/hinducal" class="card" style="margin:0"><div class="m" style="font-size:9px;letter-spacing:.6px">${esc(L3(['HINDU CALENDAR', 'हिंदू पंचांग', 'हिंदू पंचांग']))}</div><div class="row mt8" style="gap:8px">${moonSvg(cd.elong, 24)}<div class="f1" style="font-size:15px;line-height:1.3">${T(cd.tithi === 14 ? 'Purnima' : cd.tithi === 29 ? 'Amavasya' : Astro.TITHI[cd.tithi % 15])}</div></div><div class="soft mt4" style="font-size:10px">${T(cd.tithi < 15 ? 'Shukla paksha' : 'Krishna paksha')} →</div></a>
      <a href="#/festivals" class="card" style="margin:0"><div class="m" style="font-size:9px;letter-spacing:.6px">${esc(tr('festivals').toUpperCase())}</div><div class="mt8" style="font-size:15px;line-height:1.3">${f ? esc(f.name[LI()]) : '→'}</div>${f ? `<div class="soft mt4" style="font-size:10px">${esc(dateLabel(f.d))} · ${esc(countdown(f.d))}</div>` : ''}</a></div>
    ${row('explore', L3(['ancient india discoveries', 'प्राचीन भारत की खोजें', 'प्राचीन भारताचे शोध']), null, '#/discoveries')}
    ${secHead(['Saved', 'सहेजा हुआ', 'जतन केलेले'])}
    ${row('bookmarks', 'bookmarks', U.bookmarks().length, '#/saved/0')}${row('pen', 'highlights', Object.keys(U.highlights()).length, '#/saved/1')}
    ${row('note', 'notes', Object.keys(U.notes()).length, '#/saved/2')}
    <div style="font-size:20px;margin:22px 2px 4px">${esc(L3(['Books by Selfsutras', 'सेल्फ़सूत्रास की पुस्तकें', 'सेल्फसूत्रासची पुस्तके']))}</div>
    <div class="soft" style="font-size:11px;margin:0 2px">${esc(L3(['Written by Shubham Patil · on Google Play Books and Kindle', 'शुभम पाटिल द्वारा लिखित · Google Play Books और Kindle पर', 'शुभम पाटील लिखित · Google Play Books आणि Kindle वर']))}</div>
    <div class="hscroll mt8">${MY_BOOKS.map(b => `<a href="${b[3]}" target="_blank" rel="noopener" style="flex:none;width:150px;background:var(--cd);border-radius:18px;padding:14px;text-decoration:none;color:inherit"><div class="soft" style="font-size:9.5px">${esc(b[2])}</div><div style="font-size:14px;line-height:1.3;margin-top:4px">${esc(L3(b[0]))}</div><div class="soft mt4" style="font-size:10.5px;line-height:1.4">${esc(L3(b[1]))}</div></a>`).join('')}</div>
    ${row('book', 'all books', null, '/books/" target="_blank')}
    ${secHead(['Settings', 'सेटिंग्स', 'सेटिंग्ज'])}${row('gear', 'reminders & settings', null, '#/settings')}
    ${row('star', 'rate us on play store', null, '#/me" onclick="toast(tr(\'Google Play · coming soon\'));return false')}${row('info', 'about & legal', null, '#/legal')}
    <p class="center soft sm mt16">${T('Bhagavad Gita by Selfsutras · translations and takeaways written by Selfsutras · Works offline, except AI answers, news and Sangha.').replace('Works offline, except AI answers, news and Sangha', 'Works offline, except listening, AI answers and news')}</p>` };
};
Screens.saved = t => {
  t = +t || 0; const names = ['bookmarks', 'highlights', 'notes'];
  const keys = t === 0 ? U.bookmarks() : t === 1 ? Object.keys(U.highlights()).sort(keyCmp) : Object.keys(U.notes()).sort(keyCmp);
  return { tab: 'me', title: CT('saved'), html: `<div class="row gap8">${names.map((n, i) => `<a href="#/saved/${i}" class="chip ${t === i ? 'on' : ''}">${T(n)}</a>`).join('')}</div>
    ${keys.length ? `<div style="margin:8px -16px 0">${keys.map(k => { const v = find(k); return v ? verseRow(v, t === 2 ? U.notes()[k] : null) : k.startsWith('og:') ? xRow(k, t === 2 ? U.notes()[k] : null) : ''; }).join('')}</div>`
      : `<p class="center sm" style="padding:24px">${T('nothing here yet. open any verse and tap save, highlight or note at the bottom.')}</p>`}` };
};
Screens.settings = () => {
  const sw = (label, on, fn) => `<label class="row" style="padding:8px 0"><span class="f1">${T(label)}</span><span class="switch"><input type="checkbox" ${on ? 'checked' : ''} onchange="${fn}"><span></span></span></label>`;
  const radio = (label, on, fn) => `<label class="row" style="padding:7px 0;cursor:pointer"><input type="radio" ${on ? 'checked' : ''} onchange="${fn}" style="accent-color:var(--ink);width:18px;height:18px"><span>${esc(label)}</span></label>`;
  const sec = t => `<div style="font-weight:400;font-size:17px;letter-spacing:-.4px;margin-top:22px">${T(t)}</div>`;
  return { tab: 'me', title: CT('reminders & settings'), html: `
    ${sec('language · भाषा')}
    ${[['en', 'English'], ['hi', 'हिंदी (Hindi)'], ['mr', 'मराठी (Marathi)']].map(([c, l]) => radio(l, lang === c, `setLang('${c}')`)).join('')}
    <p class="sm soft">${T('Sanskrit stays the same; the meaning under each verse switches language.')}</p>
    ${sec('appearance')}
    ${['Follow phone', 'Light', 'Night mode'].map((l, i) => radio(tr(l), U.theme === i, `U.theme=${i};applyLook();render()`)).join('')}
    <div class="mt8">${T(`Text size: ${U.fontScale.toFixed(1)}×`)}</div><input type="range" min="0.8" max="1.8" step="0.1" value="${U.fontScale}" oninput="U.fontScale=+this.value;applyLook();this.previousElementSibling.textContent=tr('Text size: '+(+this.value).toFixed(1)+'×')">
    <div class="mt8">${T(`Line spacing: ${U.lineSpacing.toFixed(1)}`)}</div><input type="range" min="1" max="2.2" step="0.1" value="${U.lineSpacing}" oninput="U.lineSpacing=+this.value;applyLook();this.previousElementSibling.textContent=tr('Line spacing: '+(+this.value).toFixed(1))">
    ${sw(L3(['Ask my mood when I open the app', 'ऐप खोलने पर मन का हाल पूछें', 'ॲप उघडल्यावर मनाची स्थिती विचारा']), P.get('moodGate', true), "P.set('moodGate',this.checked)")}${sw('Show Sanskrit', U.showSa, 'U.showSa=this.checked')}${sw('Show transliteration', U.showTr, 'U.showTr=this.checked')}
    ${sec('ekadashi reminders')}
    <p class="sm soft">${esc(L3(['On the web, reminders can\'t arrive when the page is closed. Add every Ekadashi with its parana time to your phone\'s calendar instead, or use the Android app for notifications.',
      'वेब पर पेज बंद होने पर रिमाइंडर नहीं आ सकते। इसके स्थान पर पारण समय सहित हर एकादशी अपने फ़ोन के कैलेंडर में जोड़ें, या सूचनाओं के लिए एंड्रॉइड ऐप लें।',
      'वेबवर पेज बंद असताना रिमाइंडर येऊ शकत नाहीत. त्याऐवजी पारण वेळेसह प्रत्येक एकादशी फोनच्या कॅलेंडरमध्ये जोडा, किंवा सूचनांसाठी अँड्रॉइड ॲप वापरा.']))}</p>
    ${btn(L3(['Add Ekadashis to calendar', 'एकादशी कैलेंडर में जोड़ें', 'एकादशी कॅलेंडरमध्ये जोडा']), null, 'ekaIcs()', 'style="height:42px"')}
    ${sec('install')}
    <p class="sm soft">${esc(L3(['iPhone: open this page in Safari, tap Share, then “Add to Home Screen”. Android: Chrome menu → Install app. It then opens full-screen and works offline.',
      'iPhone: यह पेज Safari में खोलें, Share दबाएँ, फिर “Add to Home Screen”। Android: Chrome मेनू → Install app। फिर यह पूरी स्क्रीन पर खुलता है और बिना इंटरनेट चलता है।',
      'iPhone: हे पेज Safari मध्ये उघडा, Share दाबा, मग “Add to Home Screen”. Android: Chrome मेनू → Install app. मग ते पूर्ण स्क्रीनवर उघडते आणि इंटरनेटशिवाय चालते.']))}</p>
    ${sec('about')}<p class="sm">${T('Bhagavad Gita by Selfsutras · translations and takeaways written by Selfsutras · Works fully offline.')}</p>
    <p class="s soft">${esc(L3(['Your progress is saved only in this browser on this device.', 'आपकी प्रगति केवल इसी डिवाइस के इस ब्राउज़र में सहेजी जाती है।', 'तुमची प्रगती फक्त याच डिव्हाइसवरील या ब्राउझरमध्ये जतन होते.']))}</p>` };
};
function ekaIcs() {
  const z = ms => new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const evs = Ekadashis().filter(e => epochDay(e.date) >= epochDay(todayA())).map(e => {
    const d = dstr(e.date).replace(/-/g, ''), n = dstr(addD(e.date, 1)).replace(/-/g, '');
    return ['BEGIN:VEVENT', `UID:eka-${d}@selfsutra.com`, `DTSTAMP:${z(Date.now())}`, `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${n}`,
      `SUMMARY:${e.name} Ekadashi${e.md ? ' · ' + e.md : ''}`, `DESCRIPTION:${e.gist} Parana ${paranaText(e)} (IST).`, 'END:VEVENT',
      'BEGIN:VEVENT', `UID:parana-${d}@selfsutra.com`, `DTSTAMP:${z(Date.now())}`, `DTSTART:${z(e.paranaFrom)}`, `DTEND:${z(e.paranaTo)}`, `SUMMARY:Parana · ${e.name} Ekadashi`, 'END:VEVENT'].join('\r\n');
  });
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Selfsutras//Gita//EN', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Ekadashi · Selfsutras', ...evs, 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })); a.download = 'ekadashi-selfsutras.ics'; a.click();
}
Screens.legal = () => ({ tab: 'me', title: CT('about & legal'), html: D.legal.map(s => `<div class="card"><div style="font-weight:400;font-size:16px">${esc(s.h[LI()])}</div><p class="sm" style="line-height:1.65;margin:6px 0 0">${esc(s.b[LI()])}</p></div>`).join('') +
  `<div class="card"><div style="font-weight:400;font-size:16px">${esc(L3(['Licences','लाइसेंस','परवाने']))}</div><p class="sm mt4"><a href="/licenses.txt" class="m">licenses.txt →</a></p><p class="sm"><a href="/privacy/" class="m">${esc(L3(['Privacy policy','गोपनीयता नीति','गोपनीयता धोरण']))} →</a></p></div>` });

// ================================================================== festivals
let withEka = true;
Screens.festivals = () => {
  const a = todayA(), list = festivals(withEka).filter(f => epochDay(f.date) >= epochDay(a));
  return { tab: 'me', title: esc(cap(L3(['festival calendar', 'त्योहार कैलेंडर', 'सण कॅलेंडर']))), html: `
    <div class="row"><span class="f1 soft" style="font-size:11px">${esc(L3(['dates for India', 'भारत की तिथियाँ', 'भारतातील तिथी']))}</span>
      <button class="pill ${withEka ? 'on' : ''}" onclick="withEka=!withEka;render()">${withEka ? '✓ ' : ''}${esc(L3(['ekadashi', 'एकादशी', 'एकादशी']))}</button></div>
    ${list.map(f => `<div class="card row" style="margin-top:8px;padding:12px 14px;align-items:flex-start">
      <div class="center" style="width:46px;flex:none"><div class="num" style="font-size:24px">${esc(String(f.date[2]))}</div><div class="soft xs">${esc(fmtDate(f.date, { month: 'short' }))}</div></div>
      <div class="f1"><div style="font-weight:400;font-size:15px" class="${f.eka ? 'tl' : ''}">${esc(f.name[LI()])}</div>
        <div class="s soft">${esc(fmtDate(f.date, { weekday: 'long' }))} · ${esc(countdown(f.date))}${f.e && f.e.md ? ' · ' + esc(f.e.md) : ''}</div>
        <div class="sm mt4">${esc(f.gist[LI()])}</div>
        ${f.e ? `<div class="tl xs mt4">${esc(L3(['tithi','तिथि','तिथी']))} ${esc(clockMs(f.e.start))} → ${esc(clockMs(f.e.end))} · ${T('parana')} ${esc(dateLabel(addD(f.e.date, 1)))} ${esc(paranaText(f.e))}</div>` : ''}</div></div>`).join('')}
    <p class="note">${esc(D.legal[4].b[LI()])}</p>` };
};

// ================================================================== Narada Bhakti Sutra
let NS = null;
Screens.narada = () => {
  if (!NS) { fetch('narada.json').then(r => r.json()).then(j => { NS = j; render(); }); return { tab: 'ai', title: esc(L3(['Narada Bhakti Sutra', 'नारद भक्ति सूत्र', 'नारद भक्तिसूत्र'])), html: '<p class="soft center">…</p>' }; }
  return { tab: 'ai', title: esc(L3(['Narada Bhakti Sutra', 'नारद भक्ति सूत्र', 'नारद भक्तिसूत्र'])), html: `
    <p class="sm soft" style="line-height:1.6">${esc(L3(['84 short sutras on pure love for the Divine, each with what it teaches about bhakti. The Sanskrit is the ancient text; the meanings and explanations are in our own words.', 'ईश्वर के प्रति शुद्ध प्रेम पर 84 छोटे सूत्र, हर एक के साथ उसका भावार्थ कि वह भक्ति के बारे में क्या सिखाता है। संस्कृत प्राचीन मूल पाठ है; अर्थ और भावार्थ हमारे अपने शब्दों में हैं।', 'ईश्वराविषयी शुद्ध प्रेमावर 84 लहान सूत्रे, प्रत्येकासोबत ते भक्तीबद्दल काय शिकवते त्याचा भावार्थ. संस्कृत प्राचीन मूळ पाठ आहे; अर्थ आणि भावार्थ आमच्या स्वतःच्या शब्दांत आहेत.']))}</p>
    ${NS.map(s => `<div class="card"><div class="m xs" style="font-weight:400">${esc(L3(['Sutra', 'सूत्र', 'सूत्र']))} ${esc(s[0])}</div>
      <div class="sa center mt4" style="font-size:17px;line-height:1.6">${nl(s[1])}</div><div class="translit center sm">${nl(s[2])}</div>
      <div class="center mt8" style="font-size:15px;line-height:1.55">${esc(s[3][LI()])}</div>
      ${s[4] && s[4][LI()] ? `<div class="mt12">${small3('what it teaches', 'भावार्थ', 'भावार्थ')}</div><div class="mt4" style="font-size:13.5px;line-height:1.65">${esc(s[4][LI()])}</div>` : ''}</div>`).join('')}` };
};
