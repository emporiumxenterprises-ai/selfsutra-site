// Selfsutras · numerology, the same rules as the Android app (Anka.kt). Each result names its system:
// Indian Anka Jyotisha (modern), Chaldean (Cheiro, Book of Numbers, 1926), Pythagorean (modern Western), Lo Shu (Chinese square).
const Anka = (() => {
  const CHALDEAN = { A: 1, I: 1, J: 1, Q: 1, Y: 1, B: 2, K: 2, R: 2, C: 3, G: 3, L: 3, S: 3, D: 4, M: 4, T: 4, E: 5, H: 5, N: 5, X: 5, U: 6, V: 6, W: 6, O: 7, Z: 7, F: 8, P: 8 };
  const PYTHAGOREAN = {}; for (let i = 0; i < 26; i++) PYTHAGOREAN[String.fromCharCode(65 + i)] = i % 9 + 1;
  const VOWELS = new Set(['A', 'E', 'I', 'O', 'U']);
  const MASTERS = new Set([11, 22, 33]), KARMIC_DEBT = new Set([13, 14, 16, 19]);
  const latin = s => s.normalize('NFD').replace(/\p{M}/gu, '').toUpperCase();
  const dsum = n => String(n).split('').reduce((a, c) => a + (+c), 0);
  function chain(n0, keepMaster = false) { const out = [n0]; let n = n0; while (n > 9 && !(keepMaster && MASTERS.has(n))) { n = dsum(n); out.push(n); } return out; }
  const reduce = (n, km = false) => chain(n, km).at(-1);
  const chainText = c => c.join(' → ');
  const tail = c => c.length > 1 ? ' → ' + chainText(c.slice(1)) : '';

  function calc(system, name, keepMaster, value) {
    const words = latin(name).split(/\s+/).map(w => [...w].map(ch => { const v = value(ch); return v ? { ch, value: v } : null; }).filter(Boolean)).filter(w => w.length);
    const wordTotals = words.map(w => w.reduce((a, l) => a + l.value, 0)), total = wordTotals.reduce((a, b) => a + b, 0), ch = chain(total, keepMaster);
    return { system, input: name, words, wordTotals, total, chain: ch, single: ch.at(-1), letters: words.flat() };
  }
  const chaldean = name => calc('Chaldean (Cheiro)', name, false, c => CHALDEAN[c] || (/[1-9]/.test(c) ? +c : null));
  function pythagorean(name, part = 'all') {
    const sys = part === 'vowels' ? 'Pythagorean · vowels (Soul Urge)' : part === 'consonants' ? 'Pythagorean · consonants (Personality)' : 'Pythagorean · all letters (Expression)';
    return calc(sys, name, true, c => { const v = PYTHAGOREAN[c]; if (!v) return null; return part === 'vowels' ? (VOWELS.has(c) ? v : null) : part === 'consonants' ? (VOWELS.has(c) ? null : v) : v; });
  }
  const pad = (n, k) => String(n).padStart(k, '0');
  const N = (name, system, working, compound, value) => ({ name, system, working, compound, value });
  // d = {y, m, d}
  function mulank(d) { const c = chain(d.d); return N('Mulank', 'Indian Anka', `day ${d.d}: ${chainText(c)}`, c[0], c.at(-1)); }
  function bhagyank(d) { const digits = pad(d.d, 2) + pad(d.m, 2) + pad(d.y, 4), sum = dsum(digits), c = chain(sum);
    return N('Bhagyank', 'Indian Anka', digits.split('').join(' + ') + ` = ${sum}` + tail(c), sum, c.at(-1)); }
  function namank(name) { const n = chaldean(name); if (!n.letters.length) return null;
    return N('Namank', 'Indian Anka (Chaldean letters)', n.letters.map(l => l.ch + l.value).join(' + ') + ` = ${n.total}` + tail(n.chain), n.total, n.single); }
  function lifePath(d) { const m = reduce(d.m, true), dd = reduce(d.d, true), y = reduce(dsum(d.y), true), sum = m + dd + y, c = chain(sum, true);
    return N('Life Path', 'Pythagorean', `month ${d.m} → ${m}, day ${d.d} → ${dd}, year ${d.y} → ${y}; ${m} + ${dd} + ${y} = ${sum}` + tail(c), sum, c.at(-1)); }
  function lifePathAllDigits(d) { const digits = pad(d.m, 2) + pad(d.d, 2) + pad(d.y, 4), sum = dsum(digits), c = chain(sum, true);
    return N('Life Path (all digits)', 'Pythagorean, alternative', digits.split('').join(' + ') + ` = ${sum}` + tail(c), sum, c.at(-1)); }
  function birthday(d) { const c = chain(d.d, true); return N('Birthday', 'Pythagorean', `day ${d.d}: ${chainText(c)}`, c[0], c.at(-1)); }
  const nameNum = (label, n) => N(label, n.system, n.letters.map(l => l.ch + l.value).join(' + ') + ` = ${n.total}` + tail(n.chain), n.total, n.single);
  function maturity(lp, ex) { const s = lp.value + ex.value, c = chain(s, true); return N('Maturity', 'Pythagorean', `Life Path ${lp.value} + Expression ${ex.value} = ${s}` + tail(c), s, c.at(-1)); }
  function balance(name) { const ini = latin(name).split(/\s+/).map(w => [...w].find(c => c >= 'A' && c <= 'Z')).filter(Boolean); if (!ini.length) return null;
    const s = ini.reduce((a, c) => a + PYTHAGOREAN[c], 0), c = chain(s); return N('Balance', 'Pythagorean', ini.map(x => x + PYTHAGOREAN[x]).join(' + ') + ` = ${s}` + tail(c), s, c.at(-1)); }
  function letterCounts(name) { const a = Array(10).fill(0); pythagorean(name).letters.forEach(l => a[l.value]++); return a; }
  const karmicLessons = name => { const a = letterCounts(name); return [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(i => !a[i]); };
  const hiddenPassion = name => { const a = letterCounts(name), mx = Math.max(...a.slice(1)); return mx ? [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(i => a[i] === mx) : []; };
  function karmicDebt(nums) { const out = [], seen = new Set(); for (const n of nums) for (const x of chain(n.compound, true)) if (KARMIC_DEBT.has(x) && !seen.has(n.name + x)) { seen.add(n.name + x); out.push([n.name, x]); } return out; }
  function pinnacles(d) { const m = reduce(d.m), dd = reduce(d.d), y = reduce(dsum(d.y));
    const p1 = reduce(m + dd, true), p2 = reduce(dd + y, true), p3 = reduce(reduce(p1) + reduce(p2), true), p4 = reduce(m + y, true), e1 = 36 - reduce(lifePath(d).value);
    return [[1, p1, `month ${m} + day ${dd}`, 0, e1], [2, p2, `day ${dd} + year ${y}`, e1 + 1, e1 + 9], [3, p3, '1st + 2nd pinnacle', e1 + 10, e1 + 18], [4, p4, `month ${m} + year ${y}`, e1 + 19, null]]
      .map(([n, value, working, fromAge, toAge]) => ({ n, value, working, fromAge, toAge })); }
  function challenges(d) { const m = reduce(d.m), dd = reduce(d.d), y = reduce(dsum(d.y)), a = Math.abs;
    const c1 = a(m - dd), c2 = a(dd - y), c3 = a(c1 - c2), c4 = a(m - y), e1 = 36 - reduce(lifePath(d).value);
    return [[1, c1, `| month ${m} − day ${dd} |`, 0, e1], [2, c2, `| day ${dd} − year ${y} |`, e1 + 1, e1 + 9], [3, c3, '| 1st − 2nd |', e1 + 10, e1 + 18], [4, c4, `| month ${m} − year ${y} |`, e1 + 19, null]]
      .map(([n, value, working, fromAge, toAge]) => ({ n, value, working, fromAge, toAge })); }
  function personalYear(d, year) { const m = reduce(d.m), dd = reduce(d.d), y = reduce(dsum(year)), s = m + dd + y, c = chain(s);
    return N(`Personal year ${year}`, 'Pythagorean (also used in Indian Anka)', `birth month ${m} + birth day ${dd} + year ${year} → ${y} = ${s}` + tail(c), s, c.at(-1)); }
  function personalMonth(d, t) { const py = personalYear(d, t.y).value, s = py + t.m, c = chain(s); return N('Personal month', 'Pythagorean', `personal year ${py} + month ${t.m} = ${s}` + tail(c), s, c.at(-1)); }
  function personalDay(d, t) { const pm = personalMonth(d, t).value, s = pm + t.d, c = chain(s); return N('Personal day', 'Pythagorean', `personal month ${pm} + day ${t.d} = ${s}` + tail(c), s, c.at(-1)); }
  const LOSHU = [[4, 9, 2], [3, 5, 7], [8, 1, 6]];
  function loShuCounts(d, addDC) { const a = Array(10).fill(0); for (const ch of pad(d.d, 2) + pad(d.m, 2) + pad(d.y, 4)) if (ch !== '0') a[+ch]++;
    if (addDC) { a[mulank(d).value]++; a[bhagyank(d).value]++; } return a; }
  const PLANES = [['Mental plane (4 9 2)', [4, 9, 2]], ['Emotional plane (3 5 7)', [3, 5, 7]], ['Practical plane (8 1 6)', [8, 1, 6]], ['Thought (4 3 8)', [4, 3, 8]], ['Will (9 5 1)', [9, 5, 1]], ['Action (2 7 6)', [2, 7, 6]], ['Determination (4 5 6)', [4, 5, 6]], ['Spirituality (2 5 8)', [2, 5, 8]]];
  const arrows = counts => PLANES.map(([name, cells]) => cells.every(c => counts[c] > 0) ? { name, cells, full: true } : cells.every(c => !counts[c]) ? { name, cells, full: false } : null).filter(Boolean);
  const GRAHA = [-1, 0, 1, 4, 7, 3, 5, 8, 6, 2];
  const NAT = [[-1, 2, 2, 1, 2, 0, 0], [2, -1, 1, 2, 1, 1, 1], [2, 2, -1, 0, 2, 1, 1], [2, 0, 1, -1, 1, 2, 1], [2, 2, 2, 0, -1, 0, 1], [0, 0, 1, 2, 1, -1, 2], [0, 0, 0, 2, 1, 2, -1]];
  function relation(a, b) { if (a === b) return 2; const ga = GRAHA[a], gb = GRAHA[b]; if (ga >= 7 || gb >= 7) return 1;
    const ab = NAT[ga][gb], ba = NAT[gb][ga]; return ab === 2 && ba === 2 ? 2 : ab === 0 || ba === 0 ? 0 : 1; }
  const REL = ['challenging', 'neutral', 'friendly'];
  function digits(s, lettersToo = false) { const ds = [...latin(s)].map(c => /[0-9]/.test(c) ? +c : lettersToo && CHALDEAN[c] ? CHALDEAN[c] : null).filter(x => x !== null);
    const total = ds.reduce((a, b) => a + b, 0), counts = Array(10).fill(0); ds.forEach(x => counts[x]++); return { input: s, digits: ds, total, chain: chain(total), counts }; }
  // Devanagari
  const CONS = { 'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'n', 'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'n', 'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n', 'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n', 'प': 'p', 'फ': 'ph', 'ब': 'b', 'भ': 'bh', 'म': 'm', 'य': 'y', 'र': 'r', 'ल': 'l', 'ळ': 'l', 'व': 'v', 'श': 'sh', 'ष': 'sh', 'स': 's', 'ह': 'h' };
  const NUKTA = { 'क': 'q', 'ख': 'kh', 'ग': 'g', 'ज': 'z', 'फ': 'f', 'ड': 'r', 'ढ': 'rh' };
  const VOW = { 'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'ee', 'उ': 'u', 'ऊ': 'oo', 'ऋ': 'ri', 'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au' };
  const SIGN = { 'ा': 'aa', 'ि': 'i', 'ी': 'ee', 'ु': 'u', 'ू': 'oo', 'ृ': 'ri', 'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au' };
  const NK = '\u093C', VIR = '\u094D', ANU = ['\u0902', '\u0901'];
  const short = (v, long) => long ? v : v === 'aa' ? 'a' : v === 'ee' ? 'i' : v === 'oo' ? 'u' : v;
  const isDeva = c => CONS[c] || VOW[c] || SIGN[c] || ANU.includes(c) || c === '\u0903' || c === NK;
  function transliterate(dev, long = false) {
    const s = dev.normalize('NFD'); let out = '', i = 0;
    while (i < s.length) {
      const ch = s[i];
      if (CONS[ch]) { let j = i + 1;
        if (s[j] === NK) { out += NUKTA[ch] || CONS[ch]; j++; } else out += CONS[ch];
        const m = s[j];
        if (m === VIR) j++; else if (m && SIGN[m]) { out += short(SIGN[m], long); j++; } else if (m && isDeva(m)) out += 'a';
        i = j; continue; }
      if (VOW[ch]) out += short(VOW[ch], long);
      else if (ANU.includes(ch)) out += 'n';
      else if (ch === '\u0903') out += 'h';
      else if (ch >= '\u0966' && ch <= '\u096F') out += String(ch.charCodeAt(0) - 0x966);
      else if (ch !== NK) out += ch;
      i++;
    }
    return out.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
  }
  const hasDevanagari = s => /[\u0900-\u097F]/.test(s);
  const SAME = { 33: 24, 34: 25, 35: 26, 36: 27, 38: 29, 39: 30, 40: 31, 41: 32, 42: 24, 44: 26, 45: 27, 46: 37, 47: 29, 48: 30, 49: 31, 50: 32, 52: 43 };
  const COMPOUND = {
    10: ['Wheel of Fortune: honour, self-confidence; plans tend to be carried out.', 'भाग्य चक्र: सम्मान, आत्मविश्वास; योजनाएँ प्रायः पूरी होती हैं।', 'भाग्यचक्र: सन्मान, आत्मविश्वास; योजना बहुधा पूर्ण होतात.'],
    11: ['Clenched hand: a number of tests; be careful whom you trust.', 'बंद मुट्ठी: परीक्षाओं का अंक; किस पर भरोसा करें, सोचें।', 'मिटलेली मूठ: परीक्षांचा अंक; कोणावर विश्वास ठेवायचा ते जपून ठरवा.'],
    12: ['The sacrifice: anxiety and giving up for others; guard your own path.', 'त्याग: चिंता और दूसरों के लिए त्याग; अपना मार्ग सँभालें।', 'त्याग: चिंता आणि इतरांसाठी त्याग; स्वतःचा मार्ग जपा.'],
    13: ['Change and upheaval: not unlucky, but brings the unexpected.', 'परिवर्तन और उथल-पुथल: अशुभ नहीं, पर अप्रत्याशित लाता है।', 'बदल आणि उलथापालथ: अशुभ नाही, पण अनपेक्षित घडवतो.'],
    14: ['Movement and dealings with people; good for money, with some risk.', 'गति और लोगों से व्यवहार; धन के लिए अच्छा, थोड़े जोखिम के साथ।', 'गती आणि लोकांशी व्यवहार; पैशासाठी चांगला, थोड्या जोखमीसह.'],
    15: ['Magic and eloquence: art, music, winning favour from others.', 'जादू और वाक्पटुता: कला, संगीत, दूसरों का स्नेह पाना।', 'जादू आणि वक्तृत्व: कला, संगीत, इतरांची मर्जी मिळवणे.'],
    16: ['The shattered tower: a number of caution; plans need a firm base.', 'टूटा दुर्ग: सावधानी का अंक; योजनाओं को ठोस आधार चाहिए।', 'भंगलेला बुरूज: सावधगिरीचा अंक; योजनांना भक्कम पाया हवा.'],
    17: ['Star of the Magi: peace, love and a name that lasts; fortunate.', 'मागी का तारा: शांति, प्रेम और स्थायी नाम; शुभ।', 'मागींचा तारा: शांती, प्रेम आणि टिकणारे नाव; शुभ.'],
    18: ['Materialism and strife: handle with care and keep to dharma.', 'भौतिकता और संघर्ष: सावधानी रखें और धर्म पर टिकें।', 'भौतिकता आणि संघर्ष: जपून वागा आणि धर्मावर टिका.'],
    19: ['Prince of Heaven, the Sun: happiness, success and honour.', 'स्वर्ग का राजकुमार, सूर्य: सुख, सफलता और सम्मान।', 'स्वर्गाचा राजकुमार, सूर्य: सुख, यश आणि सन्मान.'],
    20: ['The awakening: a new purpose, more inner than material.', 'जागरण: नया उद्देश्य, भौतिक से अधिक आंतरिक।', 'जागृती: नवा उद्देश, भौतिकापेक्षा आंतरिक.'],
    21: ['Crown of the Magi: advancement and victory after long effort.', 'मागी का मुकुट: लंबे प्रयास के बाद उन्नति और विजय।', 'मागींचा मुकुट: दीर्घ प्रयत्नांनंतर प्रगती आणि विजय.'],
    22: ['Illusion: good intentions misled by others; look before you leap.', 'भ्रम: दूसरों से भटका अच्छा मन; सोचकर कदम उठाएँ।', 'भ्रम: इतरांमुळे भरकटलेले चांगले मन; विचार करून पाऊल टाका.'],
    23: ['Royal Star of the Lion: success and help from those above you.', 'सिंह का राजसी तारा: सफलता और बड़ों की सहायता।', 'सिंहाचा राजतारा: यश आणि वरिष्ठांची मदत.'],
    24: ['Help from people of rank; gains through love and goodwill.', 'प्रतिष्ठित लोगों की सहायता; प्रेम और सद्भाव से लाभ।', 'प्रतिष्ठित लोकांची मदत; प्रेम आणि सद्भावनेतून लाभ.'],
    25: ['Strength gained through experience and trial; good for the future.', 'अनुभव और परीक्षा से मिली शक्ति; भविष्य के लिए अच्छा।', 'अनुभव आणि परीक्षेतून मिळालेले बळ; भविष्यासाठी चांगले.'],
    26: ['A strong caution about partners, speculation and advice.', 'साझेदारी, सट्टे और सलाह के बारे में गहरी सावधानी।', 'भागीदारी, सट्टा आणि सल्ल्याबाबत मोठी सावधगिरी.'],
    27: ['The sceptre: authority and reward from creative thought.', 'राजदंड: अधिकार और रचनात्मक विचार का फल।', 'राजदंड: अधिकार आणि सर्जनशील विचारांचे फळ.'],
    28: ['Contradictions: promise, then loss through trusting others too much.', 'विरोधाभास: आशा, फिर दूसरों पर अधिक भरोसे से हानि।', 'विरोधाभास: आशा, मग इतरांवर अति विश्वासाने हानी.'],
    29: ['Uncertainty and deceit around you; a caution for the future.', 'अनिश्चितता और छल; भविष्य के लिए सावधानी।', 'अनिश्चितता आणि फसवणूक; भविष्यासाठी सावधगिरी.'],
    30: ['Thoughtful deduction and mental strength; neither lucky nor unlucky.', 'विचारशील तर्क और मानसिक बल; न शुभ न अशुभ।', 'विचारपूर्वक तर्क आणि मानसिक बळ; ना शुभ ना अशुभ.'],
    31: ['Like 30, but more solitary; not a worldly number.', '30 जैसा, पर अधिक एकांतप्रिय; सांसारिक अंक नहीं।', '30 सारखा, पण अधिक एकांतप्रिय; ऐहिक अंक नाही.'],
    32: ['Magical, works with groups; fortunate if you keep your own judgement.', 'जादुई, समूहों से जुड़ा; अपनी समझ पर टिकें तो शुभ।', 'जादुई, समूहांशी जोडलेला; स्वतःच्या विवेकाने चालल्यास शुभ.'],
    37: ['Good friendships in love and work; fortunate.', 'प्रेम और काम में अच्छी मित्रता; शुभ।', 'प्रेम आणि कामात चांगली मैत्री; शुभ.'],
    43: ['Revolution and strife: a number to meet with patience.', 'क्रांति और संघर्ष: धैर्य से सामना करने का अंक।', 'क्रांती आणि संघर्ष: धीराने सामोरे जाण्याचा अंक.'],
    51: ['The warrior: sudden advancement and leadership; guard against rivals.', 'योद्धा: अचानक उन्नति और नेतृत्व; प्रतिद्वंद्वियों से सजग रहें।', 'योद्धा: अचानक प्रगती आणि नेतृत्व; प्रतिस्पर्ध्यांपासून सावध राहा.'],
  };
  const compound = n => n >= 10 && n <= 52 ? COMPOUND[SAME[n] || n] : null;
  const MASTER = { 11: ['Master number 11 (Pythagorean): intuition and inspiration; kept unreduced in this school.', 'मास्टर अंक 11 (पाइथागोरियन): अंतर्ज्ञान और प्रेरणा; इस पद्धति में घटाया नहीं जाता।', 'मास्टर अंक 11 (पायथागोरियन): अंतर्ज्ञान आणि प्रेरणा; या पद्धतीत कमी केला जात नाही.'],
    22: ['Master number 22 (Pythagorean): the master builder, large practical aims.', 'मास्टर अंक 22 (पाइथागोरियन): महान निर्माता, बड़े व्यावहारिक लक्ष्य।', 'मास्टर अंक 22 (पायथागोरियन): महान निर्माता, मोठी व्यावहारिक ध्येये.'],
    33: ['Master number 33 (Pythagorean): the teacher of compassion and service.', 'मास्टर अंक 33 (पाइथागोरियन): करुणा और सेवा का शिक्षक।', 'मास्टर अंक 33 (पायथागोरियन): करुणा आणि सेवेचा शिक्षक.'] };
  // 1–9, same text as the app's Astro.numText
  const NUM_TEXT = [null,
    ['Leader, independent, warm and proud. Lead with service.', 'नेतृत्व, स्वतंत्रता, तेज और स्वाभिमान। सेवा भाव से आगे बढ़ें।', 'नेतृत्व, स्वातंत्र्य, तेज आणि स्वाभिमान. सेवाभावाने पुढे जा.'],
    ['Gentle, caring, imaginative and sensitive. Guard your moods.', 'कोमल, स्नेही, कल्पनाशील और भावुक। मन को स्थिर रखें।', 'कोमल, प्रेमळ, कल्पक आणि भावनिक. मन स्थिर ठेवा.'],
    ['Wise, disciplined, a natural teacher. Share what you learn.', 'ज्ञानी, अनुशासित, स्वभाव से गुरु। सीखा हुआ बाँटें।', 'ज्ञानी, शिस्तप्रिय, स्वभावाने गुरु. शिकलेले वाटा.'],
    ['Original, hard-working, goes against the stream. Stay steady.', 'मौलिक, परिश्रमी, लीक से हटकर। स्थिर रहें।', 'मौलिक, कष्टाळू, वेगळ्या वाटेने जाणारे. स्थिर राहा.'],
    ['Quick, clever, loves change and talk. Finish what you start.', 'तेज़, चतुर, बदलाव और बातचीत प्रिय। आरम्भ किया काम पूरा करें।', 'चपळ, हुशार, बदल आणि गप्पा आवडणारे. सुरू केलेले पूर्ण करा.'],
    ['Loving, artistic, home and beauty matter. Avoid excess.', 'प्रेमी, कलाप्रिय, घर और सौंदर्य से लगाव। अति से बचें।', 'प्रेमळ, कलाप्रिय, घर आणि सौंदर्याची ओढ. अतिरेक टाळा.'],
    ['Seeker, deep thinker, drawn to the spiritual. Trust your inner voice.', 'साधक, गहरे विचारक, अध्यात्म की ओर। अंतर्मन पर भरोसा रखें।', 'साधक, खोल विचार करणारे, अध्यात्माकडे ओढ. अंतर्मनावर विश्वास ठेवा.'],
    ['Patient, serious, rises slowly but surely. Be fair to all.', 'धैर्यवान, गंभीर, धीरे पर पक्की उन्नति। सबसे न्याय करें।', 'धीराचे, गंभीर, हळू पण पक्की प्रगती. सर्वांशी न्याय करा.'],
    ['Brave, energetic, protective. Turn anger into strength.', 'साहसी, ऊर्जावान, रक्षक। क्रोध को शक्ति में बदलें।', 'धाडसी, उत्साही, रक्षक. रागाचे रूपांतर शक्तीत करा.']];
  return { CHALDEAN, PYTHAGOREAN, latin, chain, reduce, chainText, chaldean, pythagorean, mulank, bhagyank, namank, lifePath, lifePathAllDigits, birthday, nameNum, maturity, balance,
    letterCounts, karmicLessons, hiddenPassion, karmicDebt, pinnacles, challenges, personalYear, personalMonth, personalDay, LOSHU, loShuCounts, arrows, GRAHA, relation, REL,
    digits, transliterate, hasDevanagari, compound, SAME, MASTER, NUM_TEXT, MASTERS };
})();
if (typeof module !== 'undefined') module.exports = Anka;
