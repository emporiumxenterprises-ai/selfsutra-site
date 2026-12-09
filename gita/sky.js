// Akash tab maths, ported from the app (TimeMachine.kt): nakshatra stars, precession, grahas.
const Sky = (() => {
  const RAD = Math.PI / 180, EPS = 23.4393 * RAD, PREC = 0.013969;
  function toEcl(ra, de) {
    const a = ra * RAD, d = de * RAD;
    const b = Math.asin(Math.sin(d) * Math.cos(EPS) - Math.cos(d) * Math.sin(EPS) * Math.sin(a));
    const l = Math.atan2(Math.sin(a) * Math.cos(EPS) + Math.tan(d) * Math.sin(EPS), Math.cos(a));
    return [((l / RAD + 360) % 360), b / RAD];
  }
  const naks = D.naks.map(n => ({ ...n, ecl: n.radec.map(p => toEcl(p[0], p[1])) }));
  const names27 = naks.map(n => n.name).filter(n => n !== 'Abhijit');
  const saptarishi = [[165.93, 61.75], [165.46, 56.38], [178.46, 53.69], [183.86, 57.03], [193.51, 55.96], [200.98, 54.93], [206.89, 49.31]].map(p => toEcl(p[0], p[1]));
  const arundhati = toEcl(201.31, 54.99);
  const poleNames = ['Dhruva (Polaris)', 'Thuban', 'Abhijit (Vega)', 'Deneb', 'Alderamin', 'Kochab'];
  const poleStars = [[37.95, 89.26], [211.10, 64.38], [279.23, 38.78], [310.36, 45.28], [319.64, 62.59], [222.68, 74.16]].map(p => toEcl(p[0], p[1]));
  const ayanamsa = y => 23.853 + (y - 2000) * PREC;
  const shift = (lon, y) => ((lon + (y - 2000) * PREC) % 360 + 360) % 360;
  const nakshatraAt = (trop, y) => { const s = ((trop - ayanamsa(y)) % 360 + 360) % 360; return names27[Math.floor(s / (360 / 27)) % 27]; };
  const vec = (lon, lat, r) => { const l = lon * RAD, b = lat * RAD; return [r * Math.cos(b) * Math.cos(l), r * Math.cos(b) * Math.sin(l), r * Math.sin(b)]; };
  const northPole = [0, Math.sin(EPS), Math.cos(EPS)];
  const equator = (t, r) => [r * Math.cos(t), r * Math.sin(t) * Math.cos(EPS), -r * Math.sin(t) * Math.sin(EPS)];
  function poleStar(y) {
    let best = 0, bd = 1e9;
    poleStars.forEach((p, i) => { const q = vec(shift(p[0], y), p[1], 1); const d = Math.acos(Math.max(-1, Math.min(1, q[0] * northPole[0] + q[1] * northPole[1] + q[2] * northPole[2]))) / RAD; if (d < bd) { bd = d; best = i; } });
    return [poleNames[best], bd];
  }
  const days = ms => ms / 86400000 + 2440587.5 - 2451545;
  function sunLon(ms = Date.now()) { const d = days(ms), g = (357.529 + 0.98560028 * d) * RAD, q = 280.459 + 0.98564736 * d; return ((q + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g)) % 360 + 360) % 360; }
  function moon(ms = Date.now()) { const d = days(ms), l = 218.316 + 13.176396 * d, m = (134.963 + 13.064993 * d) * RAD, f = (93.272 + 13.229350 * d) * RAD; return [((l + 6.289 * Math.sin(m)) % 360 + 360) % 360, 5.128 * Math.sin(f)]; }
  function indiaNow(ms = Date.now()) { const d = days(ms), gmst = ((280.46061837 + 360.98564736629 * d) % 360 + 360) % 360; return toEcl((gmst + 79.09) % 360, 21.15); }
  return { RAD, EPS, naks, names27, saptarishi, arundhati, poleNames, poleStars, ayanamsa, shift, nakshatraAt, vec, northPole, equator, poleStar, sunLon, moon, indiaNow, toEcl };
})();
const Grahas = (() => {
  const RAD = Math.PI / 180;
  const el = { Mercury: [0.38710, 0.20563, 7.005, 252.2503, 149472.6741, 77.4577, 48.3308], Venus: [0.72333, 0.00678, 3.39, 181.9791, 58517.8154, 131.6025, 76.68],
    Earth: [1.00000, 0.01671, 0.0, 100.4646, 35999.3724, 102.9377, 0.0], Mars: [1.52371, 0.09340, 1.85, 355.4533, 19140.3027, -23.9436, 49.5595],
    Jupiter: [5.2029, 0.0484, 1.30, 34.3964, 3034.7461, 14.7285, 100.4739], Saturn: [9.5367, 0.0539, 2.49, 49.9548, 1222.4936, 92.5989, 113.6624] };
  const planets = Object.keys(el);
  const sanskrit = { Mercury: 'Budha', Venus: 'Shukra', Earth: 'Prithvi', Mars: 'Mangala', Jupiter: 'Guru', Saturn: 'Shani' };
  const axis = n => el[n][0];
  function helio(n, t) {
    const [a, e, i, l0, ld, vp, om] = el[n];
    const m = ((((l0 + ld * t) - vp) % 360 + 360) % 360) * RAD;
    let ea = m; for (let k = 0; k < 8; k++) ea -= (ea - e * Math.sin(ea) - m) / (1 - e * Math.cos(ea));
    const xv = a * (Math.cos(ea) - e), yv = a * Math.sqrt(1 - e * e) * Math.sin(ea), v = Math.atan2(yv, xv), r = Math.hypot(xv, yv);
    const w = (vp - om) * RAD, o = om * RAD, inc = i * RAD;
    return [r * (Math.cos(o) * Math.cos(v + w) - Math.sin(o) * Math.sin(v + w) * Math.cos(inc)), r * (Math.sin(o) * Math.cos(v + w) + Math.cos(o) * Math.sin(v + w) * Math.cos(inc)), r * Math.sin(v + w) * Math.sin(inc)];
  }
  const centuries = ms => (ms / 86400000 + 2440587.5 - 2451545) / 36525;
  const geoLon = (n, t) => { const p = helio(n, t), e = helio('Earth', t); return (Math.atan2(p[1] - e[1], p[0] - e[0]) / RAD + 360) % 360; };
  const distFromEarth = (n, t) => { const p = helio(n, t), e = helio('Earth', t); return Math.hypot(p[0] - e[0], p[1] - e[1], p[2] - e[2]); };
  const rahu = t => ((125.0445 - 1934.1363 * t) % 360 + 360) % 360;
  function navagraha(ms) {
    const t = centuries(ms), m = Sky.moon(ms), ra = rahu(t);
    return [['Surya', Sky.sunLon(ms), 0, 'sun'], ['Chandra', m[0], m[1], 'moon'], ['Budha', geoLon('Mercury', t), 0, 'p'], ['Shukra', geoLon('Venus', t), 0, 'p'],
      ['Mangala', geoLon('Mars', t), 0, 'p'], ['Guru', geoLon('Jupiter', t), 0, 'p'], ['Shani', geoLon('Saturn', t), 0, 'p'], ['Rahu', ra, 0, 'node'], ['Ketu', (ra + 180) % 360, 0, 'node']]
      .map(([name, lon, lat, kind]) => ({ name, lon, lat, kind }));
  }
  return { planets, sanskrit, axis, helio, centuries, geoLon, distFromEarth, rahu, navagraha, facts: D.grahaFacts };
})();
