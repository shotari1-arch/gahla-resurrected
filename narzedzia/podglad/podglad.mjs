/** Podgląd prawdziwych okien systemu. Parametry adresu: ?postac=wojownik|mag|kaplan|lowca|boss|plotka&okno=…&tab=…&czysto */
import * as F from '../silnik/atrapa-foundry.mjs';
const q=new URLSearchParams(location.search);
const sys=await(await fetch('/systems/gahla-resurrected/system.json')).json();
for(const s of sys.styles??[]){const l=document.createElement('link');l.rel='stylesheet';l.href='/systems/gahla-resurrected/'+(s.src??s);document.head.append(l);await new Promise(r=>{l.onload=l.onerror=r;});}
if(q.has('jasny'))document.body.className='theme-light';
F.zalozSwiat({ziarno:Number(q.get('ziarno'))||7,cicho:false,wersja:sys.version});
const surowy=window.fetch.bind(window);window.fetch=(u,o)=>surowy(typeof u==='string'&&u.startsWith('systems/')?'/'+u:u,o);
globalThis.__pulpit=document.querySelector('#pulpit');
globalThis.__powiadom=(t,x)=>{const p=document.createElement('p');p.className=t;p.textContent=x;const u=document.querySelector('#uwagi');u.append(p);setTimeout(()=>p.remove(),4000);};
const czat=document.querySelector('#czat');
Hooks.on('createChatMessage',m=>{czat.hidden=false;const li=document.createElement('li');li.className='chat-message message';li.dataset.messageId=m.id;li.style.listStyle='none';li.innerHTML='<header class="message-header"></header><div class="message-content">'+m.content+'</div>';li.firstChild.textContent=m.speaker.alias??'';czat.append(li);Hooks.callAll('renderChatMessageHTML',m,li,{});czat.scrollTop=1e9;});
await F.uruchomSystem('/systems/gahla-resurrected/gahla-resurrected.mjs');
{const l=(await import('/systems/gahla-resurrected/module/wyglad.mjs')).wczytajWyglad(),jest=()=>l.sheet&&[...l.sheet.cssRules].every(r=>!r.href||r.styleSheet);
  /* system mógł wczytać arkusz wcześniej, wtedy zdarzenia load już nie będzie */
  await new Promise(r=>{l.onload=l.onerror=r;const t=setInterval(()=>{if(jest()){clearInterval(t);r();}},20);});}
const P=await import('../silnik/postacie.mjs');
czat.hidden=true;

const przepisy={
  async wojownik(){const a=await P.postac({nazwa:'Bram Kruk',sciezka:'Bojownik',rasowy:'Wytrzymały',poziom:5,nacisk:['sf','zr','per'],bron:'Miecz Półtoraręczny',druga:'Sztylet'});
    for(const[t,r]of[['Celny Cios',3],['Mocny Cios',2],['Doświadczony Wojak',2],['Szkolenie Oręża',2]])await P.kupTalent(a,t,r);
    await P.ekwipunek(a,'Lekka Tarcza',{zaloz:false});await P.ekwipunek(a,'Krótki Łuk',{zaloz:false});
    await P.manewr(a,'Cięcie zza pleców',{strong:2,accurate:1,pay_op:2,pay_hit:1});await P.manewr(a,'Podcięcie',{knockdown:true,pay_dmg:1,pay_op:2});
    await a.update({'system.combat.wounds.value':4,'system.wallet':{copper:37,silver:12,gold:3},'system.xp':150,'system.notes':'Winien dziesięć srebrnych karczmarzowi z Popielisk. Szuka brata.','system.experiences':['Straż przy północnym trakcie','Uliczne bijatyki'],'system.classFeatures':['Nie do zatrzymania: raz na sesję ignoruje powalenie.']});await a.toggleCondition('bleeding',true);return a;},
  /** Długie nazwy i duże liczby: do sprawdzania, czy nic się nie rozjeżdża. */
  async proba(){const a=await przepisy.wojownik();
    await a.update({name:'Maksymilian Gotfryd z Czarnych Rozlewisk','system.level':11,'system.combat.wounds.value':23,'system.combat.barrier.value':25,'system.fate.personal':12,'system.wallet':{copper:98765,silver:12345,gold:10250},'system.xp':12450,'system.experiences':['Dowódca najemnej chorągwi w wojnie o północne przełęcze','Bezwzględny negocjator'],'system.classFeatures':['Nieprzejednany przeciwnik czarnoksiężników: raz na sesję ignoruje Przerażenie i Oszołomienie.']});
    const[m,sz]=a.items.filter(i=>i.type==='weapon');await m.update({name:'Dwuręczny Młot Bojowy Krasnoludzkiego Mistrza','system.penetration':12,'system.delay':14});await sz.update({name:'Szerokoostrzowy Sztylet Parujący'});
    for(const i of a.items.filter(i=>i.type==='maneuver').slice(0,1))await i.update({name:'Rozbrajające cięcie zza pleców przeciwnika'});
    for(const s of['stunned','poisoned','frightened','fatigued','slowed'])await a.toggleCondition(s,true);return a;},
  async probaWrog(){const a=await przepisy.zolnierz();await a.update({name:'Przeklęty Strażnik Zatopionego Królestwa','system.combat.barrier.value':35});return a;},
  async mag(){const a=await P.postac({nazwa:'Selka z Popielisk',plec:'K',archetyp:'polmag',sciezka:'Dimidiagus',rasowy:'Wytrzymały',poziom:5,nacisk:['um','er','per']});
    await P.kupTalent(a,'Umiejętności Magiczne',3);await P.czar(a,'Kula Żaru',{dmg:8,element:1,elName:'ogień'});await P.czar(a,'Ściana mrozu',{dmg:3,element:1,elName:'lód',state:'stunned',focus:1});await P.czar(a,'Osłona',{barrier:3,duration:3});return a;},
  async kaplan(){const a=await P.postac({nazwa:'Ojciec Goran',archetyp:'kaplan',sciezka:'Namiestnik Światła',rasowy:'Wytrzymały',bostwo:'Gida',poziom:3,nacisk:['wia','er','zyw'].filter(k=>k!=='zyw')});
    await P.kupTalent(a,'Modlitwa',2);await P.czar(a,'Dotyk łaski',{heal:3,range:0});await P.czar(a,'Święty grom',{dmg:6});return a;},
  async lowca(){const a=await P.postac({nazwa:'Ysa Cichostopa',plec:'K',archetyp:'lowca',sciezka:'Tropiciel',rasowy:'Wytrzymały',poziom:2,nacisk:['per','zr'],bron:'Długi Łuk',druga:'Sztylet',zbroja:'Lekka Zbroja'});return a;},
  async miecznik(){const a=await P.postac({nazwa:'Oda Trzygłowa',plec:'K',sciezka:'Bojownik',rasowy:'Wytrzymały',poziom:5,nacisk:['sf','zr','per'],bron:'Dwuręczny Miecz'});
    await P.manewr(a,'Szeroki zamach',{sweep:2,pay_op:2,pay_hit:2});await a.update({'system.fate.personal':3});return a;},
  async szermierz(){const a=await P.postac({nazwa:'Jarda z Rozdroża',plec:'K',sciezka:'Bojownik',rasowy:'Wytrzymały',archetypowy:'Mistrz Broni',poziom:5,nacisk:['sf','zr','per'],bron:'Długi Miecz',druga:'Sztylet'});await P.kupTalent(a,'Szybki Refleks',1);return a;},
  async runiarz(){const a=await P.postac({nazwa:'Torvin Iskra',sciezka:'Bojownik',rasowy:'Wytrzymały',poziom:8,nacisk:['sf','um','per'],bron:'Długi Miecz'});await a.update({'system.secondaryArchetype':{archetype:'polmag',mode:'half',tier:2,note:'Uczeń runiarza'}});
    await P.kupTalent(a,'Umiejętności Magiczne',3);await P.kupTalent(a,'Magiczne Manewry',1);await P.manewr(a,'Mocne cięcie',{strong:1,pay_op:1});await P.manewr(a,'Podcięcie',{knockdown:true,pay_dmg:1,pay_op:2});
    const c=s=>({spellClass:'Półmag',tier:2,range:0,...s});await P.czar(a,'Iskra',c({dmg:3}));await P.czar(a,'Płonące ostrze',c({dmg:2,element:1,elName:'ogień'}));await P.czar(a,'Kula żaru',c({dmg:5,range:2}));return a;},
  async boss(){const[a]=await P.przeciwnicy({archetyp:'bestia_brutal',kategoria:'boss',poziom:5,druzyna:3,nazwa:'Matka Wilków'});return a;},
  async zolnierz(){const[a]=await P.przeciwnicy({kategoria:'zolnierz_standard',poziom:4,nazwa:'Zbrojny z Gór'});return a;},
  async plotka(){const[a]=await P.przeciwnicy({kategoria:'plotka_minion',poziom:4,nazwa:'Rabuś'});return a;}
};
document.querySelector('#uwagi').replaceChildren();
const gotowe={};const daj=async n=>gotowe[n]??=await przepisy[n]();
async function walka(){const l=[];for(const n of['wojownik','mag','boss','zolnierz'])l.push(await daj(n));const c=await F.utworzWalke(l);await c.startCombat();await F.spokoj();return c;}
const cel=b=>game.user.targets.add({id:'cel',name:b.name,actor:b,document:{actor:b,name:b.name}});
const okna={
  karta:async()=>{const a=await daj(q.get('postac')??'wojownik');await a.sheet.render({force:true});const t=q.get('tab');if(t)a.sheet.element.querySelector(`[data-gahla-tab="${t}"]`)?.click();return a.sheet;},
  przedmiot:async()=>{const a=await daj(q.get('postac')??'wojownik');const i=a.items.find(i=>i.type===(q.get('typ')??'weapon'));return i.sheet.render({force:true});},
  atak:async()=>{const a=await daj('wojownik');cel(await daj('boss'));const{openAttackAction}=await import('/systems/gahla-resurrected/module/sheets.mjs');void openAttackAction(a);},
  czar:async()=>{const a=await daj('mag');cel(await daj('boss'));const{openSpellAction}=await import('/systems/gahla-resurrected/module/sheets.mjs');void openSpellAction(a);},
  licznik:async()=>{await walka();await game.gahla.openTracker();},
  kreator:()=>game.gahla.openCharacterCreator(),
  talenty:async()=>game.gahla.openTalentTree(await daj(q.get('postac')??'wojownik')),
  zdolnosc:async()=>game.gahla.openAbilityBuilder({actor:await daj(q.get('tryb')==='maneuver'?'wojownik':'mag'),mode:q.get('tryb')??'spell'}),
  starcia:async()=>{await daj('wojownik');await daj('mag');await game.gahla.openEncounterBuilder();},
  narzedzia:()=>game.gahla.openSetup(),
  skrzynka:()=>game.gahla.openStudioInbox(),
  sesja:async()=>{await walka();return game.gahla.executeTool('session',gotowe.wojownik.uuid);},
  wlasne:async()=>game.gahla.executeTool('custom137',(await daj('wojownik')).uuid),
  przedmioty:async()=>{const{GahlaMagicItemGenerator}=await import('/systems/gahla-resurrected/module/magic-item-app120.mjs');return new GahlaMagicItemGenerator().render({force:true});},
  czat:async()=>{const a=await daj('wojownik'),b=await daj('boss');czat.hidden=false;F.ustawDialog(t=>t==='input'?{kind:'none'}:t==='confirm'?true:undefined);
    await a.rollTest('zr',{promptModifier:false});let w;for(let i=0;i<40&&!w?.success;i++){czat.replaceChildren();await a.rollTest('zr',{promptModifier:false});w=await a.rollAttack(b,a.mainWeapon,{promptModifier:false,maneuver:a.items.find(i=>i.type==='maneuver')});}
    const d=await a.rollDamageAgainst(b,a.mainWeapon,w,{damageDice:w.bonusPoints,skipAuraPrompt:true});await b.applyDamage(d.damage,{wounds:d.wounds,damagePipeline:true});F.ustawDialog(null);},
  dwiebronie:async()=>{const a=await daj('szermierz');await a.update({'system.stats.sf':60});await a.createEmbeddedDocuments('Item',[{name:'Chwyt Tytana',type:'talent',system:{learned:true,level:1,rank:1,effectTier:1}}]);await a.items.find(i=>i.name==='Sztylet').update({'system.equipped':true},{gahlaEquip:true});cel(await daj('zolnierz'));const{openAttackAction}=await import('/systems/gahla-resurrected/module/sheets.mjs');globalThis.atak=openAttackAction(a);},
  walkakarta:async()=>{const a=await daj('szermierz'),c=await F.utworzWalke([a,await daj('zolnierz')]);await c.startCombat();await a.update({'system.combat.currentSegments':14});const mg=game.user;if(q.has('gracz'))game.user=new Proxy(mg,{get:(t,k)=>k==='isGM'?false:Reflect.get(t,k,t)});await a.sheet.render({force:true});a.sheet.element.querySelector('[data-gahla-tab="combat"]').click();
    // Podgląd to jeden klient: bez MG nikt nie potwierdzi efektów tury.
    game.user=mg;if(q.has('licznik'))await game.gahla.openTracker();},
  // Uproszczona zakładka walki Foundry: lista uczestników, nad którą system wstawia swój pasek.
  zakladka:async()=>{
    foundry.applications.sidebar.tabs.CombatTracker=class extends foundry.applications.api.ApplicationV2{
      get viewed(){return game.combat;}
      async _renderHTML(){const o=document.createElement('ol');o.className='combat-tracker directory-list';o.style.cssText='list-style:none;margin:0;padding:0 8px';o.innerHTML=game.combat.turns.map(c=>`<li class="combatant" data-combatant-id="${c.id}" style="display:flex;gap:8px;padding:6px 0"><strong class="token-name" style="flex:1">${c.name}</strong><span class="token-initiative">${c.initiative}</span></li>`).join('');return o;}
      _replaceHTML(t,cel){cel.replaceChildren(t);}
    };
    const a=await daj('szermierz'),c=await F.utworzWalke([a,await daj('zolnierz')]);await c.startCombat();await a.update({'system.combat.currentSegments':14});
    await a.update({'ownership.default':3});
    await a.setFlag('gahla-resurrected','specialAction125',{name:'Skok na żyrandol',approved:true,description:'',action:{stat:''},modifiers:[{target:'op',value:2}]});
    const mg=game.user;if(q.has('gracz'))game.user=new Proxy(mg,{get:(t,k)=>k==='isGM'?false:Reflect.get(t,k,t)});
    await new foundry.applications.sidebar.tabs.CombatTracker({id:'combat',window:{title:'Zakładka walki'},position:{width:320}}).render({force:true});},
  refleks:async()=>{const a=await daj('szermierz'),b=await daj('zolnierz'),c=await F.utworzWalke([a,b]);await c.startCombat();const{payDefense119}=await import('/systems/gahla-resurrected/module/talent-defense119.mjs');await payDefense119(a,'dodge',{segments:2});await F.spokoj();await game.gahla.openTracker();},
  obrona:async()=>{const a=await daj('wojownik'),b=await daj('szermierz'),c=await F.utworzWalke([a,b]);await c.startCombat();const{chooseDefense}=await import('/systems/gahla-resurrected/module/defense-declarations.mjs');void chooseDefense(b,a,{chance:a.attackPreview(b,a.mainWeapon)});},
  punkty:async()=>{const{promptAttackBonusAllocation}=await import('/systems/gahla-resurrected/module/sheets.mjs');void promptAttackBonusAllocation(5,{location:'body'});},
  splot:async()=>{const a=await daj('runiarz');void game.gahla.executeTool('talent',a.uuid,a.items.find(i=>i.name==='Magiczne Manewry').id);},
  splotkarta:async()=>{const a=await daj('runiarz');await splec(a);await a.sheet.render({force:true});a.sheet.element.querySelector(`[data-gahla-tab="${q.get('tab')??'maneuvers'}"]`)?.click();},
  splotatak:async()=>{const a=await daj('runiarz'),m=await splec(a);cel(await daj('zolnierz'));const{openManeuverDialog}=await import('/systems/gahla-resurrected/module/sheets.mjs');void openManeuverDialog(a,m);},
  splotczat:async()=>{const a=await daj('runiarz'),m=await splec(a),b=await daj('zolnierz');czat.hidden=false;F.ustawDialog(t=>t==='input'?{kind:'none'}:t==='confirm'?true:undefined);const n=Number(q.get('rzut')??12);F.ustawLos(()=>(n-1)/100+.001);
    await a.rollAttack(b,a.mainWeapon,{promptModifier:false,maneuver:m,modifier:20});if(!q.has('sam'))czat.querySelector('[data-action="gahla-weave-cast"]')?.click();F.ustawDialog(null);},
  /* Okna samego Foundry odtworzone z grubsza: podgląd nie ma jego kodu, a motyw musi się w nich zmieścić. */
  opcje:()=>{const g=document.createElement('form');g.id='settings-config';g.className='application categories settings-config';g.style.cssText='width:900px;height:760px;left:calc(50vw - 450px);top:40px';
    const pola=[...game.settings.settings].filter(([,d])=>d.config).map(([k,d])=>{const w=game.settings.get(...k.split(/\.(.*)/).slice(0,2)),i=k.replace(/\W/g,'-');
      const pole=d.choices?`<select id="${i}">${Object.entries(d.choices).map(([v,n])=>`<option value="${v}"${v===w?' selected':''}>${n}</option>`).join('')}</select>`:d.type===Boolean?`<input type="checkbox" id="${i}"${w?' checked':''}>`:`<input type="number" id="${i}" value="${w}">`;
      return `<div class="form-group"><label for="${i}">${d.name.replace('Gahla — ','')}</label><div class="form-fields">${pole}</div><p class="hint">${d.hint}</p></div>`;}).join('');
    g.innerHTML=`<header class="window-header"><h1 class="window-title">Ustawienia gry</h1><button type="button" class="header-control icon fas fa-xmark" aria-label="Zamknij okno"></button></header><section class="window-content"><aside class="sidebar"><nav class="tabs">${['Rdzeń Foundry','Gahla Resurrected','Moduły'].map((n,i)=>`<button type="button" class="${i===1?'active':''}">${n}</button>`).join('')}</nav></aside><div class="opcje-prawa"><section class="tab active">${pola}</section><footer class="form-footer"><button type="submit">Zapisz zmiany</button><button type="reset">Przywróć domyślne</button></footer></div></section>`;
    __pulpit.append(g);},
  zamach:async()=>{const a=await daj('miecznik'),w=await P.przeciwnicy({kategoria:'zolnierz_standard',poziom:3,ile:3,nazwa:'Zbrojny'});czat.hidden=false;F.ustawDialog(t=>t==='input'?{kind:'none'}:t==='confirm'?true:undefined);
    await a.rollAttack(w[0],a.mainWeapon,{promptModifier:false,maneuver:a.items.find(i=>i.type==='maneuver'),extraTargets:[w[1].uuid,w[2].uuid]});}
};
async function splec(a){const{createWeave}=await import('/systems/gahla-resurrected/module/magiczny-manewr.mjs'),w=n=>a.items.find(i=>i.name===n);return createWeave(a,w('Mocne cięcie'),w('Płonące ostrze'),{release:true});}
Object.assign(globalThis,{F,P,daj,okna,walka});
if(q.has('okno')){document.querySelector('#menu').hidden=true;await okna[q.get('okno')]();}
else for(const n of Object.keys(okna)){const b=document.createElement('button');b.textContent=n;b.onclick=()=>okna[n]();document.querySelector('#menu').append(b);}
await F.spokoj();if(q.has('okno')&&!q.has('uwagi'))document.querySelector('#uwagi').replaceChildren();await document.fonts.ready;document.body.dataset.gotowe='1';
