/**
 * Dwie bronie: spodziewane obrażenia na segment i segmenty, które zostają na obronę. node dwie-bronie.mjs
 * Próg trafienia, kości i koszt broni pochodzą z systemu; warianty ataku dwiema brońmi to propozycja (NIEPEWNOSCI.md, P2).
 */
import * as F from './silnik/wezel.mjs';import {bohater} from './silnik/bohaterowie.mjs';
const K=F.postacie,{WEAPONS,evaluateTest}=K.zasady,bron=n=>{const s=WEAPONS.find(w=>w.name===n).system;return{k:parseInt(s.damage),op:Number(s.delay),pen:Number(s.penetration||0)};};
/** Średnia po wszystkich wynikach k100: Punkty Bonusowe idą w kości, 1 punkt to 1k10. */
export function naSegment({k,op,pen=0},cel,pancerz){let s=0;for(let r=1;r<=100;r++){const t=evaluateTest(r,cel);if(t.success)s+=5.5*Math.max(0,k+(t.criticalSuccess?4:t.bonus?2:0)-Math.max(0,pancerz-pen));}return s/100/op;}
/** Wspólny atak: pełna pula pierwszej broni oraz połowa kości i połowa kosztu drugiej, w górę. Druga broń zawsze kosztuje co najmniej 1 segment. */
export function para(b,{taniej=0,pelna=false}={}){return{k:b.k+(pelna?b.k:Math.ceil(b.k/2)),op:b.op+Math.max(1,Math.ceil(b.op/2)-taniej),pen:b.pen};}
if(process.argv[1]===new URL(import.meta.url).pathname)for(const poziom of[3,8]){
  const a=await bohater('wojownik',poziom,{exp:0,rozwoj:[],zdolnosci:false,baza:{archetypowy:'Walka Wręcz',rasowy:'Widzenie w Ciemności'}}),[w]=await K.przeciwnicy({kategoria:'zolnierz_standard',poziom});
  const cel=Math.ceil(a.system.stats.per/10)+a.system.stats.bgl-w.system.derived.defense,sz=a.trackerBaseSZ,S=bron('Sztylet'),D=bron('Długi Miecz');
  const wiersze=[['Sztylet',S,0],['Długi Miecz',D,0],['Miecz Półtoraręczny',bron('Miecz Półtoraręczny'),0],['Dwuręczny Miecz',bron('Dwuręczny Miecz'),0],['Dwuręczny Topór Bojowy',bron('Dwuręczny Topór Bojowy'),0],
    ...['Miecz Półtoraręczny','Dwuręczny Miecz','Dwuręczny Topór Bojowy'].flatMap(n=>{const b=bron(n),c={...b,k:b.k+Math.ceil(b.k/2),op:b.op+2};return[[n+', oburącz',c,0],[n+', oburącz + Szybki 2 + Celny 2',{...c,k:c.k-4,op:c.op-2},20]];}),
    ...[['2 × Sztylet',S],['2 × Długi Miecz',D]].flatMap(([n,b])=>[[n+', bez talentu (−10)',para(b),-10],[n+', bez talentu (−20)',para(b),-20],[n+', bez talentu (−30)',para(b),-30],[n+', T1',para(b),0],[n+', T2',para(b,{taniej:1}),0],[n+', T3',para(b,{taniej:2}),10],[n+', T4',para(b,{taniej:2}),20]])];
  console.log(`\nPoziom ${poziom}: Próg ${cel}, SZ ${sz}. Obrażenia na segment przy Pancerzu 0 / 2 / 4; segmenty po jednym ataku`);
  for(const[n,b,h]of wiersze)console.log(n.padEnd(50),(b.k+'k10/'+b.op).padEnd(9),[0,2,4].map(p=>naSegment(b,cel+h,p).toFixed(2)).join(' / '),'  zostaje',sz-b.op);
}
