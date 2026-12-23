import {DialogV2} from "./okna.mjs";
import {handsTier136,handItem136,handsRequired136,held136,validateHands136,activationKey136,freeSwitch136,handsView136} from './hands136.mjs';
import {requireOwner,serial} from './automation-runtime.mjs';
import {weaponAccessCost120} from './weapon-access120.mjs';
const NS='gahla-resurrected',items=a=>Array.from(a.items??[]);
export async function changeHands136(a,{mode,itemId,activeIds=[]}){
 requireOwner(a);return serial('weapon:'+a.uuid,async()=>{
 if(!handsTier136(a))throw Error('Wymagany talent Cztery Ręce Erusanina.');
 if(!['hold','draw','switch','drop','pickup'].includes(mode))throw Error('Nieznana czynność rąk; przeładowanie jest osobną akcją.');
 if(mode==='switch')itemId=undefined;
 const all=items(a),item=all.find(i=>i.id===itemId),combat=game.combat,c=combat?.started&&Array.from(combat.combatants??[]).find(c=>c.actor?.uuid===a.uuid);
 if(combat?.started&&(!c||combat.combatant?.id!==c.id))throw Error('Zmiany zestawu wykonujesz podczas swojej aktywacji.');
 if(c&&(a.system.combat.done||a.system.combat.passedThisRound||a.system.combat.longDebt||a.system.combat.longReady))throw Error('Postać nie może teraz zmieniać zestawu.');
 const heldIds=all.filter(held136).map(i=>i.id);let nextHeld=[...heldIds],nextActive=all.filter(i=>handItem136(i)&&i.system.equipped).map(i=>i.id),cost=0,free=false;
 if(mode==='switch'){
  nextActive=[...new Set(activeIds)];const selected=all.filter(i=>nextActive.includes(i.id));
  if(!nextActive.length||selected.length!==nextActive.length||selected.some(i=>!held136(i)||i.system.accessibility==='packed'||i.flags?.[NS]?.onGround))throw Error('Podmiana dotyczy wyłącznie przedmiotów już trzymanych; nie plecaka ani ziemi.');
  if([...nextActive].sort().join('|')===[...nextActive.filter(id=>all.find(i=>i.id===id)?.system.equipped)].sort().join('|')&&nextActive.length===all.filter(i=>handItem136(i)&&i.system.equipped).length)return {cost:0,unchanged:true};
  free=freeSwitch136(a,selected,combat);cost=free?0:Math.max(...selected.map(i=>weaponAccessCost120(a,i,'switch',!!c)));
 }else{
  if(!item||!handItem136(item))throw Error('Wybierz przedmiot trzymany.');
  if(mode==='drop'){nextHeld=nextHeld.filter(id=>id!==item.id);nextActive=nextActive.filter(id=>id!==item.id);}
  else{
   if(item.flags?.[NS]?.onGround&&mode!=='pickup')throw Error('Przedmiot z ziemi wymaga Podniesienia.');
   if(mode==='pickup'&&!item.flags?.[NS]?.onGround)throw Error('Ten przedmiot nie leży na ziemi.');
   if(heldIds.includes(item.id))throw Error('Przedmiot jest już trzymany. Użyj zmiany aktywnego zestawu.');
   nextHeld.push(item.id);if(mode==='draw')nextActive.push(item.id);
   cost=weaponAccessCost120(a,item,mode==='hold'?'draw':mode,!!c);
  }
 }
 const errors=validateHands136(a,nextHeld,nextActive);if(errors.length)throw Error(errors.join(' '));
 if(cost&&!await combat.spendSegments(cost,c.id,{advance:false}))return false;
 const changes=all.filter(handItem136).filter(i=>held136(i)!==nextHeld.includes(i.id)||!!i.system.equipped!==nextActive.includes(i.id)||i.id===itemId).map(i=>({_id:i.id,'system.equipped':nextActive.includes(i.id),['flags.'+NS+'.held136']:nextHeld.includes(i.id),...(i.id===itemId?{['flags.'+NS+'.onGround']:mode==='drop',...(mode==='drop'?{}:{'system.accessibility':'quick'})}:{})}));
 await a.updateEmbeddedDocuments('Item',changes,{gahlaHands136:true,gahlaEquip:true});
 if(free&&c)await a.setFlag(NS,'handsSwitch136',activationKey136(a,combat));
 if(c&&cost){await combat.completeGahlaAction?.(a);await combat.advanceGahlaTurn?.({allowRoundAdvance:true});}
 return {cost,free,mode};
 });
}
export async function handsDialog136(a){
 requireOwner(a);const view=handsView136(a),esc=v=>foundry.utils.escapeHTML(String(v));
 const fd=await DialogV2.input({window:{resizable:true,title:'Cztery Ręce — trzymane i aktywne'},position:{width:700,height:'auto'},content:'<div class="gahla-roll-dialog"><p>Zajęte ręce: '+view.used+'/4. Zaznacz aktywny zestaw spośród już trzymanych przedmiotów. Pierwsza podmiana na swoją aktywację: 0 segmentów; kolejna: normalny koszt.</p>'+view.items.map(i=>'<label><input type="checkbox" name="active_'+esc(i.id)+'" '+(i.active?'checked ':'')+(!i.held?'disabled ':'')+'>'+esc(i.name)+' — '+i.hands+'H · '+esc(i.status)+'</label>').join('')+'<label>Czynność<select name="mode"><option value="switch">Zmień aktywny zestaw (zaznaczone)</option><option value="hold">Dobądź do wolnych rąk (normalny koszt)</option><option value="drop">Upuść wybrany przedmiot (0)</option><option value="pickup">Podnieś z ziemi (normalny koszt)</option></select></label><label>Przedmiot do dobycia / upuszczenia / podniesienia<select name="itemId">'+view.items.map(i=>'<option value="'+esc(i.id)+'">'+esc(i.name)+' — '+esc(i.status)+'</option>').join('')+'</select></label><p>2H nadal zajmuje dwie ręce. Samo trzymanie nie daje ataku, premii tarczy ani darmowego Reload.</p></div>',ok:{label:'Zastosuj'}});
 if(fd)return changeHands136(a,{mode:fd.mode,itemId:fd.itemId,activeIds:view.items.filter(i=>fd['active_'+i.id]).map(i=>i.id)});
}
export function registerHands136(){
 Hooks.on('preUpdateItem',(item,changes,options={})=>{
  if(options.gahlaHands136||options.gahlaMigration136||!handsTier136(item.parent)||!handItem136(item))return;
  const equipped=changes['system.equipped']??changes.system?.equipped;
  const held=changes['flags.'+NS+'.held136']??changes.flags?.[NS]?.held136;
  const access=changes['system.accessibility']??changes.system?.accessibility;
  if((equipped!==undefined&&equipped!==item.system.equipped)||held!==undefined||(access==='packed'&&held136(item))){ui.notifications.warn('Użyj panelu Cztery Ręce w Ekwipunku, aby rozliczyć ręce i koszt zmiany.');return false;}
 });
}
