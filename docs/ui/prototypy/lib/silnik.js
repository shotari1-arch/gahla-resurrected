// Wspólny silnik prototypów: stan, tury i rozliczenia. Każdy styl rysuje go po swojemu.
const CECHY=[['zyw','ŻYW','Żywotność'],['sf','SF','Siła Fizyczna'],['zr','ZR','Zręczność'],['per','PER','Percepcja'],['er','ER','Erudycja'],['um','UM','Umiejętności Magiczne'],['og','OG','Ogłada'],['wia','WIA','Wiara']];
const TESTY=CECHY.slice(1);
const MIEJSCA={head:'głowa',leftArm:'lewa ręka',rightArm:'prawa ręka',body:'tułów',leftLeg:'lewa noga',rightLeg:'prawa noga'};
const W_MIEJSCE={head:'w głowę',leftArm:'w lewą rękę',rightArm:'w prawą rękę',body:'w tułów',leftLeg:'w lewą nogę',rightLeg:'w prawą nogę'};
const TRYBY=[['zwykly','Zwykły rzut'],['ulat','Ułatwienie'],['utr','Utrudnienie']];
const k=n=>Math.floor(Math.random()*n)+1;
const cyfry=n=>String(n%100).padStart(2,'0');
const liczba=(n,a,b,c)=>n+' '+(n===1?a:(n%10>1&&n%10<5&&(n%100<12||n%100>14))?b:c);
const ran=n=>liczba(n,'Rana','Rany','Ran'),seg=n=>liczba(n,'segment','segmenty','segmentów');
const html=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

function postac({species,archetype,lifePath,sex='K',rolls,name,bron}){
 const r=DANE.rasy.find(x=>x.key===species),a=DANE.archetypy.find(x=>x.key===archetype),p=DANE.sciezki.find(x=>x.species===species&&x.archetype===archetype&&x.lifePath===lifePath);
 const rs=r.stats[sex],s={},zrodla={};
 for(const [c] of CECHY){const x=[rs[c]||0,c==='zyw'?p.zyw:p.values[c]||0,rolls[c]||0];zrodla[c]=x;s[c]=x[0]+x[1]+x[2];}
 s.sz=rs.sz+a.speed;s.bgl=a.bgl;
 const o=(k1,c)=>(r.resist[k1]||0)+a.resist[k1]+1+Math.floor(s[c]/10);
 const odp={physical:o('physical','sf'),mental:o('mental','er'),magical:o('magical','um'),spiritual:o('spiritual','wia')};
 const pas=Math.floor(odp.physical/10);
 return {id:'ty',name,rasa:r.label,arch:a.label,sciezka:lifePath,s,zrodla,odp,poziom:1,
  obrona:a.defense+ceil10(s.zr)+5,pancerz:{head:0,leftArm:1,rightArm:1,body:1,leftLeg:1,rightLeg:1},zbroja:'Lekka Zbroja',
  bron:DANE.bronie.find(b=>b.name===bron),progi:{min:Math.ceil(s.zyw/2),i:2*s.zyw+pas,ii:3*s.zyw+pas},passive:pas,bonus:0,rany:0,zycie:s.zyw};
}
const WZOR={species:'human',archetype:'wojownik',lifePath:'Błędny Rycerz',sex:'K',rolls:{zyw:2,sf:5,zr:6,per:7,er:4,um:3,og:8,wia:6},name:'Bronka',bron:'Długi Miecz'};
const wrogowie=()=>[
 {id:'herszt',name:'Herszt',kogo:'Herszta',opis:'Elita',wrog:true,s:{sz:8,bgl:100,zr:40,per:45,zyw:5},obrona:40,pancerz:{},bron:{name:'Topór',damage:'5k10',op:6,pen:0,traits:[]},progi:{min:3,i:11,ii:16},passive:0,bonus:1,rany:0,zycie:5},
 {id:'zboj',name:'Zbój',kogo:'Zbója',opis:'Płotka',wrog:true,s:{sz:8,bgl:80,zr:20,per:25,zyw:3},obrona:20,pancerz:{},bron:{name:'Pałka',damage:'3k10',op:5,pen:0,traits:[]},hp:15,hpMax:15}];

const G={ekran:'postac',hero:postac(WZOR),sel:{cel:'herszt',tryb:'zwykly',silny:false,celny:false,miejsce:''},runda:1,log:[],wynik:null,czeka:null,koniec:'',nr:0,
 tw:{krok:0,species:'human',archetype:'wojownik',lifePath:'Błędny Rycerz',sex:'K',rolls:null,name:'',bron:'Długi Miecz'}};

const zywy=u=>u.hpMax?u.hp>0:u.rany<u.zycie;
const wolne=u=>effectiveSegments(u.t);
G.jedn=id=>G.w.find(u=>u.id===id);
G.start=()=>{G.w=[G.hero,...wrogowie()];G.hero.rany=0;for(const u of G.w)u.t=startTrackerRound({reactionMax:1},u.s.sz);Object.assign(G,{runda:1,log:[],wynik:null,czeka:null,koniec:''});G.sel.cel='herszt';};
G.kolej=()=>G.czeka||G.koniec?null:G.w.filter(u=>zywy(u)&&!u.t.done&&!u.t.passedThisRound&&(u.t.longReady||(!u.t.longDebt&&wolne(u)>0))).sort((a,b)=>b.t.currentSegments-a.t.currentSegments||b.s.zr-a.s.zr)[0]||null;
G.mojaTura=()=>G.kolej()===G.hero;
G.koszt=()=>G.hero.bron.op+(G.sel.silny?1:0)+(G.sel.celny?1:0);
G.doZaplaty=()=>G.hero.t.transferSegments?Math.max(2,G.koszt()-G.hero.t.transferSegments):G.koszt();
G.starczy=()=>G.doZaplaty()<=wolne(G.hero);
G.prog=(kto=G.hero,cel=G.jedn(G.sel.cel),mod)=>ceil10(kto.s.per)+kto.s.bgl-cel.obrona+(mod??((G.sel.celny?10:0)-(G.sel.miejsce?30:0)));
G.szansa=(p,tryb='zwykly')=>{let ok=0,n=0;for(let r=1;r<=100;r++){if(tryb!=='zwykly'&&r<100&&r%11===0)continue;n++;if(evaluateTest(d100Result(r,{advantage:tryb==='ulat',disadvantage:tryb==='utr'}).effectiveRoll,p).success)ok++;}return Math.round(100*ok/n);};
const rzut=tryb=>{let r=k(100);if(tryb!=='zwykly')while(r<100&&r%11===0)r=k(100);return d100Result(r,{advantage:tryb==='ulat',disadvantage:tryb==='utr'});};
const jakosc=t=>t.criticalFailure?'Krytyczna porażka':t.criticalSuccess?'Krytyczny sukces':t.bonus?'Sukces z bonusem':t.success?'Sukces':'Porażka';

G.test=(c,tryb='zwykly')=>{const cel=G.hero.s[c],r=rzut(tryb),t=evaluateTest(r.effectiveRoll,cel),n=CECHY.find(x=>x[0]===c);
 G.wynik={nr:++G.nr,typ:'test',tytul:n[2],kto:G.hero.name,tryb,...r,prog:cel,...t,jakosc:jakosc(t)};};
function cios(kto,cel,{tryb='zwykly',mod=0,kosci=0,miejsce='',opisObrony=''}={}){
 const prog=G.prog(kto,cel,mod),r=rzut(tryb),t=evaluateTest(r.effectiveRoll,prog);
 const w={nr:++G.nr,typ:'atak',tytul:kto.bron.name,kto:kto.name,cel:cel.name,wrog:!!kto.wrog,tryb,...r,prog,...t,jakosc:jakosc(t),opisObrony,runda:G.runda};
 if(t.success){
  w.miejsce=miejsce||pickHitLocation(r.locationRoll);
  const ile=parseDiceFormula(kto.bron.damage).count+kosci,lekka=kto.bron.traits.some(x=>/lekka|szybka/i.test(x))&&(t.bonus||t.criticalSuccess)?1:0;
  const pen=kto.bron.pen+lekka,panc=cel.pancerz[w.miejsce]||0,zdjete=Math.min(ile,Math.max(0,panc-pen));
  w.kosci=Array.from({length:ile},(_,i)=>({v:k(10),zdjeta:i>=ile-zdjete}));w.nadmiar=Math.max(0,pen-panc)*5;
  w.suma=w.kosci.reduce((n,d)=>n+(d.zdjeta?0:d.v),0)+w.nadmiar;w.pancerz=zdjete;
  if(cel.hpMax){cel.hp=Math.max(0,cel.hp-w.suma);w.hp=w.suma;}
  else{w.rany=thresholdWounds(w.suma,{life:cel.s.zyw,baseI:2*cel.s.zyw+cel.bonus,baseII:3*cel.s.zyw+cel.bonus,passive:cel.passive});cel.rany+=w.rany;}
  w.padl=!zywy(cel);
 }
 G.wynik=w;G.log.push(w);
 if(!zywy(G.hero))G.koniec='przegrana';else if(!G.w.some(u=>u.wrog&&zywy(u)))G.koniec='wygrana';
 else if(!zywy(G.jedn(G.sel.cel)))G.sel.cel=G.w.find(u=>u.wrog&&zywy(u)).id;
 return w;
}
const uderz=()=>cios(G.hero,G.jedn(G.sel.cel),{tryb:G.sel.tryb,mod:(G.sel.celny?10:0)-(G.sel.miejsce?30:0),kosci:G.sel.silny?1:0,miejsce:G.sel.miejsce});
G.atak=()=>{if(!G.mojaTura())return;if(G.hero.t.longReady){G.hero.t={...G.hero.t,longReady:false};uderz();return;}
 const a=applyTrackerAction(G.hero.t,G.koszt(),'n');if(!a.ok)return;G.hero.t=a.state;uderz();};
G.dluga=()=>{if(!G.mojaTura())return;const a=applyTrackerAction(G.hero.t,G.koszt(),'l');if(a.ok){G.hero.t=a.state;G.log.push({typ:'info',nr:++G.nr,txt:`${G.hero.name} zaczyna Akcję Długą. Cios padnie w następnej rundzie.`});}};
G.przenies=()=>{const a=applyTrackerAction(G.hero.t,0,'c');if(a.ok){G.hero.t=a.state;G.log.push({typ:'info',nr:++G.nr,txt:`${G.hero.name} przenosi ${seg(a.cost)} na pierwszą akcję następnej rundy.`});}};
G.pas=()=>{const a=applyTrackerPass(G.hero.t);if(a.ok){G.hero.t=a.state;G.log.push({typ:'info',nr:++G.nr,txt:`${G.hero.name} pasuje i zachowuje segmenty na Reakcję.`});}};
G.dalej=()=>{const u=G.kolej();if(!u||!u.wrog)return;const a=applyTrackerAction(u.t,u.bron.op,'n');
 if(!a.ok){u.t=applyTrackerAction(u.t,0,'c').state;G.log.push({typ:'info',nr:++G.nr,txt:`${u.name} nie ma dość segmentów na cios i przenosi je na następną rundę.`});return;}
 u.t=a.state;G.czeka={kto:u.id};};
G.kosztParady=()=>Math.max(1,Math.ceil(G.hero.bron.op/2));
G.progParady=()=>{const u=G.jedn(G.czeka.kto);return G.hero.s.zr+G.hero.s.bgl-u.s.bgl+(G.hero.bron.traits.includes('Parująca')?10:0);};
G.moze=n=>G.hero.t.reactionLeft>0&&!G.hero.t.longDebt&&!G.hero.t.longReady&&!G.hero.t.done&&wolne(G.hero)>=n;
G.reakcja=(typ,n=0)=>{if(!G.czeka)return;const u=G.jedn(G.czeka.kto);n=+n;
 if(typ!=='nic'){const r=applyTrackerReaction(G.hero.t,typ==='unik'?n:G.kosztParady());if(!r.ok)return;G.hero.t=r.state;}
 const prog=typ==='parada'?G.progParady():0;G.czeka=null;
 if(typ==='parada'){const r=rzut('zwykly'),t=evaluateTest(r.effectiveRoll,prog);
  if(t.success){G.wynik={nr:++G.nr,typ:'parada',tytul:'Parowanie',kto:G.hero.name,cel:u.name,tryb:'zwykly',...r,prog,...t,jakosc:jakosc(t),runda:G.runda};G.log.push(G.wynik);return;}
  cios(u,G.hero,{opisObrony:`Parowanie nieudane: ${r.effectiveRoll} przy progu ${prog}`});return;}
 cios(u,G.hero,{mod:typ==='unik'?-5*n:0,opisObrony:typ==='unik'?`Unik +${5*n} Obrony`:''});};
G.nowaRunda=()=>{for(const u of G.w)u.t=startTrackerRound(u.t,u.s.sz);G.runda++;G.wynik=null;G.log.push({typ:'runda',nr:++G.nr,txt:'Runda '+G.runda});};
G.wybierz=(co,v)=>{G.sel[co]=v==='!'?!G.sel[co]:v;};
G.idz=e=>{G.ekran=e;G.wynik=null;};

// Kreator
const T0=G.tw;
G.archDla=sp=>DANE.archetypy.filter(a=>DANE.sciezki.some(p=>p.species===sp&&p.archetype===a.key));
G.sciezkiDla=(sp,a)=>DANE.sciezki.filter(p=>p.species===sp&&p.archetype===a);
G.ustaw=(co,v)=>{T0[co]=v;if(co==='species'&&!G.archDla(v).some(a=>a.key===T0.archetype))T0.archetype=G.archDla(v)[0].key;
 if(co==='species'||co==='archetype'){const s=G.sciezkiDla(T0.species,T0.archetype);if(!s.some(p=>p.lifePath===T0.lifePath))T0.lifePath=s[0].lifePath;}};
G.krok=n=>{T0.krok=+n;if(T0.krok>=2&&!T0.rolls)G.losuj();};
G.losuj=()=>{T0.rolls={zyw:k(3)};for(const [c] of TESTY)T0.rolls[c]=k(10);T0.los=(T0.los||0)+1;};
G.podglad=()=>postac({...T0,rolls:T0.rolls||{},name:T0.name||'Nowa postać'});
G.gotowe=()=>{if(!T0.rolls)G.losuj();G.hero=G.podglad();G.start();G.idz('postac');};
G.start();

// Rysowanie: jeden nasłuch, powrót do tego samego pola po przerysowaniu
let _rys;
const rysuj=()=>{const a=document.activeElement?.dataset?.k;_rys();if(a)document.querySelector(`[data-k="${CSS.escape(a)}"]`)?.focus({preventScroll:true});G.poRysunku?.();};
function uruchom(f){_rys=f;
 document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const [f2,...x]=b.dataset.a.split('|');G[f2](...x);rysuj();});
 document.addEventListener('click',e=>{if(e.target.closest('a[href="index.html"]')&&window.parent!==window){e.preventDefault();window.parent.postMessage('inne-style','*');}});
 document.addEventListener('input',e=>{if(e.target.dataset.pole)T0[e.target.dataset.pole]=e.target.value;});
 document.addEventListener('change',e=>{const z=e.target.dataset.zm;if(!z)return;const [f2,co]=z.split('|');G[f2](co,e.target.value);rysuj();});
 const ze=()=>{const h=location.hash.slice(1);if(['postac','walka','kreator'].includes(h))G.idz(h);rysuj();};
 addEventListener('hashchange',ze);ze();}
// Przycisk: klucz utrzymuje fokus po przerysowaniu
const akcja=(a,extra='')=>`type="button" data-a="${html(a)}" data-k="${html(a)}" ${extra}`;
G.zamknij=()=>{G.wynik=null;};
