// Selfsutras · gun milan (Ashtakoota) and Mangal dosha. Same tables as the Android app (Astro.kt milan()).
// Positions from /kundali/vedic.js (Lahiri). Everything runs in this browser; nothing is sent anywhere.
(() => {
  const V = Vedic, $ = id => document.getElementById(id), n = x => ((x % 360) + 360) % 360;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const CITIES = [['Pune', 18.52, 73.86], ['Mumbai', 19.08, 72.88], ['Delhi', 28.61, 77.21], ['Bengaluru', 12.97, 77.59], ['Chennai', 13.08, 80.27], ['Kolkata', 22.57, 88.36], ['Hyderabad', 17.39, 78.49], ['Ahmedabad', 23.02, 72.57], ['Jaipur', 26.91, 75.79], ['Lucknow', 26.85, 80.95], ['Kanpur', 26.45, 80.33], ['Nagpur', 21.15, 79.09], ['Indore', 22.72, 75.86], ['Bhopal', 23.26, 77.41], ['Patna', 25.59, 85.14], ['Varanasi', 25.32, 82.97], ['Prayagraj', 25.44, 81.85], ['Mathura', 27.49, 77.67], ['Haridwar', 29.95, 78.16], ['Dehradun', 30.32, 78.03], ['Chandigarh', 30.73, 76.78], ['Amritsar', 31.63, 74.87], ['Jammu', 32.73, 74.86], ['Agra', 27.18, 78.01], ['Gwalior', 26.22, 78.18], ['Ujjain', 23.18, 75.78], ['Jabalpur', 23.18, 79.95], ['Raipur', 21.25, 81.63], ['Ranchi', 23.34, 85.31], ['Bhubaneswar', 20.30, 85.82], ['Guwahati', 26.14, 91.74], ['Surat', 21.17, 72.83], ['Vadodara', 22.31, 73.18], ['Rajkot', 22.30, 70.80], ['Udaipur', 24.59, 73.71], ['Jodhpur', 26.24, 73.02], ['Nashik', 19.99, 73.79], ['Aurangabad', 19.88, 75.34], ['Solapur', 17.66, 75.91], ['Kolhapur', 16.70, 74.24], ['Satara', 17.68, 74.02], ['Sangli', 16.85, 74.58], ['Ahmednagar', 19.09, 74.74], ['Thane', 19.22, 72.98], ['Nanded', 19.14, 77.32], ['Amravati', 20.93, 77.75], ['Jalgaon', 21.01, 75.56], ['Latur', 18.40, 76.56], ['Goa', 15.50, 73.83], ['Mangaluru', 12.91, 74.86], ['Mysuru', 12.30, 76.64], ['Kochi', 9.93, 76.27], ['Thiruvananthapuram', 8.52, 76.94], ['Madurai', 9.93, 78.12], ['Coimbatore', 11.02, 76.96], ['Tirupati', 13.63, 79.42], ['Vijayawada', 16.51, 80.65], ['Visakhapatnam', 17.69, 83.22]];

  // ---------------------------------------------------------------- Ashtakoota
  const VARNA = [1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3, 0];
  const vashya = lon => { const s = Math.floor(lon / 30), first = lon % 30 < 15; return [0, 1].includes(s) ? 0 : [2, 5, 6, 10].includes(s) ? 1 : [3, 11].includes(s) ? 2 : s === 4 ? 3 : s === 7 ? 4 : s === 8 ? (first ? 1 : 0) : (first ? 0 : 2); };
  const VASHYA = [[2, 1, 1, .5, 1], [1, 2, .5, 0, 1], [1, .5, 2, 1, 1], [.5, 0, 1, 2, 0], [1, 1, 1, 0, 2]];
  const YONI = [0, 1, 2, 3, 3, 4, 5, 2, 5, 6, 6, 7, 8, 9, 8, 9, 10, 10, 4, 11, 12, 11, 13, 0, 13, 7, 1];
  const YONI_EN = 'Horse Elephant Sheep Serpent Dog Cat Rat Cow Buffalo Tiger Deer Monkey Mongoose Lion'.split(' ');
  const YONI_ENEMY = [[0, 8], [1, 13], [2, 11], [3, 12], [4, 10], [5, 6], [7, 9]];
  const LORD = [2, 5, 3, 1, 0, 3, 5, 2, 4, 6, 6, 4];
  const FR = { 0: [1, 2, 4], 1: [0, 3], 2: [0, 1, 4], 3: [0, 5], 4: [0, 1, 2], 5: [3, 6], 6: [3, 5] }, EN = { 0: [5, 6], 1: [], 2: [3], 3: [1], 4: [3, 5], 5: [0, 1], 6: [0, 1, 2] };
  const rel = (a, b) => FR[a].includes(b) ? 2 : EN[a].includes(b) ? 0 : 1;
  const GANA = [0, 1, 2, 1, 0, 1, 0, 0, 2, 2, 1, 1, 0, 2, 0, 2, 0, 2, 2, 1, 1, 0, 2, 2, 1, 1, 0], GANA_EN = ['Deva', 'Manushya', 'Rakshasa'];
  const nadi = k => [0, 1, 2, 2, 1, 0][k % 6], NADI_EN = ['Adi', 'Madhya', 'Antya'];
  const nak = lon => Math.floor(lon / (360 / 27)) % 27;
  function milan(bm, gm) {
    const bs = Math.floor(bm / 30), gs = Math.floor(gm / 30), bn = nak(bm), gn = nak(gm);
    const taraOk = (f, t) => ![3, 5, 7].includes((((t - f + 27) % 27) + 1) % 9);
    const ya = YONI[bn], yb = YONI[gn], la = LORD[bs], lb = LORD[gs], ga = GANA[bn], gb = GANA[gn], dist = (gs - bs + 12) % 12 + 1;
    const maitri = la === lb ? 5 : ({ 4: 5, 3: 4, 2: rel(la, lb) === 1 ? 3 : 1, 1: .5, 0: 0 })[rel(la, lb) + rel(lb, la)];
    return [
      ['Varna', 'वर्ण', VARNA[bs] <= VARNA[gs] ? 1 : 0, 1, 'temperament and work'],
      ['Vashya', 'वश्य', VASHYA[vashya(bm)][vashya(gm)], 2, 'mutual attraction'],
      ['Tara', 'तारा', (taraOk(gn, bn) ? 1.5 : 0) + (taraOk(bn, gn) ? 1.5 : 0), 3, 'luck and wellbeing together'],
      ['Yoni', 'योनि', ya === yb ? 4 : YONI_ENEMY.some(([x, y]) => (x === ya && y === yb) || (x === yb && y === ya)) ? 0 : 2, 4, `intimacy (${YONI_EN[ya]} and ${YONI_EN[yb]})`],
      ['Graha maitri', 'ग्रह मैत्री', maitri, 5, 'friendship of the Moon-sign lords'],
      ['Gana', 'गण', ga === gb ? 6 : (ga + gb === 1) ? 5 : (ga + gb === 2 && ga !== gb) ? 1 : 0, 6, `nature (${GANA_EN[ga]} and ${GANA_EN[gb]})`],
      ['Bhakoot', 'भकूट', [2, 12, 5, 9, 6, 8].includes(dist) ? 0 : 7, 7, 'family welfare and prosperity'],
      ['Nadi', 'नाड़ी', nadi(bn) === nadi(gn) ? 0 : 8, 8, `health and children (${NADI_EN[nadi(bn)]} and ${NADI_EN[nadi(gn)]})`]];
  }

  // ---------------------------------------------------------------- Mangal dosha
  const DOSHA_H = [1, 2, 4, 7, 8, 12];
  function mangal(c) {
    const mars = Math.floor(c.graha[2] / 30), jup = Math.floor(c.graha[4] / 30);
    const from = [['the lagna', 'लग्न', c.lagnaSign], ['the Moon', 'चंद्र', Math.floor(c.graha[1] / 30)], ['Venus', 'शुक्र', Math.floor(c.graha[5] / 30)]]
      .map(([en, hi, s]) => { const h = (mars - s + 12) % 12 + 1; return { en, hi, h, on: DOSHA_H.includes(h) }; });
    const cancel = [];
    if ([0, 7].includes(mars)) cancel.push('Mars is in its own sign (Mesha or Vrishchika)');
    if (mars === 9) cancel.push('Mars is exalted in Makara');
    const jh = (mars - jup + 12) % 12 + 1;
    if ([1, 5, 7, 9].includes(jh)) cancel.push('Guru (Jupiter) joins or aspects Mars');
    return { from, cancel, any: from.some(x => x.on) };
  }

  // ---------------------------------------------------------------- form
  const opts = CITIES.map((c, i) => `<option value="${i}">${c[0]}</option>`).join('');
  document.querySelectorAll('select.kp').forEach(s => s.innerHTML = opts);
  const read = p => { const d = $(p + 'd').value, t = $(p + 't').value || '12:00', c = CITIES[+$(p + 'p').value]; if (!d) return null;
    const [y, m, dd] = d.split('-').map(Number), [h, mi] = t.split(':').map(Number); return V.chart({ y, m, d: dd, h, mi, lat: c[1], lon: c[2], tz: 330 }); };
  const mangalHtml = (who, m) => `<p><b>${esc(who)}:</b> Mars is in house ${m.from.map(x => `${x.h} from ${x.en}`).join(', ')}. ` +
    (m.any ? (m.cancel.length ? `Mangal dosha is present by the house rule but <b>cancelled</b>: ${esc(m.cancel.join('; '))}.` : '<b>Mangal dosha is present</b> by the house rule (houses 1, 2, 4, 7, 8 or 12).') : 'No Mangal dosha by the house rule.') + '</p>';
  const MS = window.MODE || 'milan';
  $('go').onclick = e => {
    e.preventDefault();
    if (MS === 'mangal') {
      const c = read('a'); if (!c) return;
      const m = mangal(c);
      $('out').innerHTML = `<section class="v k"><div class="lab">Mangal dosha · मंगल दोष</div><p class="xs src">Source: the house rule of the muhurta texts as used today (houses 1, 2, 4, 7, 8, 12 from lagna, Moon and Venus); cancellations as commonly given. Rules differ by region.</p>
<table>${m.from.map(x => `<tr><td>From ${x.en} · <span lang="hi">${x.hi} से</span></td><td>House ${x.h}${x.on ? ' <b>(dosha house)</b>' : ''}</td></tr>`).join('')}</table>${mangalHtml('Result', m)}
<p class="s">When both partners have Mangal dosha, most families count it as cancelled between them. This is a tendency, not a verdict on a marriage.</p></section>`;
      return;
    }
    const b = read('a'), g = read('b'); if (!b || !g) return;
    const k = milan(b.graha[1], g.graha[1]), tot = k.reduce((s, x) => s + x[2], 0);
    const verdict = tot >= 28 ? 'Excellent match' : tot >= 18 ? 'Good match (18 or more is the usual minimum)' : 'Below the usual minimum of 18';
    const nd = k[7][2] === 0, bk = k[6][2] === 0, mb = mangal(b), mg = mangal(g);
    $('out').innerHTML = `<section class="v k"><div class="lab">Gun milan · गुण मिलान</div><p class="xs src">Source: Ashtakoota milan as given in Muhurta Chintamani and later texts</p>
<div style="font-size:44px;font-family:'Unbounded',system-ui,sans-serif">${tot} <small style="font-size:18px">/ 36</small></div><p><b>${verdict}.</b></p>
<table>${k.map(x => `<tr><td>${x[0]} · <span lang="hi">${x[1]}</span><br><small>${esc(x[4])}</small></td><td><b>${x[2]}</b> / ${x[3]}</td></tr>`).join('')}</table>
${nd ? '<p><b>Nadi dosha:</b> both have the same nadi. Many families accept it when the two Moon signs or nakshatra lords are the same, or the rashi lords are friends.</p>' : ''}
${bk ? '<p><b>Bhakoot dosha:</b> the Moon signs sit 2/12, 5/9 or 6/8 apart. It is commonly cancelled when the two sign lords are the same or friends.</p>' : ''}
</section><section class="v k"><div class="lab">Mangal dosha · मंगल दोष</div>${mangalHtml('Boy', mb)}${mangalHtml('Girl', mg)}${mb.any && mg.any ? '<p class="s">Both have Mangal dosha by the house rule, which most families count as cancelling it between them.</p>' : ''}</section>
<p class="s">Gun milan is one check among many; a family pandit also reads both full kundalis. Make each one free on the <a href="/kundali/">kundali page</a>.</p>`;
  };
})();
