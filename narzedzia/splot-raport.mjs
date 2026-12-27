#!/usr/bin/env node
/** Tabele z badania „splot”: node symulacje.mjs splot, potem node splot-raport.mjs. Różnice liczone parami, na tych samych ziarnach; błąd to 1,96 odchylenia średniej. */
import{readFile}from'node:fs/promises';
const W=JSON.parse(await readFile(new URL('../docs/symulacje/wyniki/splot.json',import.meta.url),'utf8')),K=Object.keys(W),kto=[...new Set(K.map(k=>k.split('|')[0]))],l=(x,m=1)=>x.toFixed(m).replace('.',',').replace('-','−'),zn=(x,m)=>(x>0?'+':'')+l(x,m);
const zb=(p,w,poz)=>K.filter(k=>{const x=k.split('|');return x[0]===p&&x[1]===w&&(!poz||x[2]===poz);}),sr=v=>v.reduce((a,b)=>a+b,0)/v.length;
const wygr=(p,w,poz)=>sr(zb(p,w,poz).flatMap(k=>W[k].zapis.map(z=>100*z[0]))),rundy=(p,w,poz)=>sr(zb(p,w,poz).flatMap(k=>W[k].zapis.map(z=>z[1])));
const roz=(p,a,b,nr,m,poz)=>{const d=zb(p,a,poz).flatMap(k=>{const q=k.split('|');q[1]=b;return W[k].zapis.map((z,i)=>m*(z[nr]-W[q.join('|')].zapis[i][nr]));}),s=sr(d);return`${zn(s)} ± ${l(1.96*Math.sqrt(sr(d.map(x=>(x-s)**2))/(d.length-1)))}`;};
const uzyc=(p,w,poz)=>sr(zb(p,w,poz).map(k=>W[k].staty.mm[0])),wszedl=(p,w,poz)=>{const s=n=>zb(p,w,poz).reduce((x,k)=>x+W[k].staty[n][0],0);return 100*s('mmWszedl')/s('mm');};
// Sama magia: Magiczny Manewr wobec tego samego Manewru bez czaru (M). „Bez” to postać bez Magicznego Manewru, z innym zestawem zwykłych Manewrów.
const nagl='| Postać | Poziom | Zwykłe Manewry | Ten sam Manewr bez czaru | 1/2/4/6 | 1/2/3/4 | Sam czar przy 1/2/4/6 | Sam czar przy 1/2/3/4 | Użyć na walkę |\n|---|---:|---:|---:|---:|---:|---:|---:|---:|';
for(const[tytul,x]of[['Bot sam wybiera, kiedy użyć',''],['Bot używa zawsze, gdy może','+']]){console.log(`\n### ${tytul}\n\n${nagl}`);
  for(const p of kto)for(const poz of['5','8','11','']){const e=zb(p,'E'+x,poz).length;console.log(`| ${p} | ${poz||'**razem**'} | ${l(wygr(p,'bez',poz))}% | ${l(wygr(p,'M'+x,poz))}% | ${l(wygr(p,'D'+x,poz))}% | ${e?l(wygr(p,'E'+x,poz))+'%':'to samo'} | ${roz(p,'D'+x,'M'+x,0,100,poz)} | ${e?roz(p,'E'+x,'M'+x,0,100,poz):'to samo'} | ${l(uzyc(p,'D'+x,poz))} |`);}}
console.log('\n### Długość walki i trafienia\n\n| Postać | Rundy, ten sam Manewr bez czaru | Czar, bot wybiera sam | Czar, bot używa zawsze | Cios i czar wchodzą razem |\n|---|---:|---:|---:|---:|');
for(const p of kto)console.log(`| ${p} | ${l(rundy(p,'M'))} | ${roz(p,'D','M',1,1)} | ${roz(p,'D+','M+',1,1)} | ${l(wszedl(p,'D+'))}% |`);
