// The daily shloka discussion: one public thread a day on the verse of the day. Text only, no private messages.
// Hidden unless content/manifest.json has "discuss": {"on": true}. The server half is backend/app/api/discuss.py of the Sakha server.
'use strict';
const DRULES = 1; // the same number as RULES on the server: raise both when the rules change
const RULES_TEXT = [
  ['Speak with respect. No abuse, threats or harassment.', 'आदर से बोलें। अपशब्द, धमकी या उत्पीड़न नहीं।', 'आदराने बोला. शिवीगाळ, धमकी किंवा छळ नको.'],
  ['Do not insult any religion, sect, guru, caste or gender.', 'किसी धर्म, संप्रदाय, गुरु, जाति या लिंग का अपमान न करें।', 'कोणत्याही धर्माचा, संप्रदायाचा, गुरूंचा, जातीचा किंवा लिंगाचा अपमान करू नका.'],
  ['No politics, hatred or calls to violence.', 'राजनीति, घृणा या हिंसा का आह्वान नहीं।', 'राजकारण, द्वेष किंवा हिंसेचे आवाहन नको.'],
  ['Nothing sexual, and nothing that harms a child.', 'कोई अश्लील बात नहीं, और ऐसा कुछ नहीं जो बच्चों को हानि पहुँचाए।', 'अश्लील काहीही नको, आणि मुलांना इजा होईल असे काहीही नको.'],
  ['No selling, donation requests, spam or links.', 'बिक्री, दान की माँग, स्पैम या लिंक नहीं।', 'विक्री, देणगीची मागणी, स्पॅम किंवा लिंक नको.'],
  ['No frightening predictions or promised miracles, and no medical, legal or money advice.', 'डराने वाली भविष्यवाणी या चमत्कार के दावे नहीं; चिकित्सा, कानून या धन की सलाह नहीं।', 'घाबरवणारी भाकिते किंवा चमत्काराचे दावे नको; वैद्यकीय, कायदेशीर किंवा पैशाचा सल्ला नको.'],
  ['Keep phone numbers, addresses and private messages out, yours and other people\'s.', 'फ़ोन नंबर, पता और निजी संदेश न लिखें, न अपने, न दूसरों के।', 'फोन नंबर, पत्ता आणि खासगी संदेश लिहू नका, तुमचे किंवा इतरांचे.'],
  ['When you quote scripture, say where it is from. Never make up a verse.', 'शास्त्र का वचन लिखें तो स्रोत बताएँ। कोई श्लोक स्वयं न गढ़ें।', 'शास्त्रवचन लिहिताना स्रोत सांगा. स्वतः श्लोक रचू नका.'],
  ['Use a decent name and write as yourself, not as a guru, a deity or Selfsutras. Abusive names are refused.', 'शालीन नाम रखें और अपने रूप में लिखें; गुरु, देवता या सेल्फसूत्रास बनकर नहीं। अपमानजनक नाम स्वीकार नहीं होते।', 'सभ्य नाव ठेवा आणि स्वतः म्हणून लिहा; गुरू, देवता किंवा सेल्फसूत्रास म्हणून नको. अपमानकारक नावे स्वीकारली जात नाहीत.']];
const RULES_END = ['A broken rule means the post is removed: first a warning, then 7 days without posting, then a ban. Threats, sexual content or harm to a child mean a ban at once.', 'नियम तोड़ने पर लेख हटाया जाता है: पहले चेतावनी, फिर 7 दिन लिखना बंद, फिर प्रतिबंध। धमकी, अश्लीलता या बच्चों को हानि पर तुरंत प्रतिबंध।', 'नियम मोडल्यास लेख काढला जातो: आधी इशारा, मग 7 दिवस लिहिणे बंद, मग बंदी. धमकी, अश्लीलता किंवा मुलांना इजा असल्यास लगेच बंदी.'];
const DX = { on: false, url: '', d: null, day: '', err: '', text: '', busy: false, note: '', crisis: false, adult: false, agree: false, name: '' };
const dId = () => { let i = P.get('discussId', null); if (!i) { i = crypto.randomUUID ? crypto.randomUUID() : [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join(''); P.set('discussId', i); } return i; };
const D_ERR = {
  abuse: ['Please say it with kinder words.', 'कृपया इसे मधुर शब्दों में कहें।', 'कृपया हे सौम्य शब्दांत सांगा.'],
  contact: ['Please remove the link, phone number or email. It keeps everyone safe.', 'कृपया लिंक, फ़ोन नंबर या ईमेल हटाएँ। इससे सब सुरक्षित रहते हैं।', 'कृपया लिंक, फोन नंबर किंवा ईमेल काढा. त्यामुळे सर्व सुरक्षित राहतात.'],
  length: ['Write between 2 and 400 letters.', '2 से 400 अक्षरों में लिखें।', '2 ते 400 अक्षरांत लिहा.'], 'enough today': ['That is five posts today. Come back tomorrow with the new shloka.', 'आज के पाँच लेख हो गए। कल नए श्लोक के साथ आइए।', 'आजचे पाच लेख झाले. उद्या नव्या श्लोकासोबत या.'],
  'too fast': ['Take a breath. You can post again in a few seconds.', 'एक श्वास लें। कुछ क्षण बाद फिर लिख सकते हैं।', 'एक श्वास घ्या. काही क्षणांनी पुन्हा लिहू शकता.'], 'same again': ['You have already written this today.', 'यह आप आज लिख चुके हैं।', 'हे तुम्ही आज आधीच लिहिले आहे.'],
  'name not allowed': ['This name cannot be used here. Please choose a decent name, 2 to 20 letters.', 'यह नाम यहाँ नहीं चल सकता। कृपया शालीन नाम चुनें, 2 से 20 अक्षर।', 'हे नाव इथे चालणार नाही. कृपया सभ्य नाव निवडा, 2 ते 20 अक्षरे.'], 'name taken': ['That name is not for members. Please use your own.', 'यह नाम सदस्यों के लिए नहीं है। कृपया अपना नाम लिखें।', 'हे नाव सदस्यांसाठी नाही. कृपया स्वतःचे नाव लिहा.'] };
const D_OFF = ['The discussion is resting right now. Please come back in a while.', 'चर्चा अभी विश्राम में है। कृपया थोड़ी देर में आएँ।', 'चर्चा आत्ता विश्रांतीत आहे. कृपया थोड्या वेळाने या.'];
async function dCall(what, body) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), 15000);
  try { const r = await fetch(`${DX.url}/discuss/${what}`, { method: 'POST', signal: ac.signal, headers: { 'Content-Type': 'application/json', 'ngrok-skip-browser-warning': '1' }, body: JSON.stringify({ id: dId(), ...body }) }); const j = await r.json(); return r.ok ? j : { bad: j.detail || 'offline' }; }
  catch { return { bad: 'offline' }; } finally { clearTimeout(t); }
}
const dHere = () => location.hash.startsWith('#/discuss');
/** Asks once whether the discussion is switched on; its card and menu line appear only then. */
fetch('/content/manifest.json', { cache: 'no-cache' }).then(r => r.json()).then(j => { const u = ((j.ai && j.ai.url) || '').replace(/\/$/, ''); if (j.discuss && j.discuss.on && /^https:\/\//.test(u)) { DX.on = true; DX.url = u; if (G.v.length && (dHere() || /^#?\/?(today)?$/.test(location.hash))) render(); } }).catch(() => {});
const dTitle = () => L3(["Today's shloka discussion", 'आज की श्लोक चर्चा', 'आजची श्लोक चर्चा']);
const discussCard = () => DX.on ? `<a href="#/discuss" class="card row" style="border-radius:20px"><div class="f1"><div class="m" style="font-size:10.5px">${esc(L3(['community', 'समुदाय', 'समुदाय']))}</div><div style="font-size:15px;line-height:1.4;margin-top:4px">${esc(dTitle())}</div><div class="soft mt4" style="font-size:11px">${esc(L3(['What does this shloka say to you? →', 'यह श्लोक आपसे क्या कहता है? →', 'हा श्लोक तुम्हाला काय सांगतो? →']))}</div></div></a>` : '';
async function dLoad(day) { DX.day = day || ''; const j = await dCall('thread', { day: DX.day }); DX.err = j.bad ? 'offline' : ''; if (!j.bad) { DX.d = j; if (!DX.name) DX.name = j.name || ''; } if (dHere()) dDraw(); }
function dDraw() { const t = $('#dtext'), f = document.activeElement === t, y = scrollY; if (t) DX.text = t.value; render(); if (f && $('#dtext')) $('#dtext').focus(); scrollTo(0, y); }
async function dJoin() {
  const n = $('#dname').value.trim(); DX.name = n; if (DX.busy) return; DX.busy = true;
  const j = await dCall('join', { name: n, adult: DX.adult, rules: DRULES }); DX.busy = false;
  if (j.bad) { DX.note = L3(D_ERR[j.bad] || D_OFF); return dDraw(); } DX.note = ''; dLoad(DX.day);
}
async function dPost() {
  const t = $('#dtext').value.trim(); DX.text = t; if (!t || DX.busy) return; DX.note = ''; DX.crisis = false;
  if (isCrisis(t)) { DX.crisis = true; return dDraw(); }
  DX.busy = true; dDraw(); const j = await dCall('post', { text: t }); DX.busy = false;
  if (j.state === 'crisis') { DX.crisis = true; return dDraw(); }
  if (j.bad) { DX.note = L3(D_ERR[j.bad] || D_OFF); if (['muted', 'banned', 'rules first'].includes(j.bad)) { DX.note = ''; return dLoad(''); } return dDraw(); }
  DX.text = ''; $('#dtext').value = ''; DayLog.mark();
  DX.note = j.state === 'waiting' ? L3(['Thank you. Your post will appear once it has been read by our team.', 'धन्यवाद। हमारी टीम के पढ़ने के बाद आपका लेख दिखेगा।', 'धन्यवाद. आमच्या टीमने वाचल्यावर तुमचा लेख दिसेल.']) : ''; dLoad('');
}
function dMore(n) {
  const p = DX.d.posts.find(x => x.n === n); if (!p) return;
  const B = (x, t) => `<button class="row" style="width:100%;text-align:left;background:none;border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin-top:6px;cursor:pointer;font-size:13.5px" data-x="${x}">${esc(L3(t))}</button>`;
  const d = dialog(''), b = d.firstElementChild, shut = `<div class="acts"><button class="tbtn" data-x="no">${T('Cancel')}</button></div>`;
  b.innerHTML = p.mine ? `<h3>${esc(L3(['Your post', 'आपका लेख', 'तुमचा लेख']))}</h3>${B('del', ['Delete it', 'इसे हटाएँ', 'हा काढून टाका'])}${shut}`
    : `<h3>${esc(p.name)}</h3>${B('rep', ['Report this post', 'इस लेख की शिकायत करें', 'या लेखाची तक्रार करा'])}${B('blk', ['Block this person: I won\'t see their posts', 'इस व्यक्ति को ब्लॉक करें: इनके लेख मुझे न दिखें', 'या व्यक्तीला ब्लॉक करा: यांचे लेख मला दिसू नयेत'])}${shut}`;
  b.onclick = async e => {
    const x = e.target.closest('button')?.dataset.x; if (!x) return; if (x === 'no') return d.remove();
    if (x === 'rep') { b.innerHTML = `<h3>${esc(L3(['What is wrong with it?', 'इसमें क्या अनुचित है?', 'यात काय चुकीचे आहे?']))}</h3>${B('w:abuse', ['Abuse or threats', 'अपशब्द या धमकी', 'शिवीगाळ किंवा धमकी'])}${B('w:hate', ['Insults a faith, caste or group', 'किसी धर्म, जाति या समूह का अपमान', 'धर्म, जात किंवा समूहाचा अपमान'])}${B('w:sexual', ['Sexual content', 'अश्लील सामग्री', 'अश्लील मजकूर'])}${B('w:child', ['Harm to a child', 'बच्चे को हानि', 'मुलाला इजा'])}${B('w:selling', ['Selling, donations or spam', 'बिक्री, दान की माँग या स्पैम', 'विक्री, देणगी किंवा स्पॅम'])}${B('w:false', ['Made-up verse or false claim', 'गढ़ा हुआ श्लोक या असत्य दावा', 'रचलेला श्लोक किंवा खोटा दावा'])}${B('w:privacy', ["Someone's private details", 'किसी की निजी जानकारी', 'कोणाची खासगी माहिती'])}${B('w:name', ['Bad or fake name', 'अनुचित या नकली नाम', 'अयोग्य किंवा बनावट नाव'])}${B('w:other', ['Something else', 'कुछ और', 'इतर काही'])}${shut}`; return; }
    d.remove(); const r = x === 'del' ? await dCall('delete', { post: n }) : x === 'blk' ? await dCall('block', { post: n }) : await dCall('report', { post: n, why: x.slice(2) });
    toast(r.bad ? L3(D_OFF) : x === 'del' ? L3(['Deleted', 'हटा दिया', 'काढले']) : x === 'blk' ? L3(['Blocked', 'ब्लॉक किया', 'ब्लॉक केले']) : L3(['Thank you. We will look at it.', 'धन्यवाद। हम इसे देखेंगे।', 'धन्यवाद. आम्ही हे पाहू.'])); dLoad(DX.day);
  };
}
function dLeave() {
  const d = dialog(`<h3>${esc(L3(['Leave the discussion?', 'चर्चा छोड़ें?', 'चर्चा सोडायची?']))}</h3><p class="sm" style="line-height:1.6">${esc(L3(['Your name and all your posts will be deleted.', 'आपका नाम और आपके सभी लेख हटा दिए जाएँगे।', 'तुमचे नाव आणि तुमचे सर्व लेख काढले जातील.']))}</p><div class="acts"><button class="tbtn" data-x="no">${T('Cancel')}</button><button class="tbtn" data-x="ok">${esc(L3(['leave and delete', 'छोड़ें और हटाएँ', 'सोडा आणि काढा']))}</button></div>`);
  d.querySelector('[data-x=no]').onclick = () => d.remove();
  d.querySelector('[data-x=ok]').onclick = async () => { d.remove(); const r = await dCall('leave', {}); if (r.bad) return toast(L3(D_OFF)); DX.name = ''; DX.adult = DX.agree = false; dLoad(''); };
}
const rulesCard = () => `<div class="card"><div class="m" style="font-size:10.5px">${esc(L3(['how we talk here', 'यहाँ हम कैसे बोलते हैं', 'इथे आपण कसे बोलतो']))}</div>${RULES_TEXT.map((r, i) => `<div class="row mt8" style="align-items:flex-start;gap:10px"><span class="num soft" style="font-size:17px;width:16px">${i + 1}</span><span class="f1" style="font-size:13.5px;line-height:1.5">${esc(L3(r))}</span></div>`).join('')}<p class="sm soft" style="line-height:1.55;margin:12px 0 0">${esc(L3(RULES_END))}</p></div>`;
const dContact = () => `<p class="note">${esc(L3(['Complaint about a post, or about us? Write to our Grievance Officer: ', 'किसी लेख या हमारे विषय में शिकायत? हमारे शिकायत अधिकारी को लिखें: ', 'एखाद्या लेखाबद्दल किंवा आमच्याबद्दल तक्रार? आमच्या तक्रार अधिकाऱ्यांना लिहा: ']))}<a class="m" href="mailto:selfsutras@gmail.com?subject=Discussion%20complaint">selfsutras@gmail.com</a></p>`;
Screens.discussrules = () => ({ tab: 'today', title: esc(L3(['Discussion rules', 'चर्चा के नियम', 'चर्चेचे नियम'])), html: rulesCard() + dContact() });
Screens.discuss = () => {
  const title = esc(dTitle()), v = verseOfDay(DX.d && DX.d.day ? parseD(DX.d.day) : todayA()), d = DX.d;
  if (!DX.on || DX.err) return { tab: 'today', title, html: `<div class="card center sm" style="padding:26px 18px;line-height:1.6">${esc(L3(D_OFF))}${DX.on ? `<div class="mt12"><button class="pill" onclick="DX.err='';DX.d=null;render()">${esc(L3(['try again', 'फिर प्रयास करें', 'पुन्हा प्रयत्न करा']))}</button></div>` : ''}</div>` };
  if (!d) { dLoad(''); return waiting('today', title); }
  const chips = `<div class="hscroll">${Array.from({ length: 7 }, (_, i) => addD(todayA(), -i)).map((a, i) => `<button class="pill ${dstr(a) === d.day ? 'on' : ''}" onclick="dLoad('${i ? dstr(a) : ''}')">${esc(i ? fmtDate(a, { day: 'numeric', month: 'short' }) : L3(['today', 'आज', 'आज']))}</button>`).join('')}</div>`;
  const note = DX.note ? `<div class="mt12" style="background:var(--take);border-radius:14px;padding:10px 12px;font-size:13px;line-height:1.5" role="status">${esc(DX.note)}</div>` : '';
  const tick = (k, t) => `<label class="row mt12" style="align-items:flex-start;cursor:pointer"><input type="checkbox" ${DX[k] ? 'checked' : ''} onchange="DX.name=$('#dname').value;DX.${k}=this.checked;dDraw()" style="width:20px;height:20px;accent-color:var(--ink);flex:none"><span class="f1" style="font-size:13px;line-height:1.5">${esc(L3(t))}</span></label>`;
  const join = `${rulesCard()}<div class="card"><div style="font-size:15px">${esc(L3(['Join the discussion', 'चर्चा से जुड़ें', 'चर्चेत सामील व्हा']))}</div>
      <input type="text" id="dname" class="mt12" maxlength="20" value="${esc(DX.name)}" placeholder="${esc(L3(['the name people will see', 'जो नाम सबको दिखेगा', 'सर्वांना दिसेल ते नाव']))}">
      ${tick('adult', ['I am 18 or older.', 'मेरी आयु 18 वर्ष या अधिक है।', 'माझे वय 18 वर्षे किंवा अधिक आहे.'])}${tick('agree', ['I accept these rules and the terms of use.', 'मैं ये नियम और उपयोग की शर्तें स्वीकार करता/करती हूँ।', 'मला हे नियम आणि वापराच्या अटी मान्य आहेत.'])}${note}
      <button class="wide solid" ${DX.adult && DX.agree && !DX.busy ? '' : 'disabled style="opacity:.4"'} onclick="dJoin()">${esc(L3(['join', 'जुड़ें', 'सामील व्हा']))}</button>
      <p class="note">${esc(L3(['We keep only this name, a random number made on this device and your posts. Posts are public to everyone here. ', 'हम केवल यह नाम, इस उपकरण पर बनी एक यादृच्छिक संख्या और आपके लेख रखते हैं। लेख यहाँ सबको दिखते हैं। ', 'आम्ही फक्त हे नाव, या उपकरणावर तयार झालेला एक यादृच्छिक क्रमांक आणि तुमचे लेख ठेवतो. लेख इथे सर्वांना दिसतात. ']))}<a href="/terms/" class="m">${esc(L3(['Terms', 'शर्तें', 'अटी']))}</a> · <a href="/privacy/" class="m">${esc(L3(['Privacy', 'गोपनीयता', 'गोपनीयता']))}</a></p></div>`;
  const write = `<div class="card"><textarea id="dtext" maxlength="400" style="min-height:92px" placeholder="${esc(L3(['What does this shloka say to you today?', 'यह श्लोक आज आपसे क्या कहता है?', 'हा श्लोक आज तुम्हाला काय सांगतो?']))}" oninput="DX.text=this.value;$('#dcount').textContent=this.value.length+'/400'">${esc(DX.text)}</textarea>
      <div class="row mt8"><span class="soft f1" style="font-size:11px"><span id="dcount">${DX.text.length}/400</span> · ${esc(L3([`${d.left} left today`, `आज ${d.left} शेष`, `आज ${d.left} बाकी`]))}</span><button class="go" style="border:0;cursor:pointer" ${DX.busy || !d.left ? 'disabled style="opacity:.4"' : ''} onclick="dPost()">${esc(DX.busy ? '…' : L3(['post', 'लिखें', 'पाठवा']))}</button></div>${note}
      ${d.first ? `<p class="note">${esc(L3(['Your first three posts are read by our team before others see them.', 'आपके पहले तीन लेख औरों को दिखने से पहले हमारी टीम पढ़ती है।', 'तुमचे पहिले तीन लेख इतरांना दिसण्याआधी आमची टीम वाचते.']))}</p>` : ''}</div>`;
  const stop = t => `<div class="card" style="font-size:13.5px;line-height:1.6">${esc(L3(t))} <a class="m" href="#/discussrules">${esc(L3(['See the rules', 'नियम देखें', 'नियम पाहा']))}</a></div>`;
  const top = DX.crisis ? `<div class="mt12">${crisisCard()}</div><p class="sm soft center" style="line-height:1.55">${esc(L3(['Your words have not been posted or saved.', 'आपके शब्द न प्रकाशित हुए हैं, न सहेजे गए हैं।', 'तुमचे शब्द प्रसिद्ध केलेले नाहीत किंवा जतन केलेले नाहीत.']))} <button class="tbtn m" style="padding:4px" onclick="DX.crisis=false;DX.text='';$('#dtext')&&($('#dtext').value='');render()">${esc(L3(['back to the discussion', 'चर्चा पर लौटें', 'चर्चेकडे परत']))}</button></p>`
    : !d.today ? '' : d.state === 'new' ? join : d.state === 'in' ? write
    : d.state === 'muted' ? stop([`A post of yours broke the rules, so you can write again after ${d.until}. You can still read.`, `आपका एक लेख नियमों के विरुद्ध था, इसलिए आप ${d.until} के बाद फिर लिख सकते हैं। पढ़ना जारी रख सकते हैं।`, `तुमचा एक लेख नियमांविरुद्ध होता, म्हणून तुम्ही ${d.until} नंतर पुन्हा लिहू शकता. वाचन सुरू ठेवू शकता.`])
    : stop(['You can no longer write here because the rules were broken. If you think this is a mistake, write to selfsutras@gmail.com.', 'नियम टूटने के कारण आप यहाँ अब नहीं लिख सकते। यदि यह भूल है तो selfsutras@gmail.com पर लिखें।', 'नियम मोडल्यामुळे तुम्ही इथे आता लिहू शकत नाही. ही चूक वाटल्यास selfsutras@gmail.com वर लिहा.']);
  const ago = s => { const m = Math.max(0, Math.round((Date.now() / 1000 - s) / 60)); return m < 1 ? L3(['now', 'अभी', 'आत्ता']) : m < 60 ? L3([`${m} min`, `${m} मिनट`, `${m} मिनिटे`]) : clockMs(s * 1000); };
  const list = d.posts.map(p => `<div class="card" style="padding:12px 16px;margin-top:10px"><div class="row" style="gap:8px"><span class="f1" style="font-size:12.5px"><span class="m">${esc(p.name)}</span> <span class="soft" style="font-size:10.5px">${p.mine ? esc(L3(['(you) ', '(आप) ', '(तुम्ही) '])) : ''}· ${esc(ago(p.at))}</span></span><button class="iconbtn" style="width:32px;height:28px" onclick="dMore(${p.n})" aria-label="${esc(L3(['Report, block or delete', 'शिकायत, ब्लॉक या हटाएँ', 'तक्रार, ब्लॉक किंवा काढा']))}"><svg viewBox="0 0 24 24" style="width:18px;height:18px"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg></button></div>
      <div style="font-size:14px;line-height:1.55;white-space:pre-line">${esc(p.text)}</div>${p.waiting ? `<div class="soft mt8" style="font-size:11px">${esc(L3(['Waiting to be read by our team. Only you can see this.', 'हमारी टीम के पढ़ने की प्रतीक्षा में। अभी केवल आपको दिखता है।', 'आमची टीम वाचण्याची प्रतीक्षा. सध्या फक्त तुम्हाला दिसते.']))}</div>` : ''}</div>`).join('');
  return { tab: 'today', title, actions: `<button class="pill" style="font-size:11px" onclick="go('#/discussrules')">${esc(L3(['rules', 'नियम', 'नियम']))}</button>`, html: `${chips}
    <div class="card" style="cursor:pointer" onclick="openVerse('${v.key}')"><div class="m" style="font-size:10.5px">${esc(gitaRef(v.key))}</div><div class="sa center mt8" style="font-size:17px;line-height:1.6;color:var(--sa)">${nl(v.sa)}</div><div class="center mt8" style="font-size:14px;line-height:1.55">${esc(meaning(v))}</div></div>
    ${d.today && d.warned && d.state === 'in' ? stop(['One of your posts was removed because it broke a rule. This is a warning.', 'आपका एक लेख नियम तोड़ने के कारण हटाया गया। यह चेतावनी है।', 'तुमचा एक लेख नियम मोडल्यामुळे काढला गेला. हा इशारा आहे.']) : ''}${top}
    ${list || (d.state === 'new' && d.today ? '' : `<p class="center soft sm" style="padding:22px">${esc(d.today ? L3(['No one has written yet. Begin with one line.', 'अभी किसी ने नहीं लिखा। एक पंक्ति से आरंभ करें।', 'अजून कोणी लिहिले नाही. एका ओळीने सुरुवात करा.']) : L3(['No one wrote on this day.', 'इस दिन किसी ने नहीं लिखा।', 'या दिवशी कोणी लिहिले नाही.']))}</p>`)}
    ${d.state !== 'new' ? `<div class="center mt12"><button class="tbtn soft" style="font-size:11px" onclick="dLeave()">${esc(L3(['leave and delete my posts', 'छोड़ें और मेरे लेख हटाएँ', 'सोडा आणि माझे लेख काढा']))}</button></div>` : ''}${dContact()}`,
    mount() { const t = setInterval(() => { if (!document.hidden && document.activeElement !== $('#dtext') && !document.querySelector('.dlg')) dLoad(DX.day); }, 60000); onLeave(() => clearInterval(t)); } };
};
