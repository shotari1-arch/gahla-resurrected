/** Mistrz Broni: wybór rodzajów broni, po jednym na rangę. Premię liczy masterRules w weapon-profiles.mjs. */
import {DialogV2} from "./okna.mjs";
import {NS,itemsOf,levelOf} from './effects-engine.mjs';
import {requireOwner,serial} from './automation-runtime.mjs';
import {MASTER_KINDS,masterKinds} from './weapon-profiles.mjs';
export const masterTalent=actor=>itemsOf(actor).find(i=>i.type==='talent'&&i.system.learned&&i.name==='Mistrz Broni');
export function masterView(actor){
  const item=masterTalent(actor),kinds=masterKinds(item),missing=item?levelOf(item)-kinds.length:0;
  return {has:Boolean(item),kinds,names:kinds.map(k=>MASTER_KINDS[k]),label:kinds.map(k=>MASTER_KINDS[k]).join(', '),missing,canChoose:Boolean(item)&&(game.user.isGM||actor.isOwner&&missing>0)};
}
/** Pyta o kolejny rodzaj broni; podpowiada broń główną. Zwraca klucz rodzaju albo null po rezygnacji. */
export async function promptWeaponKind(actor,taken=[]){
  const free=Object.entries(MASTER_KINDS).filter(([k])=>!taken.includes(k)),main=actor.mainWeapon?.system?.profileId;
  const result=await DialogV2.input({window:{resizable:true,title:'Mistrz Broni'},content:'<label>+10 do trafienia tą bronią<select name="weaponKind">'+free.map(([k,label])=>'<option value="'+foundry.utils.escapeHTML(String(k))+'"'+(k===main?' selected':'')+'>'+foundry.utils.escapeHTML(label)+'</option>').join('')+'</select></label>'+(taken.length?'<p>Już wybrane: '+taken.map(k=>foundry.utils.escapeHTML(MASTER_KINDS[k])).join(', ')+'.</p>':'')+'<p>Później zmieni to tylko MG.</p>',ok:{label:'Wybierz rodzaj broni'}});
  if(!result)return null;
  if(!free.some(([k])=>k===result.weaponKind))throw Error('Wybierz rodzaj broni, którego postać jeszcze nie ma.');
  return result.weaponKind;
}
/** Zapisuje listę także w historii rozwoju, żeby cofnięcie zakupu dalej działało. */
async function save(actor,item,kinds){
  await item.update({['flags.'+NS+'.weaponKinds']:kinds});
  const ledger=actor.flags?.[NS]?.development;if(!ledger)return;
  const next=structuredClone(ledger);
  for(const entry of next.entries??[])for(const change of entry.undo?.items??[])if(change.id===item.id)for(const key of ['before','after']){
    const snap=change[key];if(!snap)continue;
    snap.flags??={};snap.flags[NS]??={};snap.flags[NS].weaponKinds=kinds.slice(0,Math.max(1,Number(snap.system?.level)||1));
  }
  await actor.setFlag(NS,'development',next);
}
/** Dodaje rodzaj w wolnym miejscu. MG może też zastąpić wybrany rodzaj innym. */
export async function chooseWeaponKind(actor,kind,replace=null){
  requireOwner(actor);if(!MASTER_KINDS[kind])throw Error('Nieznany rodzaj broni.');
  return serial(actor.uuid,async()=>{
    const item=masterTalent(actor);if(!item)throw Error('Brak talentu Mistrz Broni.');
    const kinds=masterKinds(item);if(kinds.includes(kind))throw Error('Ten rodzaj broni jest już wybrany.');
    if(replace!==null){if(!game.user.isGM)throw Error('Wybrany rodzaj broni może zmienić tylko MG.');const at=kinds.indexOf(replace);if(at<0)throw Error('Nie ma czego zmienić.');kinds[at]=kind;}
    else{if(kinds.length>=levelOf(item))throw Error('Kolejny rodzaj broni wymaga następnej rangi talentu.');kinds.push(kind);}
    await save(actor,item,kinds);return kinds;
  });
}
/** Okno z karty postaci: wolne miejsce wypełnia gracz, a przy pełnej liście MG wskazuje, co zmienić. */
export async function weaponKindDialog(actor){
  const view=masterView(actor);let replace=null;
  if(!view.missing){
    const fd=await DialogV2.input({window:{resizable:true,title:'Mistrz Broni: zmiana'},content:'<label>Który rodzaj zmienić?<select name="replace">'+view.kinds.map(k=>'<option value="'+foundry.utils.escapeHTML(String(k))+'">'+foundry.utils.escapeHTML(MASTER_KINDS[k])+'</option>').join('')+'</select></label>',ok:{label:'Zmień ten rodzaj'}});
    if(!fd)return false;replace=fd.replace;
  }
  const kind=await promptWeaponKind(actor,view.kinds);if(!kind)return false;
  await chooseWeaponKind(actor,kind,replace);return true;
}
/** Gracz może tylko dopisać rodzaj; skreślenia i zamiany należą do MG. */
export function registerWeaponMaster(){Hooks.on('preUpdateItem',(item,changes)=>{
  if(item.name!=='Mistrz Broni'||game.user.isGM)return;
  const key='flags.'+NS+'.weaponKinds',next=Object.hasOwn(changes,key)?changes[key]:changes.flags?.[NS]?.weaponKinds;if(next===undefined)return;
  const old=item.flags?.[NS]?.weaponKinds??[];
  if(!Array.isArray(next)||next.some((k,i)=>!MASTER_KINDS[k]||next.indexOf(k)!==i)||old.some((k,i)=>next[i]!==k)){ui.notifications.warn('Mistrz Broni: wybrane rodzaje broni może zmienić tylko MG.');return false;}
});}
