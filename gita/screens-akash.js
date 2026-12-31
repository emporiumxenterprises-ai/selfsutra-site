// akash tab: the 28 nakshatras as a 3D star sphere, grahas, a 26,000-year time machine, the Mahabharata's sky, Akasha space.
'use strict';
const AK = { yaw: -0.6, pitch: 1.05, year: 2026, lines: true, equator: true, depth: false, sapta: true, sun: true, days: 0, sel: null, open: { 0: true } };
let akPlay = null, akPlayDays = null;
const yearLabel = y => y > 0 ? L3([`${y} CE`, `ई. ${y}`, `इ.स. ${y}`]) : L3([`${1 - y} BCE`, `ई.पू. ${1 - y}`, `इ.स.पू. ${1 - y}`]);
const yearText = y => y <= 0 ? `${1 - y} BCE` : `${y}`;
const skyPill = (t, on, fn, raw) => `<button class="pill ${on ? 'on' : ''}" onclick="${fn}">${raw ? t : T(t)}</button>`;
const skyRow = (l, v, color) => `<div class="skyrow"><span>${T(l)}</span><span${color ? ` style="color:${color}"` : ''}>${esc(v)}</span></div>`;

Screens.akash = () => {
  const s = AK.sel, ms = Date.now() + AK.days * DAY, grahasOn = Math.abs(AK.year - 2026) <= 50;
  let info;
  if (s && s.nak) { const n = s.nak, lat = n.ecl[0][1];
    info = `<div class="soft" style="font-size:11px">${T(`Nakshatra ${Sky.naks.indexOf(n) + 1}`)}</div><div style="font-size:22px">${T(n.name)}</div>
      ${skyRow('Deity', tr(n.deity))}${skyRow('Symbol', tr(n.symbol))}${skyRow('Yogatara (key star)', n.star)}${skyRow("Above or below the Sun's path", `${lat >= 0 ? '+' : ''}${lat.toFixed(1)}°`)}
      ${skyRow('Distance (approx.)', tr(`${n.ly} light years`))}${skyRow('Stars drawn', String(n.ecl.length))}
      <div class="mt8">${skyPill(T('Enter Akasha space') + ' ↗', true, `akSpace(${Sky.naks.indexOf(n)})`, true)}</div>
      <p class="sm mt8" style="color:var(--bsoft);line-height:1.55">${T(`Light left this star about ${n.ly} years ago.`)} ${T(Math.abs(lat) > 15 ? "It sits far off the Sun's path, so the Moon never passes in front of it." : 'The Moon can pass close to it.')}</p>`; }
  else if (s && s.g) { const nm = s.g, gr = Grahas.navagraha(ms).find(x => x.name === nm), eng = Object.keys(Grahas.sanskrit).find(k => Grahas.sanskrit[k] === nm);
    info = `<div class="soft" style="font-size:11px">${T('Graha')}</div><div style="font-size:22px">${T(nm)}</div>${gr ? skyRow('In nakshatra', tr(Sky.nakshatraAt(gr.lon, 2026))) : ''}
      ${eng && eng !== 'Earth' ? skyRow('Distance from Earth', tr(`${Grahas.distFromEarth(eng, Grahas.centuries(ms)).toFixed(2)} AU`)) : ''}
      <p class="sm mt8" style="color:var(--bsoft);line-height:1.55">${T(Grahas.facts[nm] || '')}</p>`; }
  else if (s === 'arundhati') info = `<div class="soft" style="font-size:11px">${T('Saptarishi')}</div><div style="font-size:22px">${T('Vasishtha and Arundhati')}</div>${skyRow('Stars', 'Mizar · Alcor')}${skyRow('Apart', tr('about 12 arcminutes'))}
      <p class="sm mt8" style="color:var(--bsoft);line-height:1.55">${T('The faint star beside the sage. Couples are shown this pair at weddings. Vyasa lists Arundhati moving ahead of Vasishtha among the omens before the war.')}</p>`;
  else if (s === 'pole') info = `<div class="soft" style="font-size:11px">${T('Pole star')}</div><div style="font-size:22px">${T('Dhruva and the turning sky')}</div>
      <p class="sm mt8" style="color:var(--bsoft);line-height:1.55">${T('Earth\'s axis slowly traces a circle in the sky. Over thousands of years different stars take turns as the pole star. Dhruva is the pole star now.')}</p>`;
  else info = `<div class="soft" style="font-size:11px">${T('Tap any star')}</div><p class="sm mt4" style="color:var(--bsoft);line-height:1.55">${T("Each white dot is a real star at its true place. Nakshatras far from the Sun's path, like Swati and Abhijit, sit high above the ring.")}</p>`;
  const [ps, pd] = Sky.poleStar(AK.year);
  const presets = [[2026, 'Today'], [-1477], [-3066], [-3161], [-5560], [-12208], [12000]];
  const notes = { 2026: 'The sky today. The Sun and Moon are shown in their real nakshatras.', '-1477': 'One reading of the eclipse clues.', '-3066': 'Saturn in Rohini and an eclipse pair.', '-3161': 'The traditional reckoning, 36 years before Kali Yuga.', '-5560': 'Arundhati ahead of Vasishtha, read as a real sky.', '-12208': 'Vega (Abhijit) was close to the pole.', 12000: 'Vega becomes the pole star again.' };
  const dt = ymdMs(ms);
  return { tab: 'akash', html: `
    <div class="row" style="align-items:flex-end;margin-top:6px"><span class="f1" style="font-size:24px">${CT('time machine')}</span><span class="soft" style="font-size:10px">${T('drag to turn · tap a star')}</span></div>
    <div class="soft" style="font-size:11px">${T('The sky Vyasa watched, in 3D')}</div>
    <canvas id="sky" style="width:100%;aspect-ratio:1;touch-action:none;margin-top:6px"></canvas>
    <div class="row wrap gap6">${skyPill('Suryamalika · Sun centre', AK.sun, 'AK.sun=true;render()')}${skyPill('From Earth · navagraha', !AK.sun, 'AK.sun=false;render()')}</div>
    <div class="row wrap gap6 mt8">${skyPill('Star patterns', AK.lines, 'AK.lines=!AK.lines;render()')}${skyPill('Equator', AK.equator, 'AK.equator=!AK.equator;render()')}${skyPill('True distance', AK.depth, 'AK.depth=!AK.depth;render()')}${skyPill('Saptarishi', AK.sapta, 'AK.sapta=!AK.sapta;render()')}</div>
    <div class="sky-card">${info}</div>
    <div class="sky-card"><div class="row"><span class="f1" style="font-size:20px" id="gdate">${esc(fmtDate(dt, { day: 'numeric', month: 'short', year: 'numeric' }))}</span>${skyPill(akPlayDays ? 'Stop' : 'Play', !!akPlayDays, 'akToggleDays()')}</div>
      <input type="range" min="-1825" max="1825" value="${AK.days}" id="drange" class="mt8">
      <div class="row soft" style="font-size:10px"><span class="f1">${T('5 years back')}</span><span class="f1 center">${T('today')}</span><span class="f1" style="text-align:right">${T('5 years ahead')}</span></div>
      <div class="soft mt8" style="font-size:11px">${T('Where each graha stands')}</div>
      <div id="glist">${grahasOn ? Grahas.navagraha(ms).map(g => skyRow(g.name, tr(Sky.nakshatraAt(g.lon, 2026)))).join('') : `<p class="sm" style="color:var(--bsoft)">${T("Planets are hidden this far from today. Their orbits can't be worked out reliably across thousands of years.")}</p>`}</div></div>
    <div class="sky-card" id="ak-time"><div class="soft" style="font-size:11px">${T('Time machine · precession')}</div>
      <div class="row" style="align-items:flex-end"><span class="f1" style="font-size:24px;white-space:nowrap" id="ylab">${esc(yearLabel(AK.year))}</span><span class="soft" style="font-size:11px" id="ypole">${T(`pole star: ${tr(ps)} (${pd.toFixed(1)}° off)`)}</span></div>
      <input type="range" min="-12000" max="12000" value="${AK.year}" id="yrange" class="mt8">
      <div id="yrows">${skyRow('Spring equinox in', tr(Sky.nakshatraAt(0, AK.year)))}${skyRow('Autumn equinox in', tr(Sky.nakshatraAt(180, AK.year)))}</div>
      <div class="hscroll mt8">${presets.map(([y, n]) => skyPill(n ? n : yearLabel(y), AK.year === y, `akYear(${y})`, !n)).join('')}</div>
      <p class="soft mt8" style="font-size:11px;line-height:1.5" id="ynote">${T(notes[AK.year] || 'The whole sky turns once around the pole of the ecliptic every 25,800 years.')}</p>
      ${skyPill(akPlay ? 'Stop' : 'Play 26,000 years', !!akPlay, 'akTogglePlay()')}</div>
        <div class="sky-card" style="cursor:pointer" onclick="go('#/kaal')"><div class="row"><div class="f1"><div class="soft" style="font-size:11px">${esc(L3(['Kaal · from the Ribhu Gita app', 'काल · ऋभु गीता ऐप से', 'काळ · ऋभु गीता ॲपमधून']))}</div>
      <div style="font-size:18px;line-height:1.3">${esc(L3(['Rings of time, from a blink to a day of Brahma', 'काल के वृत्त, निमेष से ब्रह्मा के एक दिन तक', 'काळाची वर्तुळे, निमेषापासून ब्रह्मदेवाच्या दिवसापर्यंत']))}</div></div><span class="soft" style="font-size:18px">→</span></div></div>
    <div id="ak-mbh" style="font-size:22px;margin-top:18px">${T('Sky in the Mahabharata')}</div>
    <div class="soft" style="font-size:11px;line-height:1.5">${T('What Vyasa saw in the sky, and why it still matters. Tap a story to open it.')}</div>
    ${D.skyTales.map((t, i) => `<div class="sky-card" style="cursor:pointer" onclick="AK.open[${i}]=!AK.open[${i}];render()">
      <div class="row"><span class="f1" style="font-size:18px;line-height:1.3">${T(t.title)}</span><span class="soft" style="font-size:18px">${AK.open[i] ? '–' : '+'}</span></div>
      <div class="soft" style="font-size:11px">${T(t.where)}</div>
      ${AK.open[i] ? `<p class="sm mt8" style="color:var(--bsoft);line-height:1.6">${T(t.body)}</p>${t.year != null ? `<div onclick="event.stopPropagation()">${skyPill(T('Show this sky') + ' · ' + esc(yearLabel(t.year)) + ' ↑', AK.year === t.year, `akYear(${t.year});scrollTo({top:0,behavior:'smooth'})`, true)}</div>` : ''}` : ''}</div>`).join('')}
    <p class="faint" style="font-size:10px;line-height:1.5;margin-top:10px">${T('Star places are from modern catalogues, precession runs at an average rate and distances are rounded. Good for learning how the sky shifts, not exact enough to settle any date.')}</p>`,
    mount() {
      const cv = $('#sky'); akDraw();
      let drag = null, moved = 0, lastTap = 0;
      cv.onpointerdown = e => { drag = [e.clientX, e.clientY]; moved = 0; cv.setPointerCapture(e.pointerId); };
      cv.onpointermove = e => { if (!drag) return; const dx = e.clientX - drag[0], dy = e.clientY - drag[1]; moved += Math.abs(dx) + Math.abs(dy); drag = [e.clientX, e.clientY];
        AK.yaw += dx * 0.008; AK.pitch = Math.max(0.05, Math.min(Math.PI - 0.05, AK.pitch - dy * 0.006)); akDraw(); };
      cv.onpointerup = e => { const wasDrag = moved > 8; drag = null; if (wasDrag) return;
        const r = cv.getBoundingClientRect(), px = (e.clientX - r.left) * (720 / r.width), py = (e.clientY - r.top) * (720 / r.width);
        let best = null, bd = 40 * 40 * (720 / r.width) ** 2; for (const h of akHits) { const d = (h.x - px) ** 2 + (h.y - py) ** 2; if (d < bd) { bd = d; best = h; } }
        const now = Date.now(), dbl = now - lastTap < 320; lastTap = now;
        if (best) { AK.sel = best.what; if (dbl && best.what.nak) return akSpace(Sky.naks.indexOf(best.what.nak)); const y = scrollY; render(); scrollTo(0, y); } };
      const yr = $('#yrange'); yr.oninput = () => { stopPlays(); AK.year = +yr.value; akLive(); };
      yr.onchange = () => { const y = scrollY; render(); scrollTo(0, y); };
      const dr = $('#drange'); dr.oninput = () => { stopPlays(); AK.days = +dr.value; akLive(); };
      dr.onchange = () => { const y = scrollY; render(); scrollTo(0, y); };
      const rz = () => akDraw(); addEventListener('resize', rz); onLeave(() => { removeEventListener('resize', rz); stopPlays(); });
    } };
};
function stopPlays() { if (akPlay) { clearInterval(akPlay); akPlay = null; } if (akPlayDays) { clearInterval(akPlayDays); akPlayDays = null; } }
function akYear(y) { stopPlays(); AK.year = y; const s = scrollY; render(); scrollTo(0, s); }
function akTogglePlay() { if (akPlay) { stopPlays(); const s = scrollY; render(); scrollTo(0, s); return; } if (AK.year >= 11900) AK.year = -12000;
  const s = scrollY; render(); scrollTo(0, s); akPlay = setInterval(() => { AK.year = AK.year + 120 > 12000 ? -12000 : AK.year + 120; akLive(); }, 40); $$('.sky-card .pill.on').forEach(() => {}); }
function akToggleDays() { if (akPlayDays) { stopPlays(); const s = scrollY; render(); scrollTo(0, s); return; }
  const s = scrollY; render(); scrollTo(0, s); akPlayDays = setInterval(() => { AK.days = AK.days + 4 > 1825 ? -1825 : AK.days + 4; akLive(); }, 40); }
function akLive() { // update the sphere and labels without rebuilding the page
  akDraw();
  const yl = $('#ylab'); if (yl) { yl.textContent = yearLabel(AK.year); const [ps, pd] = Sky.poleStar(AK.year); $('#ypole').textContent = tr(`pole star: ${tr(ps)} (${pd.toFixed(1)}° off)`);
    $('#yrows').innerHTML = skyRow('Spring equinox in', tr(Sky.nakshatraAt(0, AK.year))) + skyRow('Autumn equinox in', tr(Sky.nakshatraAt(180, AK.year))); $('#yrange').value = AK.year; }
  const gd = $('#gdate'); if (gd) { const ms = Date.now() + AK.days * DAY; gd.textContent = fmtDate(ymdMs(ms), { day: 'numeric', month: 'short', year: 'numeric' }); $('#drange').value = AK.days;
    if (Math.abs(AK.year - 2026) <= 50) $('#glist').innerHTML = Grahas.navagraha(ms).map(g => skyRow(g.name, tr(Sky.nakshatraAt(g.lon, 2026)))).join(''); }
}
let akHits = [];
function akDraw() {
  const cv = $('#sky'); if (!cv) return;
  const dpr = devicePixelRatio || 1, Wd = cv.clientWidth; cv.width = Wd * dpr; cv.height = Wd * dpr;
  const x = cv.getContext('2d'); const k = Wd * dpr / 720; x.setTransform(k, 0, 0, k, 0, 0);
  const css = getComputedStyle(document.documentElement), white = css.getPropertyValue('--ink').trim(), grey = css.getPropertyValue('--soft').trim(), paper = css.getPropertyValue('--pg').trim();
  const c = 360, r = 300, yaw = AK.yaw, pitch = AK.pitch, year = AK.year; akHits = [];
  const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
  const proj = p => { const x1 = p[0] * cy - p[1] * sy, y1 = p[0] * sy + p[1] * cy, y2 = y1 * cp - p[2] * sp, z2 = y1 * sp + p[2] * cp; return [c + x1, c - z2, y2 < 0]; };
  const font = (px, bold) => lang === 'en' ? `${bold ? 400 : 300} ${px}px Unbounded` : `${px}px 'Yatra One'`;
  const label = (t, X, Y, px, col, bold) => { x.font = font(px, bold); x.fillStyle = col; x.textBaseline = 'top'; x.textAlign = 'left'; x.fillText(t, X, Y); };
  const alpha = (col, a) => { x.globalAlpha = a; x.strokeStyle = col; x.fillStyle = col; };
  const curve = (steps, dashed, af, ab, w, f) => { x.lineWidth = w; for (let i = 0; i < steps; i++) { if (dashed && i % 2) continue; const a = proj(f(i / steps)), b = proj(f((i + 1) / steps)); alpha(white, a[2] ? af : ab); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); } x.globalAlpha = 1; };
  const dot = (p, rad, name, what, bold) => { const [X, Y, front] = proj(p); alpha(white, front ? 1 : .35); x.beginPath(); x.arc(X, Y, rad * (front ? 1 : .7), 0, 7); x.fill();
    if (name) { x.globalAlpha = front ? 1 : .45; label(name, X + 8, Y - 26, front ? 19 : 15, bold ? white : grey, bold); } x.globalAlpha = 1; if (what) akHits.push({ x: X, y: Y, what }); };
  x.clearRect(0, 0, 720, 720);
  alpha(white, .18); x.lineWidth = 1; x.beginPath(); x.arc(c, c, r, 0, 7); x.stroke(); x.globalAlpha = 1;
  curve(180, false, .85, .2, 2, t => Sky.vec(t * 360, 0, r));
  if (AK.equator) curve(180, true, .6, .15, 1.5, t => Sky.equator(t * 2 * Math.PI, r));
  const ay = Sky.ayanamsa(year);
  for (let kk = 0; kk < 27; kk++) { const l = (kk * 360 / 27 + ay) % 360; curve(6, false, .35, .1, 1, t => Sky.vec(l, -12 + 24 * t, r)); }
  curve(120, true, .35, .12, 1, t => Sky.vec(t * 360, 90 - 23.4393, r));
  const np = proj(Sky.northPole.map(v => v * r)); x.strokeStyle = white; x.lineWidth = 2; x.beginPath(); x.arc(np[0], np[1], 9, 0, 7); x.stroke(); label(tr('north celestial pole'), np[0] + 12, np[1] - 8, 15, white);
  const ep = proj(Sky.vec(0, 90, r)); x.fillStyle = white; x.fillRect(ep[0] - 3, ep[1] - 3, 6, 6); label(tr('pole of the ecliptic'), ep[0] + 8, ep[1] + 2, 14, grey);
  [[0, 'spring equinox'], [180, 'autumn equinox']].forEach(([l, t]) => { const q = proj(Sky.vec(l, 0, r)); x.save(); x.translate(q[0], q[1]); x.rotate(Math.PI / 4); x.strokeStyle = white; x.lineWidth = 2.5; x.strokeRect(-8, -8, 16, 16); x.restore(); label(tr(t), q[0] + 12, q[1] + 6, 14, white); });
  for (const n of Sky.naks) {
    const dist = AK.depth ? r * (0.25 + 0.75 * Math.log10(n.ly) / Math.log10(1200)) : r, pts = n.ecl.map(e => Sky.vec(Sky.shift(e[0], year), e[1], dist));
    if (AK.lines && pts.length > 1) for (let j = 0; j < pts.length - 1; j++) { const a = proj(pts[j]), b = proj(pts[j + 1]); alpha(white, a[2] ? .55 : .15); x.lineWidth = 1.2; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
    x.globalAlpha = 1;
    if (AK.depth) { const q = proj(pts[0]); alpha(white, .12); x.lineWidth = 1; x.beginPath(); x.moveTo(c, c); x.lineTo(q[0], q[1]); x.stroke(); x.globalAlpha = 1; }
    pts.forEach((p, j) => j === 0 ? dot(p, n.ly < 100 ? 4.5 : 3.5, tr(n.name), { nak: n }, AK.sel && AK.sel.nak === n) : dot(p, 1.8));
  }
  if (AK.sapta) {
    const sp2 = Sky.saptarishi.map(e => Sky.vec(Sky.shift(e[0], year), e[1], r));
    const seg = (a, b) => { const p = proj(a), q = proj(b); alpha(white, p[2] ? .5 : .15); x.lineWidth = 1; x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0], q[1]); x.stroke(); x.globalAlpha = 1; };
    for (let j = 0; j < sp2.length - 1; j++) seg(sp2[j], sp2[j + 1]); seg(sp2[0], sp2[3]);
    sp2.forEach((p, j) => dot(p, 3, j === 0 ? tr('Saptarishi') : null, j === 5 ? 'arundhati' : null));
    dot(Sky.vec(Sky.shift(Sky.arundhati[0], year), Sky.arundhati[1], r), 1.6);
    const v = proj(sp2[5]); label(tr('Vasishtha · Arundhati'), v[0] + 8, v[1] + 4, 14, white);
  }
  Sky.poleStars.forEach((p, i) => { if (i !== 2) dot(Sky.vec(Sky.shift(p[0], year), p[1], r), i === 0 ? 4 : 2.6, tr(Sky.poleNames[i]), 'pole'); });
  const ms = Date.now() + AK.days * DAY, on = Math.abs(year - 2026) <= 50, t = Grahas.centuries(ms);
  if (!on) return;
  if (AK.sun) {
    const sq = au => 34 * Math.sqrt(au) * 2.4;
    for (const n of Grahas.planets) { const a = sq(Grahas.axis(n)); curve(90, false, .3, .12, 1, u => [a * Math.cos(u * 2 * Math.PI), a * Math.sin(u * 2 * Math.PI), 0]); }
    const s0 = proj([0, 0, 0]); x.strokeStyle = white; x.lineWidth = 2; x.lineCap = 'round';
    for (let kk = 0; kk < 8; kk++) { const an = kk * Math.PI / 4; x.beginPath(); x.moveTo(s0[0] + Math.cos(an) * 16, s0[1] + Math.sin(an) * 16); x.lineTo(s0[0] + Math.cos(an) * 23, s0[1] + Math.sin(an) * 23); x.stroke(); }
    x.fillStyle = white; x.beginPath(); x.arc(s0[0], s0[1], 11, 0, 7); x.fill(); akHits.push({ x: s0[0], y: s0[1], what: { g: 'Surya' } }); label(tr('Surya'), s0[0] - 22, s0[1] + 26, 16, white, true);
    const mo = Sky.moon(ms);
    for (const n of Grahas.planets) {
      const p = Grahas.helio(n, t), rr = Math.hypot(p[0], p[1]), f = sq(rr) / rr, q = proj([p[0] * f, p[1] * f, p[2] * f * 6]);
      const big = { Jupiter: 8, Saturn: 7, Earth: 6 }[n] || 4.5; x.fillStyle = white; x.beginPath(); x.arc(q[0], q[1], big, 0, 7); x.fill();
      if (n === 'Saturn') { x.strokeStyle = white; x.lineWidth = 1.4; x.beginPath(); x.ellipse(q[0], q[1], 14, 4.5, 0, 0, 7); x.stroke(); }
      if (n === 'Earth') { x.strokeStyle = white; x.lineWidth = 1.3; x.beginPath(); x.arc(q[0], q[1], big + 5, 0, 7); x.stroke();
        const mq = proj([p[0] * f + Math.cos(mo[0] * Math.PI / 180) * 16, p[1] * f + Math.sin(mo[0] * Math.PI / 180) * 16, 0]); x.beginPath(); x.arc(mq[0], mq[1], 2.4, 0, 7); x.fill(); }
      const nm = Grahas.sanskrit[n]; akHits.push({ x: q[0], y: q[1], what: { g: nm } }); label(tr(nm), q[0] - 18, q[1] - big - 26, 15, white);
    }
  } else {
    for (const gr of Grahas.navagraha(ms)) {
      const o = proj([0, 0, 0]), e2 = proj(Sky.vec(gr.lon, gr.lat, r)); alpha(white, gr.kind === 'node' ? .25 : .4); x.lineWidth = 1; x.setLineDash(gr.kind === 'node' ? [8, 12] : []);
      x.beginPath(); x.moveTo(o[0], o[1]); x.lineTo(e2[0], e2[1]); x.stroke(); x.setLineDash([]); x.globalAlpha = 1;
      const q = proj(Sky.vec(gr.lon, gr.lat, r * (gr.kind === 'node' ? .8 : .62))), al = q[2] ? 1 : .55; x.globalAlpha = al; x.fillStyle = white; x.strokeStyle = white;
      if (gr.kind === 'sun') { x.beginPath(); x.arc(q[0], q[1], 10, 0, 7); x.fill(); }
      else if (gr.kind === 'moon') { x.beginPath(); x.arc(q[0], q[1], 8, 0, 7); x.fill(); x.fillStyle = paper; x.beginPath(); x.arc(q[0] + 4, q[1] - 2, 8, 0, 7); x.fill(); x.fillStyle = white; }
      else if (gr.kind === 'node') { x.lineWidth = 2; x.beginPath(); x.arc(q[0], q[1], 6, 0, 7); x.stroke(); }
      else { x.beginPath(); x.arc(q[0], q[1], gr.name === 'Guru' || gr.name === 'Shani' ? 7 : 5, 0, 7); x.fill(); }
      x.globalAlpha = 1; x.beginPath(); x.arc(e2[0], e2[1], 3.5, 0, 7); x.fill();
      akHits.push({ x: q[0], y: q[1], what: { g: gr.name } }); x.globalAlpha = al; label(tr(gr.name), q[0] - 18, q[1] - 34, 15, white, true); x.globalAlpha = 1;
    }
    const er = 30; x.fillStyle = paper; x.beginPath(); x.arc(c, c, er, 0, 7); x.fill(); x.strokeStyle = white; x.lineWidth = 2; x.beginPath(); x.arc(c, c, er, 0, 7); x.stroke();
    curve(40, false, .7, .25, 1.2, u => Sky.equator(u * 2 * Math.PI, er));
    const a1 = proj(Sky.northPole.map(v => v * er * 1.6)), a2 = proj(Sky.northPole.map(v => -v * er * 1.6)); x.strokeStyle = white; x.lineWidth = 1.5; x.setLineDash([8, 8]); x.beginPath(); x.moveTo(a2[0], a2[1]); x.lineTo(a1[0], a1[1]); x.stroke(); x.setLineDash([]);
    const ind = Sky.indiaNow(), iq = proj(Sky.vec(ind[0], ind[1], er)); x.fillStyle = white; x.beginPath(); x.arc(iq[0], iq[1], 4, 0, 7); x.fill(); label(tr('India now'), iq[0] + 7, iq[1] - 24, 14, white);
    label(tr('Earth · tilted 23.4°'), c - 70, c + er + 8, 16, white, true); akHits.push({ x: c, y: c, what: { g: 'Prithvi' } });
  }
}

// ------------------------------------------------------------------ Akasha space: fly into a nakshatra and see its stars at their real distances
function akSpace(i) {
  const n = Sky.naks[i], slider = AK.year, thenYear = slider >= 1900 && slider <= 2100 ? -3066 : slider;
  let showThen = !(slider >= 1900 && slider <= 2100), thenF = showThen ? 1 : 0, fly = 0, yaw = 0, pitch = 0, dragging = false, raf = 0, t0 = performance.now();
  const data = D.space[n.name] || n.radec.map(() => [n.ly, 0, 0]), radec = n.radec, dt = thenYear - 2026;
  const ra0 = radec.reduce((s, p) => s + p[0], 0) / radec.length, de0 = radec.reduce((s, p) => s + p[1], 0) / radec.length, dm = data.reduce((s, p) => s + p[0], 0) / data.length;
  const RAD = Math.PI / 180, shifted = (k, f) => { const [ra, de] = radec[k], p = data[k] || [n.ly, 0, 0], dy = dt * f; return [ra + p[1] * dy / 3.6e6 / Math.cos(de * RAD), de + p[2] * dy / 3.6e6]; };
  const idx = Sky.names27.indexOf(n.name), midSid = idx >= 0 ? (idx + .5) * 360 / 27 : ((n.ecl[0][0] - Sky.ayanamsa(2000)) % 360 + 360) % 360;
  const drifts = radec.map((_, k) => { const p = data[k] || [0, 0, 0]; return Math.hypot(p[1], p[2]) * Math.abs(dt) / 3.6e6; }), bigI = drifts.indexOf(Math.max(...drifts));
  const eqNak = y => Sky.names27[Math.floor(((0 - Sky.ayanamsa(y)) % 360 + 360) % 360 / (360 / 27)) % 27];
  const sunDate = trop => { const d = ((trop % 360) + 360) % 360 / 0.9856; return fmtDate(addD([2026, 3, 20], Math.floor(d)), { day: 'numeric', month: 'long' }); };
  const dust = Array.from({ length: 220 }, () => [Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random() * 2 - 1, Math.random()]);
  const ds = data.map(p => p[0]), dmin = Math.min(...ds), dmax = Math.max(...ds);
  const el = document.createElement('div'); el.style.cssText = 'position:fixed;inset:0;z-index:15;background:var(--pg);overflow:auto;padding:calc(12px + env(safe-area-inset-top)) 12px 24px';
  const info = () => `<div style="font-size:24px">${T(n.name)}</div><div class="soft" style="font-size:11px">${T(showThen ? `As it looked around ${yearText(thenYear)}.` : 'As it is tonight.')}</div>
    ${skyRow('Deity', tr(n.deity))}${skyRow('Symbol', tr(n.symbol))}${skyRow('Distance', tr(dmin === dmax ? `${dmin} light years` : `${dmin}–${dmax} light years`))}
    ${skyRow('Sun passes it (by the seasons)', sunDate(midSid + Sky.ayanamsa(showThen ? thenYear : 2026)))}
    ${skyRow(showThen ? 'And today' : `Around ${yearText(thenYear)}`, sunDate(midSid + Sky.ayanamsa(showThen ? 2026 : thenYear)), 'var(--m)')}
    ${skyRow('Spring-equinox Sun stood in', tr(eqNak(showThen ? thenYear : 2026)))}${skyRow('Biggest star drift since then', `${bigI === 0 ? n.star : '#' + (bigI + 1)} · ${drifts[bigI].toFixed(2)}°`)}
    <p class="sm mt8" style="color:var(--bsoft);line-height:1.55">${T(dmax - dmin > 20 ? 'On the sky these stars look side by side; in space they are far apart in depth. Their light left them at different times.' : 'Its light left it long before it reached your eyes tonight.')}</p>`;
  const pills = () => `${skyPill('← ' + T('back'), false, 'akSpaceClose()', true)}${skyPill(T('now') + ' · 2026', !showThen, 'akSpaceThen(false)', true)}${skyPill(T(thenYear === -3066 ? "Vyasa's sky" : 'then') + ' · ' + yearText(thenYear), showThen, 'akSpaceThen(true)', true)}`;
  el.innerHTML = `<div style="max-width:640px;margin:0 auto"><div class="row wrap gap6" id="spills">${pills()}</div>
    <canvas id="space" style="width:100%;height:380px;border-radius:20px;background:var(--cd);margin-top:8px;touch-action:none"></canvas>
    <div class="soft mt8" style="font-size:10px">${T('drag to turn · the small box shows how far the stars have drifted on the sky')}</div>
    <div class="sky-card" id="sinfo">${info()}</div>
    <p class="faint" style="font-size:10px;line-height:1.4">${T('Distances and star motions are rounded catalogue values; good for learning, not for settling dates.')}</p></div>`;
  document.body.appendChild(el); document.body.style.overflow = 'hidden';
  const cv = el.querySelector('#space'); let target = thenF;
  window.akSpaceClose = () => { cancelAnimationFrame(raf); el.remove(); document.body.style.overflow = ''; };
  window.akSpaceThen = v => { showThen = v; target = v ? 1 : 0; el.querySelector('#spills').innerHTML = pills(); el.querySelector('#sinfo').innerHTML = info(); };
  onLeave(() => window.akSpaceClose());
  let last = null;
  cv.onpointerdown = e => { dragging = true; last = [e.clientX, e.clientY]; cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = e => { if (!dragging) return; yaw += (e.clientX - last[0]) * 0.008; pitch = Math.max(-1.2, Math.min(1.2, pitch + (e.clientY - last[1]) * 0.008)); last = [e.clientX, e.clientY]; };
  cv.onpointerup = () => { dragging = false; };
  const css = getComputedStyle(document.documentElement), ink = css.getPropertyValue('--ink').trim(), mid = css.getPropertyValue('--soft').trim(), paper = css.getPropertyValue('--pg').trim(), gold = css.getPropertyValue('--m').trim();
  const ease = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  function frame(now) {
    const dpr = devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== w * dpr) { cv.width = w * dpr; cv.height = h * dpr; }
    const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, w, h);
    fly = Math.min(1, (now - t0) / 2400); const e = ease(fly); thenF += (target - thenF) * 0.06; if (!dragging && fly >= 1) yaw += 0.0025;
    for (const d of dust) { const z = ((d[2] + 1) / 2 + e * 0.9) % 1, f = 1 / (1.02 - z), X = w / 2 + d[0] * w * .3 * f, Y = h / 2 + d[1] * h * .3 * f;
      if (X >= 0 && X <= w && Y >= 0 && Y <= h) { x.globalAlpha = .08 + .4 * z * d[3]; x.fillStyle = ink; x.beginPath(); x.arc(X, Y, .6 + z * 1.4, 0, 7); x.fill(); } }
    x.globalAlpha = 1;
    const pts = radec.map((_, k) => { const [ra, de] = shifted(k, thenF), ly = (data[k] || [n.ly])[0], r = (1 - e) * dm + e * ly, a = (ra - ra0) * RAD, dd = (de - de0) * RAD;
      return [r * Math.cos(dd) * Math.cos(a) - dm * e * .98, r * Math.cos(dd) * Math.sin(a), r * Math.sin(dd)]; });
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch), camD = (1 - e) * dm + e * Math.max(60, dm * .35);
    const proj = p => { const x1 = p[0] * cy - p[1] * sy, y1 = p[0] * sy + p[1] * cy, z1 = p[2] * cp - x1 * sp, x2 = x1 * cp + p[2] * sp, depth = camD - x2; if (depth <= 1) return null; const f = w * .9 / depth; return [w / 2 - y1 * f, h / 2 - z1 * f, depth]; };
    const Pp = pts.map(proj);
    x.strokeStyle = mid; x.globalAlpha = .5; x.lineWidth = 1.5; for (let k = 1; k < Pp.length; k++) { const a = Pp[k - 1], b = Pp[k]; if (a && b) { x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); } } x.globalAlpha = 1;
    const seen = new Set();
    Pp.map((p, k) => [p, k]).filter(([p, k]) => p && !seen.has(radec[k].join()) && seen.add(radec[k].join())).sort((a, b) => b[0][2] - a[0][2]).forEach(([p, k]) => {
      const rad = Math.max(2.5, Math.min(13, 900 / p[2])) / 1.6;
      const g = x.createRadialGradient(p[0], p[1], 0, p[0], p[1], rad * 3.2); g.addColorStop(0, gold + '73'); g.addColorStop(1, gold + '00'); x.fillStyle = g; x.beginPath(); x.arc(p[0], p[1], rad * 3.2, 0, 7); x.fill();
      x.fillStyle = gold; x.beginPath(); x.arc(p[0], p[1], rad, 0, 7); x.fill();
      if (e > .6) { x.fillStyle = ink; x.font = lang === 'en' ? '300 9px Unbounded' : "9px 'Yatra One'"; x.textBaseline = 'middle'; x.textAlign = 'left';
        const ly = (data[k] || [n.ly])[0]; if (k === 0) { x.fillText(n.star, p[0] + rad + 6, p[1] - 6); x.fillText(tr(`${ly} ly`), p[0] + rad + 6, p[1] + 6); } else x.fillText(tr(`${ly} ly`), p[0] + rad + 6, p[1]); }
    });
    // inset: drift on the sky since then (1° grid)
    const iw = 150, ih = 118, ix = w - iw - 10, iy = 10; x.fillStyle = paper; x.globalAlpha = .92; x.beginPath(); x.roundRect(ix, iy, iw, ih, 14); x.fill(); x.globalAlpha = 1;
    const scl = 18, ox = ix + iw / 2, oy = iy + ih / 2 + 6; x.strokeStyle = mid; x.globalAlpha = .25; x.lineWidth = 1;
    for (let g = -3; g <= 3; g++) { x.beginPath(); x.moveTo(ox + g * scl, iy + 18); x.lineTo(ox + g * scl, iy + ih - 6); x.stroke(); x.beginPath(); x.moveTo(ix + 6, oy + g * scl); x.lineTo(ix + iw - 6, oy + g * scl); x.stroke(); }
    x.globalAlpha = 1; x.save(); x.beginPath(); x.rect(ix, iy, iw, ih); x.clip();
    const sky = (ra, de) => [ox - (ra - ra0) * Math.cos(de0 * RAD) * scl, oy - (de - de0) * scl];
    radec.forEach((p, k) => { const a = sky(p[0], p[1]), bb = sky(...shifted(k, 1)), cc = sky(...shifted(k, thenF));
      x.strokeStyle = gold; x.globalAlpha = .6; x.setLineDash([6, 6]); x.lineWidth = 1.2; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(bb[0], bb[1]); x.stroke(); x.setLineDash([]); x.globalAlpha = 1;
      x.fillStyle = gold; x.beginPath(); x.arc(cc[0], cc[1], k === 0 ? 3.5 : 2.5, 0, 7); x.fill(); });
    x.restore();
    x.fillStyle = mid; x.font = lang === 'en' ? '300 8px Unbounded' : "8px 'Yatra One'"; x.textBaseline = 'top'; x.fillText(tr('on the sky') + ' · ' + (thenF > .5 ? yearText(thenYear) : '2026'), ix + 8, iy + 5);
    x.font = lang === 'en' ? '300 9px Unbounded' : "9px 'Yatra One'"; x.textBaseline = 'bottom'; x.fillText(e < .98 ? tr(`flying into ${n.name}…`) : tr('Akasha space') + ' · ' + tr(n.name), 12, h - 10);
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
}
