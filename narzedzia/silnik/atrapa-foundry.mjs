/**
 * Atrapa Foundry VTT: tyle API, ile potrzebuje system Gahla, żeby jego prawdziwy kod działał
 * bez Foundry — w Node (symulacje) i w przeglądarce (podgląd interfejsu).
 *
 * Nie zawiera żadnych zasad gry. Wszystko, co liczy, liczy kod z katalogu gahla-resurrected/.
 */

const G=globalThis;
const przegladarka=typeof document!=='undefined'&&typeof window!=='undefined';

// ───────────────────────────── narzędzia ─────────────────────────────
const ZNAKI='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
let licznikId=0;
/** Identyfikatory są kolejne, nie losowe: ta sama symulacja daje ten sam przebieg. */
function randomID(n=16){let x=++licznikId,s='';while(s.length<n){s=ZNAKI[x%62]+s;x=Math.floor(x/62);}return s;}
const jestObiektem=v=>v!==null&&typeof v==='object'&&(Object.getPrototypeOf(v)===Object.prototype||Object.getPrototypeOf(v)===null);
function kopia(v){if(v===null||typeof v!=='object')return v;if(Array.isArray(v))return v.map(kopia);if(!jestObiektem(v))return structuredClone(v);const w={};for(const k in v)w[k]=kopia(v[k]);return w;}
function getProperty(o,k){if(!k)return undefined;let v=o;for(const p of String(k).split('.')){if(v==null)return undefined;v=v[p];}return v;}
function setProperty(o,k,w){const c=String(k).split('.'),l=c.pop();let v=o;for(const p of c){if(!jestObiektem(v[p]))v[p]={};v=v[p];}const z=v[l]!==w;v[l]=w;return z;}
function expandObject(o){const w={};for(const[k,v]of Object.entries(o)){const x=jestObiektem(v)?expandObject(v):v;const stare=getProperty(w,k);if(jestObiektem(stare)&&jestObiektem(x))mergeObject(stare,x);else setProperty(w,k,x);}return w;}
function mergeObject(a,b){for(const[k,v]of Object.entries(b)){if(k.startsWith('-=')){delete a[k.slice(2)];continue;}if(jestObiektem(v)&&jestObiektem(a[k]))mergeObject(a[k],v);else a[k]=jestObiektem(v)?mergeObject({},v):kopia(v);}return a;}
/** Jak mergeObject, ale zmienione gałęzie dostają nowe obiekty, a stare odwołania nie widzą zmian. */
function dopisz(a,b){const w=jestObiektem(a)?{...a}:{};for(const[k,v]of Object.entries(b)){if(k.startsWith('-=')){delete w[k.slice(2)];continue;}w[k]=jestObiektem(v)?dopisz(w[k],v):kopia(v);}return w;}
function flattenObject(o,p=''){const w={};for(const[k,v]of Object.entries(o??{})){const s=p?p+'.'+k:k;if(jestObiektem(v)&&Object.keys(v).length)Object.assign(w,flattenObject(v,s));else w[s]=v;}return w;}
const escapeHTML=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#x27;'})[c]);

/** Kolekcja Foundry: Map, ale iteruje po wartościach i ma metody tablicowe. */
class Kolekcja extends Map{
  get contents(){return[...this.values()];}
  [Symbol.iterator](){return this.values();}
  find(f){for(const v of this.values())if(f(v))return v;}
  filter(f){return this.contents.filter(v=>f(v));}
  map(f){return this.contents.map(v=>f(v));}
  some(f){for(const v of this.values())if(f(v))return true;return false;}
  every(f){return!this.some(v=>!f(v));}
  reduce(f,s){return this.contents.reduce(f,s);}
  getName(n){return this.find(v=>v.name===n);}
}

// ───────────────────────────── pola danych ─────────────────────────────
class Pole{
  constructor(o={}){this.o=o;this.persisted=o.persisted!==false;}
  poczatek(){const i=this.o.initial;return typeof i==='function'?i():kopia(i);}
  czysc(v){return v===undefined?this.poczatek():v;}
  /** Odczyt danych, które zapis już oczyścił. */
  wczytaj(v){return this.persisted&&v!==undefined?kopia(v):this.czysc(undefined);}
}
class NumberField extends Pole{
  czysc(v){if(v===undefined||v===null||v==='')return v===null&&this.o.nullable?null:(this.poczatek()??null);
    v=Number(v);if(!Number.isFinite(v))throw Error('Pole liczbowe dostało wartość nieliczbową.');
    if(this.o.integer)v=Math.round(v);if(Number.isFinite(this.o.min))v=Math.max(v,this.o.min);if(Number.isFinite(this.o.max))v=Math.min(v,this.o.max);return v;}
}
class BooleanField extends Pole{czysc(v){return v===undefined?Boolean(this.poczatek()):Boolean(v);}}
class StringField extends Pole{czysc(v){return v===undefined?(this.poczatek()??''):v===null?(this.o.nullable?null:''):String(v);}}
class ArrayField extends Pole{constructor(e,o={}){super(o);this.e=e;}
  czysc(v){if(v===undefined)v=this.poczatek()??[];if(!Array.isArray(v))v=jestObiektem(v)?Object.values(v):[v];return v.map(x=>this.e.czysc(x));}}
class ObjectField extends Pole{czysc(v){return v===undefined?(this.poczatek()??{}):kopia(v);}}
class SchemaField extends Pole{
  constructor(p,o={}){super(o);this.p=Object.entries(p);this.klucze=new Set(Object.keys(p));}
  czysc(v){const w={};for(const[k,f]of this.p)w[k]=f.czysc(f.persisted?v?.[k]:undefined);return w;}
  wczytaj(v){if(!this.persisted||v===undefined)return this.czysc(undefined);const w={};for(const[k,f]of this.p)w[k]=f.wczytaj(v[k]);return w;}
}
const fields={DataField:Pole,NumberField,BooleanField,StringField,ArrayField,SetField:ArrayField,ObjectField,SchemaField,HTMLField:StringField,FilePathField:StringField};

const schematy=new WeakMap();
class TypeDataModel{
  static defineSchema(){return{};}
  static get schema(){let s=schematy.get(this);if(!s)schematy.set(this,s=new SchemaField(this.defineSchema()));return s;}
  constructor(dane={},{parent=null}={}){
    Object.defineProperty(this,'parent',{value:parent,enumerable:false});
    for(const[k,f]of new.target.schema.p)this[k]=f.wczytaj(dane?.[k]);
  }
  toObject(){const w={};for(const[k,v]of Object.entries(this))w[k]=kopia(v);return w;}
  prepareBaseData(){}
  prepareDerivedData(){}
}

// ───────────────────────────── haki ─────────────────────────────
const haki=new Map();let nrHaka=0;
const Hooks={
  on(n,f){const id=++nrHaka;if(!haki.has(n))haki.set(n,[]);haki.get(n).push({id,f});return id;},
  once(n,f){const id=Hooks.on(n,(...a)=>{Hooks.off(n,id);return f(...a);});return id;},
  off(n,x){const l=haki.get(n);if(l)haki.set(n,l.filter(h=>h.id!==x&&h.f!==x));},
  call(n,...a){for(const h of haki.get(n)??[])if(h.f(...a)===false)return false;return true;},
  callAll(n,...a){for(const h of haki.get(n)??[]){try{const r=h.f(...a);r?.catch?.(e=>zglos(e,n));}catch(e){zglos(e,n);}}return true;}
};
const bledy=[];
function zglos(e,gdzie=''){bledy.push({gdzie,error:e});if(!ustawienia.cicho)console.error('[atrapa]',gdzie,e);}

// ───────────────────────────── dokumenty ─────────────────────────────
const ustawienia={cicho:false,czat:200};
const poUuid=new Map();
/** Bez sieci zmiana działa od razu. Z siecią (dwaj-klienci.mjs) idzie do serwera i wraca do każdego klienta. */
let siec=null;
export const podlaczSiec=f=>{siec=f;};

class Dokument{
  static documentName='Document';
  constructor(dane={},{parent=null}={}){
    const d=kopia(dane);d._id??=randomID();d.flags??={};
    Object.defineProperty(this,'_source',{value:d,writable:true,enumerable:false});
    Object.defineProperty(this,'parent',{value:parent,writable:true,enumerable:false});
    Object.defineProperty(this,'_brudny',{value:true,writable:true,enumerable:false});
    Object.defineProperty(this,'_system',{value:null,writable:true,enumerable:false});
    const M=G.CONFIG?.[this.documentName]?.dataModels?.[d.type];
    if(M)d.system=trwale(M,d.system);
    Object.defineProperty(this,'_Model',{value:M,enumerable:false});
  }
  get documentName(){return this.constructor.documentName;}
  get id(){return this._source._id;} get _id(){return this._source._id;}
  get uuid(){return(this.parent?this.parent.uuid+'.':'')+this.documentName+'.'+this.id;}
  get name(){return this._source.name??'';} set name(v){this._source.name=v;}
  get type(){return this._source.type;} get img(){return this._source.img??'icons/svg/mystery-man.svg';}
  get flags(){return this._source.flags;} get folder(){const f=this._source.folder;return f?G.game.folders.get(f)??null:null;}
  get ownership(){return this._source.ownership??{default:0};}
  get isOwner(){return Boolean(G.game.user?.isGM||this.testUserPermission(G.game.user,'OWNER'));}
  get hasPlayerOwner(){return G.game.users.some(u=>!u.isGM&&this.testUserPermission(u,'OWNER'));}
  testUserPermission(u,p='OWNER'){if(!u)return false;if(u.isGM)return true;if(this.parent)return this.parent.testUserPermission(u,p);
    const w={NONE:0,LIMITED:1,OBSERVER:2,OWNER:3}[p]??Number(p);return Number(this.ownership[u.id]??this.ownership.default??0)>=w;}
  get system(){if(this._brudny)this.prepareData();return this._system;}
  prepareData(){
    if(!this._Model){this._brudny=false;this._system=this._source.system??{};return;}
    this._brudny=false;this._system=new this._Model(this._source.system,{parent:this});
    this._system.prepareBaseData();this._system.prepareDerivedData();
  }
  _zabrudz(){this._brudny=true;this.parent?._zabrudz?.();}
  toObject(){const d=kopia(this._source);if(this.items)d.items=this.items.contents.map(i=>i.toObject());if(this.effects)d.effects=this.effects.contents.map(e=>e.toObject());return d;}
  getFlag(n,k){return getProperty(this.flags?.[n],k);}
  setFlag(n,k,v){return this.update({[`flags.${n}.${k}`]:v});}
  unsetFlag(n,k){const c=k.split('.'),l=c.pop();return this.update({[['flags',n,...c,'-='+l].join('.')]:null});}
  // Foundry odtwarza flagi po każdej zmianie, więc wcześniej pobrany obiekt flag zostaje stary.
  updateSource(z){const e=expandObject(z),{flags,...r}=e;mergeObject(this._source,r);if(flags)this._source.flags=dopisz(this._source.flags,flags);if(e.system&&this._Model)trwale(this._Model,this._source.system,e.system);this._zabrudz();return e;}
  async update(z={},opcje={}){
    if(Object.keys(z).length===0)return this;
    const zmiany=expandObject(z);
    if(Hooks.call('preUpdate'+this.documentName,this,zmiany,opcje,G.game.user?.id)===false)return undefined;
    if(siec)return siec({rodzaj:'update',typ:this.documentName,doc:this,zmiany,opcje});
    return this._zapisz(zmiany,opcje,G.game.user?.id);
  }
  /** Zmiana przyjęta przez serwer: zapis i haki, także u klientów, którzy jej nie zlecili. */
  _zapisz(zmiany,opcje,kto){
    this.updateSource(zmiany);
    this._onUpdate?.(zmiany,opcje);
    Hooks.callAll('update'+this.documentName,this,zmiany,opcje,kto);
    odswiez(this);
    return this;
  }
  async delete(opcje={}){
    if(Hooks.call('preDelete'+this.documentName,this,opcje,G.game.user?.id)===false)return undefined;
    if(siec)return siec({rodzaj:'delete',typ:this.documentName,doc:this,opcje});
    return this._usun(opcje,G.game.user?.id);
  }
  _usun(opcje,kto){
    (this.parent?.[KOLEKCJA_WL[this.documentName]]??KOLEKCJA_SW[this.documentName]?.())?.delete(this.id);
    poUuid.delete(this.uuid);this.parent?._zabrudz?.();
    Hooks.callAll('delete'+this.documentName,this,opcje,kto);odswiez(this);return this;
  }
  static async create(d,o={}){const w=await this.createDocuments(Array.isArray(d)?d:[d],o);return Array.isArray(d)?w:w[0];}
  static async createDocuments(lista,opcje={}){
    const n=this.documentName,K=G.CONFIG?.[n]?.documentClass??this,parent=opcje.parent??null,wynik=[];
    for(const dane of lista){
      const zrodlo=dane instanceof Dokument?dane.toObject():kopia(dane);
      if(!(opcje.keepId&&zrodlo._id))delete zrodlo._id;
      const zbior=parent?parent[KOLEKCJA_WL[n]]:KOLEKCJA_SW[n]?.();
      let doc=new K(zrodlo,{parent});
      // Licznik identyfikatorów cofa się między walkami, więc nowy dokument nie może zająć miejsca istniejącego.
      while(!zrodlo._id&&zbior?.has(doc.id))doc=new K(zrodlo,{parent});
      if(Hooks.call('preCreate'+n,doc,zrodlo,opcje,G.game.user?.id)===false)continue;
      if(siec){const o=doc.toObject();for(const pole of['items','effects'])if(Array.isArray(zrodlo[pole]))o[pole]=zrodlo[pole];const w=await siec({rodzaj:'create',typ:n,parent,dane:o,opcje});if(w)wynik.push(w);continue;}
      zbior?.set(doc.id,doc);
      poUuid.set(doc.uuid,doc);parent?._zabrudz?.();wynik.push(doc);
      for(const[pole,Kl]of[['items','Item'],['effects','ActiveEffect']])if(doc[pole] instanceof Kolekcja&&Array.isArray(zrodlo[pole])){delete doc._source[pole];await G[Kl].createDocuments(zrodlo[pole],{parent:doc,keepId:true});}
      Hooks.callAll('create'+n,doc,opcje,G.game.user?.id);odswiez(doc);
    }
    return wynik;
  }
  get sheet(){if(!this._arkusz)Object.defineProperty(this,'_arkusz',{value:zrobArkusz(this),writable:true,enumerable:false});return this._arkusz;}
}
/** Dokument utworzony przez innego klienta albo wczytany ze świata: bez haków „pre” i bez haków dla zawartości. */
export function przyjmijDokument(n,dane,{parent=null,opcje={},kto=null,haki=true}={}){
  const K=G.CONFIG?.[n]?.documentClass??G[n],doc=new K(kopia(dane),{parent}),zbior=parent?parent[KOLEKCJA_WL[n]]:KOLEKCJA_SW[n]?.();
  zbior?.set(doc.id,doc);poUuid.set(doc.uuid,doc);parent?._zabrudz?.();
  for(const[pole,x]of[['items','Item'],['effects','ActiveEffect']])if(doc[pole] instanceof Kolekcja&&Array.isArray(dane[pole])){delete doc._source[pole];for(const d of dane[pole])przyjmijDokument(x,d,{parent:doc,haki:false});}
  if(haki){Hooks.callAll('create'+n,doc,opcje,kto);odswiez(doc);}
  return doc;
}
/** Czyści dane trwałe według schematu; z listą zmian poprawia na miejscu tylko dotknięte pola. */
function trwale(M,sys,zmiany=null){const w=zmiany?sys:{};if(zmiany){for(const k in sys)if(!M.schema.klucze.has(k))delete sys[k];}
  for(const[k,f]of M.schema.p)if(f.persisted){if(!zmiany||k in zmiany)w[k]=bezPochodnych(f,f.czysc(sys?.[k]));}else if(zmiany)delete w[k];return w;}
function bezPochodnych(f,v){if(!(f instanceof SchemaField))return v;const w={};for(const[k,p]of f.p)if(p.persisted)w[k]=bezPochodnych(p,v?.[k]);return w;}
const KOLEKCJA_WL={Item:'items',ActiveEffect:'effects',Combatant:'combatants',Token:'tokens'};
const KOLEKCJA_SW={Actor:()=>G.game.actors,Item:()=>G.game.items,ChatMessage:()=>G.game.messages,Combat:()=>G.game.combats,Folder:()=>G.game.folders,Scene:()=>G.game.scenes,Macro:()=>G.game.macros,User:()=>G.game.users};

const osadzone=(Baza,...pola)=>class extends Baza{
  constructor(d,o){super(d,o);for(const p of pola)Object.defineProperty(this,p,{value:new Kolekcja(),enumerable:false});}
  async createEmbeddedDocuments(n,l,o={}){return(G.CONFIG[n]?.documentClass??G[n]).createDocuments(l,{...o,parent:this});}
  async updateEmbeddedDocuments(n,l,o={}){const w=[];for(const{_id,id,...z}of l){const d=this[KOLEKCJA_WL[n]].get(_id??id);if(d)w.push(await d.update(z,o));}return w;}
  async deleteEmbeddedDocuments(n,ids,o={}){const w=[];for(const id of ids){const d=this[KOLEKCJA_WL[n]].get(id);if(d)w.push(await d.delete(o));}return w;}
};
class Actor extends osadzone(Dokument,'items','effects'){static documentName='Actor';
  get statuses(){const s=new Set();for(const e of this.effects)if(!e.disabled)for(const x of e.statuses)s.add(x);return s;}
  get prototypeToken(){return this._source.prototypeToken??{};} get isToken(){return false;}
  getActiveTokens(){return[];} getRollData(){return this.system;}
  prepareData(){if(this._liczy)return;Object.defineProperty(this,'_liczy',{value:true,writable:true,enumerable:false,configurable:true});try{super.prepareData();}finally{this._liczy=false;}}
}
class Item extends osadzone(Dokument,'effects'){static documentName='Item';get actor(){return this.parent;}get isEmbedded(){return Boolean(this.parent);}}
class ActiveEffect extends Dokument{static documentName='ActiveEffect';
  constructor(d,o){super(d,o);Object.defineProperty(this,'statuses',{get:()=>new Set(this._source.statuses??[]),enumerable:false});}
  get disabled(){return Boolean(this._source.disabled);} get origin(){return this._source.origin??null;} get changes(){return this._source.changes??[];}
  get duration(){return this._source.duration??{};} get description(){return this._source.description??'';}}
class Folder extends Dokument{static documentName='Folder';}
class Macro extends Dokument{static documentName='Macro';get command(){return this._source.command;}}
class Scene extends Dokument{static documentName='Scene';constructor(d,o){super(d,o);Object.defineProperty(this,'tokens',{value:new Kolekcja(),enumerable:false});}get active(){return Boolean(this._source.active);}}
class User extends Dokument{static documentName='User';get isGM(){return Boolean(this._source.isGM);}get active(){return this._source.active!==false;}get character(){return G.game.actors.get(this._source.character)??null;}
  constructor(d,o){super(d,o);Object.defineProperty(this,'targets',{value:Object.assign(new Set(),{first(){return this.values().next().value;}}),enumerable:false});}
  can(){return this.isGM;} getHotbarMacros(){return[];} get hotbar(){return{};} async assignHotbarMacro(){return this;}
  async query(name,data,options={}){const handler=G.CONFIG.queries?.[name];if(typeof handler!=='function')throw Error('Nieznane zapytanie: '+name);const caller=G.game.user;G.game.user=this;try{return await handler(kopia(data),{timeout:options.timeout,user:caller});}finally{G.game.user=caller;}}}
class ChatMessage extends Dokument{static documentName='ChatMessage';
  get content(){return this._source.content??'';} get speaker(){return this._source.speaker??{};} get author(){return G.game.users.get(this._source.author)??G.game.user;} get isAuthor(){return true;}
  static getSpeaker({actor}={}){return{alias:actor?.name??'',actor:actor?.id};}
  static async createDocuments(l,o){const w=await super.createDocuments(l.map(x=>({author:G.game.user?.id,...x})),o);const m=G.game.messages;while(m.size>ustawienia.czat){const k=m.keys().next().value;poUuid.delete(m.get(k).uuid);m.delete(k);}return w;}}
class Combatant extends Dokument{static documentName='Combatant';
  get actor(){return G.game.actors.get(this._source.actorId)??null;} get combat(){return this.parent;} get token(){return null;} get name(){return this._source.name??this.actor?.name??'';}
  get initiative(){return this._source.initiative??null;} set initiative(v){this._source.initiative=v;} get defeated(){return Boolean(this._source.defeated);} get isDefeated(){return this.defeated;} get actorId(){return this._source.actorId;}
  get hidden(){return false;} get isNPC(){return!this.actor?.hasPlayerOwner;}
  _onUpdate(z){if('initiative' in z||'defeated' in z)this.parent?.setupTurns();}}
class Combat extends osadzone(Dokument,'combatants'){static documentName='Combat';
  constructor(d,o){super(d,o);this._source.round??=0;this._source.turn??=null;this.setupTurns();}
  get round(){return this._source.round;} get turn(){return this._source.turn;} get started(){return this.round>0;} get active(){return true;} get scene(){return null;}
  get turns(){return this._kolejnosc;} get combatant(){return this.turn===null?null:this.turns[this.turn]??null;} get current(){return{round:this.round,turn:this.turn,combatantId:this.combatant?.id};}
  setupTurns(){const s=(a,b)=>(b.initiative??-Infinity)-(a.initiative??-Infinity)||(a.id>b.id?1:-1);Object.defineProperty(this,'_kolejnosc',{value:this.combatants.contents.sort(s),writable:true,enumerable:false,configurable:true});return this._kolejnosc;}
  async createEmbeddedDocuments(n,l,o){const w=await super.createEmbeddedDocuments(n,l,o);this.setupTurns();return w;}
  async setInitiative(id,v){const kto=this.combatant?.id,c=this.combatants.get(id);await c?.update({initiative:v});if(kto){const t=this.turns.findIndex(x=>x.id===kto);if(t>=0)this._source.turn=t;}}
  async update(z,o={}){const byl=this.combatant?.id;const w=await super.update(z,o);const jest=this.combatant;if(this.started&&jest&&'turn' in z&&jest.id!==byl){await this._onEnter(jest);await this._onStartTurn(jest,{});}return w;}
  async _onEnter(){} async _onStartRound(){} async _onStartTurn(){} async _onEndTurn(){} async _onEndRound(){} async _onExit(){}
  async startCombat(){await super.update({round:1,turn:this.turns.length?0:null});await this._onStartRound({round:1});return this;}
  async nextRound(){const r=this.round+1;await super.update({round:r,turn:this.turns.length?0:null});await this._onStartRound({round:r});return this;}
  async nextTurn(){const t=(this.turn??-1)+1;return t>=this.turns.length?this.nextRound():this.update({turn:t});}
  async previousTurn(){return this;} async previousRound(){return this;} async endCombat(){return this.delete();} async rollInitiative(){return this;} async resetAll(){return this;}
}
class Roll{constructor(f){this.formula=f;this.total=0;}
  async evaluate(){let s=0;for(const m of String(this.formula).replace(/\s/g,'').matchAll(/([+-]?)(\d+)(?:d(\d+))?/g)){const z=m[1]==='-'?-1:1;if(m[3])for(let i=0;i<+m[2];i++)s+=z*(Math.floor(G.CONFIG.Dice.randomUniform()*+m[3])+1);else s+=z*+m[2];}this.total=s;return this;}
  async toMessage(d={}){return ChatMessage.create({content:'<div class="dice-roll">'+this.total+'</div>',...d});}}

// ───────────────────────────── okna ─────────────────────────────
const otwarte=new Map();let nrOkna=0,wierzch=100;const szablony=new Map();
function scalOpcje(K){const l=[];for(let k=K;k&&k!==Function.prototype;k=Object.getPrototypeOf(k))if(Object.hasOwn(k,'DEFAULT_OPTIONS'))l.unshift(k.DEFAULT_OPTIONS);
  const w={classes:[],actions:{},position:{},window:{},form:{}};for(const o of l)for(const[k,v]of Object.entries(o))w[k]=k==='classes'?[...w.classes,...v]:jestObiektem(v)?{...w[k],...v}:v;return w;}
class ApplicationV2{
  static DEFAULT_OPTIONS={tag:'div',window:{title:'',frame:true,resizable:false},position:{width:600,height:'auto'}};
  constructor(o={}){const b=scalOpcje(new.target);this.options={...b,...o,window:{...b.window,...o.window},position:{...b.position,...o.position},classes:[...b.classes,...(o.classes??[])],actions:{...b.actions,...o.actions}};
    this.id=o.id??this.options.id?.replace?.('{id}',++nrOkna)??'app-'+(++nrOkna);this.element=null;this.rendered=false;this.position={...this.options.position};}
  get title(){return this.options.window.title??'';} get state(){return this.rendered?2:0;} get window(){return{content:this.element?.querySelector('.window-content')};}
  async _prepareContext(){return{};} async _onRender(){} _onFirstRender(){} _onClose(){} async _preClose(){}
  async render(o={}){
    if(!przegladarka)return this;
    const opcje=typeof o==='boolean'?{force:o}:o;if(!this.rendered&&!opcje.force)return this;
    const pierwszy=!this.rendered,ctx=await this._prepareContext(opcje),tresc=await this._renderHTML(ctx,opcje);
    if(!this.element)this.element=this._rama();
    const cel=this.element.querySelector('.window-content')??this.element;this._replaceHTML(tresc,cel,opcje);
    this.element.querySelector('.window-title')?.replaceChildren(this.title);
    this.rendered=true;otwarte.set(this.id,this);
    if(pierwszy)await this._onFirstRender(ctx,opcje);
    await this._onRender(ctx,opcje);
    Hooks.callAll('renderApplicationV2',this,this.element,ctx,opcje);
    return this;
  }
  _rama(){
    const e=document.createElement(this.options.tag==='dialog'?'dialog':this.options.tag||'div');e.id=this.id;e.className=['application',...this.options.classes].join(' ');
    e.innerHTML=`<header class="window-header"><i class="window-icon fa-fw ${this.options.window.icon??''}" ></i><h1 class="window-title"></h1><button type="button" class="header-control icon fas fa-xmark" data-action="close" aria-label="Zamknij okno"></button></header><section class="window-content"></section>${this.options.window.resizable?'<div class="window-resize-handle"></div>':''}`;
    (G.__pulpit??document.body).append(e);this.element=e;this.setPosition(this.position);e.style.zIndex=++wierzch;
    e.addEventListener('pointerdown',()=>{e.style.zIndex=++wierzch;},true);
    e.addEventListener('click',z=>{const t=z.target.closest('[data-action]');if(!t||!e.contains(t)||t.disabled)return;const n=t.dataset.action;if(n==='close')return void this.close();
      const a=this.options.actions[n],f=typeof a==='function'?a:a?.handler;if(!f)return;z.preventDefault();Promise.resolve().then(()=>f.call(this,z,t)).catch(b=>zglos(b,'akcja '+n));});
    const h=e.querySelector('.window-header');h.addEventListener('pointerdown',z=>{if(z.target.closest('button'))return;const x=z.clientX-e.offsetLeft,y=z.clientY-e.offsetTop;h.setPointerCapture(z.pointerId);h.onpointermove=m=>this.setPosition({left:m.clientX-x,top:m.clientY-y});h.onpointerup=()=>h.onpointermove=null;});
    if(e.tagName==='FORM'){e.addEventListener('submit',z=>{z.preventDefault();void this._wyslij(z);});e.addEventListener('change',z=>{if(this.options.form.submitOnChange)void this._wyslij(z);});}
    return e;
  }
  async submit(){await this._wyslij(new Event('submit'));}
  async _wyslij(z){const fd=formularz(this.element);await this.options.form.handler?.call(this,z,this.element,{object:fd});if(this.options.form.closeOnSubmit)await this.close();}
  setPosition(p={}){Object.assign(this.position,p);const s=this.element?.style;if(!s)return this.position;const px=v=>typeof v==='number'?v+'px':v;const{width,height,left,top}=this.position;
    s.width=width==='auto'?'':px(Math.min(width,innerWidth));s.height=height==='auto'?'':px(Math.min(height,innerHeight));s.left=px(left??Math.max(0,(innerWidth-(+width||600))/2));s.top=px(top??Math.max(0,(innerHeight-(+height||400))/2));return this.position;}
  bringToFront(){if(this.element)this.element.style.zIndex=++wierzch;} minimize(){} maximize(){}
  async close(){if(!this.rendered)return this;await this._preClose();this.element?.remove();this.element=null;this.rendered=false;otwarte.delete(this.id);this._onClose({});Hooks.callAll('closeApplicationV2',this);return this;}
  static *instances(){yield*otwarte.values();}
}
function formularz(root){const w={};for(const e of root.querySelectorAll('input[name],select[name],textarea[name]')){if(e.disabled||e.type==='radio'&&!e.checked)continue;const v=e.type==='checkbox'?e.checked:e.type==='number'?(e.value===''?null:Number(e.value)):e.multiple?[...e.selectedOptions].map(o=>o.value):e.value;w[e.name]=e.name in w?[].concat(w[e.name],v):v;}return w;}
async function renderTemplate(sciezka,ctx){let s=szablony.get(sciezka);if(!s){const t=await(await fetch('/'+sciezka)).text();s=G.Handlebars.compile(t);szablony.set(sciezka,s);}return s(ctx,{allowProtoPropertiesByDefault:true,allowProtoMethodsByDefault:true});}
const HandlebarsApplicationMixin=B=>class extends B{
  async _renderHTML(ctx,o){const w={};for(const[id,p]of Object.entries(this.constructor.PARTS)){const t=document.createElement('template');t.innerHTML=(await renderTemplate(p.template,ctx)).trim();const e=t.content.firstElementChild;e.dataset.applicationPart=id;w[id]=e;}return w;}
  _replaceHTML(w,cel){for(const[id,e]of Object.entries(w)){const s=cel.querySelector(`:scope > [data-application-part="${id}"]`);if(s)s.replaceWith(e);else cel.append(e);}}
};
class DocumentSheetV2 extends ApplicationV2{
  static DEFAULT_OPTIONS={tag:'form'};
  constructor(o={}){super(o);this.document=o.document;}
  get isEditable(){return this.document.isOwner;} get title(){return this.document.name;}
  async _wyslij(z){const{...d}=expandObject(formularz(this.element));const x=this._processFormData?this._processFormData(z,this.element,{object:formularz(this.element)}):d;await this.document.update(x);}
  _processFormData(z,f,fd){return expandObject(fd.object);}
}
class ActorSheetV2 extends DocumentSheetV2{get actor(){return this.document;}}
class ItemSheetV2 extends DocumentSheetV2{get item(){return this.document;}get actor(){return this.document.parent;}}
const arkusze={Actor:{},Item:{}};
function zrobArkusz(doc){const K=arkusze[doc.documentName]?.[doc.type];return K?new K({document:doc}):null;}
let kolejka=new Set();
function odswiez(doc){if(!przegladarka||!otwarte.size)return;for(let d=doc;d;d=d.parent)kolejka.add(d);if(kolejka.zaplanowana)return;kolejka.zaplanowana=true;
  queueMicrotask(()=>{const k=kolejka;kolejka=new Set();for(const a of otwarte.values())if(a.document&&k.has(a.document))a.render().catch(e=>zglos(e,'render'));});}

/** Okna dialogowe: w symulacji odpowiada strategia (ustawDialog), w przeglądarce człowiek. */
let odpowiadacz=null;
class DialogV2 extends ApplicationV2{
  static async _pytaj(typ,cfg){
    if(odpowiadacz){const o=await odpowiadacz(typ,cfg);if(o!==undefined)return o;}
    if(!przegladarka)throw Error('Nieobsłużone okno: '+(cfg.window?.title??typ));
    return oknoDialogu(typ,cfg);
  }
  static confirm(c={}){return DialogV2._pytaj('confirm',c);} static prompt(c={}){return DialogV2._pytaj('prompt',c);} static wait(c={}){return DialogV2._pytaj('wait',c);} static input(c={}){return DialogV2._pytaj('input',c);}
}
function oknoDialogu(typ,c){return new Promise(ok=>{
  const guziki=c.buttons??(typ==='confirm'?[{action:'yes',label:'Tak',default:true,...c.yes},{action:'no',label:'Nie',...c.no}]:[{action:'ok',label:'Zatwierdź',default:true,...c.ok}]);
  const e=document.createElement('dialog');e.className=['application','dialog',...(c.classes??[])].join(' ');
  e.innerHTML=`<header class="window-header"><h1 class="window-title">${escapeHTML(c.window?.title??'')}</h1><button type="button" class="header-control icon fas fa-xmark" data-x aria-label="Zamknij okno"></button></header><section class="window-content"><form class="dialog-form standard-form"><div class="dialog-content standard-form"></div><footer class="form-footer">${guziki.map((g,i)=>`<button type="${g.default||guziki.length===1?'submit':'button'}" data-i="${i}" class="${g.class??''}">${g.icon?`<i class="${g.icon}"></i>`:''}<span>${g.label??g.action}</span></button>`).join('')}</footer></form></section>`;
  const t=e.querySelector('.dialog-content');if(typeof c.content==='string')t.innerHTML=c.content;else if(c.content)t.append(c.content);
  (G.__pulpit??document.body).append(e);e.style.zIndex=++wierzch;e.style.width=Math.min(Number(c.position?.width)||480,innerWidth)+'px';e.show?.();
  const app={element:e,close:()=>koniec(null)};let zrobione=false;
  const koniec=v=>{if(zrobione)return;zrobione=true;e.remove();Hooks.callAll('closeApplicationV2',app);ok(v);};
  const wcisnij=async(i,z)=>{const g=guziki[i],form=e.querySelector('form'),b=e.querySelector(`[data-i="${i}"]`);let v=await g.callback?.(z,b,app);if(v===undefined)v=typ==='confirm'?g.action==='yes':typ==='input'?formularz(form):g.action;koniec(v);};
  e.querySelector('form').addEventListener('submit',z=>{z.preventDefault();void wcisnij(Math.max(0,guziki.findIndex(g=>g.default)),z);});
  e.addEventListener('click',z=>{if(z.target.closest('[data-x]'))return koniec(null);const b=z.target.closest('footer [data-i]');if(b&&b.type!=='submit')void wcisnij(+b.dataset.i,z);});
  e.addEventListener('keydown',z=>{if(z.key==='Escape')koniec(null);});
  c.render?.({},app);Hooks.callAll('renderApplicationV2',app,e,{},{});e.querySelector('[autofocus]')?.focus();
});}

// ───────────────────────────── świat ─────────────────────────────
/** Generator liczb losowych z ziarnem (mulberry32). */
export function los(ziarno=1){let a=ziarno>>>0;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const powiadomienia=[];
const powiadom=typ=>(tekst)=>{powiadomienia.push({typ,tekst:String(tekst)});if(powiadomienia.length>500)powiadomienia.shift();G.__powiadom?.(typ,String(tekst));};

/** Zakłada świat i globalne nazwy Foundry. Wołać raz, przed importem systemu. */
export function zalozSwiat({ziarno=1,cicho=true,wersja='0.0.0',mg=true}={}){
  ustawienia.cicho=cicho;
  Object.assign(G,{Hooks,Actor,Item,ActiveEffect,Folder,Macro,Scene,User,ChatMessage,Combat,Combatant,Roll,
    CONST:{DOCUMENT_OWNERSHIP_LEVELS:{NONE:0,LIMITED:1,OBSERVER:2,OWNER:3},ACTIVE_EFFECT_MODES:{CUSTOM:0,MULTIPLY:1,ADD:2,OVERRIDE:5}},
    CONFIG:{Dice:{randomUniform:los(ziarno)},queries:{},statusEffects:[],Actor:{documentClass:Actor,dataModels:{}},Item:{documentClass:Item,dataModels:{}},Combat:{documentClass:Combat},Combatant:{documentClass:Combatant},ActiveEffect:{documentClass:ActiveEffect},ChatMessage:{documentClass:ChatMessage}},
    ui:{notifications:{info:powiadom('info'),warn:powiadom('warn'),error:powiadom('error')}},
    canvas:{ready:false,tokens:{controlled:[],placeables:[]},scene:null,grid:{}},
    fromUuid:async u=>poUuid.get(u)??null,fromUuidSync:u=>poUuid.get(u)??null});
  const zapisane=new Map(),opisy=new Map();
  G.game={system:{id:'gahla-resurrected',version:wersja,flags:{}},world:{id:'atrapa',title:'Atrapa'},time:{worldTime:0},version:'14.0',ready:false,
    actors:new Kolekcja(),items:new Kolekcja(),messages:new Kolekcja(),combats:new Kolekcja(),folders:new Kolekcja(),scenes:new Kolekcja(),macros:new Kolekcja(),users:new Kolekcja(),packs:new Kolekcja(),modules:new Map(),
    socket:{on(){},emit(){}},i18n:{localize:s=>s,format:s=>s},combat:null,
    settings:{register(n,k,d){opisy.set(n+'.'+k,d);},registerMenu(){},get(n,k){const x=n+'.'+k;return zapisane.has(x)?zapisane.get(x):kopia(opisy.get(x)?.default);},async set(n,k,v){zapisane.set(n+'.'+k,v);opisy.get(n+'.'+k)?.onChange?.(v);return v;},settings:opisy}};
  const zarejestruj=(D,_s,K,o)=>{for(const t of o.types??[])arkusze[D.documentName][t]=K;};
  G.foundry={
    abstract:{TypeDataModel,DataModel:TypeDataModel},data:{fields},documents:{Actor,Item,ActiveEffect,ChatMessage,Combat},
    utils:{randomID,deepClone:kopia,duplicate:kopia,escapeHTML,getProperty,setProperty,hasProperty:(o,k)=>getProperty(o,k)!==undefined,expandObject,flattenObject,mergeObject:(a,b,o={})=>mergeObject(o.inplace===false?kopia(a):a,expandObject(b)),debounce:(f,t)=>{let h;return(...a)=>{clearTimeout(h);h=setTimeout(()=>f(...a),t);};},isNewerVersion:(a,b)=>String(a).localeCompare(String(b),undefined,{numeric:true})>0,saveDataToFile(){},fetchJsonWithTimeout:async u=>(await fetch(u)).json()},
    applications:{instances:otwarte,api:{ApplicationV2,DialogV2,DocumentSheetV2,HandlebarsApplicationMixin},sheets:{ActorSheetV2,ItemSheetV2},handlebars:{renderTemplate},sidebar:{tabs:{}},ux:{TextEditor:{implementation:{enrichHTML:async s=>s}}},
      apps:{FilePicker:{implementation:class{async browse(){}}},DocumentSheetConfig:{registerSheet:zarejestruj,unregisterSheet(){},getSheetClassesForSubType:()=>({defaultClass:'gahla-resurrected.GahlaActorSheet'}),updateDefaultSheets(){}}}}
  };
  if(!przegladarka)G.document??={sluchacze:[],addEventListener(t,f){this.sluchacze.push({t,f});},removeEventListener(){},querySelector:()=>null,querySelectorAll:()=>[]};
  G.Handlebars??={helpers:{},registerHelper(n,f){this.helpers[n]=f;},compile(){throw Error('Szablony renderuje tylko podgląd w przeglądarce.');}};
  const pomocnicy={eq:(a,b)=>a===b,ne:(a,b)=>a!==b,lt:(a,b)=>a<b,gt:(a,b)=>a>b,lte:(a,b)=>a<=b,gte:(a,b)=>a>=b,not:a=>!a,and:(...a)=>a.slice(0,-1).every(Boolean),or:(...a)=>a.slice(0,-1).some(Boolean),concat:(...a)=>a.slice(0,-1).join(''),checked:v=>v?'checked':'',disabled:v=>v?'disabled':'',localize:s=>s};
  for(const[n,f]of Object.entries(pomocnicy))if(!G.Handlebars.helpers[n])G.Handlebars.registerHelper(n,f);
  const u=new User({_id:'UzytkownikMG00000',name:'MG',isGM:mg,active:true});G.game.users.set(u.id,u);G.game.user=u;
  return G.game;
}
/** Wczytuje prawdziwy system i uruchamia jego haki init/ready. */
export async function uruchomSystem(url){
  await import(url);
  Hooks.callAll('init');G.game.ready=true;Hooks.callAll('ready');await spokoj();return G.game.gahla;
}
/** Czeka, aż dokończą się zadania w tle uruchomione przez haki. */
export const spokoj=()=>new Promise(r=>typeof setImmediate==='function'?setImmediate(r):setTimeout(r));
/** Klika przycisk karty czatu w Node: woła te same procedury systemu, które w Foundry woła mysz. */
export async function kliknij(wiadomosc,dane){
  const b={dataset:{...dane},disabled:false,closest(w){return w.includes('data-message-id')?{dataset:{messageId:wiadomosc.id}}:w.includes('data-action')?b:null;}};
  for(const{t,f}of[...G.document.sluchacze])if(t==='click')await f({target:b,preventDefault(){},stopPropagation(){}});return b;
}
export const ustawLos=f=>{G.CONFIG.Dice.randomUniform=f;};
export const dajLos=()=>G.CONFIG.Dice.randomUniform;
export const ustawDialog=f=>{odpowiadacz=f;};
/** Numeracja od stałej liczby: kolejność remisów nie zależy od tego, co działo się wcześniej w procesie. */
export const numerujOd=n=>{licznikId=n;};
export function wyczyscSwiat(){for(const k of['actors','items','messages','combats','folders'])G.game[k].clear();poUuid.clear();G.game.combat=null;powiadomienia.length=0;bledy.length=0;}
export async function utworzWalke(aktorzy){
  const c=await Combat.create({});G.game.combat=c;
  await c.createEmbeddedDocuments('Combatant',aktorzy.map(a=>({actorId:a.id,name:a.name})));return c;
}
export {Kolekcja,powiadomienia,bledy,otwarte,Hooks,expandObject};
