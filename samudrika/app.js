// Selfsutras · Samudrika page (palm, foot, face). The photo is checked and measured in this browser; it is sent to Sakha
// only when you press the reading button, read once and never saved. The landmark models load from Google's MediaPipe
// servers the first time you measure.
(() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  let lang = (navigator.language || 'en').startsWith('hi') ? 'hi' : (navigator.language || '').startsWith('mr') ? 'mr' : 'en';
  try { lang = localStorage.getItem('ss.klang') || lang; } catch (e) {}
  const L = (en, hi, mr) => lang === 'en' ? en : lang === 'hi' ? hi : (mr || hi);
  const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
  const MODEL = {
    palm: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
    face: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',
  };
  let kind = 'palm', who = 'all', photo = null, meas = null, quality = null, vision = null, last = null;
  const det = {};

  const T = () => ({
    palm: L('Palm', 'हस्त', 'हस्त'), foot: L('Feet', 'पाद', 'पाद'), face: L('Face', 'मुख', 'मुख'),
    tip: {
      palm: L('Your right hand (or the hand you write with), palm open towards the camera, fingers held together, the whole hand and wrist in the picture, in daylight.',
        'दाहिना हाथ (या जिससे आप लिखते हैं), हथेली कैमरे की ओर खुली, उँगलियाँ आपस में सटी, पूरा हाथ और कलाई चित्र में, दिन के प्रकाश में।',
        'उजवा हात (किंवा ज्याने लिहिता तो), तळहात कॅमेऱ्याकडे उघडा, बोटे एकमेकांना लागून, संपूर्ण हात आणि मनगट चित्रात, दिवसाच्या प्रकाशात.'),
      foot: L('Both feet from above, or the sole facing the camera, the whole foot in the picture, in daylight.',
        'दोनों पैर ऊपर से, या तलवा कैमरे की ओर, पूरा पैर चित्र में, दिन के प्रकाश में।',
        'दोन्ही पाय वरून, किंवा तळवा कॅमेऱ्याकडे, संपूर्ण पाय चित्रात, दिवसाच्या प्रकाशात.'),
      face: L('Face straight to the camera, at eye level, hair off the forehead, no glasses, in even daylight.',
        'चेहरा सीधे कैमरे की ओर, आँखों की ऊँचाई पर, माथे से बाल हटे, बिना चश्मे के, समान दिन के प्रकाश में।',
        'चेहरा थेट कॅमेऱ्याकडे, डोळ्यांच्या उंचीवर, कपाळावरून केस बाजूला, चष्म्याशिवाय, समान दिवसाच्या प्रकाशात.'),
    },
  });

  // ---------------------------------------------------------------- photo checks (all in this browser)
  function pixels(img, max) {
    const s = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
    const g = c.getContext('2d'); g.drawImage(img, 0, 0, c.width, c.height);
    return { c, d: g.getImageData(0, 0, c.width, c.height) };
  }
  function checks(img) {
    const { d } = pixels(img, 400), w = d.width, h = d.height, g = new Float32Array(w * h);
    let sum = 0;
    for (let i = 0; i < w * h; i++) { const v = 0.299 * d.data[4 * i] + 0.587 * d.data[4 * i + 1] + 0.114 * d.data[4 * i + 2]; g[i] = v; sum += v; }
    const mean = sum / (w * h);
    let lv = 0, n = 0, lm = 0;
    const lap = [];
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, v = 4 * g[i] - g[i - 1] - g[i + 1] - g[i - w] - g[i + w]; lap.push(v); lm += v; n++; }
    lm /= n; for (const v of lap) lv += (v - lm) ** 2; lv /= n;
    const q = { width: img.width, height: img.height, brightness: Math.round(mean), sharpness: Math.round(lv) };
    q.problems = [];
    if (Math.min(img.width, img.height) < 600) q.problems.push(L('small photo', 'छोटा चित्र', 'लहान चित्र'));
    if (mean < 70) q.problems.push(L('too dark', 'बहुत अँधेरा', 'खूप अंधार'));
    if (mean > 215) q.problems.push(L('too bright', 'बहुत चमकीला', 'खूप उजेड'));
    if (lv < 60) q.problems.push(L('blurred', 'धुँधला', 'अस्पष्ट'));
    return q;
  }

  // ---------------------------------------------------------------- landmarks and ratios
  async function detector(k) {
    if (det[k]) return det[k];
    const M = await import(MP + '/vision_bundle.mjs');
    vision = vision || await M.FilesetResolver.forVisionTasks(MP + '/wasm');
    det[k] = k === 'palm'
      ? await M.HandLandmarker.createFromOptions(vision, { baseOptions: { modelAssetPath: MODEL.palm }, runningMode: 'IMAGE', numHands: 1 })
      : await M.FaceLandmarker.createFromOptions(vision, { baseOptions: { modelAssetPath: MODEL.face }, runningMode: 'IMAGE', numFaces: 1 });
    return det[k];
  }
  const D = (a, b, W, H) => Math.hypot((a.x - b.x) * W, (a.y - b.y) * H);
  const r2 = x => Math.round(x * 100) / 100;
  const band = (v, lo, hi, a, b, c) => v < lo ? a : v > hi ? c : b;
  const NOTE = 'Bands are our own rough guide, not from the texts.';

  function handRatios(p, W, H) {
    const palmLen = D(p[0], p[9], W, H), palmW = D(p[5], p[17], W, H);
    const fl = (a, b, c, e) => D(p[a], p[b], W, H) + D(p[b], p[c], W, H) + D(p[c], p[e], W, H);
    const mid = fl(9, 10, 11, 12), idx = fl(5, 6, 7, 8), ring = fl(13, 14, 15, 16), lit = fl(17, 18, 19, 20), th = fl(1, 2, 3, 4);
    const ang = (a, b) => Math.atan2((b.y - a.y) * H, (b.x - a.x) * W);
    let spread = Math.abs(ang(p[5], p[8]) - ang(p[17], p[20])) * 180 / Math.PI; if (spread > 180) spread = 360 - spread;
    const inFrame = p.every(q => q.x > 0.01 && q.x < 0.99 && q.y > 0.01 && q.y < 0.99);
    const f2p = mid / palmLen;
    const m = {
      finger_to_palm: { value: r2(f2p), meaning: band(f2p, 0.8, 0.95, 'fingers short for the palm', 'fingers of average length for the palm', 'fingers long for the palm'), how: 'middle finger length / palm length (wrist to middle-finger root)' },
      palm_shape: { value: r2(palmW / palmLen), meaning: band(palmW / palmLen, 0.75, 0.9, 'long, narrow palm', 'palm of average proportion', 'broad, square palm'), how: 'palm width at the finger roots / palm length' },
      finger_gaps: { value: Math.round(spread), meaning: spread < 14 ? 'fingers held together' : spread > 28 ? 'fingers spread apart' : 'fingers slightly apart', how: 'angle in degrees between the forefinger and the little finger; this cannot show light-gaps between closed fingers, so treat it as approximate' },
      thumb_to_palm: { value: r2(th / palmLen), meaning: band(th / palmLen, 0.6, 0.75, 'short thumb', 'thumb of average length', 'long thumb'), how: 'thumb length / palm length' },
      finger_order: { value: `${r2(idx / mid)} : 1 : ${r2(ring / mid)} : ${r2(lit / mid)}`, meaning: 'forefinger : middle : ring : little, as parts of the middle finger', how: 'finger lengths from landmarks' },
      note: NOTE + ' Lengths come from 21 landmarks on the hand, so fine lines and marks are not measured.',
    };
    const warn = [];
    if (!inFrame) warn.push(L('part of the hand is outside the picture', 'हाथ का कुछ भाग चित्र से बाहर है', 'हाताचा काही भाग चित्राबाहेर आहे'));
    if (spread > 28) warn.push(L('fingers are spread; hold them together', 'उँगलियाँ फैली हैं; उन्हें सटाकर रखें', 'बोटे पसरली आहेत; ती एकत्र ठेवा'));
    if (palmLen < 0.25 * Math.min(W, H)) warn.push(L('the hand is small in the picture; come closer', 'चित्र में हाथ छोटा है; पास आएँ', 'चित्रात हात लहान आहे; जवळ या'));
    return { m, warn };
  }

  function faceRatios(p, W, H) {
    const fw = D(p[234], p[454], W, H), fh = D(p[10], p[152], W, H);
    const eyeW = (D(p[33], p[133], W, H) + D(p[362], p[263], W, H)) / 2;
    const yaw = (p[1].x - p[234].x) / ((p[454].x - p[234].x) || 1);
    const browL = (p[159].y - p[105].y) * H, browR = (p[386].y - p[334].y) * H;
    const bsym = Math.abs(browL - browR) / fh;
    const m = {
      face_ratio: { value: r2(fh / fw), meaning: band(fh / fw, 1.15, 1.35, 'broad, round face', 'face of average proportion', 'long face'), how: 'forehead top to chin / cheek to cheek' },
      forehead_ratio: { value: r2(D(p[10], p[9], W, H) / fh), meaning: band(D(p[10], p[9], W, H) / fh, 0.16, 0.22, 'low forehead', 'forehead of average height', 'high forehead'), how: 'top of the forehead landmark to between the brows / face height; the landmark is not the hairline, so treat it as approximate' },
      eye_ratio: { value: r2(eyeW / fw), meaning: band(eyeW / fw, 0.18, 0.22, 'smaller eyes for the face', 'eyes of average size', 'large eyes for the face'), how: 'average eye width / face width' },
      nose_ratio: { value: r2(D(p[168], p[2], W, H) / fh), meaning: band(D(p[168], p[2], W, H) / fh, 0.26, 0.32, 'short nose', 'nose of average length', 'long nose'), how: 'bridge to the base of the nose / face height' },
      brow_symmetry: { value: r2(bsym), meaning: bsym < 0.012 ? 'brows even' : bsym < 0.025 ? 'brows nearly even' : 'brows uneven', how: 'difference in brow height above each eye / face height' },
      brow_gap: { value: r2(D(p[55], p[285], W, H) / fw), meaning: band(D(p[55], p[285], W, H) / fw, 0.12, 0.2, 'brows close, nearly meeting', 'brows apart', 'brows wide apart'), how: 'gap between the inner ends of the brows / face width' },
      chin_ratio: { value: r2(D(p[17], p[152], W, H) / fh), meaning: band(D(p[17], p[152], W, H) / fh, 0.15, 0.2, 'small chin', 'chin of average size', 'full, long chin'), how: 'lower lip to chin / face height' },
      note: NOTE + ' Ratios come from face landmarks; skin, colour and looks are never measured.',
    };
    const warn = [];
    if (Math.abs(yaw - 0.5) > 0.12) warn.push(L('the face is turned; look straight at the camera', 'चेहरा मुड़ा है; सीधे कैमरे की ओर देखें', 'चेहरा वळलेला आहे; थेट कॅमेऱ्याकडे पाहा'));
    if (fw < 0.25 * W) warn.push(L('the face is small in the picture; come closer', 'चित्र में चेहरा छोटा है; पास आएँ', 'चित्रात चेहरा लहान आहे; जवळ या'));
    if (Math.abs(yaw - 0.5) > 0.12) for (const k of ['eye_ratio', 'brow_symmetry', 'brow_gap', 'face_ratio']) m[k].unreliable = true;
    return { m, warn };
  }

  async function measure(img) {
    if (kind === 'foot') return { m: null, warn: [], none: L('There is no foot landmark model, so feet are not measured; Sakha reads the photo only.', 'पैरों के लिए कोई चिह्न-मॉडल नहीं है, इसलिए माप नहीं; सखा केवल चित्र पढ़ेगा।', 'पायांसाठी कोणतेही चिन्ह-मॉडेल नाही, त्यामुळे मापन नाही; सखा फक्त चित्र वाचेल.') };
    const d = await detector(kind), { c } = pixels(img, 1280), W = c.width, H = c.height;
    if (kind === 'palm') {
      const r = d.detect(c);
      if (!r.landmarks || !r.landmarks.length) return { m: null, warn: [L('no hand found in the photo', 'चित्र में हाथ नहीं मिला', 'चित्रात हात सापडला नाही')] };
      return handRatios(r.landmarks[0], W, H);
    }
    const r = d.detect(c);
    if (!r.faceLandmarks || !r.faceLandmarks.length) return { m: null, warn: [L('no face found in the photo', 'चित्र में चेहरा नहीं मिला', 'चित्रात चेहरा सापडला नाही')] };
    return faceRatios(r.faceLandmarks[0], W, H);
  }

  // ---------------------------------------------------------------- page
  const rw = (a, b) => `<div class="rw"><span>${a}</span><span>${b}</span></div>`;
  function showResult(res) {
    last = res; const q = quality, o = [];
    o.push(`<section class="v k"><div class="lab">${L('Photo quality', 'चित्र की गुणवत्ता', 'चित्राची गुणवत्ता')}</div>` +
      rw(L('Size', 'आकार'), `${q.width} × ${q.height}`) + rw(L('Light', 'प्रकाश'), q.brightness) + rw(L('Sharpness', 'स्पष्टता'), q.sharpness) +
      (q.problems.length || res.warn.length ? `<p class="s">${esc([...q.problems, ...res.warn].join(' · '))}. ${L('A clearer photo gives a better reading.', 'स्पष्ट चित्र से बेहतर फल मिलता है।', 'स्पष्ट चित्राने चांगले फल मिळते.')}</p>` : `<p class="s">${L('Good enough to read.', 'पढ़ने योग्य।', 'वाचण्याजोगे.')}</p>`) + `</section>`);
    if (res.m) {
      o.push(`<section class="v k"><div class="lab">${L('Measured in your browser', 'आपके ब्राउज़र में मापा गया', 'तुमच्या ब्राउझरमध्ये मोजले')}</div><p class="xs src">${L('Source: MediaPipe landmarks; bands are our own rough guide, not from the texts', 'आधार: मीडियापाइप चिह्न; श्रेणियाँ हमारा अपना अनुमान हैं, ग्रंथों से नहीं', 'आधार: मीडियापाइप चिन्हे; श्रेणी आमचा स्वतःचा अंदाज, ग्रंथांतून नाही')}</p>` +
        Object.entries(res.m).filter(([k]) => k !== 'note').map(([k, v]) => rw(esc(k.replace(/_/g, ' ')), `<b>${esc(v.value)}</b>`) + `<div class="xs">${esc(v.meaning)}${v.unreliable ? ' · ' + L('unreliable in this photo', 'इस चित्र में अविश्वसनीय', 'या चित्रात अविश्वसनीय') : ''}</div>`).join('') + `</section>`);
    } else if (res.none) o.push(`<p class="s">${esc(res.none)}</p>`);
    const yg = kundaliYogas();
    o.push(`<section class="v k"><div class="lab">${L('Reading by Sakha', 'सखा द्वारा फल', 'सखाने वाचलेले फल')}</div><p class="xs src">${L('Source: Brihat Samhita 68, 69, 70 (tr. Iyer, 1884) · Garuda Purana 1.63 (tr. Dutt, 1908)', 'आधार: बृहत् संहिता 68, 69, 70 (अनु. अय्यर, 1884) · गरुड़ पुराण 1.63 (अनु. दत्त, 1908)')}</p>` +
      `<p class="s">${L('Your photo is sent to Sakha only when you press the button, read once and never saved.', 'बटन दबाने पर ही चित्र सखा को जाता है, एक बार पढ़ा जाता है और कभी सहेजा नहीं जाता।', 'बटण दाबल्यावरच चित्र सखाकडे जाते, एकदा वाचले जाते आणि कधीही जतन होत नाही.')}</p>` +
      (yg.length && kind === 'palm' ? `<label class="ck"><input type="checkbox" id="yl" checked> ${L('Link my kundali: ', 'मेरी कुंडली जोड़ें: ', 'माझी कुंडली जोडा: ')}${esc(yg.join(', '))} (${L('Brihat Samhita 69 gives palm marks for these', 'बृहत् संहिता 69 इनके हस्त चिह्न बताती है', 'बृहत् संहिता 69 यांची हस्तचिन्हे सांगते')})</label>` : '') +
      `<button class="b" id="go">${L('Read with Sakha', 'सखा से फल देखें', 'सखाकडून फल पाहा')}</button><div class="rd" id="rd"></div></section>`);
    $('out').innerHTML = o.join('');
    $('go').onclick = ask;
  }
  function kundaliYogas() { try { return JSON.parse(localStorage.getItem('ss.kyogas')) || []; } catch (e) { return []; } }

  let base = null;
  async function getBase() { if (base) return base; const m = await (await fetch('/content/manifest.json', { cache: 'no-cache' })).json(); base = ((m.ai && m.ai.url) || '').replace(/\/$/, ''); return base; }
  const linkBG = s => esc(s).replace(/\[BG (\d+)\.(\d+)\]/g, (_, a, b) => `<a href="/gita/#/read/${a}/${b}">[BG ${a}.${b}]</a>`);
  async function ask() {
    const box = $('rd'); box.innerHTML = `<p class="s">${L('Sakha is reading…', 'सखा पढ़ रहा है…', 'सखा वाचत आहे…')}</p>`; $('go').disabled = true;
    try {
      const b = await getBase(); if (!b.startsWith('https://')) throw 0;
      const { c } = pixels(photo, 1280), img = c.toDataURL('image/jpeg', 0.85).split(',')[1];
      const yl = $('yl') && $('yl').checked ? kundaliYogas() : [];
      const ms = meas ? Object.fromEntries(Object.entries(meas).filter(([k, v]) => k === 'note' || !v.unreliable)) : {};
      const r = await fetch(b + '/web/read', { method: 'POST', headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': '1' },
        body: JSON.stringify({ kind, img, lang, who, measures: ms, yogas: yl }) });
      const j = await r.json();
      if (!r.ok || j.error) { box.innerHTML = `<p class="s">${esc(j.error || L('Sakha could not be reached. Please try again later.', 'सखा से संपर्क नहीं हो सका। कृपया बाद में प्रयास करें।', 'सखाशी संपर्क झाला नाही. कृपया नंतर प्रयत्न करा.'))}</p>`; return; }
      box.innerHTML = j.answer.split(/\n+/).filter(Boolean).map(p => `<p>${linkBG(p)}</p>`).join('');
    } catch (e) { box.innerHTML = `<p class="s">${L('Sakha could not be reached. Please try again later.', 'सखा से संपर्क नहीं हो सका। कृपया बाद में प्रयास करें।', 'सखाशी संपर्क झाला नाही. कृपया नंतर प्रयत्न करा.')}</p>`; }
    finally { $('go').disabled = false; }
  }

  async function onPhoto(f) {
    if (!f) return;
    const img = new Image(); img.src = URL.createObjectURL(f); await img.decode().catch(() => null);
    if (!img.width) { $('out').innerHTML = `<p class="s">${L('That file could not be opened as a photo.', 'यह फ़ाइल चित्र के रूप में नहीं खुली।', 'ही फाइल चित्र म्हणून उघडली नाही.')}</p>`; return; }
    photo = img; quality = checks(img);
    $('pv').src = img.src; $('pv').hidden = false;
    $('out').innerHTML = `<p class="s">${kind === 'foot' ? '' : L('Measuring in your browser…', 'आपके ब्राउज़र में माप रहे हैं…', 'तुमच्या ब्राउझरमध्ये मोजत आहोत…')}</p>`;
    let res;
    try { res = await measure(img); } catch (e) { res = { m: null, warn: [], none: L('The measuring tool could not load here; Sakha can still read the photo.', 'मापक उपकरण यहाँ नहीं खुला; सखा फिर भी चित्र पढ़ सकता है।', 'मापन साधन येथे उघडले नाही; सखा तरीही चित्र वाचू शकतो.') }; }
    meas = res.m; showResult(res);
  }

  function labels() {
    const t = T();
    document.querySelectorAll('#kinds button').forEach(b => { b.textContent = t[b.dataset.k]; b.classList.toggle('on', b.dataset.k === kind); });
    document.querySelectorAll('#klang button').forEach(b => b.classList.toggle('on', b.dataset.l === lang));
    $('tip').textContent = t.tip[kind];
    $('wl').textContent = L('The texts give some signs for men and some for women. Use:', 'ग्रंथ कुछ लक्षण पुरुषों के और कुछ स्त्रियों के बताते हैं। उपयोग करें:', 'ग्रंथ काही लक्षणे पुरुषांची आणि काही स्त्रियांची सांगतात. वापरा:');
    const o = $('who').options; o[0].text = L('signs for everyone', 'सबके लक्षण', 'सर्वांची लक्षणे'); o[1].text = L('signs for men', 'पुरुष लक्षण', 'पुरुष लक्षणे'); o[2].text = L('signs for women', 'स्त्री लक्षण', 'स्त्री लक्षणे');
    $('pk').textContent = L('Choose or take a photo', 'चित्र चुनें या खींचें', 'चित्र निवडा किंवा काढा');
  }
  function start() {
    labels();
    document.querySelectorAll('#kinds button').forEach(b => b.onclick = () => { kind = b.dataset.k; photo = null; meas = null; $('pv').hidden = true; $('out').innerHTML = ''; $('ph').value = ''; labels(); });
    document.querySelectorAll('#klang button').forEach(b => b.onclick = () => { lang = b.dataset.l; try { localStorage.setItem('ss.klang', lang); } catch (e) {} labels(); if (photo && last) showResult(last); });
    $('who').onchange = () => { who = $('who').value; };
    $('pk').onclick = () => $('ph').click();
    $('ph').onchange = () => onPhoto($('ph').files[0]);
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
})();
