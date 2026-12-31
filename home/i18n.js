// Page language (English, Hindi, Marathi). The choice itself lives in home.js (lg, setLang); this swaps the page's text.
// Words are in page-lang.json, keyed by the English text; text with numbers in it is handled by the rules in PT.
const I18N=(()=>{
const GM={hi:'जनवरी फरवरी मार्च अप्रैल मई जून जुलाई अगस्त सितंबर अक्टूबर नवंबर दिसंबर'.split(' '),mr:'जानेवारी फेब्रुवारी मार्च एप्रिल मे जून जुलै ऑगस्ट सप्टेंबर ऑक्टोबर नोव्हेंबर डिसेंबर'.split(' ')},ME='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '),DE='Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' ');
const SD={hi:'रवि सोम मंगल बुध गुरु शुक्र शनि'.split(' '),mr:'रवि सोम मंगळ बुध गुरू शुक्र शनि'.split(' ')},WD={hi:SD.hi.map(d=>d+'वार'),mr:SD.mr.map(d=>d+'वार')};
const PD={hi:[[4,'रात'],[12,'प्रातः'],[16,'दोपहर'],[20,'सायं'],[24,'रात']],mr:[[4,'रात्री'],[12,'सकाळी'],[17,'दुपारी'],[20,'संध्याकाळी'],[24,'रात्री']]};
const mon=(m,l)=>GM[l][ME.findIndex(x=>m.startsWith(x))],date=(s,l)=>s.replace(/(\d+) ([A-Z][a-z]+)/,(_,d,m)=>d+' '+mon(m,l)),time=(s,l)=>s.replace(/(\d+):(\d+)\s*([ap])m/gi,(_,h,m,p)=>PD[l].find(x=>h%12+(/p/i.test(p)?12:0)<x[0])[1]+' '+h+':'+m);
let D={},on='en';const t=(s,l)=>D[l]&&D[l][s];const pick=(l,h,m)=>l==='hi'?h:m;
const PT=[[/^(Verse of the day, )?Bhagavad Gita (\d+\.\d+)$/,(l,m)=>(m[1]?pick(l,'आज का श्लोक, ','आजचा श्लोक, '):'')+'भगवद् गीता '+m[2]],
[/^in (\d+) days$/,(l,m)=>m[1]+pick(l,' दिन में',' दिवसांत')],[/^Until sunrise on (.+)$/,(l,m)=>(t(m[1],l)||m[1])+pick(l,' के सूर्योदय तक','च्या सूर्योदयापर्यंत')],
[new RegExp('^('+DE.join('|')+') · (.+)$'),(l,m)=>WD[l][DE.indexOf(m[1])]+' · '+(t(m[2],l)||m[2])],
[/^(\d+) malas? complete today$/,(l,m)=>pick(l,'आज '+m[1]+' माला पूर्ण','आज '+m[1]+' माळ पूर्ण')],
[/^Count one bead\. (\d+) of 108, (\d+) malas complete today$/,(l,m)=>pick(l,`एक मनका गिनें। 108 में से ${m[1]}, आज ${m[2]} माला पूर्ण`,`एक मणी मोजा. 108 पैकी ${m[1]}, आज ${m[2]} माळ पूर्ण`)],
[/^Shloka (\d+) of (\d+)$/,(l,m)=>pick(l,`${m[2]} में से श्लोक ${m[1]}`,`${m[2]} पैकी श्लोक ${m[1]}`)],
[new RegExp('^('+ME.join('|')+')$'),(l,m)=>mon(m[1],l)],[/^(\d+ [A-Z][a-z]{2}, )?\d+:\d+\s*[ap]m( to \d+:\d+\s*[ap]m)?$/i,(l,m)=>time(date(m[0],l),l).replace(' to ',pick(l,' से ',' ते '))]];
const tx=(s,l)=>{const k=s.trim();if(!k||!/[A-Za-z]/.test(k))return null;let r=t(k,l);if(!r)for(const [q,f] of PT){const m=k.match(q);if(m){r=f(l,m);break}}return r?s.replace(k,()=>r):null};
const own='script,style,#hcg,#hcc,#hct,#hcs,#ln,#lg',mem=new Map();
const text=n=>{const p=n.parentElement;if(!p||p.closest(own))return;let o=mem.get(n);if(!o||n.data!==o.out)o={en:n.data,out:n.data};const v=on==='en'?o.en:tx(o.en,on)||o.en;o.out=v;if(v!==o.en||mem.has(n))mem.set(n,o);if(n.data!==v)n.data=v};
const at=new WeakMap(),attr=e=>{if(e.closest('#hcg'))return;const c=e.getAttribute('aria-label');if(c==null)return;let o=at.get(e);if(!o||c!==o.out)o={en:c,out:c};const v=on==='en'?o.en:tx(o.en,on)||o.en;o.out=v;at.set(e,o);if(c!==v)e.setAttribute('aria-label',v)};
const walk=r=>{if(r.nodeType===3)return text(r);if(r.nodeType!==1||r.closest(own))return;const w=document.createTreeWalker(r,4),a=[];while(w.nextNode())a.push(w.currentNode);a.forEach(text);if(r.hasAttribute('aria-label'))attr(r);r.querySelectorAll('[aria-label]').forEach(attr)};
const sum=document.querySelector('#ln summary'),menu=document.querySelector('#ln'),SM={en:'<span>English</span><span>EN</span>',hi:'<span lang="hi">हिंदी</span>',mr:'<span lang="hi">मराठी</span>'};
const apply=()=>{document.documentElement.lang=on;document.body.lang=on==='mr'?'hi':on;/* see put() in home.js */document.documentElement.classList.toggle('deva',on!=='en');sum.innerHTML=SM[on];menu.querySelectorAll('button').forEach(b=>{b.setAttribute('aria-pressed',b.dataset.l===on)});for(const n of mem.keys())if(!n.isConnected)mem.delete(n);walk(document.body)};
let got;const load=()=>got||(got=fetch('/home/page-lang.json?v=10').then(r=>{if(!r.ok)throw 0;return r.json()}).then(j=>{D=j}).catch(e=>{got=null;throw e}));
const say=async()=>{const l=lg;if(l!=='en')try{await load()}catch{return}if(l===lg&&l!==on){on=l;apply()}};
new MutationObserver(q=>{if(on==='en')return;for(const m of q){if(m.type==='characterData')text(m.target);else if(m.type==='attributes')attr(m.target);else m.addedNodes.forEach(walk)}}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label']});
menu.querySelectorAll('button').forEach(b=>b.onclick=()=>{menu.open=false;sum.focus();setLang(b.dataset.l)});
document.addEventListener('click',e=>{if(!menu.contains(e.target))menu.open=false});document.addEventListener('keydown',e=>{if(e.key==='Escape')menu.open=false});
document.addEventListener('lang',say);if(lg!=='en')say();
return{GM,SD,WD,time,date,t,load}})();

// The "Read all 18 chapters" link opens the Gita pages in the chosen language
(()=>{const f=()=>document.querySelectorAll('a[href$="/bhagavad-gita/"]').forEach(a=>a.setAttribute('href',(lg==='en'?'':'/'+lg)+'/bhagavad-gita/'));f();document.addEventListener('lang',f)})();
