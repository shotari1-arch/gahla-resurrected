#!/usr/bin/env node
/**
 * Badania balansu na prawdziwym kodzie systemu.
 *   node symulacje.mjs [klasy|rozwoj|sila|sciezki|talenty|przeciwnicy|trudnosc|wszystko] [--walk=N] [--procesy=4] [--filtr=wyrażenie]
 * --filtr liczy tylko pasujące próby i dopisuje je do istniejącego pliku wyników.
 * Wyniki surowe trafiają do docs/symulacje/wyniki/, tabele składa z nich raport.mjs.
 */
import{fork}from'node:child_process';import{fileURLToPath}from'node:url';import{mkdir,readFile,writeFile}from'node:fs/promises';import os from'node:os';
const tu=fileURLToPath(import.meta.url),wyniki=fileURLToPath(new URL('../docs/symulacje/wyniki/',import.meta.url));
if(process.argv[2]==='--robotnik'){
  const{wykonaj}=await import('./silnik/badania.mjs');
  process.on('message',async z=>{const t=Date.now();try{process.send({id:z.id,wynik:{...await wykonaj(z),ms:Date.now()-t}});}catch(e){process.send({id:z.id,wynik:{blad:e.message}});}});process.send({gotowy:true});
}else{
  const op=k=>process.argv.find(a=>a.startsWith(`--${k}=`))?.split('=')[1],co=process.argv.slice(2).filter(a=>!a.startsWith('--')),n=op('walk')?Number(op('walk')):undefined,ile=Number(op('procesy')??Math.min(4,os.availableParallelism()));
  const{BADANIA}=await import('./silnik/badania.mjs');
  const lista=!co.length||co[0]==='wszystko'?Object.keys(BADANIA).filter(b=>!['magiczne','splot'].includes(b)):co;for(const b of lista)if(!BADANIA[b]){console.error(`Nie ma badania „${b}”. Dostępne: ${Object.keys(BADANIA).join(', ')}, wszystko.`);process.exit(1);}await mkdir(wyniki,{recursive:true});
  const dzieci=Array.from({length:ile},()=>fork(tu,['--robotnik'],{stdio:['ignore','ignore','inherit','ipc']}));await Promise.all(dzieci.map(d=>new Promise(r=>d.once('message',r))));
  // Długie serie dzielimy na kawałki po 20 walk, żeby żaden proces nie kończył sam.
  const licz=zad=>!zad.length?Promise.resolve([]):new Promise(ok=>{const kaw=zad.flatMap((z,nr)=>{const l=[];for(let o=0;o<z.walk;o+=20)l.push({...z,id:nr+':'+o,od:(z.od??1)+o,walk:Math.min(20,z.walk-o)});return l;}),w=new Map(),kolej=[...kaw];let zostalo=kaw.length;
    const daj=d=>{const z=kolej.shift();if(z)d.send(z);};for(const d of dzieci){d.removeAllListeners('message');d.on('message',m=>{w.set(m.id,m.wynik);if(!--zostalo)ok(zad.map((z,nr)=>scal(z,kaw.filter(k=>k.id.startsWith(nr+':')).map(k=>w.get(k.id)))));else daj(d);});daj(d);}});
  const dodaj=(a,b)=>{for(const[k,v]of Object.entries(b??{}))a[k]=(a[k]??0)+v;return a;};
  function scal(z,l){const zly=l.find(x=>x.blad);if(zly)return{id:z.id,blad:zly.blad};const s={};let n=0;for(const x of l){const w=x.zapis.length;for(const[k,v]of Object.entries(x.staty))s[k]=v.map((y,i)=>((s[k]?.[i]??0)*n+y*w)/(n+w));n+=w;}
    for(const k in s)s[k]=s[k].map(v=>+v.toFixed(3));return{id:z.id,zapis:l.flatMap(x=>x.zapis),staty:s,opis:l[0].opis,stosunek:l[0].stosunek,bledy:l.reduce((a,x)=>dodaj(a,x.bledy),{}),ostrz:l.reduce((a,x)=>dodaj(a,x.ostrz),{})};}
  for(const b of lista){const t=Date.now();let w;
    if(b==='talenty'){ // najpierw przesiew: talent, który nie zmienia ani jednej walki, nie potrzebuje dalszych prób
      const p=await licz(BADANIA.talenty(n,'przesiew')),bazy=new Map(p.filter(x=>x.id.startsWith('baza|')).map(x=>[x.id.slice(5),x])),zywe=new Set();
      for(const x of p){if(x.id.startsWith('baza|')||x.blad)continue;const[nz,,k,z]=x.id.split('|');if(JSON.stringify(x.zapis)!==JSON.stringify(bazy.get(k+'|'+z)?.zapis))zywe.add(nz);}
      const d=await licz(BADANIA.talenty(n,'pelne',[...zywe]));w=p.map(x=>{const y=d.find(q=>q.id===x.id);return y&&!y.blad&&!x.blad?{...x,zapis:[...x.zapis,...y.zapis],staty:y.staty,bledy:dodaj({...x.bledy},y.bledy),ostrz:dodaj({...x.ostrz},y.ostrz)}:x;});
    }else w=await licz(BADANIA[b](n).filter(z=>!op('filtr')||new RegExp(op('filtr')).test(z.id)));
    const stare=op('filtr')?JSON.parse(await readFile(wyniki+b+'.json','utf8').catch(()=>'{}')):{},razem={...stare,...Object.fromEntries(w.map(({id,...x})=>[id,x]))};
    await writeFile(wyniki+b+'.json','{\n'+Object.entries(razem).map(([id,x])=>JSON.stringify(id)+':'+JSON.stringify(x)).join(',\n')+'\n}\n');
    const walk=w.reduce((s,x)=>s+(x.zapis?.length??0),0),zle=w.filter(x=>x.blad||Object.keys(x.bledy??{}).length);console.log(`${b}: ${w.length} prób, ${walk} walk, ${((Date.now()-t)/1000).toFixed(0)} s, z błędem: ${zle.length}`);for(const x of zle.slice(0,12))console.log('  ',x.id,x.blad??JSON.stringify(x.bledy).slice(0,200));}
  for(const d of dzieci)d.disconnect();
}
