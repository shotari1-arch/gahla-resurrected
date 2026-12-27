#!/usr/bin/env node
/** Składa docs/symulacje/TABELE.md z ostatnich wyników. Wnioski pisane ręcznie są w RAPORT.md. */
import{readFile,writeFile}from'node:fs/promises';import{fileURLToPath}from'node:url';
import*as F from'./silnik/wezel.mjs';import{bohater,KLASY,EXP_STARTOWE,EXP_ZA_SESJE,SESJE_NA_POZIOM}from'./silnik/bohaterowie.mjs';import{talentyDoBadania,POZIOM_TALENTOW,SESJE}from'./silnik/badania.mjs';import{POZA_WALKA,BEZ_OKAZJI,maRegule}from'./silnik/opis-talentow.mjs';
const{rankCost}=await import('../gahla-resurrected/module/talent-ranks.mjs');
const kat=fileURLToPath(new URL('../docs/symulacje/',import.meta.url)),wez=async n=>JSON.parse(await readFile(kat+'wyniki/'+n+'.json','utf8').catch(()=>'{}'));
const sr=l=>l.reduce((a,b)=>a+b,0)/Math.max(1,l.length),kol=(x,i)=>sr(x.zapis.map(r=>r[i])),wygr=x=>x.zapis.filter(r=>r[0]===1).length/x.zapis.length,pr=v=>Math.round(100*v)+'%',l1=v=>v.toFixed(1).replace('.',',');
const tabela=(g,w)=>'| '+g.join(' | ')+' |\n|'+g.map(()=>'---').join('|')+'|\n'+w.map(r=>'| '+r.join(' | ')+' |').join('\n')+'\n',out=[],pisz=(...s)=>out.push(...s,'');
const NAZWY={plotka_minion:'Płotka ×8',zolnierz_standard:'Żołnierz ×4',elita_lieutenant:'Elita ×2',boss:'Boss ×1',bestia_brutal:'Bestia / Brutal',czolg_obronca:'Czołg / Obrońca',skrytobojca_lowca:'Skrytobójca / Łowca',adept_mroku_mag:'Adept Mroku / Mag'},RASY=F.postacie.zasady.RACES;
const POZ=[1,3,5,8,11],nk=k=>KLASY[k].nazwa;
const[kl,si,sc,ta,pw,tr,ro]=await Promise.all(['klasy','sila','sciezki','talenty','przeciwnicy','trudnosc','rozwoj'].map(wez));
const walk=[kl,si,sc,ta,pw,tr,ro].flatMap(o=>Object.values(o)).reduce((s,x)=>s+(x.zapis?.length??0),0);
pisz('# Tabele z symulacji',`Plik składa \`narzedzia/raport.mjs\`. Policzono ${walk.toLocaleString('pl')} walk na kodzie systemu. Wnioski są w [RAPORT.md](RAPORT.md), a zasady działania botów w [opisie narzędzi](../../narzedzia/README.md).`,'Przy 100 walkach wynik procentowy może się różnić od prawdziwego o około 10 punktów, przy 32 walkach o około 17.');
// szanse
{const w=[];for(const p of POZ){const h=await bohater('wojownik',p),b=(await F.postacie.przeciwnicy({poziom:p}))[0],s=(await F.postacie.przeciwnicy({archetyp:'skrytobojca_lowca',poziom:p}))[0],st=a=>a.system.stats,tr=(a,o)=>Math.min(95,Math.ceil(st(a).per/10)+st(a).bgl-o.system.derived.defense),pa=(d,a)=>Math.min(95,st(d).zr+st(d).bgl-st(a).bgl+(/Parująca/.test([...d.mainWeapon.system.traits].join())?10:0));
  w.push([p,tr(h,b),tr(b,h),pa(h,b),pa(b,h),pa(s,h),st(h).zr,st(b).zr,h.mainWeapon.system.damage,b.mainWeapon.system.damage,b.system.combat.hp.max]);}
pisz('## Szanse na kolejnych poziomach','Wojownik z Mieczem Półtoraręcznym przeciw Żołnierzom z generatora. Progi k100 bez manewrów i Uniku.',tabela(['Poziom','Trafia Wojownik','Trafia Żołnierz','Paruje Wojownik','Paruje Brutal','Paruje Skrytobójca','ZR Wojownika','ZR Brutala','Broń Wojownika','Broń Brutala','HP Brutala'],w));}
// klasy
{const k=Object.keys(KLASY).filter(k=>kl[k+'|1|zwykle']),t=f=>tabela(['Klasa',...POZ.map(p=>'Poz. '+p)],k.map(x=>[nk(x),...POZ.map(p=>f(kl[`${x}|${p}|zwykle`]))]));
pisz('## Klasy: jeden bohater przeciw dwóm Żołnierzom','### Wygrane',t(x=>pr(wygr(x))),'### Średnia długość walki w rundach',t(x=>l1(kol(x,1))),'### Ile Żywotności zostaje bohaterowi',t(x=>pr(kol(x,2))));
pisz('### Gdy przeciwnicy nie używają Reakcji',tabela(['Klasa','Poz. 5','Poz. 5 bez Reakcji','Poz. 11','Poz. 11 bez Reakcji','Rundy na poz. 11','Rundy bez Reakcji'],k.map(x=>[nk(x),...[5,11].flatMap(p=>[pr(wygr(kl[`${x}|${p}|zwykle`])),pr(wygr(kl[`${x}|${p}|bez reakcji wrogów`]))]),l1(kol(kl[`${x}|11|zwykle`],1)),l1(kol(kl[`${x}|11|bez reakcji wrogów`],1))])));}
// rozwój
if(Object.keys(ro).length){const kl2=Object.keys(KLASY).filter(k=>ro[k+'|5|1|odkłada']);
pisz('## Rozwój: sesje między poziomami i odkładanie EXP',`Poziom przyznaje MG, a EXP wpada po sesjach. Bohater ma ${EXP_STARTOWE} EXP na start i ${EXP_ZA_SESJE} EXP za sesję. Pozostałe tabele zakładają ${SESJE_NA_POZIOM} sesje na poziom i odkładanie EXP na wybrane drogie rangi.`,'### Wygrane przeciw dwóm Żołnierzom, gdy gracz odkłada EXP',tabela(['Klasa',...[5,8,11].flatMap(p=>SESJE.map(s=>`Poz. ${p}, sesje: ${s}`))],kl2.map(k=>[nk(k),...[5,8,11].flatMap(p=>SESJE.map(s=>pr(wygr(ro[[k,p,s,'odkłada'].join('|')]))))])),
  '### Odkładanie EXP albo wydawanie po każdej sesji',`${SESJE_NA_POZIOM} sesje na poziom. Najpierw wygrane gracza, który odkłada, potem gracza, który wydaje od razu.`,tabela(['Klasa','Poz. 5','Poz. 8','Poz. 11'],kl2.map(k=>[nk(k),...[5,8,11].map(p=>['odkłada','od razu'].map(o=>pr(wygr(ro[[k,p,SESJE_NA_POZIOM,o].join('|')]))).join(' / '))])),
  '### Boss na 11. poziomie przeciw drużynie',tabela(['Boss',...SESJE.map(s=>'Sesje na poziom: '+s)],['bestia_brutal','czolg_obronca','skrytobojca_lowca','adept_mroku_mag'].map(a=>[NAZWY[a],...SESJE.map(s=>{const x=ro[['boss',a,s].join('|')];return`${pr(wygr(x))} (${l1(kol(x,1))} rund)`;})])));}
// siła
if(Object.keys(si).length){const ILE=[1,2,3,4,6],pol=(k,p)=>{let a=[0,1];for(const n of ILE){const v=wygr(si[[k,p,n].join('|')]);if(v<.5)return l1(a[0]+(n-a[0])*(a[1]-.5)/Math.max(.01,a[1]-v));a=[n,v];}return'ponad 6';};
pisz('## Ilu Żołnierzy naraz pokonuje jeden bohater','Liczba, przy której wygrywa połowę walk. Generator uznaje jednego Żołnierza na bohatera za starcie zbalansowane.',tabela(['Klasa','Poz. 1','Poz. 5','Poz. 11'],Object.keys(KLASY).map(k=>[nk(k),...[1,5,11].map(p=>pol(k,p))])));}
// ścieżki
{const w=Object.entries(sc).map(([id,x])=>({c:id.split('|'),x}));pisz('## Ścieżki Życia na 3. poziomie','Te same zakupy, przeciw dwóm Żołnierzom. Zysk ze Ścieżki to tylko cechy i zdolności startowe, które działają w kodzie.');
for(const k of['wojownik','lowca','polmag','kaplan','bestia'])pisz('### '+nk(k),tabela(['Ścieżka','Rasa','Wygrane','Zostaje Żywotności','Rundy'],w.filter(y=>y.c[1]===k).sort((a,b)=>wygr(b.x)-wygr(a.x)||kol(b.x,2)-kol(a.x,2)).map(({c,x})=>[c[2]+(c[3]?` (${c[3]})`:c[0]==='vampir'?' (dzień)':c[0]==='therian'?' (forma bestii)':''),RASY[c[0]]?.label??RASY[c[0]]?.name??c[0],pr(wygr(x)),pr(kol(x,2)),l1(kol(x,1))])));}
// talenty
{const koszt=(t,r)=>{let k=0;for(let i=1;i<=r;i++)k+=rankCost(t,i);return k;},opis=new Map(talentyDoBadania().map(t=>[t.nazwa,t])),w=[],bez=[],odm=[];
for(const[id,x]of Object.entries(ta)){const[n,r,k,z]=id.split('|');if(n==='baza')continue;if(/fach/.test(n))continue;if(x.blad||x.opis.nieudane.length){odm.push([n,x.blad??x.opis.nieudane[0].split(': ').slice(1).join(': ')]);continue;}
  const b=ta['baza|'+k+'|'+z],m=Math.min(b.zapis.length,x.zapis.length),d=[];let inne=0;for(let i=0;i<m;i++){const B=b.zapis[i],X=x.zapis[i];d.push((X[2]-X[3])-(B[2]-B[3]));if(JSON.stringify(B)!==JSON.stringify(X))inne++;}
  if(!inne){bez.push({n,r,k});continue;}const s=sr(d),e=Math.sqrt(sr(d.map(v=>(v-s)**2))/m);w.push({n,r:+r,k,z,s,e,m,exp:koszt(opis.get(n)?.t,+r),wb:wygr({zapis:b.zapis.slice(0,m)}),wx:wygr({zapis:x.zapis.slice(0,m)}),max:opis.get(n)?.max});}
const znak=v=>(v>0?'+':v<0?'−':'')+Math.abs(Math.round(100*v));
pisz(`## Talenty na ${POZIOM_TALENTOW}. poziomie`,'Ten sam bohater bez innych talentów, z talentem i bez niego, w tych samych walkach z tymi samymi rzutami. „Przewaga” to zmiana różnicy między Żywotnością, która zostaje bohaterowi, a tą, która zostaje wrogom, w punktach procentowych. „Pewny” oznacza zmianę większą niż dwa błędy pomiaru.',tabela(['Talent','Ranga','Klasa','EXP łącznie','Przewaga','Błąd','Przewaga na 100 EXP','Wygrane bez → z','Pewny'],w.sort((a,b)=>b.s-a.s).map(x=>[x.n,x.r,nk(x.k),x.exp,znak(x.s),Math.round(100*x.e),(100*x.s/x.exp*100).toFixed(1).replace('.',','),pr(x.wb)+' → '+pr(x.wx),Math.abs(x.s)>2*x.e?'tak':'nie'])));
const nz=[...new Set(bez.map(x=>x.n))].filter(n=>!w.some(x=>x.n===n)),walkowe=nz.filter(n=>!POZA_WALKA.has(n));
const brak=[],okazja=[];for(const n of walkowe)(await maRegule(n)?okazja:brak).push(n);
pisz('### Talenty bojowe, których żaden plik z regułami nie zna','Gracz płaci EXP, a system nic nie liczy. Rozstrzyga MG.',brak.join(', ')+'.');
pisz('### Mają regułę, ale badana walka jej nie uruchomiła','To nie jest dowód, że nie działają.',tabela(['Talent','Dlaczego'],okazja.map(n=>[n,BEZ_OKAZJI[n]??'**do sprawdzenia**'])));
pisz('### Nie zmieniły walki, bo działają poza nią',nz.filter(n=>POZA_WALKA.has(n)).join(', ')+'.');
const o=[...new Map(odm).entries()];if(o.length)pisz('### Niedostępne dla badanego bohatera',tabela(['Talent','Powód odmowy'],o));}
// przeciwnicy
{const A=['bestia_brutal','czolg_obronca','skrytobojca_lowca','adept_mroku_mag'],K=['plotka_minion','zolnierz_standard','elita_lieutenant','boss'];
pisz('## Przeciwnicy: drużyna czterech bohaterów przeciw starciu o tym samym budżecie','Drużyna: Wojownik, Łowca, Półmag, Kapłan. W komórce: wygrane, a w nawiasie średnia liczba pokonanych bohaterów i rundy. Grupy mają stosunek 0,7–1,2, czyli etykietę „Zbalansowane” (Czołg na niskich poziomach „Łatwe”). Boss liczy się ×7, więc ma 1,2–2,0 i zwykle etykietę „Trudne”.');
for(const p of POZ)pisz('### Poziom '+p,tabela(['Archetyp',...K.map(k=>NAZWY[k])],A.map(a=>[NAZWY[a],...K.map(k=>{const x=pw[[p,k,a].join('|')];return`${pr(wygr(x))} (${l1(kol(x,4))}; ${l1(kol(x,1))})`;})])));}
pisz('## Czy etykieta trudności mówi prawdę','Mieszane grupy Żołnierzy przeciw tej samej drużynie.',tabela(['Poziom','Żołnierzy','Stosunek','Etykieta generatora','Wygrane','Pokonani bohaterowie','Zostaje Żywotności','Rundy'],Object.entries(tr).map(([id,x])=>[...id.split('|'),String(x.stosunek.s).replace('.',','),x.stosunek.etykieta,pr(wygr(x)),l1(kol(x,4)),pr(kol(x,2)),l1(kol(x,1))])));
await writeFile(kat+'TABELE.md',out.join('\n').replace(/\n{3,}/g,'\n\n').trim()+'\n');console.log('Zapisano docs/symulacje/TABELE.md');
