/**
 * Pełna walka na prawdziwym kodzie systemu. Boty wybierają działania i klikają karty czatu;
 * trafienia, Progi, segmenty, stany i Reakcje liczy wyłącznie gahla-resurrected/.
 *
 * Uproszczenia: nie ma mapy (każdy sięga każdego), nikt nie wydaje Punktów Losu,
 * a bohater odpada, gdy ma tyle Ran, ile Żywotności.
 */
import * as F from './wezel.mjs';
const M='../../gahla-resurrected/module/';
const [{nextGahlaCombatant,effectiveSegments,applyTrackerPass},{effectiveThresholds,thresholdWounds,powerSourceProfile,auraAccess},{reloadWeapon},{calculateActorAbility},{activateTalent},{activeRule,resourceState},{reloadCost},{aim119,tier119,profile119},{talentRank},{sweepShare},{reflex119}]=await Promise.all(['tracker-rules','canonical-rules','canon-actions','ability-automation','automation-runtime','effects-engine','canon-mechanics','talent-values119','canon-names','wiele-celow','talent-defense119'].map(n=>import(M+n+'.mjs')));
const P=F.postacie.zasady,NS='gahla-resurrected';

// ───────────── karty czatu ─────────────
let nowe=[];const sprawca=new WeakMap();let klika=null;F.Hooks.on('createChatMessage',m=>{nowe.push(m);if(klika)sprawca.set(m,klika);});
const odkoduj=s=>s.replace(/&quot;/g,'"').replace(/&#x27;/g,"'").replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
export function przyciski(m){
  return[...String(m._source.content??'').matchAll(/<button([^>]*)>/g)].map(([,a])=>{const d={};for(const[,k,v]of a.matchAll(/data-([\w-]+)="([^"]*)"/g))d[k.replace(/-(\w)/g,(_,c)=>c.toUpperCase())]=odkoduj(v);return d;}).filter(d=>d.action?.startsWith('gahla-'));
}

// ───────────── ocena ─────────────
export const zyje=a=>!a.flags?.[NS]?.dead&&(a.usesHP?a.system.combat.hp.value>0:a.system.combat.wounds.value<limit(a));
export const limit=a=>a.usesHP?a.system.combat.hp.max:a.type==='character'?a.system.stats.zyw:Math.max(1,a.system.combat.wounds.max||a.system.npc?.woundMax||a.system.stats.zyw);
export const zostalo=a=>Math.max(0,a.usesHP?a.system.combat.hp.value/a.system.combat.hp.max:1-a.system.combat.wounds.value/limit(a));
const srPancerz=a=>{const p=a.system.derived.armor??{};return .09*(p.head||0)+.35*(p.leftArm||0)/2+.35*(p.rightArm||0)/2+.35*(p.body||0)+.21*((p.leftLeg||0)+(p.rightLeg||0))/2;};
/** Spodziewany ubytek celu (ułamek jego wytrzymałości) z puli kości, wyłącznie do wyboru działania. */
function ubytek(cel,kosci,typ){
  if(kosci<=0)return 0;const sr=5.5*kosci,od=2.87*Math.sqrt(kosci),pr=effectiveThresholds(cel,typ),cap=Number(cel.system.npc?.singleHitWoundCap||0);let s=0;
  for(const z of[-1.2,0,1.2]){const d=Math.max(0,sr+z*od);s+=cel.usesHP?Math.min(d,cel.system.combat.hp.value)/cel.system.combat.hp.max:Math.min(cap||99,thresholdWounds(d,pr))/limit(cel);}return s/3;
}
/** Szansa, że cel sparuje cios: bot liczy ją tak, jak gracz patrzący na kartę. */
function paruje(cel,a,dyst){
  const c=cel.system.combat,b=cel.mainWeapon;if(dyst||!b||c.done||c.longReady||c.longDebt||!(c.reactionLeft>0||reflex119(cel)==='parry')||stan.taktyka.reakcje==='nigdy'||cel.type!=='character'&&stan.taktyka.reakcjeWrogow==='nigdy')return 0;
  if(effectiveSegments(c)<Math.max(1,Math.ceil(Number(b.system.delay||3)/2)))return 0;
  return szansa(cel.system.stats.zr+cel.system.stats.bgl-a.system.stats.bgl+((b.system.traits??[]).some(x=>/parująca/i.test(x))?10:0));
}
const salwa=a=>{const r=talentRank(a,'Wielostrzał');return r>=4?3:r>=3?2:1;};
const szansa=n=>Math.min(.95,Math.max(.05,n/100)),kosci=s=>Number(String(s??'').match(/^(\d+)/)?.[1]??0);
function profilManewru(m){try{return JSON.parse(m.system.builderState).calculated??{};}catch{return{};}}
/** Lista działań bota z przybliżoną wartością. */
function dzialania(a,cele,druzyna,wrogowie=cele){
  const w=[],s=a.system,op=(n,k)=>Math.max(1,n);
  const br=a.type==='character'?a.weapons.filter(b=>b.system.equipped):[a.mainWeapon].filter(Boolean);
  for(const cel of cele){
    const wazny=1+.35*(1-zostalo(cel));
    for(const b of br){
      const dyst=Boolean(b.system.isRanged||b.system.reload);const pusta=dyst&&b.flags?.[NS]?.loadedShots===0,strzaly=dyst?(pusta?Math.max(1,salwa(a)):Number(b.flags?.[NS]?.loadedShots??1)):1;
      const cios=1-paruje(cel,a,dyst),baza=Math.ceil(s.stats.per/10)+s.stats.bgl-cel.system.derived.defense,typ=b.system.magical?'magical':b.system.damageType||'physical',pan=srPancerz(cel)*(typ==='physical'?1:.5);
      const k0=kosci(b.system.damage),pen=Number(b.system.penetration||0),op0=Number(b.system.delay||3)+Number(s.derived.actionDelayMod||0),cykl=pusta?reloadCost(a,b,strzaly):0;let naj=0;
      for(const m of[null,...(b===a.mainWeapon?a.items.filter(i=>i.type==='maneuver'&&i.system.prepared):[])]){
        const p=m?profilManewru(m):{},k=k0+Number(p.damageDiceDelta||0)+(p.halfWeaponDice?Math.ceil(k0/2):0),o=Math.max(1,op0+Number(p.delayDelta||0)),pp=szansa(baza+Number(p.modHit||0));
        const mm=m?.flags?.[NS]?.badanieMM,vm=mm?.kosci?cios*(mm.wspolny?Math.min(pp,szansa(mm.prog)):pp*szansa(mm.prog))*ubytek(cel,Math.max(0,mm.kosci+(mm.stat||0)/5.5-Math.max(0,.5*(cel.system.derived.armor?.body||0)-mm.pen))+.6,'magical'):0;
        const v0=cios*pp*ubytek(cel,Math.max(0,k-Math.max(0,pan-pen-Number(p.penetrationBonus||0)))+.6,typ),inne=Number(p.extraTargets||0)?wrogowie.filter(x=>x!==cel).slice(0,Number(p.extraTargets)):[];
        // Kolejne cele Zamaszystego: osobny test, własna obrona, zwykle połowa obrażeń.
        const v=v0+inne.reduce((n,x,i)=>n+(1-paruje(x,a,dyst))*(1-szansa(x.system.stats.zr))*szansa(baza+cel.system.derived.defense-x.system.derived.defense+Number(p.modHit||0))*sweepShare(a,b,i)*ubytek(x,Math.max(0,k-Math.max(0,srPancerz(x)*(typ==='physical'?1:.5)-pen))+.6,typ),0);
        // Przycelowanie wydłuża atak, więc bot sprawdza każdą liczbę segmentów.
        for(let c=0;c<=(dyst&&tier119(a,'Przycelowanie')?tier119(a,'Celny Strzał')?6:4:0);c++){
          const p2=c?aim119(a,c):{hit:0,dice:0},v2=vm+(c?cios*szansa(baza+Number(p.modHit||0)+p2.hit)*ubytek(cel,Math.max(0,k+p2.dice-Math.max(0,pan-pen-Number(p.penetrationBonus||0)))+.6,typ):v)*strzaly;
          if(pusta)naj=Math.max(naj,v2*wazny/(o+c+cykl));else w.push({typ:'atak',b,m,cel,inne,cele:c,op:op(o+c),wart:v2*wazny/(o+c)*(mm&&stan.taktyka.magiczne==='chetnie'?1000:1)});
        }
      }
      if(pusta)w.push({typ:'laduj',b,cel,wart:naj,op:cykl});
    }
    // Czar wpleciony w Magiczny Manewr zajmuje slot splotu, więc bot nie rzuca go osobno.
    for(const c of a.items.filter(i=>i.type==='spell'&&i.system.prepared&&!i.name.startsWith('Część magiczna'))){
      const st=stanCzaru(c);if(!Number(st.dmg))continue;const z=calculateActorAbility(st,a);if(!z.valid)continue;const kap=st.spellClass==='Kapłan',typ=kap?'spiritual':'magical',zr=z.sourceBonus??powerSourceProfile(a.powerSource,c.system.element).test;
      const n=(kap?s.stats.wia:s.stats.um)+zr+Number(c.system.testBonus||0),v=szansa(n)*ubytek(cel,Math.max(0,Number(st.dmg)+Number(z.sourceDice||0)-Math.max(0,.5*(cel.system.derived.armor?.body||0)-Number(st.pen||0)))+.6,typ);
      if(stan.taktyka.czary!=='nigdy')w.push({typ:'czar',c,cel,op:z.op,wart:v*wazny/z.op});
    }
  }
  for(const c of a.items.filter(i=>i.type==='spell'&&i.system.prepared)){
    // Rana uleczona albo pochłonięta jest warta tyle, co ten sam ułamek zdrowia odebrany wrogowi.
    const st=stanCzaru(c);if(!Number(st.heal)&&!Number(st.barrier))continue;const z=calculateActorAbility(st,a);if(!z.valid)continue;
    const pp=szansa((st.spellClass==='Kapłan'?s.stats.wia:s.stats.um)+(z.sourceBonus??0)),wart=(t,n,k)=>k*pp*n/limit(t)*(1+.35*(1-zostalo(t)))/z.op;
    if(Number(st.heal))for(const t of druzyna)if(!t.usesHP&&t.system.combat.wounds.value>=Number(st.heal)&&zostalo(t)<.55)w.push({typ:'czar',c,cel:t,op:z.op,wart:wart(t,Number(st.heal),1)});
    if(Number(st.barrier))for(const t of druzyna)if(!t.usesHP&&!(t.system.combat.barrier?.value>0)&&zostalo(t)<.9)w.push({typ:'czar',c,cel:t,op:z.op,wart:wart(t,Number(st.barrier),.8)});
  }
  for(const i of a.type==='character'?wlasne(a):[]){const r=activeRule(i);if(!dostepny(a,i))continue;
    if(r.action==='shieldBash'){const t=a.activeArmor.find(x=>x.system.isShield),cel=cele[0];if(!t||!cel)continue;const o=profile119('Uderzenie Tarczą',tier119(a,'Uderzenie Tarczą')).segments,n=Math.ceil(s.stats.per/10)+s.stats.bgl-cel.system.derived.defense;
      // Oszołomiony traci akcję (5 segmentów), a ataki przeciw niemu mają Ułatwienie: bot wycenia to na ćwierć celu.
      w.push({typ:'talent',i,cel,op:o,wart:(1-paruje(cel,a,false))*szansa(n)*(ubytek(cel,kosci(t.system.damage),'physical')+.25*(1-szansa(cel.system.derived.physicalResistance)))/o});}
    if(r.action==='arrowHail'){const b=a.weapons.find(x=>x.system.equipped&&(x.system.isRanged||x.system.reload)),p=profile119('Grad Strzał',tier119(a,'Grad Strzał'));if(!b||b.flags?.[NS]?.loadedShots===0)continue;
      const cel=cele[0],l=[cel,...wrogowie.filter(x=>x!==cel)],pen=Number(b.system.penetration||0),sz=x=>szansa(Math.ceil(s.stats.per/10)+s.stats.bgl-x.system.derived.defense),k=Math.max(0,kosci(b.system.damage)+p.dicePenalty);
      // Grad zużywa jeden nabój na wszystkie cele, więc porównujemy całe cykle: strzał razem z przeładowaniem.
      const lad=reloadCost(a,b,1),strzal=w.filter(x=>x.typ==='atak'&&x.b===b).sort((x,y)=>y.wart-x.wart)[0];if(!strzal)continue;
      const wart=(v,op)=>strzal.wart*(v/(op+lad))/Math.max(1e-6,strzal.wart*strzal.op/(strzal.op+lad)),dodaj=(grad,obszar,op,v)=>w.push({typ:'talent',i,cel,grad,obszar,op,wart:wart(v,op)}),g=l.slice(0,p.targets);
      dodaj(g,false,p.segments,g.reduce((n,x)=>n+sz(x)*ubytek(x,Math.max(0,k-Math.max(0,srPancerz(x)-pen))+.6,'physical'),0));
      if(p.areaTier<=tier119(a,'Grad Strzał'))dodaj(l,true,p.segments+p.areaExtraCost,l.reduce((n,x)=>n+(1-szansa(x.system.stats.zr))*ubytek(x,Math.max(0,p.areaDice-srPancerz(x)),'physical'),0));}
  }
  return w.sort((x,y)=>y.wart-x.wart);
}
const stanCzaru=c=>{try{return JSON.parse(c.system.builderState);}catch{return{};}};

// ───────────── odpowiedzi na okna ─────────────
/** Wartości domyślne formularza, czyli to, co wyśle gracz klikający od razu „Zatwierdź”. */
function domyslne(html){
  const w={};for(const[,a]of String(html).matchAll(/<input([^>]*)>/g)){const n=a.match(/name="([^"]+)"/)?.[1];if(!n)continue;const typ=a.match(/type="([^"]+)"/)?.[1],v=a.match(/value="([^"]*)"/)?.[1];w[n]=typ==='checkbox'?/\bchecked\b/.test(a):typ==='radio'?(/\bchecked\b/.test(a)?v:w[n]):v??'';}
  for(const[,a,t]of String(html).matchAll(/<select([^>]*)>([\s\S]*?)<\/select>/g)){const n=a.match(/name="([^"]+)"/)?.[1];if(!n)continue;const o=[...t.matchAll(/<option([^>]*)>/g)].map(x=>x[1]);const z=o.find(x=>/\bselected\b/.test(x))??o[0]??'';w[n]=z.match(/value="([^"]*)"/)?.[1]??'';}
  for(const[,a,t]of String(html).matchAll(/<textarea([^>]*)>([\s\S]*?)<\/textarea>/g)){const n=a.match(/name="([^"]+)"/)?.[1];if(n)w[n]=t;}
  return w;
}
export const TAKTYKA={reakcje:'rozsadnie',reakcjeWrogow:'rozsadnie',brak:'transfer',bonus:'kosci',aura:true,pancerz:'ratunek'};
let stan=null;const nieznane=new Set();
const poNazwie=t=>stan?.wszyscy.find(a=>t.endsWith(a.name));
function odpowiedz(typ,c){
  const t=c.window?.title??'',html=c.content??'',tk=stan?.taktyka??TAKTYKA;
  if(t.startsWith('Obrona: '))return obrona(poNazwie(t),html,tk);
  if(t.startsWith('Aura: '))return{points:aura(poNazwie(t),html,tk)};
  if(t.startsWith('Rozdziel ')){const n=Number(t.match(/\d+/)[0]);return tk.bonus==='penetracja'?{damageDice:n%2,penetration:Math.floor(n/2),prone:false}:tk.bonus==='powalenie'&&n>=3?{damageDice:n-3,penetration:0,prone:true}:{damageDice:n,penetration:0,prone:false};}
  if(t==='Za mało segmentów')return tk.brak==='transfer'&&html.includes('Przeniesienie')?'transfer':'long';
  if(t.startsWith('Jakość czaru')){const o=[...html.matchAll(/<option value="(\d+)">([^<]*)/g)];const x=o.find(y=>/Obrażenia|Leczenie|Bariera/.test(y[2]))??o.find(y=>/Penetracja/.test(y[2]));return{choice:x?x[1]:''};}
  if(typ==='confirm')return true;
  if(typ==='input'){if(!/modyfikator|Przeładowanie|lokacj|Trwałe Rany/i.test(t))nieznane.add(t.replace(/—.*/,'').trim());const d=domyslne(html);if('modifier' in d&&d.modifier==='')d.modifier='0';if(t.startsWith('Przeładowanie: '))d.shots=String(Math.max(1,...[...html.matchAll(/<option value="(\d+)"/g)].map(x=>+x[1])));return d;}
  nieznane.add(typ+': '+t);return c.buttons?.find(b=>b.default)?.action??null;
}
export const nieznaneOkna=nieznane;
function obrona(d,html,tk){
  const brak={kind:'none'};if(!d||tk.reakcje==='nigdy'||d.type!=='character'&&tk.reakcjeWrogow==='nigdy')return brak;const ma=k=>html.includes(`value="${k}"`),s=effectiveSegments(d.system.combat),at=stan.aktywny;
  if(ma('spiritParry'))return{kind:'spiritParry'};if(ma('spiritDodge'))return{kind:'spiritDodge'};
  const br=d.mainWeapon,koszt=Math.max(1,Math.ceil(Number(br?.system.delay||3)/2)),akcja=Number(br?.system.delay||3)+Number(d.system.derived.actionDelayMod||0)+Number(br?.system.reload||0);
  // Segmenty, które i tak nie starczą na kolejny atak, są wolne; ranny broni się także kosztem ataku.
  const wolne=Math.min(s,s>=akcja?s%akcja:s),ranny=zostalo(d)<.5,p=d.system.stats.zr+d.system.stats.bgl-at.system.stats.bgl+((br?.system.traits??[]).some(x=>/parująca/i.test(x))?10:0);
  if(ma('parry')&&p>=(ranny?35:45)&&(koszt<=wolne||ranny||p>=60))return{kind:'parry'};
  const ile=Math.min(4,ranny?s:wolne);if(ma('dodge')&&ile>=1){const max=Number(html.match(/max="(\d)"/)?.[1]??4);return{kind:'dodge',segments:Math.min(ile,max)};}
  if(ma('tactical')&&ranny)return{kind:'tactical'};return brak;
}
function aura(d,html,tk){
  if(!tk.aura||!d)return 0;const k=Number(html.match(/<b>(\d+)k10<\/b>/)?.[1]??0),max=Number(html.match(/max="(\d+)"/)?.[1]??0),pr=effectiveThresholds(d,'physical'),r=n=>d.usesHP?5.5*Math.max(0,k-n)/8:thresholdWounds(5.5*Math.max(0,k-n),pr);
  let naj=0,wyn=0;for(let n=1;n<=max;n++){const z=r(0)-r(n)-n*(zostalo(d)<.5?.2:.32);if(z>wyn){wyn=z;naj=n;}}return naj;
}
F.ustawDialog(odpowiedz);

// ───────────── talenty aktywne ─────────────
const wlasne=a=>a.items.filter(i=>i.type==='talent'&&i.system.learned&&activeRule(i));
async function uzyj(a,i,o){try{const w=await activateTalent(a,i.id,o);licz(a,'talenty');return w??true;}catch{return null;}}
const dostepny=(a,i)=>{const r=resourceState(a,i);return !r||r.remaining===null||r.remaining>0;};
/** Efekty na walkę: włączane od razu, bo koszt jest zerowy. */
async function przygotowanie(a){for(const i of wlasne(a)){const r=activeRule(i);if(r.action==='temporary'&&r.reset==='combat'&&dostepny(a,i))await uzyj(a,i);}}
async function leczSie(a){if(a.usesHP)return;for(const i of wlasne(a)){const r=activeRule(i);if(r.action==='healOrCondition'&&dostepny(a,i)&&a.system.combat.wounds.value>=Math.min(limit(a)-1,Math.max(2,Math.ceil(limit(a)*.4))))await uzyj(a,i);}}
/** Po pudle: przerzut z talentu. Rzut zastępuje poprzedni, więc karta pudła przestaje być ważna. */
async function przerzut(a,rodzaj){for(const i of wlasne(a)){const r=activeRule(i);if(r.action==='reroll'&&r.contexts?.includes(rodzaj)&&dostepny(a,i)&&await uzyj(a,i))return true;}return false;}

// ───────────── przebieg ─────────────
/** Badanie P67: po trafieniu Magicznym Manewrem rozstrzyga część magiczną prawdziwym czarem, bez drugiego kosztu. */
async function czescMagiczna(at){
  const m=at.maneuver?await fromUuid(at.maneuver):null,mm=m?.flags?.[NS]?.badanieMM;if(!mm||at.ownRoll)return;const a=m.parent,cel=await fromUuid(at.defender);
  licz(a,'mm');if(!at.success||at.stopped)return;licz(a,'mmTraf');if(!mm.kosci){licz(a,'mmWszedl');return;}
  const c=a.items.find(i=>i.name==='Część magiczna '+mm.nr),dalej=F.dajLos();if(!c||!cel||!zyje(cel))return;
  if(mm.wspolny){let raz=true;F.ustawLos(()=>raz?(raz=false,(Math.min(100,Math.max(1,Number(at.effectiveRoll??at.rawRoll)))-.5)/100):dalej());}
  try{const r=await c.roll({target:cel,promptModifier:false,reroll:true});if(r?.success)licz(a,'mmWszedl');}finally{F.ustawLos(dalej);}
}
const licz=(a,k,n=1)=>{const s=stan.staty[a.id]??={zadane:0,ataki:0,trafienia:0,krytyki:0,rany:0,czary:0,reakcje:0,sparowane:0,stany:0,talenty:0};s[k]+=n;};
async function rozlicz(){
  for(let i=0;nowe.length&&i<60;i++){
    const m=nowe.shift(),b=przyciski(m),at=m.flags?.[NS]?.attack,jest=k=>b.find(x=>x.action===k);
    if(at){const a=await fromUuid(at.attacker);if(a){licz(a,'ataki');if(at.success){licz(a,'trafienia');if(at.critical)licz(a,'krytyki');}klika=a;}const d=at.declaredDefense,c=d&&d.kind!=='none'?await fromUuid(at.defender):null;if(c){licz(c,'reakcje');if(at.stopped)licz(c,'sparowane');}if(a&&!at.success&&!at.critical&&!at.stopped&&await przerzut(a,'attack'))continue;}
    else{const r=m.flags?.[NS]?.spellCast;if(r&&!r.success){const a=await fromUuid(r.attacker??'');if(a&&await przerzut(a,'spell'))continue;}klika=r?await fromUuid(r.attacker??''):sprawca.get(m)??null;}
    if(at)await czescMagiczna(at);
    let k=b.find(x=>x.action.startsWith('gahla-auto-'));if(k)await F.kliknij(m,k);
    for(const x of b.filter(x=>x.action==='gahla-hail-dodge')){const c=await fromUuid(x.target);if(c&&zyje(c))await F.kliknij(m,x);}
    if(k=jest('gahla-spell-damage'))await F.kliknij(m,k);
    if(k=jest('gahla-spell-heal'))await F.kliknij(m,k);
    if(k=jest('gahla-spell-barrier'))await F.kliknij(m,k);
    const ob=jest('gahla-apply-damage'),up=jest('gahla-save-armor');
    if(ob){
      const c=await fromUuid(ob.actor);const przed=c?(c.usesHP?c.system.combat.hp.value:c.system.combat.wounds.value):0;
      const ratuj=up&&stan.taktyka.pancerz!=='nigdy'&&c&&!c.usesHP&&c.system.combat.wounds.value+Number(ob.wounds||0)>=limit(c);
      await F.kliknij(m,ratuj?up:ob);
      if(c){const po=c.usesHP?c.system.combat.hp.value:c.system.combat.wounds.value,u=Math.min(1,Math.abs(po-przed)/limit(c)),zr=klika;if(zr)licz(zr,'zadane',u);licz(c,'rany',u);}
    }
    for(const x of b.filter(x=>x.action==='gahla-spell-condition')){const c=await fromUuid(x.target);if(c&&zyje(c)){await F.kliknij(m,x);const a=stan.aktywny;if(a)licz(a,'stany');}}
    for(const n of['gahla-form-bleeding119','gahla-gida119'])if(k=jest(n))await F.kliknij(m,k);
    if(k=jest('gahla-free-counterattack')){const d=await fromUuid(k.defender),a=await fromUuid(k.attacker);if(d&&a&&zyje(d)&&zyje(a)){const p=stan.aktywny;stan.aktywny=d;await F.kliknij(m,k);stan.aktywny=p;}}
  }
  klika=null;nowe.length=0;await polegli();
}
async function polegli(){for(const c of game.combat.combatants)if(!c.defeated&&!zyje(c.actor)){await c.update({defeated:true});stan.padli.push({kto:c.actor.name,runda:game.combat.round});}}
/** Migawka aktora do wielokrotnego użycia: każda walka zaczyna się od tego samego stanu. */
export const migawka=a=>{const d=a.toObject();delete d._id;return d;};
export async function odtworz(d){return Actor.create(structuredClone(d));}

/** Prowadzi walkę do końca. strony: [migawki bohaterów, migawki przeciwników]. */
export async function walka(strony,{ziarno=1,rundy=25,taktyka={},przygotuj=null,liczniki=[]}={}){
  F.wyczyscSwiat();F.numerujOd(1e9);nowe.length=0;F.ustawLos(F.los(ziarno*7919+13));const wybor=F.los(ziarno*104729+7);
  const s=[];for(const[i,l]of strony.entries()){s[i]=[];for(const d of l){const a=await odtworz(d);if(s.flat().some(x=>x.name===a.name))await a.update({name:a.name+' '+(s.flat().length+1)});s[i].push(a);}}
  const wszyscy=s.flat();stan={wszyscy,taktyka:{...TAKTYKA,...taktyka},staty:{},padli:[],aktywny:wszyscy[0]};
  for(const a of wszyscy){licz(a,'zadane',0);for(const k of liczniki)stan.staty[a.id][k]=0;}
  await przygotuj?.(s);
  const c=await F.utworzWalke(wszyscy);await c.startCombat();for(const a of wszyscy)if(a.type==='character')await przygotowanie(a);nowe.length=0;let bezZmian=0,akcje=0;
  const strona=a=>s[0].includes(a)?0:1,stoi=i=>s[i].filter(zyje);
  while(c.round<=rundy&&stoi(0).length&&stoi(1).length&&akcje++<1500){
    await polegli();const k=nextGahlaCombatant(c.combatants);if(!k){await c.nextTurn();await rozlicz();continue;}
    const a=k.actor,i=strona(a),wr=stoi(1-i);stan.aktywny=a;if(!wr.length)break;
    if(a.type==='character')await leczSie(a);
    if(a.system.combat.longReady){await a.resolveLongAction();await rozlicz();continue;}
    // Przeciwnicy rozkładają ataki losowo, drużyna skupia ogień na najsłabszym.
    const cele=i===1?[wr[Math.floor(wybor()*wr.length)]]:[...wr].sort((x,y)=>zostalo(x)*limit(x)-zostalo(y)*limit(y)).filter((x,n)=>n<2||!paruje(x,a,false));
    const przed=[c.round,a.system.combat.currentSegments,a.system.combat.reservedSZ,a.system.combat.done,a.system.combat.longDebt,a.system.combat.wounds.value,a.flags?.[NS]?.stunConsumed].join(),d=dzialania(a,cele,stoi(i),wr)[0];
    if(d){
      if(d.typ==='laduj')await reloadWeapon(a,d.b).catch(e=>F.bledy.push({gdzie:'przeładowanie',error:e}));
      else if(d.typ==='czar'){licz(a,'czary');await d.c.roll({target:d.cel,promptModifier:false});}
      else if(d.typ==='talent'){licz(a,'talenty');await activateTalent(a,d.i.id,{targetUuid:d.cel.uuid,targetUuids:d.grad?.map(x=>x.uuid),area:d.grad?Boolean(d.obszar):null}).catch(e=>F.bledy.push({gdzie:d.i.name,error:e}));}
      else{
        if(Number(d.b.system.hands)===2)for(const t of wlasne(a))if(activeRule(t).action==='giantSwing'&&dostepny(a,t))await uzyj(a,t);
        await a.rollAttack(d.cel,d.b,{promptModifier:false,maneuver:d.m,aimSegments:d.cele??0,extraTargets:d.inne?.map(x=>x.uuid)??[]});
      }
    }
    await rozlicz();
    const po=[c.round,a.system.combat.currentSegments,a.system.combat.reservedSZ,a.system.combat.done,a.system.combat.longDebt,a.system.combat.wounds.value,a.flags?.[NS]?.stunConsumed].join();
    if(po===przed){bezZmian++;const r=applyTrackerPass(a.system.combat);if(r.ok)await a.update({'system.combat.passedThisRound':true});else await a.update({'system.combat.done':true});await c.advanceGahlaTurn({allowRoundAdvance:true});}
  }
  await F.spokoj();
  const zyw=i=>s[i].filter(zyje).length,wynik=zyw(0)&&!zyw(1)?1:!zyw(0)&&zyw(1)?0:.5;
  return{wynik,rundy:c.round,akcje,bezZmian,zostalo:s.map(l=>l.reduce((n,a)=>n+(zyje(a)?zostalo(a):0),0)/l.length),padlo:s.map(l=>l.filter(a=>!zyje(a)).length),zgony:s[0].filter(a=>a.flags?.[NS]?.dead).length,staty:wszyscy.map(a=>({nazwa:a.name,...stan.staty[a.id]})),bledy:F.bledy.map(b=>b.gdzie+': '+(b.error?.message??b.error)),ostrzezenia:F.powiadomienia.filter(p=>p.typ!=='info').map(p=>p.tekst)};
}
