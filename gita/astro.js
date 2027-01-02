// Selfsutras · on-device panchang and Ekadashi (same maths as the Android app).
// Sun and Moon: Meeus, Astronomical Algorithms ch. 25 and 47 (about 0.01°). Times are for central India (IST).
const Astro = (() => {
  const R = Math.PI / 180, DAY = 86400000, LAT = 21.15, LON = 79.09, IST = 330;
  const LT = [[0,0,1,0,6288774],[2,0,-1,0,1274027],[2,0,0,0,658314],[0,0,2,0,213618],[0,1,0,0,-185116],[0,0,0,2,-114332],[2,0,-2,0,58793],[2,-1,-1,0,57066],[2,0,1,0,53322],[2,-1,0,0,45758],[0,1,-1,0,-40923],[1,0,0,0,-34720],[0,1,1,0,-30383],[2,0,0,-2,15327],[0,0,1,2,-12528],[0,0,1,-2,10980],[4,0,-1,0,10675],[0,0,3,0,10034],[4,0,-2,0,8548],[2,1,-1,0,-7888],[2,1,0,0,-6766],[1,0,-1,0,-5163],[1,1,0,0,4987],[2,-1,1,0,4036],[2,0,2,0,3994],[4,0,0,0,3861],[2,0,-3,0,3665],[0,1,-2,0,-2689],[2,0,-1,2,-2602],[2,-1,-2,0,2390],[1,0,1,0,-2348],[2,-2,0,0,2236],[0,1,2,0,-2120],[0,2,0,0,-2069],[2,-2,-1,0,2048],[2,0,1,-2,-1773],[2,0,0,2,-1595],[4,-1,-1,0,1215],[0,0,2,2,-1110],[3,0,-1,0,-892],[2,1,1,0,-810],[4,-1,-2,0,759],[0,2,-1,0,-713],[2,2,-1,0,-700],[2,1,-2,0,691],[2,-1,0,-2,596],[4,0,1,0,549],[0,0,4,0,537],[4,-1,0,0,520],[1,0,-2,0,-487],[2,1,0,-2,-399],[0,0,2,-2,-381],[1,1,1,0,351],[3,0,-2,0,-340],[4,0,-3,0,330],[2,-1,2,0,327],[0,2,1,0,-323],[1,1,-1,0,299],[2,0,3,0,294]];
  const norm = x => ((x % 360) + 360) % 360;
  const T = ms => ((ms / DAY + 2440587.5) + 70 / 86400 - 2451545) / 36525;
  function moon(ms) {
    const t = T(ms);
    const lp = 218.3164477 + 481267.88123421 * t - 0.0015786 * t * t + t ** 3 / 538841;
    const d = 297.8501921 + 445267.1114034 * t - 0.0018819 * t * t + t ** 3 / 545868;
    const m = 357.5291092 + 35999.0502909 * t - 0.0001536 * t * t;
    const mp = 134.9633964 + 477198.8675055 * t + 0.0087414 * t * t + t ** 3 / 69699;
    const f = 93.272095 + 483202.0175233 * t - 0.0036539 * t * t;
    const e = 1 - 0.002516 * t - 0.0000074 * t * t;
    let s = 0;
    for (const [a, b, c, g, k] of LT) s += k * (b ? e ** Math.abs(b) : 1) * Math.sin((a * d + b * m + c * mp + g * f) * R);
    s += 3958 * Math.sin((119.75 + 131.849 * t) * R) + 1962 * Math.sin((lp - f) * R) + 318 * Math.sin((53.09 + 479264.29 * t) * R);
    return norm(lp + s / 1e6);
  }
  function sun(ms) {
    const t = T(ms), l0 = 280.46646 + 36000.76983 * t + 0.0003032 * t * t, m = (357.52911 + 35999.05029 * t - 0.0001537 * t * t) * R;
    const c = (1.914602 - 0.004817 * t - 0.000014 * t * t) * Math.sin(m) + (0.019993 - 0.000101 * t) * Math.sin(2 * m) + 0.000289 * Math.sin(3 * m);
    return norm(l0 + c - 0.00569);
  }
  const elong = ms => norm(moon(ms) - sun(ms));
  const tithi = ms => Math.min(29, Math.floor(elong(ms) / 12));
  const aya = y => 23.853 + (y - 2000) * 0.013969;
  function cross(ms0, target) { let x = ms0 + norm(target - elong(ms0)) / 12.19 * DAY; for (let i = 0; i < 8; i++) x += ((norm(target - elong(x)) + 180) % 360 - 180) / 12.19 * DAY; return x; }
  function crossBefore(ms0, target) { let x = ms0 - norm(elong(ms0) - target) / 12.19 * DAY; for (let i = 0; i < 8; i++) x += ((norm(target - elong(x)) + 180) % 360 - 180) / 12.19 * DAY; return x; }
  // A "day" is an IST calendar date given as [y, m(1-12), d].
  const ymd = ms => { const d = new Date(ms + IST * 60000); return [d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate()]; };
  const addDays = (a, n) => ymd(Date.UTC(a[0], a[1] - 1, a[2]) - IST * 60000 + 12 * 3600000 + n * DAY);
  const msAt = (a, minutes) => Date.UTC(a[0], a[1] - 1, a[2]) + (minutes - IST) * 60000;
  function sunDay(a) {
    const doy = Math.round((Date.UTC(a[0], a[1] - 1, a[2]) - Date.UTC(a[0], 0, 1)) / DAY);
    const g = 2 * Math.PI / 365 * doy;
    const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
    const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
    const la = LAT * R, x = Math.max(-1, Math.min(1, Math.cos(90.833 * R) / (Math.cos(la) * Math.cos(decl)) - Math.tan(la) * Math.tan(decl)));
    const ha = Math.acos(x) / R;
    const rise = Math.round(720 - 4 * (LON + ha) - eq + IST), set = Math.round(720 - 4 * (LON - ha) - eq + IST);
    return { rise, set, noon: Math.round((rise + set) / 2) };
  }
  const tAt = (a, off = 0) => tithi(msAt(a, sunDay(a).rise + off));
  const TITHI = ["Pratipada","Dwitiya","Tritiya","Chaturthi","Panchami","Shashthi","Saptami","Ashtami","Navami","Dashami","Ekadashi","Dwadashi","Trayodashi","Chaturdashi"];
  const NAKS = ["Ashwini","Bharani","Krittika","Rohini","Mrigashira","Ardra","Punarvasu","Pushya","Ashlesha","Magha","Purva Phalguni","Uttara Phalguni","Hasta","Chitra","Swati","Vishakha","Anuradha","Jyeshtha","Mula","Purva Ashadha","Uttara Ashadha","Shravana","Dhanishta","Shatabhisha","Purva Bhadrapada","Uttara Bhadrapada","Revati"];
  const RITU = ["Vasant ritu","Grishma ritu","Varsha ritu","Sharad ritu","Hemant ritu","Shishir ritu"];
  function panchang(ms = Date.now()) {
    const s = sun(ms), m = moon(ms), el = norm(m - s), t = Math.min(29, Math.floor(el / 12)), y = ymd(ms)[0];
    const sidSun = norm(s - aya(y)), toMakar = norm(270 - sidSun), days = Math.round(toMakar / 1.015);
    return {
      paksha: t < 15 ? "Shukla paksha" : "Krishna paksha", tithi: t === 14 ? "Purnima" : t === 29 ? "Amavasya" : TITHI[t % 15],
      nak: NAKS[Math.floor(norm(m - aya(y)) / (360 / 27)) % 27], ritu: RITU[(((Math.floor(sidSun / 30)) + 1) % 12) >> 1],
      sankranti: days <= 15 ? days : -1, waxing: t < 15, elong: el,
    };
  }
  function rahu(a, d) {
    const wd = new Date(Date.UTC(a[0], a[1] - 1, a[2])).getUTCDay(); // 0 Sun
    const part = [7, 1, 6, 4, 5, 3, 2][wd], len = (d.set - d.rise) / 8;
    return [Math.round(d.rise + part * len), Math.round(d.rise + (part + 1) * len)];
  }
  const abhijit = d => { const h = Math.round((d.set - d.rise) / 30); return [d.noon - h, d.noon + h]; };
  const SHUK = ["Kamada","Mohini","Pandava Nirjala","Sayana","Pavitropana","Parshva","Pashankusha","Utthana","Mokshada","Putrada","Bhaimi","Amalaki"];
  const KRSN = ["Varuthini","Apara","Yogini","Kamika","Annada","Indira","Rama","Utpanna","Saphala","Shat Tila","Vijaya","Papamochani"];
  const same = (a, b) => a[0] === b[0] && a[1] === b[1] && a[2] === b[2];
  // Vaishnava rule: Ekadashi at sunrise and Dashami gone by arunodaya (96 min before sunrise); Mahadvadashi rules move the fast.
  function ekadashis(from, count = 4, maxDays = 80) {
    const out = []; let d = from;
    for (let i = 0; i < maxDays && out.length < count; i++, d = addDays(d, 1)) {
      const tt = tAt(d);
      let fast = null, t = tt, md = null;
      if ((tt === 10 || tt === 25) && tAt(addDays(d, -1)) !== tt) {
        const nxt = addDays(d, 1); fast = d;
        if (tAt(d, -96) === tt - 1) fast = nxt;
        else if (tAt(nxt) === tt) { fast = nxt; md = "Unmilani Mahadvadashi"; }
        if (!md && same(fast, d)) { let k = d; for (let j = 0; j < 7; j++) { k = addDays(k, 1); if (tAt(k) === tt + 4 && tAt(addDays(k, 1)) === tt + 4) { fast = nxt; md = "Paksha Vardhini Mahadvadashi"; break; } } }
        if (!md && same(fast, d) && tAt(nxt) === tt + 2) md = "Trisparsha Mahadvadashi";
      } else if ((tt === 11 || tt === 26) && tAt(addDays(d, -1)) === tt - 2) { fast = d; t = tt - 1; }
      if (!fast) continue;
      const sr = msAt(fast, sunDay(fast).rise);
      const nm = crossBefore(t === 10 ? sr : sr - 15 * DAY, 0), nm2 = crossBefore(nm + 35 * DAY, 0), y = fast[0];
      const r1 = Math.floor(norm(sun(nm) - aya(y)) / 30), r2 = Math.floor(norm(sun(nm2) - aya(y)) / 30);
      const name = r1 === r2 ? (t === 10 ? "Padmini" : "Parama") : (t === 10 ? SHUK : KRSN)[(r1 + 1) % 12];
      const start = crossBefore(sr, t * 12), end = cross(start + 3600000, (t + 1) * 12), dvEnd = cross(end + 3600000, ((t + 2) * 12) % 360);
      const hv = end + (dvEnd - end) / 4, n = addDays(fast, 1), sd = sunDay(n), sN = msAt(n, sd.rise), fifth = sN + (sd.set - sd.rise) / 5 * 60000;
      let a = Math.max(sN, hv), b = dvEnd > a + 20 * 60000 ? Math.min(dvEnd, fifth) : fifth; if (a >= b) { a = sN; b = fifth; }
      if (!out.some(e => same(e.date, fast))) out.push({ date: fast, name, md, start, end, paranaFrom: a, paranaTo: b });
    }
    return out;
  }
  // One calendar day: tithi at sunrise (0-29), lunar month (0 Chaitra, amanta), nakshatra and sun times. Same as the app's Hindu calendar.
  function calDay(a) {
    const s = sunDay(a), r = msAt(a, s.rise), el = elong(r), t = Math.min(29, Math.floor(el / 12)), y = a[0];
    const nm = crossBefore(r, 0), nx = crossBefore(nm + 35 * DAY, 0), sg = ms => Math.floor(norm(sun(ms) - aya(y)) / 30);
    return { date: a, tithi: t, elong: el, month: (sg(nm) + 1) % 12, adhik: sg(nm) === sg(nx), lunation: Math.round((nm - 947182440000) / 2551442877),
      nak: Math.floor(norm(moon(r) - aya(y)) / (360 / 27)) % 27, rise: s.rise, set: s.set, tithiEnd: cross(r + 60000, ((t + 1) * 12) % 360), rahu: rahu(a, s) };
  }
  // "pradosh": Trayodashi at dusk. "masik" or "maha" Shivaratri: Krishna Chaturdashi at midnight.
  function shivaDays(from, days) {
    const out = [], ed = a => Date.UTC(a[0], a[1] - 1, a[2]) / DAY; let d = from;
    for (let i = 0; i < days; i++, d = addDays(d, 1)) {
      const set = msAt(d, sunDay(d).set), tp = tithi(set + 36 * 60000);
      if ((tp === 12 || tp === 27) && !out.some(o => o.kind === 'pradosh' && o.t === tp && ed(d) - ed(o.date) < 3)) out.push({ date: d, kind: 'pradosh', t: tp });
      const n = addDays(d, 1), nis = (set + msAt(n, sunDay(n).rise)) / 2;
      if (tithi(nis) === 28 && !out.some(o => o.kind !== 'pradosh' && ed(d) - ed(o.date) < 3)) out.push({ date: d, kind: Math.floor(norm(sun(nis) - aya(d[0])) / 30) === 10 ? 'maha' : 'masik', t: 28 });
    }
    return out;
  }
  // The puja window and the tithi behind it: Pradosh kaal is 2 h 24 min from sunset, Nishita the middle 48 minutes of the night.
  function shivaTimes(s) {
    const set = msAt(s.date, sunDay(s.date).set), n = addDays(s.date, 1), nis = (set + msAt(n, sunDay(n).rise)) / 2, pr = s.kind === 'pradosh';
    const inside = pr ? set + 36 * 60000 : nis, t = tithi(inside), start = crossBefore(inside, t * 12);
    return { from: pr ? set : nis - 24 * 60000, to: pr ? set + 144 * 60000 : nis + 24 * 60000, tithiFrom: start, tithiTo: cross(start + 3600000, ((t + 1) * 12) % 360) };
  }
  return { calDay, shivaDays, shivaTimes, TITHI, NAKS, panchang, sunDay, rahu, abhijit, ekadashis, ymd, addDays, msAt, IST };
})();
