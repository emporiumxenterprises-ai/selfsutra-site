// Kaal: the traditional units of time, from a blink (nimesha) to a day of Brahma (kalpa).
'use strict';
const KAAL = [
  { n: ['nimesha', 'निमेष'], big: ['one blink', 'एक पलक'], t: ['About a fifth of a second. 15 nimesha make a kashtha, 30 kashtha a kala, and 30 kala a muhurta.', 'लगभग एक सेकंड का पाँचवाँ भाग। 15 निमेष की काष्ठा, 30 काष्ठा की कला, 30 कला का मुहूर्त।'] },
  { n: ['muhurta', 'मुहूर्त'], big: ['48 minutes', '48 मिनट'], t: ['Thirty muhurtas make one day and night.', 'तीस मुहूर्त का एक दिन-रात।'] },
  { n: ['day', 'अहोरात्र'], big: ['30 muhurtas', '30 मुहूर्त'], t: ['One sunrise to the next.', 'एक सूर्योदय से अगले सूर्योदय तक।'] },
  { n: ['year', 'वर्ष'], big: ['12 months', '12 मास'], t: ['One human year is a single day and night of the gods.', 'मनुष्यों का एक वर्ष देवताओं का एक दिन-रात है।'] },
  { n: ['four yugas', 'चतुर्युग'], big: ['4,320,000 years', '43,20,000 वर्ष'], t: ['Satya, Treta, Dvapara and Kali, one full round.', 'सत्य, त्रेता, द्वापर और कलि, एक पूरा चक्र।'] },
  { n: ['kalpa', 'कल्प'], big: ['4,320,000,000 years', '4,32,00,00,000 वर्ष'], t: ['A thousand rounds of the four yugas, a single day of Brahma.', 'एक हज़ार चतुर्युग, ब्रह्मा का एक दिन।'] },
];
let kaalAt = 5;
function pickKaal(i) { const x = $('#kaalpills') ? $('#kaalpills').scrollLeft : 0; kaalAt = i; render(); $('#kaalpills').scrollLeft = x; }
Screens.kaal = () => {
  const k = KAAL[kaalAt], v = find('7.44'), sd = Astro.sunDay(todayA()), mu = Math.floor(floorMod(minsNow() - sd.rise, 1440) / 48) + 1;
  const ang = [-1.2, .75, 2.5, -2.45, -.75, 1.75], rr = [26, 48, 70, 92, 114, 136], dash = ['1 5', '2 4', 'none', 'none', '6 4', 'none'];
  // 30 beads round the edge are the day's 30 muhurtas; the filled ones have passed since sunrise
  const beads = Array.from({ length: 30 }, (_, i) => { const a = (i + .5) * Math.PI / 15 - Math.PI / 2, on = i + 1 === mu;
    return `<circle cx="${(164 * Math.cos(a)).toFixed(1)}" cy="${(164 * Math.sin(a)).toFixed(1)}" r="${on ? 7 : 4}" fill="${on ? 'var(--m)' : i + 1 < mu ? 'var(--ink)' : 'var(--cd)'}" stroke="${on ? 'var(--m)' : 'var(--soft)'}" stroke-width="1.2"/>`; }).join('');
  const rings = KAAL.map((u, i) => { const x = rr[i] * Math.cos(ang[i]), y = rr[i] * Math.sin(ang[i]), on = i === kaalAt, left = i === 4;
    return `<g style="cursor:pointer" onclick="pickKaal(${i})"><circle r="${rr[i]}" fill="transparent"/><circle r="${rr[i]}" fill="none" stroke="${on ? 'var(--m)' : 'var(--soft)'}" stroke-opacity="${on ? 1 : .6}" stroke-width="${on ? 2.5 : 1}" stroke-dasharray="${on ? 'none' : dash[i]}"/><circle cx="${x}" cy="${y}" r="${3.5 + i * .5}" fill="${on ? 'var(--m)' : 'var(--ink)'}"/><text x="${left ? x - 9 : x + 9}" y="${i === 5 ? y - 9 : y + 4}" text-anchor="${left ? 'end' : 'start'}" font-size="10" fill="var(--ink)">${esc(L3(u.n))}</text></g>`; }).reverse().join('');
  return { tab: 'kaal', noBack: true, title: esc(L3(['Kaal', 'काल'])) , html: `
    <div class="dk" style="margin-top:0;padding:18px 14px">
      <div class="center" style="font-size:22px">${esc(L3(['Mahakala', 'महाकाल']))}</div>
      <div class="center soft sm">${esc(L3(['Shiva as Time, from a blink to a day of Brahma', 'काल-रूप शिव, निमेष से ब्रह्मा के एक दिन तक']))}</div>
      <svg viewBox="-176 -176 352 352" style="display:block;width:100%;max-width:400px;margin:14px auto 0" role="img" aria-label="${esc(L3(['Rings of time', 'काल के वृत्त']))}">${beads}${rings}<circle r="5" fill="var(--ink)"/></svg>
      <div class="center s soft mt8">${esc(L3([`Now: muhurta ${mu} of 30, counted from sunrise`, `अभी: सूर्योदय से ${mu}वाँ मुहूर्त, 30 में से`]))}</div>
    </div>
    <div class="hscroll mt12" id="kaalpills">${KAAL.map((u, i) => `<button class="pill ${i === kaalAt ? 'on' : ''}" onclick="pickKaal(${i})">${esc(L3(u.n))}</button>`).join('')}</div>
    <div class="card center" style="padding:18px"><div class="soft s">${esc(L3(k.n))}</div><div class="num" style="font-size:30px;margin-top:6px">${esc(L3(k.big))}</div>
      <div class="sm mt8" style="line-height:1.6">${esc(L3(k.t))}</div></div>
    ${v ? `<div class="hero" onclick="openVerse('${v.key}')" style="cursor:pointer"><div class="soft" style="font-size:11px"><span class="m">✦</span> ${esc(L3(['Ribhu on time', 'काल पर ऋभु']))}</div>
      <div class="num" style="font-size:46px;margin-top:4px">${T(v.ref)}</div><div class="sa center mt8" style="font-size:18px;line-height:1.6;color:var(--sa)">${nl(tr(v.sa))}</div>
      <div class="num center mt12" style="font-size:19px;line-height:1.35">“${esc(meaning(v))}”</div></div>` : ''}
    <p class="note center">${esc(L3(['These units follow the traditional Purana reckoning. They are scripture, not modern astronomy.', 'ये इकाइयाँ पुराणों की परम्परागत गणना के अनुसार हैं, आधुनिक खगोल-विज्ञान नहीं।']))}</p>` };
};
