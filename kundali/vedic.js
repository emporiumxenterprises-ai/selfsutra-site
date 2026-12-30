// Selfsutras · kundali engine for the web, the same maths as the Android app (Astro.kt, Jyotish.kt, Vedic.kt).
// Sidereal (Lahiri) positions: Sun and Moon from Meeus; planets from Paul Schlyter's elements with the main Jupiter–Saturn terms
// (checked against the Swiss Ephemeris to about 0.05°). Every figure after that follows a stated classical rule; see CONVENTIONS.
const Vedic = (() => {
  const R = Math.PI / 180, DAY = 86400000, YEAR = 365.2425 * DAY;
  const n = x => ((x % 360) + 360) % 360;
  const sign = lon => Math.floor(n(lon) / 30) % 12;
  const jd = ms => ms / DAY + 2440587.5;
  const sin = Math.sin, cos = Math.cos, atan2 = Math.atan2, sqrt = Math.sqrt, floor = Math.floor, abs = Math.abs, min = Math.min;

  // ---------------------------------------------------------------- Sun and Moon (Meeus)
  const LT = [[0,0,1,0,6288774],[2,0,-1,0,1274027],[2,0,0,0,658314],[0,0,2,0,213618],[0,1,0,0,-185116],[0,0,0,2,-114332],[2,0,-2,0,58793],[2,-1,-1,0,57066],[2,0,1,0,53322],[2,-1,0,0,45758],[0,1,-1,0,-40923],[1,0,0,0,-34720],[0,1,1,0,-30383],[2,0,0,-2,15327],[0,0,1,2,-12528],[0,0,1,-2,10980],[4,0,-1,0,10675],[0,0,3,0,10034],[4,0,-2,0,8548],[2,1,-1,0,-7888],[2,1,0,0,-6766],[1,0,-1,0,-5163],[1,1,0,0,4987],[2,-1,1,0,4036],[2,0,2,0,3994],[4,0,0,0,3861],[2,0,-3,0,3665],[0,1,-2,0,-2689],[2,0,-1,2,-2602],[2,-1,-2,0,2390],[1,0,1,0,-2348],[2,-2,0,0,2236],[0,1,2,0,-2120],[0,2,0,0,-2069],[2,-2,-1,0,2048],[2,0,1,-2,-1773],[2,0,0,2,-1595],[4,-1,-1,0,1215],[0,0,2,2,-1110],[3,0,-1,0,-892],[2,1,1,0,-810],[4,-1,-2,0,759],[0,2,-1,0,-713],[2,2,-1,0,-700],[2,1,-2,0,691],[2,-1,0,-2,596],[4,0,1,0,549],[0,0,4,0,537],[4,-1,0,0,520],[1,0,-2,0,-487],[2,1,0,-2,-399],[0,0,2,-2,-381],[1,1,1,0,351],[3,0,-2,0,-340],[4,0,-3,0,330],[2,-1,2,0,327],[0,2,1,0,-323],[1,1,-1,0,299],[2,0,3,0,294]];
  const T = ms => ((ms / DAY + 2440587.5) + 70 / 86400 - 2451545) / 36525;
  function moonT(ms) {
    const t = T(ms);
    const lp = 218.3164477 + 481267.88123421 * t - 0.0015786 * t * t + t ** 3 / 538841;
    const d = 297.8501921 + 445267.1114034 * t - 0.0018819 * t * t + t ** 3 / 545868;
    const m = 357.5291092 + 35999.0502909 * t - 0.0001536 * t * t;
    const mp = 134.9633964 + 477198.8675055 * t + 0.0087414 * t * t + t ** 3 / 69699;
    const f = 93.272095 + 483202.0175233 * t - 0.0036539 * t * t;
    const e = 1 - 0.002516 * t - 0.0000074 * t * t;
    let s = 0;
    for (const [a, b, c, g, k] of LT) s += k * (b ? e ** abs(b) : 1) * sin((a * d + b * m + c * mp + g * f) * R);
    s += 3958 * sin((119.75 + 131.849 * t) * R) + 1962 * sin((lp - f) * R) + 318 * sin((53.09 + 479264.29 * t) * R);
    return n(lp + s / 1e6);
  }
  function sunT(ms) {
    const t = T(ms), l0 = 280.46646 + 36000.76983 * t + 0.0003032 * t * t, m = (357.52911 + 35999.05029 * t - 0.0001537 * t * t) * R;
    const c = (1.914602 - 0.004817 * t - 0.000014 * t * t) * sin(m) + (0.019993 - 0.000101 * t) * sin(2 * m) + 0.000289 * sin(3 * m);
    return n(l0 + c - 0.00569);
  }

  // ---------------------------------------------------------------- planets (Schlyter)
  const ayanamsa = ms => 23.85310 + 50.2788 * ((jd(ms) - 2451545) / 36525) * 100 / 3600;
  function kepler(m, e) { let ea = m + e * sin(m) * (1 + e * cos(m)); for (let i = 0; i < 8; i++) ea -= (ea - e * sin(ea) - m) / (1 - e * cos(ea)); return ea; }
  function elements(p, d) {
    switch (p) {
      case 3: return [48.3313 + 3.24587E-5 * d, 7.0047 + 5.00E-8 * d, 29.1241 + 1.01444E-5 * d, 0.387098, 0.205635 + 5.59E-10 * d, 168.6562 + 4.0923344368 * d];
      case 5: return [76.6799 + 2.46590E-5 * d, 3.3946 + 2.75E-8 * d, 54.8910 + 1.38374E-5 * d, 0.723330, 0.006773 - 1.302E-9 * d, 48.0052 + 1.6021302244 * d];
      case 2: return [49.5574 + 2.11081E-5 * d, 1.8497 - 1.78E-8 * d, 286.5016 + 2.92961E-5 * d, 1.523688, 0.093405 + 2.516E-9 * d, 18.6021 + 0.5240207766 * d];
      case 4: return [100.4542 + 2.76854E-5 * d, 1.3030 - 1.557E-7 * d, 273.8777 + 1.64505E-5 * d, 5.20256, 0.048498 + 4.469E-9 * d, 19.8950 + 0.0830853001 * d];
      default: return [113.6634 + 2.38980E-5 * d, 2.4886 - 1.081E-7 * d, 339.3939 + 2.97661E-5 * d, 9.55475, 0.055546 - 9.499E-9 * d, 316.9670 + 0.0334442282 * d];
    }
  }
  function planet(p, d) {
    const el = elements(p, d);
    const N = el[0] * R, i = el[1] * R, w = el[2] * R, a = el[3], e = el[4];
    const ea = kepler(n(el[5]) * R, e);
    const xv = a * (cos(ea) - e), yv = a * sqrt(1 - e * e) * sin(ea);
    const v = atan2(yv, xv), r = sqrt(xv * xv + yv * yv);
    let x = r * (cos(N) * cos(v + w) - sin(N) * sin(v + w) * cos(i));
    let y = r * (sin(N) * cos(v + w) + cos(N) * sin(v + w) * cos(i));
    const z = r * sin(v + w) * sin(i);
    if (p === 4 || p === 6) {
      const mj = n(19.8950 + 0.0830853001 * d) * R, ms = n(316.9670 + 0.0334442282 * d) * R;
      let lon = atan2(y, x) / R;
      lon += p === 4
        ? -0.332 * sin(2 * mj - 5 * ms - 67.6 * R) - 0.056 * sin(2 * mj - 2 * ms + 21 * R) + 0.042 * sin(3 * mj - 5 * ms + 21 * R) -
          0.036 * sin(mj - 2 * ms) + 0.022 * cos(mj - ms) + 0.023 * sin(2 * mj - 3 * ms + 52 * R) - 0.016 * sin(mj - 5 * ms - 69 * R)
        : 0.812 * sin(2 * mj - 5 * ms - 67.6 * R) - 0.229 * cos(2 * mj - 4 * ms - 2 * R) + 0.119 * sin(mj - 2 * ms - 3 * R) +
          0.046 * sin(2 * mj - 6 * ms - 69 * R) + 0.014 * sin(mj - 3 * ms + 32 * R);
      const rr = sqrt(x * x + y * y + z * z), lat = Math.asin(z / rr);
      x = rr * cos(lat) * cos(lon * R); y = rr * cos(lat) * sin(lon * R);
    }
    const sw = 282.9404 + 4.70935E-5 * d, se = 0.016709 - 1.151E-9 * d;
    const sea = kepler(n(356.0470 + 0.9856002585 * d) * R, se);
    const sxv = cos(sea) - se, syv = sqrt(1 - se * se) * sin(sea);
    const sr = sqrt(sxv * sxv + syv * syv), sl = atan2(syv, sxv) + sw * R;
    return n(atan2(y + sr * sin(sl), x + sr * cos(sl)) / R);
  }
  function meanNode(ms) { const t = (jd(ms) - 2451545) / 36525; return n(125.04452 - 1934.136261 * t + 0.0020708 * t * t); }
  const gmst = j => { const t = (j - 2451545) / 36525; return n(280.46061837 + 360.98564736629 * (j - 2451545) + 0.000387933 * t * t); };
  const eps = j => 23.4392911 - 0.0130042 * (j - 2451545) / 36525;
  function ascendant(ms, lat, lon) {
    const j = jd(ms), th = n(gmst(j) + lon) * R, e = eps(j) * R;
    return n(atan2(cos(th), -(sin(th) * cos(e) + Math.tan(lat * R) * sin(e))) / R);
  }
  function grahas(ms) {
    const d = jd(ms) - 2451543.5, ay = ayanamsa(ms), rahu = n(meanNode(ms) - ay);
    return [n(sunT(ms) - ay), n(moonT(ms) - ay), n(planet(2, d) - ay), n(planet(3, d) - ay), n(planet(4, d) - ay), n(planet(5, d) - ay), n(planet(6, d) - ay), rahu, n(rahu + 180)];
  }
  /** birth: {name, y, m, d, h, mi, lat, lon, tz (minutes east of UT), place} */
  function chart(b) {
    const ms = Date.UTC(b.y, b.m - 1, b.d, b.h, b.mi) - b.tz * 60000;
    const c = { birth: Object.assign({}, b, { ms }), lagna: n(ascendant(ms, b.lat, b.lon) - ayanamsa(ms)), graha: grahas(ms) };
    return withHelpers(c);
  }
  function withHelpers(c) {
    c.lagnaSign = sign(c.lagna);
    c.sign = i => sign(c.graha[i]);
    c.house = i => (sign(c.graha[i]) - c.lagnaSign + 12) % 12 + 1;
    c.moonSign = sign(c.graha[1]);
    c.nak = nakOf(c.graha[1]);
    c.pada = floor(c.graha[1] / (360 / 108)) % 4 + 1;
    return c;
  }
  const nakOf = lon => floor(lon / (360 / 27)) % 27;

  // ---------------------------------------------------------------- names
  const EN = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];
  const HI = ['सूर्य', 'चंद्र', 'मंगल', 'बुध', 'गुरु', 'शुक्र', 'शनि', 'राहु', 'केतु'];
  const MR = ['सूर्य', 'चंद्र', 'मंगळ', 'बुध', 'गुरु', 'शुक्र', 'शनी', 'राहू', 'केतू'];
  const SHORT = ['Su', 'Mo', 'Ma', 'Me', 'Ju', 'Ve', 'Sa', 'Ra', 'Ke'], SHORT_HI = ['सू', 'चं', 'मं', 'बु', 'गु', 'शु', 'श', 'रा', 'के'];
  const RASHI = ['Mesha', 'Vrishabha', 'Mithuna', 'Karka', 'Simha', 'Kanya', 'Tula', 'Vrishchika', 'Dhanu', 'Makara', 'Kumbha', 'Meena'];
  const RASHI_HI = ['मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'];
  const NAKS = ['Ashwini', 'Bharani', 'Krittika', 'Rohini', 'Mrigashira', 'Ardra', 'Punarvasu', 'Pushya', 'Ashlesha', 'Magha', 'Purva Phalguni', 'Uttara Phalguni', 'Hasta', 'Chitra', 'Swati', 'Vishakha', 'Anuradha', 'Jyeshtha', 'Mula', 'Purva Ashadha', 'Uttara Ashadha', 'Shravana', 'Dhanishta', 'Shatabhisha', 'Purva Bhadrapada', 'Uttara Bhadrapada', 'Revati'];
  const NAKS_HI = ['अश्विनी', 'भरणी', 'कृत्तिका', 'रोहिणी', 'मृगशिरा', 'आर्द्रा', 'पुनर्वसु', 'पुष्य', 'आश्लेषा', 'मघा', 'पूर्वा फाल्गुनी', 'उत्तरा फाल्गुनी', 'हस्त', 'चित्रा', 'स्वाती', 'विशाखा', 'अनुराधा', 'ज्येष्ठा', 'मूल', 'पूर्वाषाढ़ा', 'उत्तराषाढ़ा', 'श्रवण', 'धनिष्ठा', 'शतभिषा', 'पूर्वा भाद्रपद', 'उत्तरा भाद्रपद', 'रेवती'];
  const CONVENTIONS = [
    'Ayanamsa: Lahiri (Chitrapaksha)', 'Rahu and Ketu: mean nodes', 'Houses: whole-sign from the lagna',
    'Divisional charts: Parashari rules of BPHS (D2 Parashari hora, D30 Parashari trimshamsha)',
    'Graha drishti: 7th for all; Mars 4th and 8th, Jupiter 5th and 9th, Saturn 3rd and 10th; Rahu and Ketu 5th and 9th (one tradition)',
    'Chara karakas: 7 karakas, Sun to Saturn (Jaimini sutras as read by most teachers; some use 8 with Rahu)',
    'Vimshottari year: 365.2425 days', 'Rahu exalted in Vrishabha and Ketu in Vrishchika (one common view)',
    "Shadbala: BPHS as set out by B. V. Raman; the Sun's cheshta bala is its ayana bala and the Moon's is its paksha bala",
  ];
  const ord = k => k + (k % 100 >= 11 && k % 100 <= 13 ? 'th' : k % 10 === 1 ? 'st' : k % 10 === 2 ? 'nd' : k % 10 === 3 ? 'rd' : 'th');

  // ---------------------------------------------------------------- dignity
  const LORD = [2, 5, 3, 1, 0, 3, 5, 2, 4, 6, 6, 4];
  const EXALT = [0, 1, 9, 5, 3, 11, 6, 1, 7];
  const DEEP_EXALT = [10, 33, 298, 165, 95, 357, 200];
  const MT = [[4, 0, 20], [1, 3, 30], [0, 0, 12], [5, 15, 20], [8, 0, 10], [6, 0, 15], [10, 0, 20]];
  const NAT = [[-1, 2, 2, 1, 2, 0, 0], [2, -1, 1, 2, 1, 1, 1], [2, 2, -1, 0, 2, 1, 1], [2, 0, 1, -1, 1, 2, 1], [2, 2, 2, 0, -1, 0, 1], [0, 0, 1, 2, 1, -1, 2], [0, 0, 0, 2, 1, 2, -1]];
  const temporal = (c, p, q) => [2, 3, 4, 10, 11, 12].includes((c.sign(q) - c.sign(p) + 12) % 12 + 1);
  const compound = (c, p, q) => NAT[p][q] + (temporal(c, p, q) ? 2 : 0);
  const DIG = { EXALTED: 'exalted', MOOLATRIKONA: 'moolatrikona', OWN: 'own sign', GREAT_FRIEND: "great friend's sign", FRIEND: "friend's sign", NEUTRAL: 'neutral sign', ENEMY: "enemy's sign", GREAT_ENEMY: "great enemy's sign", DEBILITATED: 'debilitated' };
  function dignity(c, p, lon, rasiOnly = true) {
    const s = sign(lon), d = n(lon) % 30;
    if (p >= 7) return s === EXALT[p] ? DIG.EXALTED : s === (EXALT[p] + 6) % 12 ? DIG.DEBILITATED : DIG.NEUTRAL;
    if (EXALT[p] === s && !(p === 3 && d > 15) && !(p === 1 && d >= 3)) return DIG.EXALTED;
    if ((EXALT[p] + 6) % 12 === s) return DIG.DEBILITATED;
    if (rasiOnly && MT[p][0] === s && d >= MT[p][1] && d < MT[p][2]) return DIG.MOOLATRIKONA;
    if (LORD[s] === p || (p === 1 && s === 3)) return DIG.OWN;
    return [DIG.GREAT_ENEMY, DIG.ENEMY, DIG.NEUTRAL, DIG.FRIEND, DIG.GREAT_FRIEND][compound(c, p, LORD[s])];
  }

  // ---------------------------------------------------------------- Shodasha varga
  const VARGAS = [1, 2, 3, 4, 7, 9, 10, 12, 16, 20, 24, 27, 30, 40, 45, 60];
  const VARGA_NAME = { 1: 'Rashi', 2: 'Hora', 3: 'Drekkana', 4: 'Chaturthamsha', 7: 'Saptamsha', 9: 'Navamsha', 10: 'Dashamsha', 12: 'Dwadashamsha', 16: 'Shodashamsha', 20: 'Vimshamsha', 24: 'Chaturvimshamsha', 27: 'Saptavimshamsha', 30: 'Trimshamsha', 40: 'Khavedamsha', 45: 'Akshavedamsha', 60: 'Shashtiamsha' };
  const VARGA_USE = { 1: 'body, the whole life', 2: 'wealth', 3: 'siblings, courage', 4: 'home, property, fortune', 7: 'children', 9: 'marriage, dharma, inner strength of grahas', 10: 'career, status', 12: 'parents', 16: 'vehicles, comforts', 20: 'spiritual practice', 24: 'learning', 27: 'strengths and weaknesses', 30: 'misfortunes', 40: 'maternal legacy', 45: 'paternal legacy, character', 60: 'past karma, the finest reading' };
  function varga(lon0, d) {
    const lon = n(lon0), s = sign(lon), x = lon % 30, odd = s % 2 === 0, mov = s % 3 === 0, fixed = s % 3 === 1;
    const k = parts => min(parts - 1, floor(x * parts / 30));
    switch (d) {
      case 1: return s;
      case 2: return (x < 15) === odd ? 4 : 3;
      case 3: return (s + 4 * k(3)) % 12;
      case 4: return (s + 3 * k(4)) % 12;
      case 7: return (s + (odd ? 0 : 6) + k(7)) % 12;
      case 9: return (s * 9 + k(9)) % 12;
      case 10: return (s + (odd ? 0 : 8) + k(10)) % 12;
      case 12: return (s + k(12)) % 12;
      case 16: return ((mov ? 0 : fixed ? 4 : 8) + k(16)) % 12;
      case 20: return ((mov ? 0 : fixed ? 8 : 4) + k(20)) % 12;
      case 24: return ((odd ? 4 : 3) + k(24)) % 12;
      case 27: return (s * 27 + k(27)) % 12;
      case 30: return odd ? (x < 5 ? 0 : x < 10 ? 10 : x < 18 ? 8 : x < 25 ? 2 : 6) : (x < 5 ? 1 : x < 12 ? 5 : x < 20 ? 11 : x < 25 ? 9 : 7);
      case 40: return ((odd ? 0 : 6) + k(40)) % 12;
      case 45: return ((mov ? 0 : fixed ? 4 : 8) + k(45)) % 12;
      case 60: return (s + k(60)) % 12;
    }
    throw new Error('D' + d);
  }
  const vargaChart = (c, d) => withHelpers({ birth: c.birth, lagna: varga(c.lagna, d) * 30 + 0.5, graha: c.graha.map(g => varga(g, d) * 30 + 0.5) });
  const vargottama = (c, p) => varga(c.graha[p], 9) === c.sign(p);

  // ---------------------------------------------------------------- condition
  const COMBUST = [0, 12, 17, 14, 11, 10, 15];
  function speed(ms, p) { const a = grahas(ms - DAY / 2)[p], b = grahas(ms + DAY / 2)[p]; return n(b - a + 180) - 180; }
  const retro = (c, p) => p >= 2 && p <= 6 && speed(c.birth.ms, p) < 0;
  const arc = (a, b) => { const d = abs(n(a - b)); return d > 180 ? 360 - d : d; };
  function combust(c, p) {
    if (p < 1 || p > 6) return false;
    let orb = COMBUST[p];
    if (p === 3 && retro(c, p)) orb = 12;
    if (p === 5 && retro(c, p)) orb = 8;
    return arc(c.graha[p], c.graha[0]) < orb;
  }
  function wars(c) { const o = []; for (let a = 2; a <= 6; a++) for (let b = a + 1; b <= 6; b++) if (arc(c.graha[a], c.graha[b]) < 1) o.push([a, b]); return o; }
  const drishti = p => p === 2 ? [4, 7, 8] : (p === 4 || p === 7 || p === 8) ? [5, 7, 9] : p === 6 ? [3, 7, 10] : [7];
  const aspectsSign = (c, p, s) => drishti(p).includes((s - c.sign(p) + 12) % 12 + 1);
  const signOfHouse = (c, h) => (c.lagnaSign + h - 1) % 12;
  const lordOf = (c, h) => LORD[signOfHouse(c, h)];
  const owned = (c, p) => [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter(h => lordOf(c, h) === p);
  function functional(c, p) {
    if (p >= 7) return ['depends on its dispositor', 'Rahu and Ketu give the results of the lord of their sign and the house they sit in'];
    const h = owned(c, p), has = (...xs) => xs.some(x => h.includes(x));
    const kendra = has(4, 7, 10), trikona = has(1, 5, 9), nb = [1, 3, 4, 5].includes(p);
    if (kendra && has(5, 9)) return ['yogakaraka', 'rules a kendra and a trikona'];
    if (h.includes(1)) return ['benefic', 'lagna lord'];
    if (trikona && !has(3, 6, 11, 8)) return ['benefic', 'rules a trikona'];
    if (trikona) return ['mixed', 'rules a trikona and a difficult house'];
    if (h.includes(8) && p > 1) return ['malefic', 'rules the 8th'];
    if (kendra && has(3, 6, 11)) return ['mixed', 'rules a kendra and a trishadaya house (3, 6 or 11)'];
    if (h.length && h.every(x => [3, 6, 11].includes(x))) return ['malefic', 'rules only 3rd, 6th or 11th'];
    if (has(3, 6, 11) && has(2, 12)) return ['malefic', 'rules a trishadaya house'];
    if (kendra && nb) return ['neutral', 'a natural benefic ruling a kendra (kendradhipati dosha)'];
    if (kendra) return ['mildly benefic', 'a natural malefic ruling a kendra loses its harm'];
    return ['neutral', 'rules the 2nd or 12th; gives results by association'];
  }
  function baladi(lon) { const i = min(4, floor((n(lon) % 30) / 6)), odd = sign(lon) % 2 === 0; return ['Bala (infant)', 'Kumara (youth)', 'Yuva (prime)', 'Vriddha (old)', 'Mrita (dead)'][odd ? i : 4 - i]; }
  const jagradadi = d => [DIG.EXALTED, DIG.MOOLATRIKONA, DIG.OWN].includes(d) ? 'Jagrat (awake)' : [DIG.GREAT_FRIEND, DIG.FRIEND, DIG.NEUTRAL].includes(d) ? 'Swapna (dreaming)' : 'Sushupta (asleep)';
  function deeptadi(c, p, d) {
    if (combust(c, p)) return 'Kopa (combust)';
    return { [DIG.EXALTED]: 'Deepta (blazing)', [DIG.MOOLATRIKONA]: 'Swastha (at ease)', [DIG.OWN]: 'Swastha (at ease)', [DIG.GREAT_FRIEND]: 'Mudita (delighted)', [DIG.FRIEND]: 'Shanta (calm)', [DIG.NEUTRAL]: 'Dina (humble)', [DIG.ENEMY]: 'Duhkhita (distressed)', [DIG.GREAT_ENEMY]: 'Khala (wicked)' }[d] || 'Vikala (crippled)';
  }

  // ---------------------------------------------------------------- yogas
  const together = (c, a, b) => c.sign(a) === c.sign(b);
  const mutualAspect = (c, a, b) => aspectsSign(c, a, c.sign(b)) && aspectsSign(c, b, c.sign(a));
  const exchange = (c, a, b) => a !== b && LORD[c.sign(a)] === b && LORD[c.sign(b)] === a;
  function link(c, a, b) {
    if (a === b) return null;
    if (together(c, a, b)) return 'together in ' + RASHI[c.sign(a)];
    if (exchange(c, a, b)) return 'exchange of signs';
    if (mutualAspect(c, a, b)) return 'mutual aspect';
    return null;
  }
  const strongIn = (c, p) => [DIG.EXALTED, DIG.MOOLATRIKONA, DIG.OWN].includes(dignity(c, p, c.graha[p]));
  const kendraFrom = (from, s) => [0, 3, 6, 9].includes((s - from + 12) % 12);
  const Y = (name, status, why, source, kind) => ({ name, status, why, source, kind });
  const joinEN = a => a.map(i => EN[i]).join(', ');
  function yogas(c) {
    const out = [], L = c.lagnaSign, M = c.moonSign;
    const fromMoon = p => (c.sign(p) - M + 12) % 12 + 1, fromLagna = p => c.house(p);
    const lagnaLord = LORD[L], benefics = [3, 4, 5];
    if ([1, 4, 7, 10].includes(fromMoon(4))) {
      const d = dignity(c, 4, c.graha[4]), cb = combust(c, 4), weak = d === DIG.DEBILITATED || cb || d === DIG.ENEMY || d === DIG.GREAT_ENEMY;
      out.push(Y('Gajakesari', weak ? 'weakened' : 'present', `Jupiter in house ${fromMoon(4)} from the Moon` + (weak ? `; Jupiter is ${cb ? 'combust' : d}, so the yoga gives less` : ''), 'Phaladeepika; Brihat Jataka', 'classical'));
    }
    for (const [p, nm] of [[2, 'Ruchaka'], [3, 'Bhadra'], [4, 'Hamsa'], [5, 'Malavya'], [6, 'Shasha']]) {
      const d = dignity(c, p, c.graha[p]);
      if ([DIG.EXALTED, DIG.MOOLATRIKONA, DIG.OWN].includes(d) && [1, 4, 7, 10].includes(fromLagna(p))) {
        const weak = combust(c, p) || together(c, p, 0) || together(c, p, 1);
        out.push(Y(`${nm} (Pancha Mahapurusha)`, weak ? 'weakened' : 'present', `${EN[p]} ${d} in house ${fromLagna(p)}` + (weak ? `; it sits with the ${together(c, p, 0) ? 'Sun' : 'Moon'}, which BPHS says reduces it to ordinary results` : ''), 'BPHS; Phaladeepika', 'classical'));
      }
    }
    const kendraLords = [...new Set([1, 4, 7, 10].map(h => lordOf(c, h)))], trikonaLords = [...new Set([1, 5, 9].map(h => lordOf(c, h)))];
    const seen = new Set();
    for (const a of kendraLords) for (const b of trikonaLords) {
      const key = [a, b].sort().join();
      if (a === b || seen.has(key)) continue; seen.add(key);
      const how = link(c, a, b);
      if (how) {
        const dus = [6, 8, 12].includes(fromLagna(a)) || [6, 8, 12].includes(fromLagna(b));
        out.push(Y('Raja yoga (kendra and trikona lords)', dus ? 'weakened' : 'present', `${EN[a]} (lord of ${owned(c, a).join(', ')}) and ${EN[b]} (lord of ${owned(c, b).join(', ')}): ${how}` + (dus ? '; one of them sits in a dusthana (6, 8 or 12)' : ''), 'BPHS; Laghu Parashari', 'classical'));
      }
    }
    for (let p = 0; p <= 6; p++) if (functional(c, p)[0] === 'yogakaraka') out.push(Y('Yogakaraka graha', 'present', `${EN[p]} rules houses ${owned(c, p).join(', ')} (a kendra and a trikona)`, 'Laghu Parashari', 'classical'));
    const l9 = lordOf(c, 9), l10 = lordOf(c, 10);
    if (l9 !== l10) { const h = link(c, l9, l10); if (h) out.push(Y('Dharma-Karmadhipati', 'present', `9th lord ${EN[l9]} and 10th lord ${EN[l10]}: ${h}`, 'BPHS', 'classical')); }
    for (const [h, nm] of [[6, 'Harsha'], [8, 'Sarala'], [12, 'Vimala']]) {
      const p = lordOf(c, h);
      if ([6, 8, 12].includes(fromLagna(p)) && p !== lagnaLord) out.push(Y(`${nm} (Viparita Raja yoga)`, 'present', `${ord(h)} lord ${EN[p]} sits in house ${fromLagna(p)}`, 'Uttara Kalamrita; Phaladeepika', 'classical'));
    }
    for (let p = 0; p <= 6; p++) if (dignity(c, p, c.graha[p]) === DIG.DEBILITATED) {
      const s = c.sign(p), why = [], disp = LORD[s], exL = LORD[EXALT[p]];
      if (kendraFrom(L, c.sign(disp)) || kendraFrom(M, c.sign(disp))) why.push(`the lord of its sign, ${EN[disp]}, is in a kendra from the lagna or Moon`);
      if (exL !== p && (kendraFrom(L, c.sign(exL)) || kendraFrom(M, c.sign(exL)))) why.push(`the lord of its exaltation sign, ${EN[exL]}, is in a kendra from the lagna or Moon`);
      if (varga(c.graha[p], 9) === EXALT[p]) why.push('it is exalted in the navamsha');
      if (aspectsSign(c, disp, s)) why.push('the lord of its sign aspects it');
      out.push(why.length ? Y(`Neechabhanga (${EN[p]})`, 'present', `${EN[p]} is debilitated in ${RASHI[s]}, but ` + why.join('; '), 'Phaladeepika; BPHS', 'classical')
        : Y(`Debilitated ${EN[p]}`, 'present', `${EN[p]} in ${RASHI[s]} with no cancellation found`, 'BPHS', 'classical'));
    }
    const adhi = benefics.filter(p => [6, 7, 8].includes(fromMoon(p)));
    if (adhi.length >= 2) out.push(Y('Adhi yoga', adhi.length === 3 ? 'present' : 'partial', joinEN(adhi) + ' in the 6th, 7th or 8th from the Moon' + (adhi.length < 3 ? ' (the full yoga needs all three benefics)' : ''), 'Phaladeepika; BPHS', 'classical'));
    const tL = (L + 9) % 12, tM = (M + 9) % 12;
    const bs = benefics.filter(p => c.sign(p) === tL || c.sign(p) === tM);
    if (bs.length) { const mal = [0, 2, 6, 7, 8].some(p => c.sign(p) === tL || c.sign(p) === tM); out.push(Y('Amala', mal ? 'weakened' : 'present', joinEN(bs) + ' in the 10th from the lagna or Moon' + (mal ? '; a malefic shares that house' : ''), 'Phaladeepika', 'classical')); }
    const second = [2, 3, 4, 5, 6].filter(p => fromMoon(p) === 2), twelfth = [2, 3, 4, 5, 6].filter(p => fromMoon(p) === 12);
    if (second.length && twelfth.length) out.push(Y('Durudhara', 'present', `${joinEN(second)} in the 2nd and ${joinEN(twelfth)} in the 12th from the Moon`, 'Brihat Jataka; Phaladeepika', 'classical'));
    else if (second.length) out.push(Y('Sunapha', 'present', `${joinEN(second)} in the 2nd from the Moon`, 'Brihat Jataka; Phaladeepika', 'classical'));
    else if (twelfth.length) out.push(Y('Anapha', 'present', `${joinEN(twelfth)} in the 12th from the Moon`, 'Brihat Jataka; Phaladeepika', 'classical'));
    else {
      const withMoon = [2, 3, 4, 5, 6].some(p => together(c, p, 1)), kend = [2, 3, 4, 5, 6].some(p => kendraFrom(L, c.sign(p)) || kendraFrom(M, c.sign(p)));
      out.push(withMoon || kend ? Y('Kemadruma', 'cancelled', 'no graha in the 2nd or 12th from the Moon, but ' + (withMoon ? 'a graha sits with the Moon' : 'a graha is in a kendra from the lagna or Moon') + ' (Kemadruma bhanga)', 'Phaladeepika', 'classical')
        : Y('Kemadruma', 'present', 'no graha beside the Moon and none in a kendra', 'Phaladeepika', 'classical'));
    }
    const l9d = dignity(c, l9, c.graha[l9]);
    if ([DIG.OWN, DIG.EXALTED, DIG.MOOLATRIKONA].includes(l9d) && [1, 4, 5, 7, 9, 10].includes(fromLagna(l9)) && (strongIn(c, lagnaLord) || [1, 4, 5, 7, 9, 10].includes(fromLagna(lagnaLord))))
      out.push(Y('Lakshmi', 'present', `9th lord ${EN[l9]} ${l9d} in house ${fromLagna(l9)}, and the lagna lord is well placed`, 'BPHS', 'classical'));
    const l4 = lordOf(c, 4);
    if (l4 !== l9 && kendraFrom(c.sign(l4), c.sign(l9)) && (strongIn(c, lagnaLord) || [1, 4, 7, 10].includes(fromLagna(lagnaLord))))
      out.push(Y('Kahala', 'present', `4th lord ${EN[l4]} and 9th lord ${EN[l9]} in kendras from each other, and the lagna lord is strong`, 'BPHS', 'classical'));
    if (dignity(c, lagnaLord, c.graha[lagnaLord]) === DIG.EXALTED && [1, 4, 7, 10].includes(fromLagna(lagnaLord)) && aspectsSign(c, 4, c.sign(lagnaLord)))
      out.push(Y('Chamara', 'present', `lagna lord ${EN[lagnaLord]} exalted in a kendra and aspected by Jupiter`, 'BPHS', 'classical'));
    const upa = benefics.filter(p => [3, 6, 10, 11].includes(fromMoon(p)));
    if (upa.length >= 2) out.push(Y('Vasumati', upa.length === 3 ? 'present' : 'partial', joinEN(upa) + ' in upachaya houses (3, 6, 10, 11) from the Moon', 'Phaladeepika', 'classical'));
    const dhana = [...new Set([1, 2, 5, 9, 11].map(h => lordOf(c, h)))], ds = new Set();
    for (const a of dhana) for (const b of dhana) {
      const key = [a, b].sort().join();
      if (a === b || ds.has(key)) continue; ds.add(key);
      const how = link(c, a, b);
      if (!how) continue;
      const ha = owned(c, a).filter(h => [1, 2, 5, 9, 11].includes(h)), hb = owned(c, b).filter(h => [1, 2, 5, 9, 11].includes(h));
      if (ha.some(h => h === 2 || h === 11) || hb.some(h => h === 2 || h === 11))
        out.push(Y('Dhana yoga', 'present', `${EN[a]} (lord of ${ha.join(', ')}) and ${EN[b]} (lord of ${hb.join(', ')}): ${how}`, 'BPHS; Phaladeepika', 'classical'));
    }
    for (let a = 0; a <= 6; a++) for (let b = a + 1; b <= 6; b++) if (exchange(c, a, b)) {
      const ha = fromLagna(a), hb = fromLagna(b), hs = [ha, hb];
      const kind = hs.some(h => [6, 8, 12].includes(h)) ? 'Dainya' : hs.includes(3) ? 'Khala' : 'Maha';
      out.push(Y(`${kind} parivartana`, 'present', `${EN[a]} and ${EN[b]} exchange signs (houses ${ha} and ${hb})`, 'Phaladeepika', 'classical'));
    }
    const l11 = lordOf(c, 11);
    if ([6, 8, 12].includes(fromLagna(l11))) out.push(Y('Daridra', 'present', `11th lord ${EN[l11]} in house ${fromLagna(l11)}; check it against the Dhana yogas`, 'Phaladeepika', 'classical'));
    const mj = (M - c.sign(4) + 12) % 12 + 1;
    if ([6, 8, 12].includes(mj)) out.push(kendraFrom(L, M) ? Y('Shakata', 'cancelled', `Moon in the ${ord(mj)} from Jupiter, but the Moon is in a kendra from the lagna`, 'Phaladeepika', 'classical')
      : Y('Shakata', 'present', `Moon in the ${ord(mj)} from Jupiter`, 'Phaladeepika', 'classical'));
    for (let s = 0; s < 12; s++) { const here = [0, 1, 2, 3, 4, 5, 6].filter(p => c.sign(p) === s);
      if (here.length >= 4) out.push(Y('Pravrajya (renunciation)', 'possible', `${joinEN(here)} together in ${RASHI[s]}; the texts add that the strongest of them must not be combust`, 'Brihat Jataka; Saravali', 'classical')); }
    if (fromLagna(8) === 12) out.push(Y('Ketu in the 12th', 'indication', 'Ketu in the 12th is read as a pull towards moksha', 'later Parashari teaching', 'later tradition'));
    if (together(c, 0, 3)) out.push(Y('Budhaditya', combust(c, 3) ? 'weakened' : 'present', 'Sun and Mercury together' + (combust(c, 3) ? '; Mercury is combust, so the yoga is weak' : ''), 'later texts (popular)', 'later tradition'));
    if (together(c, 1, 2)) out.push(Y('Chandra-Mangala', 'present', 'Moon and Mars together', 'Phaladeepika; Saravali', 'classical'));
    if ([0, 1].some(p => together(c, p, 7) || together(c, p, 8)))
      out.push(Y('Grahana dosha', 'present', [0, 1].filter(p => together(c, p, 7) || together(c, p, 8)).map(p => EN[p] + ' with ' + (together(c, p, 7) ? 'Rahu' : 'Ketu')).join(' and '), 'popular modern usage', 'popular'));
    if (together(c, 4, 7) || together(c, 4, 8)) out.push(Y('Guru-Chandala', 'present', `Jupiter with ${together(c, 4, 7) ? 'Rahu' : 'Ketu'}`, 'popular modern usage', 'popular'));
    const mh = fromLagna(2), mm = fromMoon(2), MH = [1, 2, 4, 7, 8, 12];
    if (MH.includes(mh) || MH.includes(mm)) {
      const md = dignity(c, 2, c.graha[2]), cancel = [DIG.OWN, DIG.EXALTED, DIG.MOOLATRIKONA].includes(md);
      out.push(Y('Mangal dosha', cancel ? 'cancelled' : 'present', `Mars in house ${mh} from the lagna and ${mm} from the Moon` + (cancel ? '; Mars is in its own or exaltation sign, which most traditions count as cancelling it' : ''), 'Muhurta texts and later usage; the houses and exceptions differ by region', 'popular'));
    }
    const side = [0, 1, 2, 3, 4, 5, 6].map(p => n(c.graha[p] - c.graha[7]) < 180);
    if (side.every(x => x) || side.every(x => !x)) out.push(Y('Kaal Sarp yoga', 'present', 'all seven grahas lie on one side of the Rahu–Ketu axis', 'modern; not found in the classical texts', 'popular'));
    if (together(c, 0, 7) || together(c, 0, 6) || [6, 7].some(p => c.house(p) === 9)) out.push(Y('Pitru dosha', 'present', 'the Sun or the 9th house is touched by Saturn or Rahu', 'modern popular usage', 'popular'));
    return out;
  }

  // ---------------------------------------------------------------- dashas
  const V_ORDER = [8, 5, 0, 1, 2, 7, 4, 6, 3], V_YEARS = [6, 10, 7, 17, 16, 20, 19, 18, 7];
  function subPeriods(p) {
    const len = p.end - p.start, idx = V_ORDER.indexOf(p.lord); let s = p.start;
    return [...Array(9)].map((_, k) => { const l = V_ORDER[(idx + k) % 9], e = s + len * V_YEARS[l] / 120, o = { lord: l, start: s, end: e }; s = e; return o; });
  }
  function dashas(c) {
    const span = 360 / 27, nk = nakOf(c.graha[1]), done = (c.graha[1] - nk * span) / span;
    let idx = nk % 9, start = c.birth.ms - done * V_YEARS[V_ORDER[idx]] * YEAR;
    return [...Array(9)].map(() => {
      const lord = V_ORDER[idx], p = { lord, start, end: start + V_YEARS[lord] * YEAR };
      p.subs = subPeriods(p); start = p.end; idx = (idx + 1) % 9; return p;
    });
  }
  function runningChain(ds, t) {
    const out = []; let cur = ds.find(p => t >= p.start && t < p.end); if (!cur) return out; out.push(cur);
    for (let k = 0; k < 4; k++) { cur = subPeriods(cur).find(p => t >= p.start && t < p.end); if (!cur) break; out.push(cur); }
    return out;
  }
  const YOGINI = [['Mangala', 1], ['Pingala', 0], ['Dhanya', 4], ['Bhramari', 2], ['Bhadrika', 3], ['Ulka', 6], ['Siddha', 5], ['Sankata', 7]];
  function yogini(c) {
    const span = 360 / 27, nk = nakOf(c.graha[1]), done = (c.graha[1] - nk * span) / span;
    let idx = ((nk + 4) % 8 + 7) % 8, start = c.birth.ms - done * (idx + 1) * YEAR;
    return [...Array(16)].map(() => { const [name, lord] = YOGINI[idx], o = { name, lord, years: idx + 1, start, end: start + (idx + 1) * YEAR }; start = o.end; idx = (idx + 1) % 8; return o; });
  }

  // ---------------------------------------------------------------- Jaimini
  const KARAKA = ['Atmakaraka', 'Amatyakaraka', 'Bhratrikaraka', 'Matrikaraka', 'Putrakaraka', 'Gnatikaraka', 'Darakaraka'];
  const karakas = c => [0, 1, 2, 3, 4, 5, 6].sort((a, b) => (c.graha[b] % 30) - (c.graha[a] % 30));
  const karakamsha = c => varga(c.graha[karakas(c)[0]], 9);
  function jaiminiLord(c, s) {
    if (s !== 7 && s !== 10) return LORD[s];
    const [a, b] = s === 7 ? [2, 8] : [6, 7];
    const aIn = c.sign(a) === s, bIn = c.sign(b) === s;
    if (aIn && !bIn) return b;
    if (bIn && !aIn) return a;
    const cnt = x => [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(i => i !== x && c.sign(i) === c.sign(x)).length;
    const ca = cnt(a), cb = cnt(b);
    if (ca !== cb) return ca > cb ? a : b;
    return (c.graha[a] % 30) >= 30 - (c.graha[b] % 30) ? a : b;
  }
  function arudha(c, h) {
    const s = signOfHouse(c, h), lord = jaiminiLord(c, s), k = (c.sign(lord) - s + 12) % 12;
    let a = (c.sign(lord) + k) % 12; const f = (a - s + 12) % 12;
    if (f === 0 || f === 6) a = (a + 9) % 12;
    return a;
  }
  function argala(c, s) {
    const at = k => [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(i => (c.sign(i) - s + 12) % 12 + 1 === k);
    return [[2, 12], [4, 10], [11, 3]].map(([a, b]) => { const on = at(a); if (!on.length) return null; const ob = at(b);
      return `${joinEN(on)} in the ${ord(a)}` + (ob.length >= on.length ? ` (obstructed by ${joinEN(ob)} in the ${ord(b)})` : ' (unobstructed)'); }).filter(Boolean);
  }

  // ---------------------------------------------------------------- Ashtakavarga (BPHS)
  const AV = [
    [[1,2,4,7,8,9,10,11],[3,6,10,11],[1,2,4,7,8,9,10,11],[3,5,6,9,10,11,12],[5,6,9,11],[6,7,12],[1,2,4,7,8,9,10,11],[3,4,6,10,11,12]],
    [[3,6,7,8,10,11],[1,3,6,7,10,11],[2,3,5,6,9,10,11],[1,3,4,5,7,8,10,11],[1,4,7,8,10,11,12],[3,4,5,7,9,10,11],[3,5,6,11],[3,6,10,11]],
    [[3,5,6,10,11],[3,6,11],[1,2,4,7,8,10,11],[3,5,6,11],[6,10,11,12],[6,8,11,12],[1,4,7,8,9,10,11],[1,3,6,10,11]],
    [[5,6,9,11,12],[2,4,6,8,10,11],[1,2,4,7,8,9,10,11],[1,3,5,6,9,10,11,12],[6,8,11,12],[1,2,3,4,5,8,9,11],[1,2,4,7,8,9,10,11],[1,2,4,6,8,10,11]],
    [[1,2,3,4,7,8,9,10,11],[2,5,7,9,11],[1,2,4,7,8,10,11],[1,2,4,5,6,9,10,11],[1,2,3,4,7,8,10,11],[2,5,6,9,10,11],[3,5,6,12],[1,2,4,5,6,7,9,10,11]],
    [[8,11,12],[1,2,3,4,5,8,9,11,12],[3,5,6,9,11,12],[3,5,6,9,11],[5,8,9,10,11],[1,2,3,4,5,8,9,10,11],[3,4,5,8,9,10,11],[1,2,3,4,5,8,9,11]],
    [[1,2,4,7,8,10,11],[3,6,11],[3,5,6,10,11,12],[6,8,9,10,11,12],[5,6,11,12],[6,11,12],[3,5,6,11],[1,3,4,6,10,11]],
  ];
  function bav(c, p) {
    const out = Array(12).fill(0), from = [0, 1, 2, 3, 4, 5, 6].map(i => c.sign(i)).concat([c.lagnaSign]);
    for (let k = 0; k < 8; k++) for (const h of AV[p][k]) out[(from[k] + h - 1) % 12]++;
    return out;
  }
  const sav = c => { const b = [0, 1, 2, 3, 4, 5, 6].map(p => bav(c, p)); return [...Array(12)].map((_, s) => b.reduce((t, x) => t + x[s], 0)); };

  // ---------------------------------------------------------------- Sade Sati and Dhaiya
  function saturnSpans(c, from, years = 35) {
    const step = 3 * DAY, out = [];
    const kind = t => { const h = (sign(grahas(t)[6]) - c.moonSign + 12) % 12 + 1; return h === 12 || h === 1 || h === 2 ? 'Sade Sati' : h === 4 ? 'Dhaiya (4th)' : h === 8 ? 'Dhaiya (8th)' : null; };
    let t = from, cur = kind(t), start = t; const end = from + years * YEAR;
    while (t < end) { const k = kind(t + step); if (k !== cur) { if (cur) out.push({ kind: cur, start, end: t + step }); cur = k; start = t + step; } t += step; }
    if (cur) out.push({ kind: cur, start, end: t });
    const joined = [];
    for (const s of out) { const last = joined[joined.length - 1];
      if (last && last.kind === s.kind && s.start - last.end < 400 * DAY) last.end = s.end; else joined.push(Object.assign({}, s)); }
    return joined;
  }

  // ---------------------------------------------------------------- Shadbala
  function mc(c) { const j = jd(c.birth.ms), ramc = n(gmst(j) + c.birth.lon) * R, e = eps(j) * R; return n(atan2(sin(ramc), cos(ramc) * cos(e)) / R - ayanamsa(c.birth.ms)); }
  function sunHourAngle(ms, lon) { const j = jd(ms), lam = sunT(ms) * R, e = eps(j) * R, ra = atan2(cos(e) * sin(lam), cos(lam)) / R; return n(gmst(j) + lon - ra + 180) - 180; }
  const declination = (trop, ms) => Math.asin(sin(eps(jd(ms)) * R) * sin(trop * R)) / R;
  function sunTimes(ms, lat, lon) {
    const near = (t0, rise) => { let t = t0;
      for (let i = 0; i < 4; i++) { const dec = declination(sunT(t), t) * R;
        const ch = (sin(-0.833 * R) - sin(lat * R) * sin(dec)) / (cos(lat * R) * cos(dec)), h0 = Math.acos(Math.max(-1, Math.min(1, ch))) / R;
        t += (n((rise ? -h0 : h0) - sunHourAngle(t, lon) + 180) - 180) / 360 * DAY; }
      return t; };
    const noon = ms - sunHourAngle(ms, lon) / 360 * DAY;
    let rise = near(noon - DAY / 4, true); if (rise > ms) rise = near(noon - DAY - DAY / 4, true);
    return [rise, near(rise + DAY / 2, false), near(rise + DAY, true)];
  }
  const REQUIRED = [5, 6, 5, 7, 6.5, 5.5, 5], NAISARGIKA = [60, 51.43, 17.14, 25.71, 34.29, 42.86, 8.57];
  const HORA_ORDER = [6, 4, 2, 0, 5, 3, 1];
  function drishtiValue(p, a0) {
    const a = n(a0);
    let v = a < 30 ? 0 : a < 60 ? (a - 30) / 2 : a < 90 ? a - 60 + 15 : a < 120 ? (120 - a) / 2 + 30 : a < 150 ? 150 - a : a < 180 ? (a - 150) * 2 : a < 300 ? (300 - a) / 2 : 0;
    const inr = (lo, hi) => a >= lo && a <= hi;
    if (p === 2 && (inr(90, 120) || inr(210, 240))) v += 15;
    if (p === 4 && (inr(120, 150) || inr(240, 270))) v += 30;
    if (p === 6 && (inr(60, 90) || inr(270, 300))) v += 45;
    return v;
  }
  function meanHelio(p, d) {
    switch (p) {
      case 2: return n(49.5574 + 2.11081E-5 * d + 286.5016 + 2.92961E-5 * d + 18.6021 + 0.5240207766 * d);
      case 3: return n(48.3313 + 3.24587E-5 * d + 29.1241 + 1.01444E-5 * d + 168.6562 + 4.0923344368 * d);
      case 4: return n(100.4542 + 2.76854E-5 * d + 273.8777 + 1.64505E-5 * d + 19.8950 + 0.0830853001 * d);
      case 5: return n(76.6799 + 2.46590E-5 * d + 54.8910 + 1.38374E-5 * d + 48.0052 + 1.6021302244 * d);
      default: return n(113.6634 + 2.38980E-5 * d + 339.3939 + 2.97661E-5 * d + 316.9670 + 0.0334442282 * d);
    }
  }
  const meanSun = d => n(282.9404 + 4.70935E-5 * d + 356.0470 + 0.9856002585 * d);
  const beneficNow = (c, p) => p === 4 || p === 5 ? true : p === 1 ? n(c.graha[1] - c.graha[0]) < 180 : p === 3 ? ![2, 6, 7, 8].some(q => together(c, 3, q)) : false;
  const GROUPS = { Sthana: ['Uchcha', 'Saptavargaja', 'Ojayugma', 'Kendradi', 'Drekkana'], Dig: ['Dig'], Kala: ['Nathonnatha', 'Paksha', 'Tribhaga', 'Abda', 'Masa', 'Vara', 'Hora', 'Ayana', 'Yuddha'], Cheshta: ['Cheshta'], Naisargika: ['Naisargika'], Drik: ['Drik'] };
  function shadbala(c) {
    const ms = c.birth.ms, j = jd(ms), d = j - 2451543.5, ay = ayanamsa(ms);
    const parts = [...Array(7)].map(() => ({}));
    const asc = c.lagna, m = mc(c), [rise, set, nextRise] = sunTimes(ms, c.birth.lat, c.birth.lon), day = ms < set;
    const elong = arc(c.graha[1], c.graha[0]);
    for (let p = 0; p <= 6; p++) {
      const lon = c.graha[p], s = sign(lon), x = lon % 30, P = parts[p];
      P.Uchcha = arc(lon, n(DEEP_EXALT[p] + 180)) / 3;
      let sv = 0;
      for (const v of [1, 2, 3, 7, 9, 12, 30]) { const vs = varga(lon, v);
        sv += v === 1 && dignity(c, p, lon) === DIG.MOOLATRIKONA ? 45 : (LORD[vs] === p || (p === 1 && vs === 3)) ? 30 : [1.875, 3.75, 7.5, 15, 22.5][compound(c, p, LORD[vs])]; }
      P.Saptavargaja = sv;
      const fem = p === 1 || p === 5;
      P.Ojayugma = ((s % 2 === 1) === fem ? 15 : 0) + ((varga(lon, 9) % 2 === 1) === fem ? 15 : 0);
      P.Kendradi = [1, 4, 7, 10].includes(c.house(p)) ? 60 : [2, 5, 8, 11].includes(c.house(p)) ? 30 : 15;
      const dk = floor(x / 10);
      P.Drekkana = ([0, 2, 4].includes(p) && dk === 0) || ([3, 6].includes(p) && dk === 1) || (fem && dk === 2) ? 15 : 0;
      const strong = p === 0 || p === 2 ? m : p === 3 || p === 4 ? asc : p === 6 ? n(asc + 180) : n(m + 180);
      P.Dig = (180 - arc(lon, strong)) / 3;
      const diurnal = (180 - abs(sunHourAngle(ms, c.birth.lon))) / 3;
      P.Nathonnatha = p === 3 ? 60 : [0, 4, 5].includes(p) ? diurnal : 60 - diurnal;
      let paksha = beneficNow(c, p) ? elong / 3 : 60 - elong / 3; if (p === 1) paksha *= 2;
      P.Paksha = paksha;
      const third = day ? min(2, floor((ms - rise) / ((set - rise) / 3))) : min(2, floor((ms - set) / ((nextRise - set) / 3)));
      const triLord = day ? [3, 0, 6][third] : [1, 5, 2][third];
      P.Tribhaga = p === 4 || p === triLord ? 60 : 0;
      const ahar = floor(jd(rise) + c.birth.tz / 1440 + 0.5) - 588466;
      const wk = d0 => (5 + d0) % 7;
      P.Abda = wk(ahar - ahar % 360) === p ? 15 : 0;
      P.Masa = wk(ahar - ahar % 30) === p ? 30 : 0;
      const vara = wk(ahar);
      P.Vara = vara === p ? 45 : 0;
      const hl = HORA_ORDER[(HORA_ORDER.indexOf(vara) + floor((ms - rise) / 3600000)) % 7];
      P.Hora = hl === p ? 60 : 0;
      const dec = declination(n(lon + ay), ms);
      let ayana = p === 1 || p === 6 ? (24 - dec) / 48 * 60 : p === 3 ? (24 + abs(dec)) / 48 * 60 : (24 + dec) / 48 * 60;
      if (p === 0) ayana *= 2;
      P.Ayana = ayana;
      if (p === 0) P.Cheshta = ayana / 2;
      else if (p === 1) P.Cheshta = paksha / 2;
      else { const trop = n(lon + ay), [madhya, seeghra] = p === 3 || p === 5 ? [meanSun(d), meanHelio(p, d)] : [meanHelio(p, d), meanSun(d)];
        const sp = madhya + (n(trop - madhya + 180) - 180); P.Cheshta = arc(seeghra, (madhya + sp) / 2) / 3; }
      P.Naisargika = NAISARGIKA[p];
      let dr = 0;
      for (let q = 0; q <= 6; q++) if (q !== p) { const v = drishtiValue(q, lon - c.graha[q]); dr += beneficNow(c, q) ? v : -v; }
      P.Drik = dr / 4;
    }
    for (const [a, b] of wars(c)) {
      const sum = o => Object.values(o).reduce((t, x) => t + x, 0), ta = sum(parts[a]), tb = sum(parts[b]), diff = abs(ta - tb);
      parts[a].Yuddha = ta >= tb ? diff : -diff; parts[b].Yuddha = tb > ta ? diff : -diff;
    }
    return parts.map((P, g) => { const total = Object.values(P).reduce((t, x) => t + x, 0);
      return { graha: g, parts: P, total, rupas: total / 60, required: REQUIRED[g], ratio: total / 60 / REQUIRED[g] }; });
  }
  const group = (b, g) => GROUPS[g].reduce((t, k) => t + (b.parts[k] || 0), 0);
  const clamp60 = v => Math.max(0, Math.min(60, v));
  const ishta = b => sqrt((b.parts.Uchcha || 0) * clamp60(b.parts.Cheshta || 0));
  const kashta = b => sqrt((60 - (b.parts.Uchcha || 0)) * (60 - clamp60(b.parts.Cheshta || 0)));
  const VIM_WEIGHT = { 1: 3.5, 2: 1, 3: 1, 4: 0.5, 7: 0.5, 9: 3, 10: 0.5, 12: 0.5, 16: 2, 20: 0.5, 24: 0.5, 27: 0.5, 30: 1, 40: 0.5, 45: 0.5, 60: 4 };
  const vimshopaka = (c, p) => VARGAS.reduce((t, v) => { const vs = varga(c.graha[p], v);
    const pts = vs === EXALT[p] || LORD[vs] === p || (p === 1 && vs === 3) ? 20 : [5, 7, 10, 15, 18][compound(c, p, LORD[vs])]; return t + VIM_WEIGHT[v] * pts / 20; }, 0);
  function lagnaMargin(c) { const sp = 360.9856 / 1440, o = {}; for (const [k, part] of [[1, 30], [9, 30 / 9], [10, 3], [60, 0.5]]) { const into = c.lagna % part; o[k] = min(into, part - into) / sp; } return o; }

  return { R, DAY, YEAR, n, sign, jd, ayanamsa, grahas, chart, nakOf, withHelpers, EN, HI, MR, SHORT, SHORT_HI, RASHI, RASHI_HI, NAKS, NAKS_HI, CONVENTIONS, ord,
    LORD, EXALT, dignity, compound, VARGAS, VARGA_NAME, VARGA_USE, varga, vargaChart, vargottama, speed, retro, combust, arc, wars, drishti, aspectsSign, lordOf, owned,
    functional, baladi, jagradadi, deeptadi, link, yogas, dashas, subPeriods, runningChain, yogini, KARAKA, karakas, karakamsha, jaiminiLord, arudha, argala,
    bav, sav, saturnSpans, mc, sunTimes, shadbala, GROUPS, group, ishta, kashta, vimshopaka, lagnaMargin, REQUIRED };
})();
if (typeof module !== 'undefined') module.exports = Vedic;
