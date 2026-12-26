/**
 * Definicje badań. Zadanie to zwykły obiekt JSON, więc można je liczyć w dowolnym procesie;
 * wynik zależy tylko od zadania i ziaren, nie od kolejności ani liczby procesów.
 */
import * as F from './wezel.mjs';
import * as W from './walka.mjs';
import * as B from './bohaterowie.mjs';
import{hybryda,HYBRYDY,WARIANTY,KONTROLA}from'./magiczne-manewry.mjs';
const K=F.postacie,P=K.zasady,E=K.starcia;
export const ARCHETYPY=['bestia_brutal','czolg_obronca','skrytobojca_lowca','adept_mroku_mag'];
/** Cztery pary żołnierzy, zmieniane co walkę, by wynik nie zależał od jednego typu wroga. */
const PARY=[[0,1],[2,3],[0,3],[2,1]];
const pamiec=new Map();
async function raz(klucz,f){if(!pamiec.has(klucz)){F.wyczyscSwiat();pamiec.set(klucz,await f());}return structuredClone(pamiec.get(klucz));}
const wrog=(archetyp,kategoria,poziom,druzyna)=>raz(['w',archetyp,kategoria,poziom,druzyna].join(),async()=>W.migawka((await K.przeciwnicy({archetyp,kategoria,poziom,druzyna}))[0]));
const bohater=o=>raz('b'+JSON.stringify(o),async()=>{const{klasa,poziom,zestaw,...r}=o,z=ZESTAWY[zestaw]??{};if(z.zdolnosci===false)r.zdolnosci=false;const a=await B.bohater(klasa,poziom,{...r,baza:{...z.baza,...r.baza},poprzed:z.poprzed});return{m:W.migawka(a),opis:a.opis,nadwyzka:a.system.derived.speedBase};});
/** Wyposażenie potrzebne talentom, które bez niego nie mogą zadziałać. */
export const ZESTAWY={
  tarcza:{baza:{bron:'Długi Miecz'},poprzed:async a=>{for(const i of a.items)if(i.type==='weapon'&&i.name!=='Długi Miecz'&&i.system.equipped)await i.update({'system.equipped':false},{gahlaEquip:true});await K.ekwipunek(a,'Lekka Tarcza');}},
  dwureczna:{baza:{bron:'Dwuręczny Topór Bojowy'}},dwie:{baza:{bron:'Długi Miecz',druga:'Długi Miecz'}},penetracja:{baza:{bron:'Topór Bojowy'}},
  piesci:{poprzed:B.piesci},
  kusza:{baza:{bron:'Kusza Ciężka'}},
  // Mnich bez zaklęć, inaczej wybierałby czary i pięści nic by nie znaczyły.
  mnich:{baza:{sciezka:'Ojczulek / Księżyna'},poprzed:B.piesci,zdolnosci:false},
  rycerz:{baza:{sciezka:'Święty Rycerz'}},
  runy:{baza:{rasa:'dwarf',sciezka:'Znawca Run'}}
};
const sr=l=>l.reduce((a,b)=>a+b,0)/Math.max(1,l.length);
/** Zapis jednej walki: [wynik, rundy, zostało bohaterom, zostało wrogom, polegli, zgony, akcje, limit]. */
async function seria(z,strony){
  const zapis=[],staty=[],bledy={},ostrz={};
  for(let i=z.od??1;i<(z.od??1)+z.walk;i++){const w=await W.walka(await strony(i),{ziarno:i,taktyka:z.taktyka,rundy:z.rundy??25,liczniki:z.liczniki});
    zapis.push([w.wynik,w.rundy,+w.zostalo[0].toFixed(4),+w.zostalo[1].toFixed(4),w.padlo[0],w.zgony,w.akcje,w.wynik===.5?1:0]);staty.push(w.staty);
    for(const b of w.bledy)bledy[b]=(bledy[b]??0)+1;for(const o of w.ostrzezenia)ostrz[o]=(ostrz[o]??0)+1;if(w.bezZmian)ostrz['bot utknął']=(ostrz['bot utknął']??0)+w.bezZmian;}
  const n=z.druzyna?.length??1,suma={};for(let k=0;k<n;k++)for(const[q,v]of Object.entries(staty[0][k]))if(q!=='nazwa')(suma[q]??=[])[k]=+sr(staty.map(s=>s[k][q])).toFixed(3);
  return{zapis,staty:suma,bledy,ostrz};
}
export async function wykonaj(z){
  if(z.typ==='bohater'){ // jeden bohater przeciw parze żołnierzy
    const b=await bohater(z.kto),pary=[];for(let i=0;i<4;i++){const l=[];for(let j=0;j<(z.ile??2);j++)l.push(await wrog(ARCHETYPY[PARY[(i+(j>>1))%4][j%2]],z.kategoria??'zolnierz_standard',z.kto.poziom,1));pary.push(l);}
    const w=await seria(z,i=>[[b.m],pary[i%4]]);return{...w,opis:b.opis};
  }
  if(z.typ==='magiczne'){ // P67: hybryda (albo klasa wzorcowa) sama przeciw żołnierzom lub w drużynie zamiast swojej klasy
    const o=z.kto,h=o.hybryda?await raz('mm'+JSON.stringify(o),async()=>{const a=await hybryda(o.hybryda,o.poziom,o.wariant);return{m:W.migawka(a),opis:a.opis};}):await bohater({klasa:o.klasa,poziom:o.poziom});
    if(z.wrogowie){const d=[h.m];for(const k of z.reszta)d.push((await bohater({klasa:k,poziom:o.poziom})).m);const g=[];for(const[a,k,ile]of z.wrogowie){const w=await wrog(a,k,o.poziom,d.length);for(let i=0;i<ile;i++)g.push(w);}return{...await seria({...z,druzyna:d},()=>[d,g]),opis:h.opis};}
    const pary=[];for(let i=0;i<4;i++){const l=[];for(let j=0;j<z.ile;j++)l.push(await wrog(ARCHETYPY[PARY[(i+(j>>1))%4][j%2]],'zolnierz_standard',o.poziom,1));pary.push(l);}
    return{...await seria(z,i=>[[h.m],pary[i%4]]),opis:h.opis};
  }
  if(z.typ==='druzyna'){ // drużyna przeciw starciu z generatora
    const d=[];for(const k of z.druzyna)d.push((await bohater({klasa:k,poziom:z.poziom,...z.rozwoj})).m);
    const g=[];for(const[a,k,ile]of z.wrogowie){const w=await wrog(a,k,z.poziom,z.druzyna.length);for(let i=0;i<ile;i++)g.push(w);}
    return{...await seria(z,()=>[d,g]),stosunek:await stosunek(z)};
  }
  throw Error('Nieznane zadanie '+z.typ);
}
/** Trudność liczona wzorem Generatora Starć: MC v3 / PP v3. */
async function stosunek(z){
  F.wyczyscSwiat();const d=[];for(const k of z.druzyna)d.push(await W.odtworz((await bohater({klasa:k,poziom:z.poziom})).m));const pp=E.partyPowerV3(d);let mc=0;
  for(const[a,k,ile]of z.wrogowie){const l=await K.przeciwnicy({archetyp:a,kategoria:k,poziom:z.poziom,druzyna:z.druzyna.length});mc+=E.monsterCostV3({...l.opis,count:ile});}
  const skala=(await K.bestie()).system_info.difficulty_scale,s=Math.round(mc/pp*100)/100;return{s,etykieta:(skala.find(x=>x.max_ratio==null||s<x.max_ratio||x.inclusive&&s===x.max_ratio)??skala.at(-1)).label};
}

// ───────────── listy zadań ─────────────
const KL=Object.keys(B.KLASY),POZ=[1,3,5,8,11];
export const SESJE=[1,2,3];
export const BADANIA={
  klasy:n=>[...KL.flatMap(klasa=>POZ.map(poziom=>({id:`${klasa}|${poziom}|zwykle`,typ:'bohater',kto:{klasa,poziom},walk:n??100}))),
    ...KL.flatMap(klasa=>[5,11].map(poziom=>({id:`${klasa}|${poziom}|bez reakcji wrogów`,typ:'bohater',kto:{klasa,poziom},walk:n??100,taktyka:{reakcjeWrogow:'nigdy'}})))],
  // Ile zmienia liczba sesji między poziomami i to, czy gracz odkłada EXP na drogie rangi.
  rozwoj:n=>[...KL.filter(k=>k!=='pazury').flatMap(klasa=>[5,8,11].flatMap(poziom=>SESJE.flatMap(sesje=>[false,true].map(odRazu=>({id:[klasa,poziom,sesje,odRazu?'od razu':'odkłada'].join('|'),typ:'bohater',kto:{klasa,poziom,sesje,odRazu},walk:n??60}))))),
    ...ARCHETYPY.flatMap(a=>SESJE.map(sesje=>({id:['boss',a,sesje].join('|'),typ:'druzyna',druzyna:DRUZYNA,poziom:11,rozwoj:{sesje},wrogowie:[[a,'boss',1]],walk:n??32})))],
  // Ilu żołnierzy naraz pokonuje jeden bohater: rozróżnia klasy także tam, gdzie z dwoma wygrywa każda.
  sila:n=>KL.flatMap(klasa=>[1,5,11].flatMap(poziom=>[1,2,3,4,6].map(ile=>({id:[klasa,poziom,ile].join('|'),typ:'bohater',kto:{klasa,poziom},ile,walk:n??32})))),
  sciezki:n=>P.LIFE_PATHS.filter(p=>!p.special&&P.RACES[p.species]).map(p=>({id:[p.species,p.archetype,p.lifePath].join('|'),typ:'bohater',kto:{klasa:p.archetype,poziom:3,baza:sciezka(p)},walk:n??80}))
    // Vampirs i Therianin mają dwie fazy z innymi mnożnikami cech; kreator zaczyna od słabszej.
    .concat(P.LIFE_PATHS.filter(p=>!p.special&&['vampir','therian'].includes(p.species)).map(p=>({id:[p.species,p.archetype,p.lifePath,p.species==='vampir'?'noc':'forma ludzka'].join('|'),typ:'bohater',kto:{klasa:p.archetype,poziom:3,baza:{...sciezka(p),faza:p.species==='vampir'?'night':'human'}},walk:n??80}))),
  przeciwnicy:n=>POZ.flatMap(poziom=>[['plotka_minion',8],['zolnierz_standard',4],['elita_lieutenant',2],['boss',1]].flatMap(([k,ile])=>ARCHETYPY.map(a=>({id:[poziom,k,a].join('|'),typ:'druzyna',druzyna:DRUZYNA,poziom,wrogowie:[[a,k,ile]],walk:n??32})))),
  trudnosc:n=>[1,5,11].flatMap(poziom=>[2,3,4,5,6,8,10,12,14].map(ile=>({id:poziom+'|'+ile,typ:'druzyna',druzyna:DRUZYNA,poziom,wrogowie:ARCHETYPY.map((a,i)=>[a,'zolnierz_standard',Math.floor(ile/4)+(i<ile%4?1:0)]).filter(w=>w[2]),walk:n??24}))),
  // P67: te same ziarna co badanie „klasy” (od 1) i świeże (od 5001).
  magiczne:n=>magiczne(n??25),
  // Zniżka 1/2/4/6 (D) wobec 1/2/3/4 (E) na ziarnach, których nie używa żadne inne badanie. M to ten sam sposób budowania Manewru, ale bez czaru. Na T2 obie zniżki są równe, więc E liczą tylko postacie z magią jako głównym archetypem. „+”: bot używa Magicznego Manewru zawsze, gdy może.
  splot:n=>Object.keys(HYBRYDY).flatMap((hybryda,nr)=>[5,8,11].flatMap(poziom=>['','M','D','E','M+','D+','E+'].filter(w=>!w.startsWith('E')||HYBRYDY[hybryda].klasa!=='wojownik'&&HYBRYDY[hybryda].klasa!=='lowca').flatMap(w=>[2,3].map(ile=>({id:[hybryda,w||'bez',poziom,ile].join('|'),typ:'magiczne',kto:{hybryda,poziom,wariant:w.replace('+','')},ile,od:20001+1000*nr+100*poziom,walk:n??60,liczniki:['mm','mmTraf','mmWszedl'],taktyka:w.endsWith('+')?{magiczne:'chetnie',czary:'nigdy'}:undefined}))))),
  talenty:(n,etap,zywe)=>zadaniaTalentow(n,etap,zywe)
};
export const POZIOMY_MM=[5,8,11],ILE_MM=[2,3],ZIARNA_MM={te_same:1,swieze:5001};
const WROGOWIE_MM=[['bestia_brutal','elita_lieutenant',2],['skrytobojca_lowca','elita_lieutenant',2],['czolg_obronca','elita_lieutenant',1]];
function magiczne(n){
  const wyn=[],liczniki=['mm','mmTraf','mmWszedl'],klasy=['wojownik','lowca','polmag','kaplan'];
  for(const[zn,od]of Object.entries(ZIARNA_MM))for(const poziom of POZIOMY_MM){
    const kto=[...Object.keys(HYBRYDY).flatMap(hybryda=>['',...WARIANTY].flatMap(wariant=>[{hybryda,poziom,wariant},{hybryda,poziom,wariant,chetnie:true}]).concat({hybryda,poziom,wariant:'inne'},{hybryda,poziom,wariant:KONTROLA,chetnie:true})),...klasy.map(klasa=>({klasa,poziom}))];
    for(const{chetnie,...k}of kto){const nz=(k.hybryda??k.klasa)+'|'+(k.hybryda?(k.wariant||'bez')+(chetnie?'+':''):'klasa')+'|'+poziom,taktyka=chetnie?{magiczne:'chetnie',czary:'nigdy'}:undefined;for(const ile of ILE_MM)wyn.push({id:nz+'|'+ile+'|'+zn,typ:'magiczne',kto:k,ile,od,walk:n,liczniki,taktyka});
      // Drużyna: postać badana zajmuje miejsce swojej klasy, przeciw pięciu elitom.
      const wlasna=k.hybryda?HYBRYDY[k.hybryda].klasa:k.klasa;if(poziom===8)wyn.push({id:nz+'|druzyna|'+zn,typ:'magiczne',kto:k,reszta:klasy.filter(x=>x!==wlasna),wrogowie:WROGOWIE_MM,od,walk:n,liczniki,taktyka});}
  }
  return wyn;
}
export const DRUZYNA=['wojownik','lowca','polmag','kaplan'];
function sciezka(p){
  const rasowy={niziolek:'Niski Profil',erusanin:'Widzenie w Ciemności',kastianin:'Widzenie w Ciemności',olag:'Mocna Skóra',therian:'Mocna Skóra'}[p.species]??'Wytrzymały',b={rasa:p.species,sciezka:p.lifePath,rasowy};
  return b;
}
/** Wymagane talenty: dostaje je także postać porównawcza, więc mierzymy sam badany talent. */
const WYMAGA={'Medycyna Zaawansowana':'Pierwsza Pomoc:2','Kartograf':'Czytanie/Pisanie:1','Opanowanie Instrumentu':'Większa Ogłada:1','Strateg':'Uczony:1','Mistrz Sekwencji':'Walka Wręcz:1','Sokole Oko':'Przycelowanie:1','Celny Strzał':'Przycelowanie:1,Sokole Oko:1','Duchowa Pięść':'Szkolenie Mnicha:1'};
/** Czarujący porównywani są z rangą, od której opłaca się rzucać: bez niej każdy czar jest jednakowo słaby. */
const CZARY={polmag:['Umiejętności Magiczne',2],kaplan:['Modlitwa',3]};
/** Klasa i wyposażenie, na których dany talent ma szansę zadziałać. */
const DLA={'Widzenie w Ciemności':['bestia',''],'Mocna Skóra':['bestia',''],'Mistrz Tarczy':['wojownik','tarcza'],'Mistrz Bloku':['wojownik','tarcza'],'Uderzenie Tarczą':['wojownik','tarcza'],'Rozmach Olbrzyma':['wojownik','dwureczna'],'Nieustępliwe Uderzenie':['wojownik','dwureczna'],'Łamacz Zbroi':['wojownik','dwureczna'],'Mistrz Broni':['wojownik',''],'Chwyt Tytana':['wojownik','dwureczna'],'Oburęczny':['wojownik','dwie'],'Garda Weterana':['wojownik',''],
  'Duchowa Pięść':['kaplan','mnich'],'Szkolenie Mnicha':['kaplan','mnich'],'Wybraniec Boży':['wojownik','rycerz'],'Święty Wojownik':['wojownik','rycerz'],'Błogosławiony':['wojownik','rycerz'],'Mistrz Run':['kaplan','runy'],
  'Szybkie Przeładowanie':['lowca',''],'Pazury i Kły':['bestia','piesci'],'Potencjał Magiczny':['polmag',''],'Potencjał Duchowy':['kaplan',''],'Uczony':['polmag',''],'Większa Ogłada':['polmag','']};
export const POZIOM_TALENTOW=8;
export function talentyDoBadania(){
  return P.ALL_TALENTS.filter(t=>!['racial'].includes(t.category)||['Widzenie w Ciemności','Wytrzymały','Mocna Skóra'].includes(t.name)).filter(t=>t.category!=='deity'||t.deity==='Gida'||/Gida/.test(t.requirements)).map(t=>{
    const w=t.requirements??'';let [klasa,zestaw]=DLA[t.name]??[];
    if(!klasa)klasa=t.category==='deity'?'kaplan':/Wojownik/.test(w)&&!/Półmag/.test(w)?'wojownik':/Łowca/.test(w)&&!/Półmag/.test(w)?'lowca':/Bestia/.test(w)?'bestia':/Półmag|Mag/.test(w)?'polmag':/Kapłan/.test(w)?'kaplan':'wojownik';
    if(/Strzał|Strzelca|Celny Strzał|Przycelowanie|Precyzyjny/.test(t.name))klasa='lowca';
    const cz=CZARY[klasa],w2=[cz&&zestaw!=='mnich'&&cz[0]!==t.name?cz.join(':'):'',WYMAGA[t.name]].filter(Boolean).join();
    return{nazwa:t.name,kategoria:t.category,klasa,zestaw:(zestaw??'')+(w2?'+'+w2:''),max:Number(t.maxRank??t.maxLevel??1),t};});
}
/** Talenty startowe, które niczego nie zmieniają w walce: baza ma być czysta. */
const NEUTRALNE={wojownik:'Walka Wręcz',lowca:'Cichy Ruch',bestia:'Zwierzęcy Szał',polmag:'Magiczne Powidoki',kaplan:'Modlitwa'};
const wymogi=z=>(z.split('+')[1]??'').split(',').filter(Boolean).map(x=>{const[n,r]=x.split(':');return[n,+r];});
function zadaniaTalentow(n,etap='przesiew',zywe=null){
  const l=talentyDoBadania(),wyn=[],od=etap==='przesiew'?1:17,walk=etap==='przesiew'?16:n??64,kom=(klasa,z)=>({klasa,poziom:POZIOM_TALENTOW,zestaw:z.split('+')[0],talenty:wymogi(z),exp:0,rozwoj:[],baza:{rasowy:K.rasowyDla(z.startsWith('runy')?'dwarf':klasa==='bestia'?'therian':'human'),archetypowy:NEUTRALNE[klasa]}});
  const uzyte=l.filter(x=>!zywe||zywe.includes(x.nazwa));
  for(const s of new Set(uzyte.map(x=>x.klasa+'|'+x.zestaw))){const[k,z]=s.split('|');wyn.push({id:'baza|'+s,typ:'bohater',kto:kom(k,z),od,walk});}
  for(const x of uzyte)for(const r of new Set([1,x.max]))wyn.push({id:[x.nazwa,r,x.klasa,x.zestaw].join('|'),typ:'bohater',kto:{...kom(x.klasa,x.zestaw),talenty:[...wymogi(x.zestaw),[x.nazwa,r]]},od,walk});
  return wyn;
}
