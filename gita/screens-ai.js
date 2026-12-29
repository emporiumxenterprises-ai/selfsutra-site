// ai tab: an offline guide that answers from the Gita (guidance.json), Krishna leelas, bhakta stories, Narada Bhakti Sutra.
'use strict';
let GUIDE = null, BHAKTAS = null;
const loadAI = async () => {
  if (!GUIDE) GUIDE = (await (await fetch('guidance.json')).json()).map(o => ({ id: o.id, title: o.t, keys: o.k.map(k => k.toLowerCase()), refs: o.r, g: o.g, p: o.p }));
  if (!BHAKTAS) BHAKTAS = await (await fetch('bhaktas.json')).json();
};
const CRISIS = ['suicide', 'kill myself', 'end my life', 'want to die', "don't want to live", 'dont want to live', 'self harm', 'cut myself', 'marna chahta', 'marna chahti', 'mar jaun', 'jeena nahi', 'jina nahi',
  'आत्महत्या', 'मरना चाहता', 'मरना चाहती', 'जीना नहीं', 'मर जाऊं', 'मर जाऊँ', 'मरायचं', 'मरायचे', 'जगायचं नाही', 'जगायचे नाही'];
const isCrisis = q => { const t = q.toLowerCase(); return CRISIS.some(c => t.includes(c)); };
function guideMatch(q) {
  const s = ' ' + q.toLowerCase().replace(/[^\p{L}\p{M}\p{N}' ]/gu, ' ') + ' ';
  return GUIDE.map(x => [x, x.keys.reduce((n, k) => n + (k.trim() && s.includes(k) ? 1 + Math.floor(k.length / 6) : 0), 0)])
    .filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).map(x => x[0]);
}
const STORY = ['leela', 'lila', 'story', 'stories', 'katha', 'लीला', 'कहानी', 'कथा', 'गोष्ट', 'कहाणी'];
const BHAKTA = ['bhakta', 'bhakt', 'saint', 'sant ', 'bhaktamal', 'mirabai', 'meera', 'tukaram', 'namdev', 'kabir', 'surdas', 'tulsidas', 'संत', 'भक्त की', 'भक्तों की', 'भक्तमाल', 'मीरा', 'तुकाराम', 'नामदेव', 'कबीर', 'सूरदास', 'तुलसीदास', 'भक्तांची', 'संतांची'];
const isStory = q => { const t = q.toLowerCase(); return STORY.some(w => t.includes(w)) || BHAKTA.some(w => t.includes(w)); };
const isBhakta = q => { const t = q.toLowerCase(); return BHAKTA.some(w => t.includes(w)); };
const leelaById = id => D.leelas.find(l => l.id === id) || (BHAKTAS || []).find(l => l.id === id);
const rnd = a => a[Math.floor(Math.random() * a.length)];
const telBtn = (dark) => `<a href="tel:14416" class="go" style="display:inline-block;margin-top:10px;${dark ? 'background:var(--onink);color:var(--ink)' : ''}">${esc(L3(['Call 14416', '14416 पर कॉल करें', '14416 वर कॉल करा']))}</a>`;
const crisisCard = () => `<div class="dk" style="background:var(--ink);color:var(--onink);margin-top:0"><div style="font-weight:400;font-size:16px;line-height:1.4">${esc(L3(['You matter. Please talk to someone now.', 'आप मायने रखते हैं। कृपया अभी किसी से बात करें।', 'तुम्ही महत्त्वाचे आहात. कृपया आत्ता कोणाशी तरी बोला.']))}</div>
  <div class="mt8 sm" style="line-height:1.6">${esc(L3(['Tele-MANAS is free, 24×7 and confidential, in many Indian languages. You don\'t have to carry this alone.', 'टेली-मानस निःशुल्क, 24×7 और गोपनीय है, कई भारतीय भाषाओं में। यह बोझ अकेले मत उठाइए।', 'टेली-मानस मोफत, 24×7 आणि गोपनीय आहे, अनेक भारतीय भाषांत. हे ओझे एकट्याने उचलू नका.']))}</div>
  <a href="tel:14416" style="display:inline-block;margin-top:12px;background:var(--onink);color:var(--ink);border-radius:99px;padding:9px 18px;font-weight:400;font-size:13px">${esc(L3(['Call 14416', '14416 पर कॉल करें', '14416 वर कॉल करा']))}</a></div>`;

// ------------------------------------------------------------------ the chat
let chat = [];       // {q, story?:id, pick?:id}
const starters = [['I can\'t stop overthinking', 'मुझे बहुत चिंता होती है', 'मला खूप काळजी वाटते'], ['How do I find peace?', 'मन को शांति कैसे मिले?', 'मनःशांती कशी मिळेल?'],
  ['I feel lost in life', 'जीवन में दिशा नहीं मिल रही', 'आयुष्यात दिशा सापडत नाही'], ['How do I control anger?', 'क्रोध पर काबू कैसे करूँ?', 'रागावर नियंत्रण कसे ठेवू?']];
function shelf(list, heading, onpick) {
  return `<div class="soft mt12" style="font-size:10px">${esc(heading[LI()])}</div><div class="hscroll mt8">${list.map(l => `<button style="flex:none;width:132px;text-align:left;background:var(--in);border:0;border-radius:16px;padding:12px;cursor:pointer" onclick="${onpick}('${l.id}')">
    <div style="font-weight:400;font-size:13px;line-height:1.3;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(l.title[LI()])}</div>
    <div class="soft mt4" style="font-size:10px;line-height:1.4;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden">${esc(l.lesson[LI()])}</div></button>`).join('')}</div>`;
}
function leelaBubble(l, idx) {
  return `<div class="bubble-ai"><div class="soft" style="font-size:10px">${esc(L3(['krishna leela', 'भगवान श्रीकृष्ण लीला', 'भगवान श्रीकृष्ण लीला']))}</div>
    <div style="font-weight:400;font-size:20px;line-height:1.3;letter-spacing:-.4px">${esc(l.title[LI()])}</div>
    <div class="mt8" style="font-size:14px;line-height:1.6">${esc(l.story[LI()])}</div>
    <div class="mt12" style="background:var(--in);border-radius:14px;padding:12px"><div class="soft" style="font-size:10px">${esc(L3(['lesson for today', 'आज की सीख', 'आजची शिकवण']))}</div><div style="font-size:13px;line-height:1.5">${esc(l.lesson[LI()])}</div></div>
    <div class="row gap8 mt8"><button class="pill" onclick="openVerse('${l.ref}')">${T(`गीता ${l.ref} →`)}</button><button class="pill" onclick="askLeela(rnd(D.leelas.filter(x=>x.id!=='${l.id}')).id, L3(['Another leela','एक और लीला','आणखी एक लीला']))">${esc(L3(['another leela', 'एक और लीला', 'आणखी एक लीला']))}</button></div></div>`;
}
function answerBubble(m, idx) {
  const q = m.q, ms = guideMatch(q), ans = ms.find(x => x.id === m.pick) || ms[0], others = ms.filter(x => x !== ans).slice(0, 3);
  let h = '<div class="bubble-ai">';
  if (isCrisis(q)) { h += `<div style="font-weight:400;font-size:14px;line-height:1.5">${esc(L3(['You matter. Please talk to someone right now — Tele-MANAS is free, 24×7 and confidential.', 'आप मायने रखते हैं। कृपया अभी किसी से बात करें — टेली-मानस निःशुल्क, 24×7 और गोपनीय है।', 'तुम्ही महत्त्वाचे आहात. कृपया आत्ता कोणाशी बोला — टेली-मानस मोफत, 24×7 आणि गोपनीय आहे.']))}</div>${telBtn()}`;
    if (!ans) return h + '</div>'; h += '<div style="height:14px"></div>'; }
  if (!ans) {
    const found = search(q).slice(0, 3);
    h += `<div style="font-size:14px;line-height:1.55">${esc(found.length ? L3(['Here are verses that speak to your words:', 'ये श्लोक आपके शब्दों से जुड़े हैं:', 'हे श्लोक तुमच्या शब्दांशी जुळतात:']) : L3(['I didn\'t quite catch that. Try telling me how you feel in a word or two — like worried, angry, lost, or sad.', 'मैं ठीक से समझ नहीं पाया। एक-दो शब्दों में बताइए कैसा लग रहा है — जैसे चिंता, क्रोध, उलझन या उदासी।', 'मला नीट समजले नाही. एक-दोन शब्दांत सांगा कसे वाटते — जसे काळजी, राग, गोंधळ किंवा उदासी.']))}</div>`;
    h += found.map(v => `<div class="mt8" style="background:var(--in);border-radius:12px;padding:10px;cursor:pointer" onclick="openVerse('${v.key}')"><div class="soft" style="font-weight:400;font-size:10px">${T(v.key)}</div>
      <div style="font-size:12.5px;line-height:1.5;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden">${esc(meaning(v))}</div></div>`).join('');
    return h + '</div>';
  }
  h += `<div class="soft" style="font-size:10px">${esc(ans.title[LI()].toLowerCase())}</div><div class="mt4" style="font-size:14.5px;line-height:1.6">${esc(ans.g[LI()])}</div>
    <div class="mt12" style="background:var(--in);border-radius:14px;padding:12px"><div class="soft" style="font-size:10px">${esc(L3(['try this today', 'आज यह करें', 'आज हे करा']))}</div><div style="font-size:12.5px;line-height:1.55">${esc(ans.p[LI()])}</div></div>
    <div class="row wrap gap6 mt8">${ans.refs.map(r => `<button class="pill" style="font-size:11px;padding:6px 12px" onclick="openVerse('${r}')">${T(`गीता ${r}`)}</button>`).join('')}</div>
    ${others.length ? `<div class="mt8">${others.map(o => `<div class="soft" style="font-size:11px;padding:4px 0;cursor:pointer" onclick="chat[${idx}].pick='${o.id}';render()">${esc('↳ ' + o.title[LI()])}</div>`).join('')}</div>` : ''}`;
  return h + '</div>';
}
// ------------------------------------------------------------------ live Sakha (server on selfsutra.com), offline answers as fallback
let sakhaBase = null;
async function sakhaAsk(m) {
  try {
    if (!sakhaBase) { const r = await fetch('/content/manifest.json', { cache: 'no-cache' }); const j = await r.json(); sakhaBase = ((j.ai && j.ai.url) || '').replace(/\/$/, ''); }
    if (!sakhaBase.startsWith('https://')) throw 0;
    const hist = chat.filter(x => x.live && x.live.answer).slice(-3).map(x => ({ q: x.q, a: x.live.answer }));
    let r = null;
    for (let i = 0; i < 3; i++) {
      r = await fetch(sakhaBase + '/web/ask', { method: 'POST', headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': '1' },
        body: JSON.stringify({ q: m.q.slice(0, 600), lang: ['en', 'hi', 'mr'][LI()], history: hist }) });
      if (![502, 503, 504].includes(r.status)) break;
      await new Promise(z => setTimeout(z, 6000));
    }
    const j = await r.json();
    if (!r.ok || !j.answer) throw 0;
    m.live = { answer: j.answer, sources: j.sources || [] };
  } catch (e) { m.live = false; }
  if (location.hash.replace('#/', '') === 'ai') render();
}
function liveBubble(m, idx) {
  if (m.live === 'pending') return `<div class="bubble-ai"><div class="soft" style="font-size:13px">${esc(L3(['Sakha is thinking…', 'सखा सोच रहा है…', 'सखा विचार करत आहे…']))}</div></div>`;
  if (!m.live) return answerBubble(m, idx);
  const src = m.live.sources.slice(0, 4).map(s => { const k = /^BG (\d+\.\d+)/.exec(s.cite || ''); const l = esc(s.label || s.cite || '');
    return k ? `<button class="pill" style="font-size:11px;padding:6px 12px" onclick="openVerse('${k[1]}')">${l}</button>` : `<span class="pill" style="font-size:11px;padding:6px 12px">${l}</span>`; }).join('');
  const crisis = isCrisis(m.q) ? `<div style="font-weight:400;font-size:14px;line-height:1.5">${esc(L3(['You matter. Please talk to someone right now — Tele-MANAS is free, 24×7 and confidential.', 'आप मायने रखते हैं। कृपया अभी किसी से बात करें — टेली-मानस निःशुल्क, 24×7 और गोपनीय है।', 'तुम्ही महत्त्वाचे आहात. कृपया आत्ता कोणाशी बोला — टेली-मानस मोफत, 24×7 आणि गोपनीय आहे.']))}</div>${telBtn()}<div style="height:14px"></div>` : '';
  return `<div class="bubble-ai">${crisis}<div class="soft" style="font-size:10px">${esc(L3(['sakha', 'सखा', 'सखा']))}</div><div class="mt4" style="font-size:14.5px;line-height:1.6;white-space:pre-line">${esc(m.live.answer)}</div>
    ${src ? `<div class="row wrap gap6 mt8">${src}</div>` : ''}<div class="soft mt8" style="font-size:10px">${esc(L3(['AI friend, not a guru · can be wrong, check the verse', 'AI मित्र, गुरु नहीं · भूल हो सकती है, श्लोक देखें', 'AI मित्र, गुरू नव्हे · चूक होऊ शकते, श्लोक पाहा']))}</div></div>`;
}
function chatSend(text) {
  const t = (text || '').trim(); if (!t) return;
  if (isBhakta(t) && BHAKTAS && BHAKTAS.length) { const named = BHAKTAS.find(b => b.title.some(x => t.toLowerCase().includes(x.toLowerCase().split(' ')[0].replace(/,$/, '')))); return askLeela((named || rnd(BHAKTAS)).id, t); }
  if (/narada|bhakti sutra|नारद|भक्ति सूत्र|भक्ती सूत्र/i.test(t)) return go('#/narada');
  if (isStory(t)) return askLeela(rnd(D.leelas).id, t);
  const m = { q: t, live: 'pending' }; chat.push(m); render(); sakhaAsk(m);
}
function askLeela(id, shown) { chat.push({ q: shown, story: id }); render(); }
Screens.ai = () => {
  if (!GUIDE) { loadAI().then(render); return { tab: 'ai', html: '<p class="soft center" style="margin-top:30vh">…</p>' }; }
  return { tab: 'ai', html: `
    <div class="row" style="align-items:flex-end;margin:8px 2px"><div class="f1"><div style="font-size:22px">${T('ai')}</div>
      <div class="soft" style="font-size:10px">${esc(L3(['ask anything · Sakha answers from the shastras · offline answers without internet', 'कुछ भी पूछें · सखा शास्त्रों से उत्तर देता है · बिना इंटरनेट भी उत्तर', 'काहीही विचारा · सखा शास्त्रांतून उत्तर देतो · इंटरनेटशिवायही उत्तर']))}</div></div>
      ${chat.length ? `<button class="pill" onclick="chat=[];render()">${esc(L3(['clear', 'साफ़ करें', 'पुसा']))}</button>` : ''}</div>
    <div class="col" style="gap:12px;margin-top:8px">
      <div class="bubble-ai"><div class="sa" style="font-size:15px">॥ नमस्ते ॥</div>
        <div class="mt4" style="font-size:14px;line-height:1.6">${esc(L3(['Tell me what\'s on your mind — worry, anger, a decision, a loss, anything. I\'ll answer from the Gita and give you one small thing to do today.', 'जो भी मन में है, बताइए — चिंता, क्रोध, कोई निर्णय, कोई दुःख, कुछ भी। मैं गीता से उत्तर दूँगा और आज करने के लिए एक छोटा-सा काम बताऊँगा।', 'मनात जे काही आहे ते सांगा — काळजी, राग, एखादा निर्णय, दुःख, काहीही. मी गीतेतून उत्तर देईन आणि आज करण्यासाठी एक छोटे काम सांगेन.']))}</div>
        <div class="col mt8" style="align-items:flex-start;gap:6px">${starters.map(s => `<button class="pill" style="font-size:11px;white-space:normal;text-align:left" onclick="chatSend(this.textContent)">${esc(s[LI()])}</button>`).join('')}</div>
        ${shelf(D.leelas, ['bhagavan shri krishna leela · stories with a lesson', 'भगवान श्रीकृष्ण लीला · कहानी और सीख', 'भगवान श्रीकृष्ण लीला · गोष्ट आणि शिकवण'], 'pickLeela')}
        ${BHAKTAS.length ? shelf(BHAKTAS, ['bhakta stories · from the bhaktamal tradition', 'भक्त कथाएँ · भक्तमाल परंपरा से', 'भक्त कथा · भक्तमाल परंपरेतून'], 'pickLeela') : ''}
        <a href="#/narada" class="pill mt12" style="display:inline-block;white-space:normal">${esc(L3(['Narada Bhakti Sutra · all 84 sutras →', 'नारद भक्ति सूत्र · सभी 84 सूत्र →', 'नारद भक्तिसूत्र · सर्व 84 सूत्रे →']))}</a></div>
      ${chat.map((m, i) => `<div class="bubble-me">${esc(m.q)}</div>${m.story ? leelaBubble(leelaById(m.story), i) : liveBubble(m, i)}`).join('')}
    </div>
    <div id="chatbar" style="position:fixed;left:0;right:0;bottom:calc(58px + env(safe-area-inset-bottom));z-index:8;background:var(--pg);padding:8px 12px">
      <div class="row" style="max-width:616px;margin:0 auto;gap:8px"><input type="text" id="cq" placeholder="${esc(L3(['Type your question…', 'अपना सवाल लिखें…', 'तुमचा प्रश्न लिहा…']))}" enterkeyhint="send">
        <button class="iconbtn" style="background:var(--ink);color:var(--onink)" onclick="chatSend($('#cq').value)" aria-label="Send">${I.send}</button></div></div>
    <div style="height:64px"></div>`,
    mount() { const q = $('#cq'); q.onkeydown = e => { if (e.key === 'Enter') chatSend(q.value); }; if (chat.length) setTimeout(() => scrollTo(0, document.body.scrollHeight), 30); } };
};
function pickLeela(id) { const l = leelaById(id); askLeela(id, L3(['Tell me: ', 'सुनाइए: ', 'सांगा: ']) + l.title[LI()]); }

// ------------------------------------------------------------------ Ask the Gita (single question page from Explore)
let asked = '', askPick = null;
Screens.ask = () => {
  if (!GUIDE) { loadAI().then(render); return { tab: 'explore', title: esc(cap(L3(['ask the gita', 'गीता से पूछें', 'गीतेला विचारा']))), html: '…' }; }
  const prompts = [['I can\'t stop overthinking', 'मुझे बहुत चिंता होती है', 'मला खूप काळजी वाटते'], ['I feel like a failure', 'मैं असफल महसूस करता हूँ', 'मला अपयशी वाटते'], ['How do I find peace?', 'मन को शांति कैसे मिले?', 'मनःशांती कशी मिळेल?'],
    ['I\'m angry all the time', 'मुझे बहुत क्रोध आता है', 'मला खूप राग येतो'], ['I miss someone who passed away', 'किसी अपने की मृत्यु का दुःख', 'जवळच्या व्यक्तीच्या जाण्याचे दुःख'], ['What is my purpose?', 'मेरे जीवन का उद्देश्य क्या है?', 'माझ्या आयुष्याचा उद्देश काय?']];
  const ms = asked ? guideMatch(asked) : [], ans = ms.find(x => x.id === askPick) || ms[0], crisis = asked && isCrisis(asked), others = ms.filter(x => x !== ans).slice(0, 4);
  let body = '';
  if (asked) body += `<div class="soft mt12" style="font-size:13px">${esc(`“${asked}”`)}</div>`;
  if (crisis) body += `<div class="mt12">${crisisCard()}</div>`;
  if (asked && ans) body += `<div class="card"><div class="soft" style="font-size:11px">${esc(ans.title[LI()].toLowerCase())}</div><div class="mt4" style="font-size:15px;line-height:1.6">${esc(ans.g[LI()])}</div>
      <div class="mt12" style="background:var(--in);border-radius:14px;padding:12px"><div class="soft" style="font-size:10px">${esc(L3(['try this today', 'आज यह करें', 'आज हे करा']))}</div><div style="font-size:13px;line-height:1.55">${esc(ans.p[LI()])}</div></div></div>
    <div class="soft mt12" style="font-size:11px">${esc(L3(['from the gita', 'गीता से', 'गीतेतून']))}</div>
    ${ans.refs.map(find).filter(Boolean).map(v => `<div class="card" style="cursor:pointer" onclick="openVerse('${v.key}')"><div class="soft" style="font-weight:400;font-size:11px">${T(v.key)}</div>
      ${U.showSa ? `<div class="sa" style="font-size:15px">${esc(tr(v.sa.split('\n')[0]))}</div>` : ''}<div style="font-size:13px;line-height:1.55">${esc(meaning(v))}</div></div>`).join('')}
    ${others.length ? `<div class="soft mt12" style="font-size:11px">${esc(L3(['also close to your question', 'आपके प्रश्न से जुड़े और विषय', 'तुमच्या प्रश्नाशी जुळणारे इतर विषय']))}</div>
      <div class="row wrap gap6 mt8">${others.map(o => `<button class="pill" onclick="askPick='${o.id}';render()">${esc(o.title[LI()])}</button>`).join('')}</div>` : ''}`;
  else if (asked && !crisis) { const found = search(asked).slice(0, 5);
    body += `<p class="soft" style="font-size:13px">${esc(found.length ? L3(['These verses speak to your words:', 'ये श्लोक आपके शब्दों से जुड़े हैं:', 'हे श्लोक तुमच्या शब्दांशी जुळतात:']) : L3(['I couldn\'t find a match. Try a simpler word like peace, fear, anger or purpose.', 'मिलान नहीं मिला। शांति, डर, क्रोध या उद्देश्य जैसे सरल शब्द लिखकर देखें।', 'जुळणारे सापडले नाही. शांती, भीती, राग किंवा उद्देश असे सोपे शब्द लिहून पाहा.']))}</p>
      ${found.map(v => `<div class="card" style="cursor:pointer" onclick="openVerse('${v.key}')"><div class="soft" style="font-weight:400;font-size:11px">${T(v.key)}</div><div style="font-size:13px;line-height:1.55">${esc(meaning(v))}</div></div>`).join('')}`; }
  return { tab: 'explore', title: esc(cap(L3(['ask the gita', 'गीता से पूछें', 'गीतेला विचारा']))), html: `
    <p class="soft" style="font-size:13px;line-height:1.6">${esc(L3(['Ask anything that\'s weighing on you. You\'ll get an answer from the Gita and one small thing to do today.', 'जो भी मन पर भारी है, पूछिए। गीता से उत्तर और आज करने के लिए एक छोटा-सा काम मिलेगा।', 'मनावर जे काही ओझे आहे ते विचारा. गीतेतून उत्तर आणि आज करण्यासाठी एक छोटे काम मिळेल.']))}</p>
    <div class="row gap8"><input type="text" id="aq" value="${esc(asked)}" placeholder="${esc(L3(['Type your question…', 'अपना सवाल लिखें…', 'तुमचा प्रश्न लिहा…']))}" enterkeyhint="send">
      <button class="iconbtn" style="background:var(--ink);color:var(--onink)" onclick="asked=$('#aq').value.trim();askPick=null;render()" aria-label="Ask">${I.send}</button></div>
    <div class="row wrap gap6 mt8">${prompts.map(p => `<button class="pill" style="font-size:11px" onclick="asked=this.textContent;askPick=null;render()">${esc(p[LI()])}</button>`).join('')}</div>${body}`,
    mount() { const q = $('#aq'); q.onkeydown = e => { if (e.key === 'Enter') { asked = q.value.trim(); askPick = null; render(); } }; } };
};
