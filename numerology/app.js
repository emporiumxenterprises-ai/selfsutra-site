// Selfsutras · numerology page. Everything is worked out in this browser with anka.js; nothing you type is sent anywhere.
(() => {
  const A = Anka, $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let lang = (navigator.language || 'en').startsWith('hi') ? 'hi' : (navigator.language || '').startsWith('mr') ? 'mr' : 'en';
  try { lang = localStorage.getItem('ss.klang') || lang; } catch (e) {}
  const L = (en, hi, mr) => lang === 'en' ? en : lang === 'hi' ? hi : (mr || hi);
  const li = t => t ? (lang === 'en' ? t[0] : lang === 'hi' ? t[1] : t[2]) : '';
  const GR = [['Surya', 'सूर्य'], ['Chandra', 'चंद्र'], ['Mangal', 'मंगल'], ['Budha', 'बुध'], ['Guru', 'गुरु'], ['Shukra', 'शुक्र'], ['Shani', 'शनि'], ['Rahu', 'राहु'], ['Ketu', 'केतु']];
  const gname = g => lang === 'en' ? GR[g][0] : GR[g][1];
  const REL = [L('challenging', 'चुनौतीपूर्ण', 'आव्हानात्मक'), L('neutral', 'सम'), L('friendly', 'मित्र')];
  const card = (lab, src, inner) => `<section class="v k"><div class="lab">${lab}</div><p class="xs src">${L('Source: ', 'आधार: ')}${esc(src)}</p>${inner}</section>`;
  const numLine = (label, n) => `<div class="nl"><div class="rw"><b>${esc(label)}</b><span class="big">${n.value}</span></div><div class="xs">${esc(n.working)}</div>${A.MASTER[n.value] ? `<div class="s">${esc(li(A.MASTER[n.value]))}</div>` : ''}${n.value <= 9 && n.value > 0 ? `<div class="s">${esc(li(A.NUM_TEXT[n.value]))}</div>` : ''}</div>`;
  const rw = (a, b, cls = '') => `<div class="rw ${cls}"><span>${a}</span><span>${b}</span></div>`;

  function render() {
    const name0 = $('nn').value.trim(), dv = $('nd').value;
    if (!dv) { $('out').innerHTML = ''; return; }
    const [y, m, d] = dv.split('-').map(Number), D = { y, m, d };
    const dev = A.hasDevanagari(name0), name = dev ? A.transliterate(name0) : name0;
    const o = [];
    if (dev) o.push(`<p class="s">${esc(L(`Counted as "${name}" (common spelling; the long spelling "${A.transliterate(name0, true)}" gives other numbers). Type your English spelling to use your own.`,
      `"${name}" मानकर गिना गया (सामान्य वर्तनी; लंबी वर्तनी "${A.transliterate(name0, true)}" से अंक बदलते हैं)। अपनी अंग्रेज़ी वर्तनी लिखें।`,
      `"${name}" मानून मोजले (सामान्य स्पेलिंग; लांब स्पेलिंग "${A.transliterate(name0, true)}" ने अंक बदलतात). तुमचे इंग्रजी स्पेलिंग लिहा.`))}</p>`);
    // Indian
    const mul = A.mulank(D), bh = A.bhagyank(D), nam = name ? A.namank(name) : null;
    let h = '';
    for (const [lab, n] of [[L('Mulank · psychic number', 'मूलांक'), mul], [L('Bhagyank · destiny number', 'भाग्यांक'), bh], ...(nam ? [[L('Namank · name number', 'नामांक'), nam]] : [])]) {
      h += numLine(lab, n) + `<div class="xs">${L('Ruled by ', 'स्वामी ')}${gname(A.GRAHA[n.value])}${A.compound(n.compound) ? ' · ' + L(`compound ${n.compound} (Cheiro): `, `संयुक्त ${n.compound} (कीरो): `) + esc(li(A.compound(n.compound))) : ''}</div>`;
    }
    o.push(card(L('Indian Anka Jyotisha', 'भारतीय अंक ज्योतिष'), L('Indian Anka Jyotisha, a modern practice; graha of each number by its common Indian mapping (1 Surya … 9 Mangal)', 'भारतीय अंक ज्योतिष, आधुनिक पद्धति; अंकों के ग्रह प्रचलित भारतीय क्रम से (1 सूर्य … 9 मंगल)'), h));
    if (/[A-Za-z]/.test(name)) {
      const c = A.chaldean(name);
      o.push(card(L('Chaldean name number', 'खाल्डियन नामांक'), L('Chaldean numerology as set out by Cheiro, Book of Numbers (1926); no letter has the value 9', 'कीरो की बुक ऑफ़ नंबर्स (1926) की खाल्डियन पद्धति; किसी अक्षर का मान 9 नहीं'),
        c.words.map((w, i) => rw(w.map(l => `${l.ch}<sub>${l.value}</sub>`).join(' '), '= ' + c.wordTotals[i])).join('') + rw(`<b>${L('Whole name', 'पूरा नाम', 'संपूर्ण नाव')}</b>`, `<b>${A.chainText(c.chain)}</b>`) +
        (A.compound(c.total) ? `<p class="s">${L(`Compound ${c.total}`, `संयुक्त ${c.total}`)}${A.SAME[c.total] ? L(` (Cheiro: same as ${A.SAME[c.total]})`, ` (कीरो: ${A.SAME[c.total]} के समान)`) : ''}: ${esc(li(A.compound(c.total)))}</p>` : c.total > 52 ? `<p class="xs">${L('Cheiro gives meanings only up to 52.', 'कीरो 52 तक ही अर्थ देते हैं।')}</p>` : '')));
      const lp = A.lifePath(D), lpa = A.lifePathAllDigits(D), ex = A.nameNum('Expression', A.pythagorean(name));
      const suC = A.pythagorean(name, 'vowels'), peC = A.pythagorean(name, 'consonants'), su = suC.letters.length ? A.nameNum('Soul Urge', suC) : null, pe = peC.letters.length ? A.nameNum('Personality', peC) : null;
      const bd = A.birthday(D), ma = A.maturity(lp, ex), ba = A.balance(name), kl = A.karmicLessons(name), hp = A.hiddenPassion(name), kd = A.karmicDebt([lp, ex, su, pe, bd].filter(Boolean));
      o.push(card(L('Pythagorean numbers', 'पाइथागोरियन अंक'), L('Modern Western (Pythagorean) numerology, A=1 … I=9; masters 11, 22, 33 kept; Y counted as a consonant', 'आधुनिक पाश्चात्य (पाइथागोरियन) पद्धति, A=1 … I=9; 11, 22, 33 मास्टर; Y व्यंजन'),
        numLine('Life Path', lp) + (lpa.value !== lp.value ? `<p class="xs">${L(`Adding all the digits at once gives ${lpa.value} (${lpa.working}); teachers differ, so both are shown.`, `सभी अंक एक साथ जोड़ने पर ${lpa.value} (${lpa.working}); मत भिन्न हैं, इसलिए दोनों दिखाए।`)}</p>` : '') +
        numLine(L('Expression', 'अभिव्यक्ति', 'अभिव्यक्ती'), ex) + (su ? numLine(L('Soul Urge (vowels)', 'आत्मा की इच्छा (स्वर)', 'आत्म्याची ओढ (स्वर)'), su) : '') + (pe ? numLine(L('Personality (consonants)', 'व्यक्तित्व (व्यंजन)', 'व्यक्तिमत्त्व (व्यंजन)'), pe) : '') +
        numLine(L('Birthday', 'जन्मदिन', 'जन्मदिवस'), bd) + numLine(L('Maturity', 'परिपक्वता'), ma) + (ba ? numLine(L('Balance (initials)', 'संतुलन (आद्याक्षर)'), ba) : '') +
        rw(L('Karmic lessons (missing from the name)', 'कर्म पाठ (नाम में अनुपस्थित)'), kl.join(', ') || '—') + rw(L('Hidden passion', 'छिपी लगन'), hp.join(', ') || '—') + rw(L('Karmic debt (13, 14, 16, 19 on the way)', 'कर्म ऋण (13, 14, 16, 19)'), kd.map(x => `${x[1]} (${x[0]})`).join(', ') || '—') +
        `<p class="xs">${L('Karmic debt is a modern Western idea; a 13 on the way is read as a lesson, not a fate.', 'कर्म ऋण आधुनिक पाश्चात्य विचार है; 13 जैसा अंक सीख है, भाग्य नहीं।')}</p>`));
    }
    // cycles
    const now = new Date(), T = { y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() };
    const age = T.y - y - ((T.m < m || (T.m === m && T.d < d)) ? 1 : 0);
    const pins = A.pinnacles(D), chs = A.challenges(D);
    o.push(card(L('Year, month and day · pinnacles', 'वर्ष, मास और दिन · शिखर'), L('Personal cycles: Pythagorean, also used by Indian Anka teachers. Pinnacles and challenges: modern Pythagorean', 'व्यक्तिगत चक्र: पाइथागोरियन, भारतीय आचार्य भी उपयोग करते हैं। शिखर व चुनौतियाँ: आधुनिक पाइथागोरियन'),
      numLine(L(`Personal year ${T.y}`, `व्यक्तिगत वर्ष ${T.y}`), A.personalYear(D, T.y)) + numLine(L('Personal month', 'व्यक्तिगत मास'), A.personalMonth(D, T)) + numLine(L('Personal day (today)', 'व्यक्तिगत दिन (आज)'), A.personalDay(D, T)) +
      pins.map((p, i) => { const c = chs[i], cur = age >= p.fromAge && (p.toAge === null || age <= p.toAge);
        return rw(L(`Pinnacle ${p.n} · challenge ${c.n}`, `शिखर ${p.n} · चुनौती ${c.n}`) + ' · ' + (p.toAge === null ? L(`age ${p.fromAge}+`, `आयु ${p.fromAge}+`) : L(`age ${p.fromAge}–${p.toAge}`, `आयु ${p.fromAge}–${p.toAge}`)), `${p.value} · ${c.value}`, cur ? 'g bd' : '') + `<div class="xs">${esc(p.working)} · ${esc(c.working)}</div>`; }).join('')));
    // Lo Shu
    const dc = $('dc') ? $('dc').checked : false, cnt = A.loShuCounts(D, dc), ar = A.arrows(cnt);
    o.push(card('Lo Shu', L('The Lo Shu square (4 9 2 / 3 5 7 / 8 1 6) is Chinese; filling it from the birth date and reading arrows is a modern method', 'लो शू वर्ग (4 9 2 / 3 5 7 / 8 1 6) चीनी है; जन्मतिथि से भरना और तीर पढ़ना आधुनिक पद्धति है'),
      `<div class="ls">${A.LOSHU.flat().map(k => `<div class="${cnt[k] ? 'on' : ''}"><b>${cnt[k] ? String(k).repeat(cnt[k]) : '·'}</b><span>${k}</span></div>`).join('')}</div>
      <label class="ck"><input type="checkbox" id="dc"${dc ? ' checked' : ''}> ${L('Add Mulank and Bhagyank (as many Indian teachers do)', 'मूलांक और भाग्यांक जोड़ें (अनेक भारतीय आचार्यों की तरह)', 'मूलांक आणि भाग्यांक जोडा (अनेक भारतीय आचार्यांप्रमाणे)')}</label>` +
      rw(L('Missing numbers', 'अनुपस्थित अंक', 'नसलेले अंक'), [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(k => !cnt[k]).join(', ') || '—') + rw(L('Repeated', 'दोहराए गए', 'पुनरावृत्त'), [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(k => cnt[k] > 1).map(k => `${k}×${cnt[k]}`).join(', ') || '—') +
      ar.map(a => rw((a.full ? L('Arrow of strength: ', 'शक्ति का तीर: ', 'शक्तीचा बाण: ') : L('Missing arrow: ', 'रिक्त तीर: ', 'रिक्त बाण: ')) + a.name, a.cells.join(' '))).join('') +
      `<p class="xs">${L('Zeros are left out. A full line is read as a strength; an empty line as something to build.', 'शून्य नहीं गिने जाते। पूरी रेखा शक्ति, रिक्त रेखा विकसित करने योग्य।')}</p>`));
    $('out').innerHTML = o.join('');
    $('dc').onchange = render;
    renderTools(mul.value, bh.value);
  }
  function renderTools(mul, bh) {
    const r = A.digits($('nx').value, $('np').checked), box = $('nxo');
    if (!r.digits.length || r.chain.at(-1) === 0) { box.innerHTML = ''; } else {
      const v = r.chain.at(-1);
      box.innerHTML = rw(r.digits.join(' + '), '= ' + A.chainText(r.chain), 'bd') + `<p class="s">${esc(li(A.NUM_TEXT[v]))}</p>` +
        (mul ? rw(L(`With your Mulank ${mul}`, `आपके मूलांक ${mul} से`), REL[A.relation(v, mul)]) + rw(L(`With your Bhagyank ${bh}`, `आपके भाग्यांक ${bh} से`), REL[A.relation(v, bh)]) : '') +
        `<p class="xs">${L('A number is a tradition\'s symbol, not a guarantee; there is no need to change a number for luck.', 'अंक परंपरा का प्रतीक है, गारंटी नहीं; भाग्य के लिए नंबर बदलना ज़रूरी नहीं।')}</p>`;
    }
    const names = $('nc').value.split(/[,\n]/).map(s => s.trim()).filter(Boolean).slice(0, 8);
    $('nco').innerHTML = names.length ? `<table class="tb"><tr><th>${L('Name', 'नाम', 'नाव')}</th><th>${L('Chaldean', 'खाल्डियन')}</th><th>${L('Pythagorean', 'पाइथागोरियन', 'पायथागोरियन')}</th></tr>` +
      names.map(n0 => { const n = A.hasDevanagari(n0) ? A.transliterate(n0) : n0; return `<tr><td class="bd">${esc(n)}</td><td>${A.chainText(A.chaldean(n).chain)}</td><td>${A.chainText(A.pythagorean(n).chain)}</td></tr>`; }).join('') + '</table>' +
      `<p class="xs">${L('Systems often disagree. A spelling change does not guarantee success; choose a name you are glad to carry.', 'पद्धतियाँ प्रायः भिन्न होती हैं। वर्तनी बदलने से सफलता की गारंटी नहीं।')}</p>` : '';
  }
  function start() {
    document.querySelectorAll('#klang button').forEach(b => { b.classList.toggle('on', b.dataset.l === lang); b.onclick = () => { lang = b.dataset.l; try { localStorage.setItem('ss.klang', lang); } catch (e) {} start(); }; });
    try { const s = JSON.parse(localStorage.getItem('ss.kbirth')); if (s && !$('nd').value) { $('nd').value = `${s.y}-${String(s.m).padStart(2, '0')}-${String(s.d).padStart(2, '0')}`; if (s.name && !$('nn').value) $('nn').value = s.name; } } catch (e) {}
    $('nf').oninput = render; $('nf').onsubmit = e => { e.preventDefault(); render(); };
    $('nx').oninput = $('np').onchange = $('nc').oninput = () => { const dv = $('nd').value; if (dv) { const [y, m, d] = dv.split('-').map(Number); renderTools(A.mulank({ y, m, d }).value, A.bhagyank({ y, m, d }).value); } else renderTools(0, 0); };
    render();
  }
  start();
})();
