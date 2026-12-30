// Selfsutras · the kundali page. Everything is worked out in this browser (vedic.js); the birth details stay here.
// Only the chart facts (no name, place or birth time) go to Sakha, and only when the visitor asks for a reading.
(() => {
  const V = Vedic, $ = id => document.getElementById(id), DAY = 86400000;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const CITIES = [['Pune', 18.52, 73.86], ['Mumbai', 19.08, 72.88], ['Delhi', 28.61, 77.21], ['Bengaluru', 12.97, 77.59], ['Chennai', 13.08, 80.27], ['Kolkata', 22.57, 88.36], ['Hyderabad', 17.39, 78.49], ['Ahmedabad', 23.02, 72.57], ['Jaipur', 26.91, 75.79], ['Lucknow', 26.85, 80.95], ['Kanpur', 26.45, 80.33], ['Nagpur', 21.15, 79.09], ['Indore', 22.72, 75.86], ['Bhopal', 23.26, 77.41], ['Patna', 25.59, 85.14], ['Varanasi', 25.32, 82.97], ['Prayagraj', 25.44, 81.85], ['Ayodhya', 26.80, 82.20], ['Mathura', 27.49, 77.67], ['Vrindavan', 27.58, 77.70], ['Haridwar', 29.95, 78.16], ['Rishikesh', 30.09, 78.27], ['Dehradun', 30.32, 78.03], ['Chandigarh', 30.73, 76.78], ['Amritsar', 31.63, 74.87], ['Ludhiana', 30.90, 75.86], ['Jammu', 32.73, 74.86], ['Srinagar', 34.08, 74.80], ['Shimla', 31.10, 77.17], ['Agra', 27.18, 78.01], ['Gwalior', 26.22, 78.18], ['Ujjain', 23.18, 75.78], ['Jabalpur', 23.18, 79.95], ['Raipur', 21.25, 81.63], ['Ranchi', 23.34, 85.31], ['Bhubaneswar', 20.30, 85.82], ['Puri', 19.81, 85.83], ['Guwahati', 26.14, 91.74], ['Surat', 21.17, 72.83], ['Vadodara', 22.31, 73.18], ['Rajkot', 22.30, 70.80], ['Dwarka', 22.24, 68.97], ['Udaipur', 24.59, 73.71], ['Jodhpur', 26.24, 73.02], ['Nashik', 19.99, 73.79], ['Aurangabad', 19.88, 75.34], ['Solapur', 17.66, 75.91], ['Kolhapur', 16.70, 74.24], ['Satara', 17.68, 74.02], ['Sangli', 16.85, 74.58], ['Ahmednagar', 19.09, 74.74], ['Pandharpur', 17.68, 75.33], ['Thane', 19.22, 72.98], ['Nanded', 19.14, 77.32], ['Amravati', 20.93, 77.75], ['Jalgaon', 21.01, 75.56], ['Latur', 18.40, 76.56], ['Goa', 15.50, 73.83], ['Mangaluru', 12.91, 74.86], ['Mysuru', 12.30, 76.64], ['Udupi', 13.34, 74.74], ['Kochi', 9.93, 76.27], ['Thiruvananthapuram', 8.52, 76.94], ['Madurai', 9.93, 78.12], ['Coimbatore', 11.02, 76.96], ['Tirupati', 13.63, 79.42], ['Vijayawada', 16.51, 80.65], ['Visakhapatnam', 17.69, 83.22], ['Kathmandu', 27.72, 85.32, 345]];
  const T = {
    en: { make: 'Make my kundali', name: 'Name (optional)', date: 'Date of birth', time: 'Time of birth', place: 'Place of birth', other: 'Other place…', lat: 'Latitude', lon: 'Longitude', tz: 'Time zone (hours from UTC)',
      chart: 'Birth chart', grahas: 'Grahas', graha: 'Graha', rashi: 'Rashi', deg: 'Degree', nak: 'Nakshatra', house: 'House', vargas: 'Divisional charts · Shodasha varga', cond: 'Graha condition',
      dig: 'Dignity', fn: 'For this lagna', av: 'Avastha', sb: 'Shadbala · strength in rupas', sbn: 'The gold mark is the strength BPHS asks for. Tap a graha to see all six parts.', yogas: 'Yogas and doshas',
      av8: 'Ashtakavarga · bindus in each house', av8n: 'Sarvashtakavarga, 337 in all. Dark houses have 28 or more: transits through them tend to go well.', jai: 'Jaimini', ss: 'Sade Sati and Dhaiya',
      ssn: "Saturn's passage through the 12th, 1st and 2nd, and the 4th and 8th, from your Moon sign.", vim: 'Vimshottari dasha', now: 'Now', yogini: 'Yogini dasha', read: "Sakha's reading of your kundali",
      readBtn: 'Get the full reading', more: 'Ask about one part of life', think: 'Sakha is reading your chart…', off: 'Sakha is resting right now. Please try again in a little while, or use the app.',
      settings: 'Settings', private: 'Your birth details stay in this browser. Only the worked-out chart facts (no name, place or time) go to Sakha, and only when you ask.', ask: 'Ask your own question…', send: 'Ask',
      sens: m => `Birth time: the lagna stays in its sign for about ${m[1]} min more either way; the navamsha for about ${m[9]} min. Fine vargas such as D60 need an exact time.` },
    hi: { make: 'मेरी कुंडली बनाएँ', name: 'नाम (वैकल्पिक)', date: 'जन्म तिथि', time: 'जन्म समय', place: 'जन्म स्थान', other: 'अन्य स्थान…', lat: 'अक्षांश', lon: 'देशांतर', tz: 'समय क्षेत्र (UTC से घंटे)',
      chart: 'जन्म कुंडली', grahas: 'ग्रह', graha: 'ग्रह', rashi: 'राशि', deg: 'अंश', nak: 'नक्षत्र', house: 'भाव', vargas: 'वर्ग कुंडलियाँ · षोडश वर्ग', cond: 'ग्रहों की स्थिति',
      dig: 'बल', fn: 'इस लग्न के लिए', av: 'अवस्था', sb: 'षड्बल · रूपों में बल', sbn: 'सुनहरा चिह्न वह बल है जो बृहत् पराशर होरा शास्त्र चाहता है। छह भाग देखने के लिए ग्रह छुएँ।', yogas: 'योग और दोष',
      av8: 'अष्टकवर्ग · प्रत्येक भाव के बिंदु', av8n: 'सर्वाष्टकवर्ग, कुल 337। गहरे भावों में 28 या अधिक बिंदु हैं: इनमें से गोचर प्रायः शुभ रहता है।', jai: 'जैमिनि', ss: 'साढ़ेसाती और ढैया',
      ssn: 'आपकी चंद्र राशि से 12वें, पहले और दूसरे, तथा चौथे और आठवें भाव में शनि का गोचर।', vim: 'विंशोत्तरी दशा', now: 'अभी', yogini: 'योगिनी दशा', read: 'सखा द्वारा आपकी कुंडली का फल',
      readBtn: 'पूरा फल देखें', more: 'जीवन के किसी एक भाग के बारे में पूछें', think: 'सखा आपकी कुंडली पढ़ रहा है…', off: 'सखा अभी विश्राम कर रहा है। थोड़ी देर बाद फिर प्रयास करें, या ऐप का उपयोग करें।',
      settings: 'गणना', private: 'आपका जन्म विवरण इसी ब्राउज़र में रहता है। केवल गणना किए गए तथ्य (नाम, स्थान या समय नहीं) सखा को जाते हैं, और वह भी तब जब आप पूछें।', ask: 'अपना प्रश्न पूछें…', send: 'पूछें',
      sens: m => `जन्म समय: लग्न लगभग ${m[1]} मिनट तक इसी राशि में रहता है, नवांश लगभग ${m[9]} मिनट तक। D60 जैसे सूक्ष्म वर्गों के लिए सटीक समय चाहिए।` },
  };
  T.mr = Object.assign({}, T.hi, { make: 'माझी कुंडली तयार करा', name: 'नाव (ऐच्छिक)', date: 'जन्मतारीख', time: 'जन्मवेळ', place: 'जन्मस्थान', other: 'इतर ठिकाण…', chart: 'जन्मकुंडली', rashi: 'राशी',
    cond: 'ग्रहांची स्थिती', fn: 'या लग्नासाठी', yogas: 'योग आणि दोष', av8: 'अष्टकवर्ग · प्रत्येक भावातील बिंदू', ss: 'साडेसाती आणि अडीचकी', now: 'आत्ता', read: 'सखाने वाचलेले तुमच्या कुंडलीचे फल',
    readBtn: 'संपूर्ण फल पाहा', more: 'आयुष्याच्या एका भागाबद्दल विचारा', think: 'सखा तुमची कुंडली वाचत आहे…', off: 'सखा आत्ता विश्रांती घेत आहे. थोड्या वेळाने पुन्हा प्रयत्न करा, किंवा ॲप वापरा.',
    private: 'तुमचे जन्म तपशील याच ब्राउझरमध्ये राहतात. फक्त गणना केलेली तथ्ये (नाव, ठिकाण किंवा वेळ नाही) सखाकडे जातात, तीही तुम्ही विचारल्यावरच.', ask: 'तुमचा प्रश्न विचारा…', send: 'विचारा',
    sens: m => `जन्मवेळ: लग्न सुमारे ${m[1]} मिनिटे याच राशीत राहते, नवांश सुमारे ${m[9]} मिनिटे. D60 सारख्या सूक्ष्म वर्गांसाठी अचूक वेळ हवी.` });
  const TOPICS = [['job', 'career and job', 'Job and career', 'नौकरी और करियर', 'नोकरी आणि करिअर'], ['business', 'business and partnerships', 'Business', 'व्यापार', 'व्यवसाय'], ['money', 'money and savings', 'Money', 'धन', 'पैसा'],
    ['marriage', 'marriage and relationships', 'Marriage', 'विवाह', 'विवाह'], ['health', 'health and energy', 'Health', 'स्वास्थ्य', 'आरोग्य'], ['study', 'education and exams', 'Studies and exams', 'पढ़ाई और परीक्षा', 'शिक्षण आणि परीक्षा'],
    ['children', 'children', 'Children', 'संतान', 'संतती'], ['travel', 'travel and foreign land', 'Travel and abroad', 'यात्रा और विदेश', 'प्रवास आणि परदेश'], ['home', 'home, land and property', 'Home and property', 'घर और संपत्ति', 'घर आणि मालमत्ता'],
    ['spirit', 'spiritual path and sadhana', 'Spiritual path', 'आध्यात्मिक मार्ग', 'आध्यात्मिक मार्ग']];
  let lang = (navigator.language || 'en').startsWith('hi') ? 'hi' : (navigator.language || '').startsWith('mr') ? 'mr' : 'en';
  try { lang = localStorage.getItem('ss.klang') || lang; } catch (e) {}
  const t = k => T[lang][k];
  const gname = i => lang === 'en' ? V.EN[i] : lang === 'hi' ? V.HI[i] : V.MR[i];
  const rname = s => lang === 'en' ? V.RASHI[s] : V.RASHI_HI[s];
  const nname = k => lang === 'en' ? V.NAKS[k] : V.NAKS_HI[k];
  const short = i => lang === 'en' ? V.SHORT[i] : V.SHORT_HI[i];
  const fmt = ms => new Date(ms).toLocaleDateString(lang === 'en' ? 'en-IN' : lang + '-IN', { month: 'short', year: 'numeric' });
  const fmtd = ms => new Date(ms).toLocaleDateString(lang === 'en' ? 'en-IN' : lang + '-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  const iso = ms => new Date(ms).toISOString().slice(0, 10);
  const deg = lon => { const d = lon % 30; return `${Math.floor(d)}°${String(Math.floor((d % 1) * 60)).padStart(2, '0')}′`; };

  // ---------------------------------------------------------------- form
  function fillPlaces() {
    const sel = $('kp'); sel.innerHTML = CITIES.map((c, i) => `<option value="${i}">${c[0]}</option>`).join('') + `<option value="x">${t('other')}</option>`;
  }
  function labels() {
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-t]').forEach(e => { e.textContent = t(e.dataset.t); });
    document.querySelectorAll('#klang button').forEach(b => b.classList.toggle('on', b.dataset.l === lang));
    $('kname').placeholder = t('name');
    const keep = $('kp').value; fillPlaces(); $('kp').value = keep || '0';
  }
  function readForm() {
    const [y, m, d] = $('kd').value.split('-').map(Number), [h, mi] = ($('kt').value || '12:00').split(':').map(Number);
    if (!y) return null;
    const pv = $('kp').value;
    let place, lat, lon, tz;
    if (pv === 'x') { place = 'Other'; lat = +$('klat').value; lon = +$('klon').value; tz = Math.round(+$('ktz').value * 60); }
    else { const c = CITIES[+pv]; place = c[0]; lat = c[1]; lon = c[2]; tz = c[3] || 330; }
    if (!isFinite(lat) || !isFinite(lon) || !isFinite(tz)) return null;
    return { name: $('kname').value.trim(), y, m, d, h, mi, lat, lon, tz, place, pv };
  }
  function save(b) { try { localStorage.setItem('ss.kbirth', JSON.stringify(b)); } catch (e) {} }
  function load() { try { return JSON.parse(localStorage.getItem('ss.kbirth')); } catch (e) { return null; } }

  // ---------------------------------------------------------------- North Indian chart
  function north(c, gold) {
    const s = 330, names = [...Array(12)].map((_, h) => [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(i => c.house(i) === h + 1).map(short).join(' '));
    const C = [[.5, .25], [.25, .1], [.1, .25], [.25, .5], [.1, .75], [.25, .9], [.5, .75], [.75, .9], [.9, .75], [.75, .5], [.9, .25], [.75, .1]];
    const N = [[.5, .43], [.25, .2], [.2, .25], [.43, .5], [.2, .75], [.25, .8], [.5, .57], [.75, .8], [.8, .75], [.57, .5], [.8, .25], [.75, .2]];
    let o = `<svg viewBox="0 0 ${s} ${s}" class="nc" role="img" aria-label="North Indian chart"><g stroke="currentColor" stroke-opacity=".55" stroke-width="1.5" fill="none"><rect x=".75" y=".75" width="${s - 1.5}" height="${s - 1.5}"/><line x1="0" y1="0" x2="${s}" y2="${s}"/><line x1="${s}" y1="0" x2="0" y2="${s}"/><polygon points="${s / 2},0 0,${s / 2} ${s / 2},${s} ${s},${s / 2}"/></g>`;
    for (let h = 0; h < 12; h++) {
      o += `<text x="${N[h][0] * s}" y="${N[h][1] * s}" font-size="10" text-anchor="middle" dominant-baseline="middle" fill="${h ? 'currentColor' : gold}" fill-opacity="${h ? .6 : 1}">${(c.lagnaSign + h) % 12 + 1}</text>`;
      if (names[h]) o += `<text x="${C[h][0] * s}" y="${C[h][1] * s}" font-size="12" font-weight="600" text-anchor="middle" dominant-baseline="middle" fill="currentColor">${names[h]}</text>`;
    }
    return o + '</svg>';
  }

  // ---------------------------------------------------------------- the facts Sakha reads (same as the app's KundaliFacts)
  function facts(c, now) {
    const L = c.lagnaSign, EN = V.EN, R = V.RASHI, LORD = V.LORD;
    const houseOfSign = s => (s - L + 12) % 12 + 1, signOfHouse = h => (L + h - 1) % 12, moonS = c.moonSign;
    const f = {};
    f.lagna = { rashi: R[L], degree: (c.lagna % 30).toFixed(1), nakshatra: V.NAKS[V.nakOf(c.lagna)], lord: EN[LORD[L]], lord_in_house: c.house(LORD[L]) };
    f.moon = { rashi: R[moonS], nakshatra: V.NAKS[c.nak], pada: c.pada };
    f.grahas = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => ({ graha: EN[i], rashi: R[c.sign(i)], degree: (c.graha[i] % 30).toFixed(1), house: c.house(i), nakshatra: V.NAKS[V.nakOf(c.graha[i])], dignity: V.dignity(c, i, c.graha[i]) }));
    f.house_lords = [...Array(12)].map((_, k) => { const h = k + 1, s = signOfHouse(h), lord = LORD[s];
      return { house: h, rashi: R[s], lord: EN[lord], lord_in_house: c.house(lord), occupants: [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(i => c.house(i) === h).map(i => EN[i]) }; });
    const tr = V.grahas(now), ts = i => V.sign(tr[i]);
    const sfm = (ts(6) - moonS + 12) % 12 + 1;
    f.saturn_now = sfm === 12 ? ['Sade Sati now, first phase (Saturn in the 12th from the Moon)'] : sfm === 1 ? ['Sade Sati now, peak phase (Saturn over the Moon sign)']
      : sfm === 2 ? ['Sade Sati now, last phase (Saturn in the 2nd from the Moon)'] : sfm === 4 || sfm === 8 ? [`Shani dhaiya now (Saturn in the ${sfm}th from the Moon)`] : [];
    f.transits_now = [6, 4, 7].map(i => ({ graha: EN[i], rashi: R[ts(i)], house_from_moon: (ts(i) - moonS + 12) % 12 + 1, house_from_lagna: houseOfSign(ts(i)) }));
    const ds = V.dashas(c), maha = ds.find(p => now >= p.start && now <= p.end), antar = maha && maha.subs.find(p => now >= p.start && now <= p.end);
    const nextAntar = (maha && maha.subs.find(p => p.start > now)) || ((ds.find(p => p.start > now) || {}).subs || [])[0], nextMaha = ds.find(p => p.start > now);
    f.dasha = {};
    if (maha) Object.assign(f.dasha, { mahadasha: EN[maha.lord], mahadasha_ends: iso(maha.end) });
    if (antar) Object.assign(f.dasha, { antardasha: EN[antar.lord], antardasha_ends: iso(antar.end) });
    if (nextAntar) Object.assign(f.dasha, { next_antardasha: EN[nextAntar.lord], next_antardasha_from: iso(nextAntar.start) });
    if (nextMaha) Object.assign(f.dasha, { next_mahadasha: EN[nextMaha.lord], next_mahadasha_from: iso(nextMaha.start) });
    f.calculation_settings = V.CONVENTIONS;
    const m = V.lagnaMargin(c);
    f.birth_time_sensitivity = { minutes_to_lagna_sign_change_D1: m[1].toFixed(0), minutes_to_change_D9: m[9].toFixed(0), minutes_to_change_D10: m[10].toFixed(1), note: 'D60 and the other fine vargas change every few minutes; trust them only with an exact birth time' };
    const bala = V.shadbala(c);
    f.graha_condition = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => {
      const d = V.dignity(c, i, c.graha[i]), fn = V.functional(c, i);
      const j = { graha: EN[i], dignity: d, retrograde: V.retro(c, i), combust: V.combust(c, i), functional_nature: `${fn[0]} (${fn[1]})`, navamsha: R[V.varga(c.graha[i], 9)],
        dashamsha: R[V.varga(c.graha[i], 10)], vargottama: V.vargottama(c, i), baladi_avastha: V.baladi(c.graha[i]), jagradadi_avastha: V.jagradadi(d) };
      if (i <= 6) { const b = bala[i]; Object.assign(j, { deeptadi_avastha: V.deeptadi(c, i, d), shadbala_rupas: b.rupas.toFixed(2), shadbala_required: b.required, shadbala_ratio: b.ratio.toFixed(2),
        ishta_phala: V.ishta(b).toFixed(1), kashta_phala: V.kashta(b).toFixed(1), vimshopaka_out_of_20: V.vimshopaka(c, i).toFixed(1) }); }
      return j;
    });
    f.graha_yuddha = V.wars(c).map(([a, b]) => `${EN[a]} and ${EN[b]} within 1 degree`);
    f.divisional_charts = {};
    for (const v of V.VARGAS) if (v > 1) f.divisional_charts[`D${v} ${V.VARGA_NAME[v]} (${V.VARGA_USE[v]})`] = 'lagna ' + R[V.varga(c.lagna, v)] + '; ' + [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => EN[i] + ' ' + R[V.varga(c.graha[i], v)]).join('; ');
    const ks = V.karakas(c), al = V.arudha(c, 1);
    f.jaimini = { chara_karakas: ks.map((p, k) => V.KARAKA[k] + ': ' + EN[p]), karakamsha: R[V.karakamsha(c)], arudha_lagna: R[al], upapada_lagna: R[V.arudha(c, 12)],
      arudhas_A1_to_A12: [...Array(12)].map((_, k) => R[V.arudha(c, k + 1)]), argala_on_lagna: V.argala(c, L), argala_on_arudha_lagna: V.argala(c, al) };
    f.yogas_and_doshas = V.yogas(c).map(y => ({ name: y.name, status: y.status, conditions: y.why, source: y.source, tradition: y.kind }));
    const sav = V.sav(c);
    f.ashtakavarga = { sarvashtakavarga_by_house: [...Array(12)].map((_, k) => `house ${k + 1} (${R[signOfHouse(k + 1)]}): ${sav[signOfHouse(k + 1)]}`),
      bhinnashtakavarga_totals: [0, 1, 2, 3, 4, 5, 6].map(p => EN[p] + ' ' + V.bav(c, p).reduce((a, b) => a + b, 0)), note: '28 or more bindus in a house is above average; transits through high-bindu signs help' };
    const chain = V.runningChain(ds, now);
    f.dasha_chain_now = chain.map((p, k) => ['mahadasha', 'antardasha', 'pratyantardasha', 'sookshma', 'prana'][k] + ': ' + EN[p.lord] + ' until ' + iso(p.end));
    if (chain[1]) f.pratyantardashas_in_this_antardasha = V.subPeriods(chain[1]).map(p => `${EN[p.lord]} ${iso(p.start)} to ${iso(p.end)}`);
    const yn = V.yogini(c).find(y => now >= y.start && now < y.end); if (yn) f.yogini_dasha_now = `${yn.name} (${EN[yn.lord]}) until ${iso(yn.end)}`;
    f.saturn_from_moon = V.saturnSpans(c, now - 3 * V.YEAR).slice(0, 4).map(s => `${s.kind}: ${iso(s.start)} to ${iso(s.end)}`);
    const bavs = [0, 1, 2, 3, 4, 5, 6].map(p => V.bav(c, p));
    f.transits_detail = [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => { const s2 = ts(i);
      const j = { graha: EN[i], rashi: R[s2], house_from_lagna: houseOfSign(s2), house_from_moon: (s2 - moonS + 12) % 12 + 1, sav_bindus_there: sav[s2], over_natal: [0, 1, 2, 3, 4, 5, 6, 7, 8].filter(k => c.sign(k) === s2).map(k => EN[k]) };
      if (i <= 6) j.own_bav_bindus_there = bavs[i][s2]; return j; });
    if (ts(6) === c.sign(6)) f.saturn_return = 'Saturn is back in its birth sign now';
    f.age_years = Math.floor((now - c.birth.ms) / V.YEAR);
    f.today = iso(now);
    return f;
  }

  // ---------------------------------------------------------------- render
  const gold = () => getComputedStyle(document.documentElement).getPropertyValue('--m').trim() || '#8A5F00';
  let chartNow = null;
  function render(b) {
    const c = V.chart(b); chartNow = c;
    try { localStorage.setItem('ss.kyogas', JSON.stringify(V.yogas(c).filter(y => y.status === 'present' && /^(Ruchaka|Bhadra|Hamsa|Malavya|Shasha)/.test(y.name)).map(y => y.name))); } catch (e) {}
    const now = Date.now(), ds = V.dashas(c), out = [];
    const card = (lab, inner, id, src) => out.push(`<section class="v k"${id ? ` id="${id}"` : ''}><div class="lab">${lab}</div>${src ? `<p class="xs src">${lang === 'en' ? 'Source: ' : 'आधार: '}${esc(lang === 'en' ? src[0] : src[1])}</p>` : ''}${inner}</section>`);
    const m = V.lagnaMargin(c), mm = { 1: Math.round(m[1]), 9: Math.round(m[9]) };
    card(esc((b.name ? b.name + ' · ' : '') + fmtd(Date.UTC(b.y, b.m - 1, b.d)) + ` · ${String(b.h).padStart(2, '0')}:${String(b.mi).padStart(2, '0')} · ` + b.place),
      `<div class="ch">${north(c, gold())}</div><p class="u">${t('chart')} · Lahiri · mean Rahu · whole-sign</p><p class="s">${t('sens')(mm)}</p>`);
    // grahas
    let h = `<table class="tb"><tr><th>${t('graha')}</th><th>${t('rashi')}</th><th>${t('deg')}</th><th>${t('nak')}</th><th>${t('house')}</th></tr>`;
    [-1, 0, 1, 2, 3, 4, 5, 6, 7, 8].forEach(i => { const lon = i < 0 ? c.lagna : c.graha[i];
      h += `<tr><td class="bd${i < 0 ? ' g' : ''}">${i < 0 ? (lang === 'en' ? 'Lagna' : 'लग्न') : gname(i)}${i >= 0 && V.retro(c, i) ? ' <span class="g">R</span>' : ''}</td><td>${rname(V.sign(lon))}</td><td>${deg(lon)}</td><td>${nname(V.nakOf(lon))}</td><td>${i < 0 ? 1 : c.house(i)}</td></tr>`; });
    card(t('grahas'), h + '</table>', null, ['Brihat Parashara Hora Shastra (rashi, nakshatra, bhava)', 'बृहत् पराशर होरा शास्त्र (राशि, नक्षत्र, भाव)']);
    // vargas
    card(t('vargas'), `<div class="pills" id="vp">${V.VARGAS.map(d => `<button data-d="${d}">D${d}</button>`).join('')}</div><div class="ch" id="vch"></div><div id="vcap"></div>`, 'vargas', ['Brihat Parashara Hora Shastra (Shodasha varga)', 'बृहत् पराशर होरा शास्त्र (षोडश वर्ग)']);
    // condition
    h = `<table class="tb"><tr><th>${t('graha')}</th><th>${t('dig')}</th><th>${t('fn')}</th><th>${t('av')}</th></tr>`;
    [0, 1, 2, 3, 4, 5, 6, 7, 8].forEach(i => { const d = V.dignity(c, i, c.graha[i]), f = V.functional(c, i);
      h += `<tr title="${esc(f[1])}"><td class="bd">${gname(i)}${V.retro(c, i) ? ' <span class="g">R</span>' : ''}${V.combust(c, i) ? ' <span class="g">C</span>' : ''}</td><td>${d}${V.vargottama(c, i) ? ' · vargottama' : ''}</td><td>${f[0]}<div class="xs">${esc(f[1])}</div></td><td>${V.baladi(c.graha[i]).split(' ')[0]}<div class="xs">${i < 7 ? V.deeptadi(c, i, d).split(' ')[0] + ' · ' : ''}${V.jagradadi(d).split(' ')[0]}</div></td></tr>`; });
    card(t('cond'), h + '</table><p class="xs">R retrograde · C combust</p>', null, ['BPHS (dignity, avasthas) · Laghu Parashari (functional nature) · Surya Siddhanta (combustion)', 'बृ. पराशर होरा शास्त्र (बल, अवस्था) · लघु पाराशरी (कार्येश) · सूर्य सिद्धांत (अस्त)']);
    // shadbala
    const sb = V.shadbala(c);
    h = `<p class="s">${t('sbn')}</p>`;
    sb.forEach((x, i) => { h += `<details${i ? '' : ' open'}><summary><span class="bd nm">${gname(i)}</span><span class="bar"><i style="width:${Math.min(100, x.rupas * 10)}%"></i><b style="left:${x.required * 10}%"></b></span><span class="nr">${x.rupas.toFixed(2)} / ${x.required}</span></summary>
      <div class="sub">${Object.keys(V.GROUPS).map(g => `<div class="rw"><span>${g}</span><span>${V.group(x, g).toFixed(1)} virupas</span></div>`).join('')}
      <div class="rw"><span>Ishta / Kashta phala</span><span>${V.ishta(x).toFixed(1)} / ${V.kashta(x).toFixed(1)}</span></div><div class="rw"><span>Vimshopaka (16 vargas)</span><span>${V.vimshopaka(c, i).toFixed(1)} / 20</span></div></div></details>`; });
    card(t('sb'), h, null, ['Brihat Parashara Hora Shastra (Shadbala) · B. V. Raman, Graha and Bhava Balas', 'बृहत् पराशर होरा शास्त्र (षड्बल) · बी. वी. रमण, ग्रह और भाव बल']);
    // yogas
    h = V.yogas(c).map(y => `<div class="y"><div class="bd">${esc(y.name)}<span class="tag${y.status === 'present' ? ' on' : ''}">${y.status}</span>${y.kind !== 'classical' ? `<span class="tag">${y.kind}</span>` : ''}</div><div class="s">${esc(y.why)}</div><div class="xs">${esc(y.source)}</div></div>`).join('');
    card(t('yogas'), h, null, ['BPHS · Phaladeepika · Brihat Jataka · Saravali · Uttara Kalamrita (each yoga names its own)', 'बृ. पराशर होरा शास्त्र · फलदीपिका · बृहत् जातक · सारावली · उत्तर कालामृत (हर योग का अपना स्रोत)']);
    // ashtakavarga
    const sav = V.sav(c);
    h = '<div class="grid">' + [...Array(12)].map((_, k) => { const s = (c.lagnaSign + k) % 12; return `<div class="cell${sav[s] >= 28 ? ' on' : ''}"><b>${sav[s]}</b><span>${t('house')} ${k + 1}</span></div>`; }).join('') + '</div>';
    card(t('av8'), h + `<p class="xs">${t('av8n')}</p><p class="s">${[0, 1, 2, 3, 4, 5, 6].map(p => short(p) + ' ' + V.bav(c, p).reduce((a, b) => a + b, 0)).join(' · ')}</p>`, null, ['Brihat Parashara Hora Shastra (Ashtakavarga)', 'बृहत् पराशर होरा शास्त्र (अष्टकवर्ग)']);
    // jaimini
    const ks = V.karakas(c);
    card(t('jai'), ks.map((p, k) => `<div class="rw"><span>${V.KARAKA[k]}</span><b>${gname(p)}</b></div>`).join('') +
      `<div class="rw" style="margin-top:8px"><span>Karakamsha</span><b>${rname(V.karakamsha(c))}</b></div><div class="rw"><span>Arudha lagna (AL)</span><b>${rname(V.arudha(c, 1))}</b></div><div class="rw"><span>Upapada (UL)</span><b>${rname(V.arudha(c, 12))}</b></div>`, null, ['Jaimini Upadesha Sutras', 'जैमिनि उपदेश सूत्र']);
    // sade sati
    card(t('ss'), V.saturnSpans(c, now - 3 * V.YEAR).slice(0, 4).map(s => `<div class="rw${now >= s.start && now < s.end ? ' g bd' : ''}"><span>${s.kind}</span><span>${fmt(s.start)} – ${fmt(s.end)}</span></div>`).join('') + `<p class="xs">${t('ssn')}</p>`, null, ['Phaladeepika (Shani gochar); "Sade Sati" is a later name', 'फलदीपिका (शनि गोचर); "साढ़ेसाती" नाम परवर्ती है']);
    // dasha
    const chain = V.runningChain(ds, now);
    h = `<p class="s">${t('now')}: ${chain.map(p => gname(p.lord)).join(' / ')}</p>`;
    ds.forEach(p => { const cur = now >= p.start && now < p.end;
      h += `<details${cur ? ' open' : ''}><summary class="rw${cur ? ' g' : ''}"><b>${gname(p.lord)}</b><span>${fmt(p.start)} – ${fmt(p.end)}</span></summary><div class="sub">` +
        p.subs.map(a => { const ac = now >= a.start && now < a.end;
          return `<details${ac ? ' open' : ''}><summary class="rw${ac ? ' g' : ''}"><span>${gname(p.lord)} / ${gname(a.lord)}</span><span>${fmt(a.start)} – ${fmt(a.end)}</span></summary><div class="sub">` +
            V.subPeriods(a).map(q => `<div class="rw xs${now >= q.start && now < q.end ? ' g' : ''}"><span>${gname(a.lord)} / ${gname(q.lord)}</span><span>${fmtd(q.start)}</span></div>`).join('') + '</div></details>'; }).join('') + '</div></details>'; });
    h += `<div class="lab" style="margin-top:14px">${t('yogini')}</div>` + V.yogini(c).filter(y => y.end > now).slice(0, 3).map(y => `<div class="rw${now >= y.start ? ' g bd' : ''}"><span>${y.name} · ${gname(y.lord)}</span><span>${fmt(y.start)} – ${fmt(y.end)}</span></div>`).join('');
    card(t('vim'), h, null, ['Brihat Parashara Hora Shastra (Vimshottari) · Mansagari (Yogini)', 'बृहत् पराशर होरा शास्त्र (विंशोत्तरी) · मानसागरी (योगिनी)']);
    // reading
    card(t('read'), `<p class="s">${t('private')}</p><button class="b" id="rb">${t('readBtn')}</button><div id="rd" class="rd"></div>
      <div id="mo" hidden><div class="lab" style="margin-top:18px">${t('more')}</div><div class="pills" id="tp">${TOPICS.map(x => `<button data-k="${x[0]}">${lang === 'en' ? x[2] : lang === 'hi' ? x[3] : x[4]}</button>`).join('')}</div>
      <form id="qf"><input id="qq" maxlength="300" placeholder="${t('ask')}"><button class="b">${t('send')}</button></form><div id="md" class="rd"></div></div>`, 'reading', ['BPHS · Brihat Jataka · Saravali · Phaladeepika · Jataka Parijata · Jaimini Sutras', 'बृ. पराशर होरा शास्त्र · बृहत् जातक · सारावली · फलदीपिका · जातक पारिजात · जैमिनि सूत्र']);
    // settings
    card(t('settings'), `<ul class="xs cv">${V.CONVENTIONS.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`);
    $('out').innerHTML = out.join('');
    $('vp').querySelectorAll('button').forEach(btn => btn.onclick = () => showV(+btn.dataset.d));
    showV(9);
    $('rb').onclick = () => reading(null, null, $('rd'));
    $('tp').querySelectorAll('button').forEach(btn => btn.onclick = () => { const x = TOPICS.find(y => y[0] === btn.dataset.k); reading(x[1], null, $('md')); });
    $('qf').onsubmit = e => { e.preventDefault(); const q = $('qq').value.trim(); if (q) reading(null, q, $('md')); };
  }
  function showV(d) {
    const c = chartNow; document.querySelectorAll('#vp button').forEach(b => b.classList.toggle('on', +b.dataset.d === d));
    const vc = V.vargaChart(c, d);
    $('vch').innerHTML = north(vc, gold());
    $('vcap').innerHTML = `<div class="bd vt">D${d} ${V.VARGA_NAME[d]}</div><div class="s">${V.VARGA_USE[d]} · lagna ${rname(vc.lagnaSign)}</div>`;
  }

  // ---------------------------------------------------------------- Sakha
  let base = null;
  async function getBase() { if (base) return base; const m = await (await fetch('/content/manifest.json', { cache: 'no-cache' })).json(); base = ((m.ai && m.ai.url) || '').replace(/\/$/, ''); return base; }
  const linkBG = s => esc(s).replace(/\[BG (\d+)\.(\d+)\]/g, (_, a, b) => `<a href="/gita/#/read/${a}/${b}">[BG ${a}.${b}]</a>`);
  async function reading(topic, question, box) {
    box.innerHTML = `<p class="s">${t('think')}</p>`;
    try {
      const b = await getBase(); if (!b.startsWith('https://')) throw 0;
      const r = await fetch(b + '/web/kundali', { method: 'POST', headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': '1' },
        body: JSON.stringify({ chart: facts(chartNow, Date.now()), lang, topic: topic || '', question: question || '' }) });
      const j = await r.json();
      if (!r.ok || j.error) { box.innerHTML = `<p class="s">${esc(j.error || t('off'))}</p>`; return; }
      box.innerHTML = j.answer.split(/\n+/).filter(Boolean).map(p => `<p>${linkBG(p)}</p>`).join('');
      if (!topic && !question) $('mo').hidden = false;
    } catch (e) { box.innerHTML = `<p class="s">${t('off')}</p>`; }
  }

  // ---------------------------------------------------------------- start
  function start() {
    fillPlaces(); labels();
    $('kp').onchange = () => { $('kx').hidden = $('kp').value !== 'x'; };
    document.querySelectorAll('#klang button').forEach(b => b.onclick = () => { lang = b.dataset.l; try { localStorage.setItem('ss.klang', lang); } catch (e) {} labels(); if (chartNow) render(chartNow.birth); });
    $('kf').onsubmit = e => { e.preventDefault(); const b = readForm(); if (!b) return; save(b); render(b); $('out').scrollIntoView({ behavior: 'smooth' }); };
    const s = load();
    if (s) { $('kname').value = s.name || ''; $('kd').value = `${s.y}-${String(s.m).padStart(2, '0')}-${String(s.d).padStart(2, '0')}`; $('kt').value = `${String(s.h).padStart(2, '0')}:${String(s.mi).padStart(2, '0')}`;
      $('kp').value = s.pv || '0'; if (s.pv === 'x') { $('kx').hidden = false; $('klat').value = s.lat; $('klon').value = s.lon; $('ktz').value = s.tz / 60; } render(s); }
  }
  window.KundaliPage = { facts };
  start();
})();
