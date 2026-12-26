#!/usr/bin/env node
/**
 * Zapis rzutów z walk botów: próg, tryb rzutu, obrona, pula obrażeń i Rany. node prawdopodobienstwo/zbierz.mjs [--procesy=4] [--walk=20]
 * Policz.py porównuje te rzuty z dokładnym rozkładem. Zestaw „te same” ma ziarna z symulacje.mjs, wspólne dla wszystkich prób.
 * W zestawie „osobne” każda próba ma własne ziarna, więc rzuty są od siebie niezależne.
 */
import{fork}from'node:child_process';import{fileURLToPath}from'node:url';import{writeFile}from'node:fs/promises';
const tu=fileURLToPath(import.meta.url),op=(k,d)=>Number(process.argv.find(a=>a.startsWith(`--${k}=`))?.split('=')[1]??d);
if(process.argv[2]==='--robotnik'){
  const F=await import('../silnik/wezel.mjs'),{wykonaj}=await import('../silnik/badania.mjs'),NS='gahla-resurrected',M='../../gahla-resurrected/module/';
  const[{effectiveThresholds},{computeIgnoreLowAtLocation}]=await Promise.all(['canonical-rules','armor-rules'].map(n=>import(M+n+'.mjs')));
  let z=null;
  F.Hooks.on('createChatMessage',async m=>{
    const a=m.flags?.[NS]?.attack,t=String(m._source.content??'');if(!z)return;
    if(/gahla-parry-card/.test(t)){const p=t.match(/Próg<\/small><b>(-?\d+)/),w=!/NIEUDANE/.test(t);z.parowania.push({p:Number(p[1]),s:+w});return;}
    if(!a)return;
    const d=a.declaredDefense??{},nap=await fromUuid(a.attacker),mm=a.maneuver?(await fromUuid(a.maneuver))?.flags?.[NS]?.badanieMM:null;
    z.ataki.push({p:a.targetNumber,t:/Ułatwienie: z/.test(t)?1:/Utrudnienie: z/.test(t)?-1:0,r:a.rawRoll,e:a.effectiveRoll,s:+a.success,b:+a.bonus,k:+a.critical,lok:a.location,stop:+a.stopped,ob:d.kind??'',unik:Number(d.defenseBonus||0),sp:a.special?.name??'',wsp:+Boolean(a.sharedFrom&&!a.ownRoll),bohater:+(nap?.type==='character'),
      um:mm?.wspolny&&mm.kosci&&!a.ownRoll?mm.prog:null,zr:d.sweepTest?d.sweepTest.target:null,zrs:d.sweepTest?+d.sweepTest.success:null});
  });
  const klasa=globalThis.Actor??null,proto=(klasa?.implementation??CONFIG.Actor?.documentClass??klasa).prototype,rzuc=proto.rollDamageAgainst;
  proto.rollDamageAgainst=async function(cel,bron,wynik={},o={}){
    const w=await rzuc.call(this,cel,bron,wynik,o);
    if(z&&w?.dice>0&&w.rolls){const typ=o.isSpell?bron.system.damageType:bron.system.magical?'magical':bron.system.damageType||'physical',pr=effectiveThresholds(cel,typ),udz=Number(wynik.damageShare??1);
      z.rany.push({n:w.dice,plus:udz===1?w.damage-w.rolls.reduce((a,b)=>a+b,0):null,udz,ig:wynik.sequenceEffect?.ignoreArmor?0:computeIgnoreLowAtLocation(cel.activeArmor,w.location,cel),hp:+Boolean(cel.usesHP),lim:cel.usesHP?0:Number(cel.system.npc?.singleHitWoundCap||0),dod:Number(wynik.sequenceEffect?.extraWound||0),pr:[pr.minimum,pr.one,pr.two],obr:w.damage,rany:w.wounds});}
    return w;
  };
  process.on('message',async x=>{z={ataki:[],rany:[],parowania:[]};try{const w=await wykonaj(x);process.send({id:x.id,...z,staty:w.staty,walk:w.zapis.length,mm:w.opis?.mm??null});}catch(e){process.send({id:x.id,blad:e.stack});}});process.send({gotowy:true});
}else{
  const{BADANIA}=await import('../silnik/badania.mjs'),n=op('walk',20);
  const proby=[...BADANIA.klasy(n).filter(z=>/zwykle/.test(z.id)),...BADANIA.magiczne(n).filter(z=>/\|D\+\|\d+\|\d\|te_same/.test(z.id))];
  const zad=['te same','osobne'].flatMap(zestaw=>proby.map((z,i)=>({...z,zestaw,od:zestaw==='osobne'?1e5+1000*i:1,id:zestaw+'|'+(z.typ==='magiczne'?'magiczne|':'klasy|')+z.id})));
  // Jednakowe rzuty zbieramy w jeden wiersz: [klucz, ile razy, sumy].
  const g={ataki:new Map(),um:new Map(),parowania:new Map(),zr:new Map(),rany:new Map()},dodaj=(q,k,...w)=>{const t=JSON.stringify(k),x=g[q].get(t);if(x)[1,...w].forEach((v,i)=>x[i]+=v);else g[q].set(t,[1,...w]);},ile={},zle=[];
  const zlicz=x=>{const[ze,co]=x.id.split('|');(ile[ze]??={walk:0})[co]=(ile[ze][co]??0)+x.walk;ile[ze].walk+=x.walk;
    for(const a of x.ataki){if(a.zr!==null)dodaj('zr',[ze,a.zr],a.zrs);if(a.wsp)continue;dodaj('ataki',[ze,co,a.p,a.t,a.ob,a.unik],a.s,a.b,a.k,a.stop);
      if(a.um!==null){const c=+(a.e<96&&(a.e<=5||a.e<=a.um));dodaj('um',[ze,x.id.split('|')[2],a.p,a.um,a.t,a.ob],a.s,a.s*c,a.s*(1-a.stop),a.s*c*(1-a.stop));}}
    for(const p of x.parowania)dodaj('parowania',[ze,p.p],p.s);
    for(const r of x.rany)if(r.plus!==null)dodaj('rany',[ze,r.n,r.plus,r.ig,r.hp,r.lim,r.dod,r.pr],r.obr,r.rany);};
  const dzieci=Array.from({length:op('procesy',4)},()=>fork(tu,['--robotnik'],{stdio:['ignore','ignore','inherit','ipc']}));
  await new Promise(ok=>{let zostalo=zad.length;const kolej=[...zad];for(const d of dzieci)d.on('message',m=>{if(!m.gotowy){if(m.blad)zle.push(m);else zlicz(m);if(!--zostalo)ok();}const x=kolej.shift();if(x)d.send(x);});});
  for(const d of dzieci)d.disconnect();
  for(const x of zle)console.error(x.id,x.blad);
  const wiersze=q=>[...g[q]].sort((a,b)=>a[0]<b[0]?-1:1).map(([k,w])=>`[${k},${w}]`).join(',\n');
  await writeFile(fileURLToPath(new URL('../../docs/symulacje/wyniki/rzuty.json',import.meta.url)),`{"ile":${JSON.stringify(ile)},\n`+Object.keys(g).map(q=>`"${q}":[\n${wiersze(q)}\n]`).join(',\n')+'}\n');
  console.log(JSON.stringify(ile),'ataków:',[...g.ataki.values()].reduce((s,x)=>s+x[0],0),'z błędem:',zle.length);
}
