const H=document.documentElement;document.getElementById('tg').onclick=()=>{const d=H.classList.toggle('dark');try{localStorage.setItem('ss.dark',d)}catch{}};
const L=document.querySelectorAll('.lg button'),set=l=>{document.body.classList.remove('only-hi','only-en');if(l!=='all')document.body.classList.add('only-'+l);L.forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===l))};
L.forEach(b=>b.onclick=()=>{set(b.dataset.l);try{localStorage.setItem('ss.readlang',b.dataset.l)}catch{}});
if(L.length){let l='all';try{l=localStorage.getItem('ss.readlang')||l}catch{}set(l)}
