/**
 * Jeden klient Foundry (MG albo gracz) w osobnym wątku, z własną kopią świata i systemu.
 * Reguły rdzenia V14 odtworzone z dokumentacji API:
 *  - gracz zmienia tylko dokumenty, których jest właścicielem; w Combat wyłącznie rundę i turę,
 *    w Combatant wyłącznie inicjatywę, flagi i pokonanie;
 *  - zmiana inicjatywy zachowuje bieżącego uczestnika;
 *  - _onStartRound, _onStartTurn i _onEnter woła tylko jeden wyznaczony MG;
 *  - haki dokumentów działają u każdego klienta, z identyfikatorem zlecającego.
 */
import fs from 'node:fs';
import {parentPort,workerData} from 'node:worker_threads';
import * as F from './atrapa-foundry.mjs';

const {id,opoznienie=0}=workerData,korzen=new URL('../../gahla-resurrected/',import.meta.url);
console.info=console.debug=()=>{};
F.zalozSwiat({ziarno:1,cicho:true,wersja:JSON.parse(fs.readFileSync(new URL('system.json',korzen),'utf8')).version});
globalThis.fetch=async u=>{const t=fs.readFileSync(new URL(String(u).replace(/^\/?systems\/gahla-resurrected\//,''),korzen),'utf8');return{ok:true,json:async()=>JSON.parse(t),text:async()=>t};};
game.users.clear();
for(const u of workerData.uzytkownicy)F.przyjmijDokument('User',u,{haki:false});
game.user=game.users.get(id);
// Każdy klient numeruje od innej liczby, inaczej identyfikatory z dwóch wątków by się pokryły.
F.numerujOd(workerData.numer);

// ───────────── sieć ─────────────
const czeka=new Map();let nr=0;
const wyslij=(typ,tresc)=>new Promise((ok,zle)=>{const n=id+':'+(++nr);czeka.set(n,{ok,zle});parentPort.postMessage({typ,nr:n,od:id,tresc});});
const wlasciciel=doc=>doc.testUserPermission(game.user,'OWNER');
const tylko=(zmiany,...pola)=>Object.keys(zmiany).every(k=>pola.includes(k));
function wolno({rodzaj,typ,doc,parent,zmiany}){
  if(game.user.isGM)return true;
  if(typ==='Combat')return rodzaj==='update'&&tylko(zmiany,'round','turn');
  if(typ==='Combatant')return Boolean(doc?.actor&&doc.actor.testUserPermission(game.user,'OWNER'))&&(rodzaj!=='update'||tylko(zmiany,'initiative','flags','defeated'));
  if(typ==='ChatMessage')return rodzaj==='create'||doc._source.author===game.user.id;
  if(rodzaj==='create')return parent?wlasciciel(parent):false;
  return wlasciciel(doc);
}
/** Foundry pomija pola bez zmiany; pusta zmiana nie wychodzi do sieci i nie woła haków. */
function roznica(zrodlo,zmiany){
  const w={};
  for(const[k,v]of Object.entries(zmiany)){
    const stare=zrodlo?.[k];
    if(v&&typeof v==='object'&&!Array.isArray(v)&&stare&&typeof stare==='object'){const x=roznica(stare,v);if(Object.keys(x).length)w[k]=x;}
    else if(k.startsWith('-=')?k.slice(2) in (zrodlo??{}):JSON.stringify(v)!==JSON.stringify(stare))w[k]=v;
  }
  return w;
}
F.podlaczSiec(async op=>{
  const {rodzaj,typ,doc,parent,dane,opcje}=op;
  const zmiany=rodzaj==='update'?roznica(doc._source,op.zmiany):undefined;
  if(rodzaj==='update'&&!Object.keys(zmiany).length)return undefined;
  if(!wolno({...op,zmiany}))throw Error(`${game.user.name}: brak uprawnień do ${rodzaj} ${typ} ${JSON.stringify(zmiany??{})}`);
  if(typ==='Combatant'&&zmiany?.initiative!==undefined&&doc.combat?.combatant){
    const kto=doc.combat.combatant.id,stara=doc._source.initiative;doc._source.initiative=zmiany.initiative;
    opcje.combatTurn=Math.max(0,doc.combat.setupTurns().findIndex(c=>c.id===kto));doc._source.initiative=stara;doc.combat.setupTurns();
  }
  return wyslij('operacja',{rodzaj,typ,uuid:doc?.uuid,parent:parent?.uuid,zmiany,dane,opcje:JSON.parse(JSON.stringify(opcje??{}))});
});
async function zastosuj({rodzaj,typ,uuid,parent,zmiany,dane,opcje},kto){
  if(rodzaj==='create')return F.przyjmijDokument(typ,dane,{parent:parent?fromUuidSync(parent):null,opcje,kto});
  const doc=fromUuidSync(uuid);if(!doc)return undefined;
  return rodzaj==='delete'?doc._usun(opcje,kto):doc._zapisz(zmiany,opcje,kto);
}

// ───────────── walka ─────────────
const zwykly=Object.getPrototypeOf(Folder).prototype;
const wyznaczonyMG=()=>game.users.filter(u=>u.isGM&&u.active).sort((a,b)=>a.id<b.id?-1:1)[0];
Object.assign(Combat.prototype,{
  update(z,o){return zwykly.update.call(this,z,o);},
  createEmbeddedDocuments(n,l,o={}){return(CONFIG[n]?.documentClass??globalThis[n]).createDocuments(l,{...o,parent:this});},
  async setInitiative(cid,v){await this.combatants.get(cid).update({initiative:v});},
  async startCombat(){return this.update({round:1,turn:0});},
  async nextRound(){return this.update({round:this.round+1,turn:this.turn===null?null:0});},
  _onUpdate(z){if('turn' in z||'round' in z)this._zdarzenia();},
  _zdarzenia(){
    const bylo=this._bylo??{round:0,combatantId:null},jest={round:this.round,turn:this.turn,combatantId:this.combatant?.id??null};
    Object.defineProperty(this,'_bylo',{value:jest,writable:true,configurable:true,enumerable:false});
    if(!this.started||wyznaczonyMG()?.id!==game.user.id)return;
    if(bylo.round===jest.round&&bylo.combatantId===jest.combatantId)return;
    const nowa=jest.round>bylo.round,kto=this.combatant;
    void (async()=>{if(nowa)await this._onStartRound({round:jest.round});if(kto)await this._onStartTurn(kto,jest);})().catch(e=>F.bledy.push({gdzie:'zdarzenia tury',error:e}));
  }
});
Combatant.prototype._onUpdate=function(z,o){
  if(!('initiative' in z||'defeated' in z))return;
  this.parent.setupTurns();if(typeof o.combatTurn==='number')this.parent._source.turn=o.combatTurn;this.parent._zdarzenia();
};
Hooks.on('createCombatant',c=>c.parent.setupTurns());
Hooks.on('createCombat',c=>{game.combat=c;});
Hooks.on('deleteCombat',()=>{game.combat=null;});
User.prototype.query=async function(nazwa,dane,{timeout}={}){return wyslij('zapytanie',{do:this.id,nazwa,dane,timeout});};

// ───────────── polecenia ─────────────
const niezlapane=[];process.on('unhandledRejection',e=>niezlapane.push(String(e?.message??e)));
// Łącze zachowuje kolejność: opóźniona zmiana dociera przed zapytaniem wysłanym po niej.
let wDrodze=0,lacze=Promise.resolve();
const odbierz=async m=>{
  if(m.typ==='operacja'){
    let w,blad;try{w=await zastosuj(m.tresc,m.od);}catch(e){blad=e;}
    if(m.od===id){const c=czeka.get(m.nr);czeka.delete(m.nr);blad?c.zle(blad):c.ok(w);}
  }else if(m.typ==='zapytanie')void (async()=>{
    let wynik,blad;try{const f=CONFIG.queries?.[m.tresc.nazwa];if(!f)throw Error('Nieznane zapytanie: '+m.tresc.nazwa);wynik=await f(m.tresc.dane,{user:game.users.get(m.od),timeout:m.tresc.timeout});}catch(e){blad=e.message;}
    parentPort.postMessage({typ:'odpowiedz',nr:m.nr,do:m.od,wynik:wynik===undefined?null:JSON.parse(JSON.stringify(wynik)),blad});
  })();
  else if(m.typ==='odpowiedz'){const c=czeka.get(m.nr);czeka.delete(m.nr);m.blad?c.zle(Error(m.blad)):c.ok(m.wynik);}
};
parentPort.on('message',async m=>{
  if(m.typ==='wykonaj'){
    let wynik,blad;try{wynik=await (0,eval)('('+m.kod+')')(m.arg,F);}catch(e){blad=e.stack??String(e);}
    parentPort.postMessage({typ:'wykonane',nr:m.nr,wynik:wynik===undefined?null:JSON.parse(JSON.stringify(wynik)),blad});
  }else if(m.typ==='stan')parentPort.postMessage({typ:'wykonane',nr:m.nr,wynik:{bledy:F.bledy.map(b=>b.gdzie+': '+(b.error?.message??b.error)),niezlapane,powiadomienia:F.powiadomienia.map(p=>p.typ+': '+p.tekst),czeka:czeka.size+wDrodze}});
  else{wDrodze++;lacze=lacze.then(async()=>{if(opoznienie)await new Promise(r=>setTimeout(r,opoznienie));await odbierz(m);wDrodze--;});}
});
await F.uruchomSystem(new URL('gahla-resurrected.mjs',korzen).href);
parentPort.postMessage({typ:'gotowy'});
