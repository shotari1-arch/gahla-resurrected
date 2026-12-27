import {requireOwner} from './automation-runtime.mjs';
const NS='gahla-resurrected';

/** Resolve on every invocation: a macro never holds a stale spell snapshot. */
export async function castEmbeddedSpell146(actorUuid,itemUuid){
  try{
    const actor=await fromUuid(actorUuid);
    if(!actor)throw Error('Postać tego makra już nie istnieje.');
    requireOwner(actor);
    const item=await fromUuid(itemUuid);
    if(!item||item.parent?.uuid!==actor.uuid||item.type!=='spell')throw Error('Zaklęcie lub cud tego makra nie istnieje na tej postaci.');
    return await item.roll();
  }catch(error){ui.notifications.warn(error.message);return false;}
}

/** Resolve on every invocation: execute embedded maneuver against targeted token with weapon/modifier dialog. */
export async function useEmbeddedManeuver(actorUuid,itemUuid){
  try{
    const actor=await fromUuid(actorUuid);
    if(!actor)throw Error('Postać tego makra już nie istnieje.');
    requireOwner(actor);
    const item=await fromUuid(itemUuid);
    if(!item||item.parent?.uuid!==actor.uuid||item.type!=='maneuver')throw Error('Manewr tego makra nie istnieje na tej postaci.');
    if(!item.system?.prepared)throw Error('Zdolność nie jest przygotowana. Włącz „Przygotowany” na karcie.');
    const {openManeuverDialog}=await import('./sheets.mjs');
    return await openManeuverDialog(actor,item);
  }catch(error){ui.notifications.warn(error.message);return false;}
}

export function bindSpellDrags146(root,actor){
  root.querySelectorAll('.gahla-spell-row').forEach(row=>{
    const button=row.querySelector('[data-action="itemRoll"]');
    if(!button)return;
    row.draggable=true;
    row.title='Przeciągnij na pasek makr, aby zapisać to zaklęcie / cud.';
    button.title='Rzuć; przeciągnij na pasek makr, aby zapisać to zaklęcie / cud.';
    row.addEventListener('dragstart',event=>{
      const item=actor.items.get(button.dataset.itemId);
      if(!item||item.type!=='spell'||!event.dataTransfer)return;
      event.dataTransfer.setData('text/plain',JSON.stringify({type:'GahlaSpell',actorUuid:actor.uuid,itemUuid:item.uuid}));
      event.dataTransfer.effectAllowed='copy';
    });
  });
}

export function bindManeuverDrags(root,actor){
  root.querySelectorAll('.gahla-maneuver-row').forEach(row=>{
    const button=row.querySelector('[data-action="useManeuver"]');
    if(!button)return;
    row.draggable=true;
    row.title='Przeciągnij na pasek makr, aby zapisać ten manewr.';
    button.title='Wykonaj; przeciągnij na pasek makr, aby zapisać ten manewr.';
    row.addEventListener('dragstart',event=>{
      const item=actor.items.get(button.dataset.itemId);
      if(!item||item.type!=='maneuver'||!event.dataTransfer)return;
      event.dataTransfer.setData('text/plain',JSON.stringify({type:'GahlaManeuver',actorUuid:actor.uuid,itemUuid:item.uuid}));
      event.dataTransfer.effectAllowed='copy';
    });
  });
}

export async function dropSpell146(data,slot){
  const actor=await fromUuid(data.actorUuid);requireOwner(actor);
  const item=await fromUuid(data.itemUuid);
  if(!item||item.type!=='spell'||item.parent?.uuid!==actor.uuid)throw Error('Przeciągnij zaklęcie lub cud z karty postaci.');
  let macro=game.macros.find(m=>m.isOwner&&m.getFlag?.(NS,'spellUuid')===item.uuid&&m.getFlag?.(NS,'actorUuid')===actor.uuid);
  const command=`await game.gahla.castEmbeddedSpell(${JSON.stringify(actor.uuid)}, ${JSON.stringify(item.uuid)});`;
  if(!macro)macro=await Macro.create({name:item.name,img:item.img||'icons/svg/book.svg',type:'script',command,flags:{[NS]:{actorUuid:actor.uuid,spellUuid:item.uuid}}});
  else if(macro.name!==item.name||macro.img!==item.img||macro.command!==command)await macro.update({name:item.name,img:item.img||'icons/svg/book.svg',command});
  if(macro)await game.user.assignHotbarMacro(macro,slot);
  return macro;
}

export async function dropManeuver(data,slot){
  const actor=await fromUuid(data.actorUuid);requireOwner(actor);
  const item=await fromUuid(data.itemUuid);
  if(!item||item.type!=='maneuver'||item.parent?.uuid!==actor.uuid)throw Error('Przeciągnij manewr z karty postaci.');
  let macro=game.macros.find(m=>m.isOwner&&m.getFlag?.(NS,'maneuverUuid')===item.uuid&&m.getFlag?.(NS,'actorUuid')===actor.uuid);
  const command=`await game.gahla.useEmbeddedManeuver(${JSON.stringify(actor.uuid)}, ${JSON.stringify(item.uuid)});`;
  if(!macro)macro=await Macro.create({name:item.name,img:item.img||'icons/svg/sword.svg',type:'script',command,flags:{[NS]:{actorUuid:actor.uuid,maneuverUuid:item.uuid}}});
  else if(macro.name!==item.name||macro.img!==item.img||macro.command!==command)await macro.update({name:item.name,img:item.img||'icons/svg/sword.svg',command});
  if(macro)await game.user.assignHotbarMacro(macro,slot);
  return macro;
}

export function registerSpellHotbar146(){
  Hooks.on('hotbarDrop',(_bar,data,slot)=>{
    if(data?.type==='GahlaSpell'){
      void dropSpell146(data,slot).catch(error=>ui.notifications.warn(error.message));
      return false;
    }
    if(data?.type==='GahlaManeuver'){
      void dropManeuver(data,slot).catch(error=>ui.notifications.warn(error.message));
      return false;
    }
  });
}
