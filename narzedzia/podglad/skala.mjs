/** Karta postaci w wielu szerokościach: node podglad/skala.mjs [katalog na zrzuty] [szerokości po przecinku] [filtr postaci]
 *  Szuka tekstów poza kartą, napisów nachodzących na siebie, przeciętych słów i pól, w których nie widać całej wartości. */
import{createRequire}from'node:module';import fs from'node:fs';import{start}from'./serwer.mjs';
const{chromium}=createRequire(import.meta.url)('playwright');
const[,,kat='',szer='',filtr='']=process.argv,SZER=szer?szer.split(',').map(Number):[360,420,480,560,600,680,760,840,900,980,1060,1160,1320,1500];if(kat)fs.mkdirSync(kat,{recursive:true});
const kontrola=()=>{
  const w=[],app=document.querySelector('.application'),wc=app.querySelector('.window-content'),r=wc.getBoundingClientRect(),krotko=t=>t.trim().replace(/\s+/g,' ').slice(0,34),napisy=[];
  if(wc.scrollWidth>wc.clientWidth+1)w.push('karta przewija się w bok o '+(wc.scrollWidth-wc.clientWidth));
  for(const e of wc.querySelectorAll('input:not([type=checkbox],[type=hidden]),select')){if(!e.checkVisibility({visibilityProperty:true}))continue;
    if(e.tagName==='INPUT'&&e.scrollWidth>e.clientWidth+2&&!(e.name==='name'&&r.width<390))w.push(`pole ucina „${e.value.slice(0,34)}” ${e.name}`);const b=e.getBoundingClientRect();if(b.right>r.right+1||b.left<r.left-1)w.push('pole poza kartą '+e.name);napisy.push({e,t:e.value||e.name,b:[b]});}
  const g=document.createTreeWalker(wc,NodeFilter.SHOW_TEXT);
  for(let n;n=g.nextNode();){if(!n.data.trim()||!n.parentElement.checkVisibility({visibilityProperty:true})||n.parentElement.closest('select,option,textarea,.gahla-stat-test'))continue;
    const z=document.createRange();z.selectNodeContents(n);let b=[...z.getClientRects()].filter(x=>x.width>1);const okno=n.parentElement.closest('.gahla-xp-table-scroll')?.getBoundingClientRect();if(okno)b=b.filter(x=>x.top>=okno.top&&x.bottom<=okno.bottom&&x.right<=okno.right+1);if(!b.length)continue;
    for(let p=n.parentElement;p&&p!==wc;p=p.parentElement){const c=getComputedStyle(p),k=p.getBoundingClientRect();if(['hidden','clip'].includes(c.overflowX)&&b.some(x=>x.right>k.right+1))w.push('ucięte „'+krotko(n.data)+'”');}
    if(b.some(x=>x.right>r.right-2||x.left<r.left+2))w.push('poza kartą „'+krotko(n.data)+'”');
    for(const m of n.data.matchAll(/[\p{L}\d]{3,}/gu)){z.setStart(n,m.index);z.setEnd(n,m.index+m[0].length);const k=[...z.getClientRects()].filter(x=>x.width>1);if(k.length>1&&k[1].top>k[0].top+4)w.push('złamane słowo „'+m[0]+'”');}
    napisy.push({e:n.parentElement,t:n.data,b});}
  for(let i=0;i<napisy.length;i++)for(let j=i+1;j<napisy.length;j++){const A=napisy[i],B=napisy[j];if(A.e.closest('.gahla-gora')!==B.e.closest('.gahla-gora'))continue;
    for(const a of A.b)for(const b of B.b){const x=Math.min(a.right,b.right)-Math.max(a.left,b.left),wys=Math.min(a.height,b.height),y=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);if(x>2&&y>wys*.42)w.push(`nachodzą „${krotko(A.t)}” i „${krotko(B.t)}”`);}}
  return[...new Set(w)];};
const s=await start(0),port=s.address().port,b=await chromium.launch(),POSTACIE=['wojownik','proba','mag','probaWrog'].filter(p=>new RegExp(filtr).test(p));let zle=0,ile=0;const suma=new Map();
await Promise.all(POSTACIE.flatMap(p=>[0,1].map(async cz=>{
  const k=await b.newContext({viewport:{width:1600,height:1000}});await k.route(u=>u.hostname!=='localhost',r=>r.abort());const st=await k.newPage();await st.goto(`http://localhost:${port}/?okno=karta&postac=${p}`);await st.waitForSelector('body[data-gotowe]');await st.evaluate(()=>document.fonts.ready);
  for(const w of SZER.filter((_,i)=>i%2===cz)){await st.setViewportSize({width:Math.max(w,360),height:1000});await st.evaluate(w=>{const a=document.querySelector('.application');a.style.width=w+'px';a.style.left='0';a.style.top='0';a.style.height='980px';},w);
    for(const t of await st.$$eval('[data-gahla-tab]',l=>l.map(e=>e.dataset.gahlaTab))){await st.evaluate(t=>{document.querySelector(`[data-gahla-tab="${t}"]`).click();document.querySelector('.window-content').scrollTop=0;},t);await st.waitForTimeout(30);ile++;
      const bl=await st.evaluate(kontrola);if(bl.length)zle++;for(const x of bl){const n=`${p} ${t}: ${x}`;suma.set(n,[...(suma.get(n)||[]),w]);}
      if(kat&&['character','combat','npcEdit','equipment','development'].includes(t))await st.screenshot({path:`${kat}/${p}-${t}-${w}.png`});}}
  await k.close();})));
await b.close();s.close();for(const[n,l]of suma)console.log('✗',n,'przy',l.sort((a,b)=>a-b).join(', '));console.log(`${ile} układów, z błędami: ${zle}`);process.exitCode=zle?1:0;
