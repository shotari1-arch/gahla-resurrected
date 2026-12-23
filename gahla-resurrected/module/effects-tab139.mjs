import {DialogV2} from "./okna.mjs";
import {NS,itemsOf,collectModifiers} from './effects-engine.mjs';
import {requireGM,serial} from './automation-runtime.mjs';
import {GROUPS137} from './custom137.mjs';
async function syncConditions(actor){const conditions=[...new Set(Array.from(actor.effects??[]).filter(e=>!e.disabled).flatMap(e=>Array.from(e.statuses??[])).filter(s=>s.startsWith('gahla-')).map(s=>s.slice(6)))];await actor.update({'system.conditions':conditions});}
const labels=Object.assign({},...GROUPS137.map(([,v])=>v));
const label=r=>`${labels[r.target]??r.target}: ${r.op==='add'&&Number(r.value)>0?'+':''}${r.value}${r.when&&Object.keys(r.when).length?' · warunkowy':''}`;
export function effectsView139(actor){
 const rows=[];
 for(const effect of actor.effects??[])rows.push({id:effect.id,kind:'effect',name:effect.name,type:'Efekt',active:!effect.disabled,editable:true,description:effect.flags?.[NS]?.custom137?.description??'',rules:(effect.flags?.[NS]?.modifiers??[]).map(label).join('; ')});
 for(const item of itemsOf(actor).filter(i=>i.flags?.[NS]?.custom137))rows.push({id:item.id,kind:'item',name:item.name,type:'Własny przedmiot',active:!!item.system.equipped,editable:true,description:item.system.description,rules:(item.flags?.[NS]?.modifiers??[]).map(label).join('; ')});
 for(const effect of actor.flags?.[NS]?.automation?.temporary??[])rows.push({id:effect.id,kind:'temporary',name:effect.name,type:'Efekt czasowy talentu',active:true,editable:false,description:'Wygaśnięcie według reguły talentu. Usunięcie nie odnawia zużytych użyć.',rules:(effect.effects??[]).map(label).join('; ')});
 return {rows,sources:collectModifiers(actor).map(r=>({source:r.source,rule:label(r)}))};
}
function findEntry(actor,kind,id){return (kind==='effect'?Array.from(actor.effects??[]):kind==='item'?itemsOf(actor).filter(i=>i.flags?.[NS]?.custom137):kind==='temporary'?actor.flags?.[NS]?.automation?.temporary??[]:[]).find(i=>i.id===id);}
export async function manageEffect139(actor,kind,id,action){
 requireGM();const entry=findEntry(actor,kind,id);if(!entry)throw Error('Efekt już nie istnieje.');
 const D=DialogV2,esc=s=>foundry.utils.escapeHTML(String(s??''));
 if(action==='delete'){
  if(!await D.confirm({window:{resizable:true,title:'Usuń efekt'},content:`<p>Usunąć „${esc(entry.name)}” z postaci? Nie odnawia to zużytych zasobów ani EXP.</p>`}))return;
  return serial(actor.uuid,async()=>{if(kind==='temporary'){const a=structuredClone(actor.flags?.[NS]?.automation??{});a.temporary=(a.temporary??[]).filter(e=>e.id!==id);await actor.update({[`flags.${NS}.automation`]:a});}else {await entry.delete();if(kind==='effect')await syncConditions(actor);}});
 }
 if(kind==='temporary')throw Error('Efekt czasowy można zakończyć; parametry ustala talent.');
 if(action==='toggle'){await entry.update(kind==='item'?{'system.equipped':!entry.system.equipped}:{disabled:!entry.disabled});if(kind==='effect')await syncConditions(actor);return;}
 if(action!=='edit')throw Error('Nieznana operacja.');
 const custom=entry.flags?.[NS]?.custom137;
 if(!custom)return entry.sheet.render({force:true});
 const rules=entry.flags?.[NS]?.modifiers??[];
 const form=await D.input({window:{resizable:true,title:'Edytuj własny efekt'},content:`<div class="gahla gahla-tool120"><label>Nazwa<input name="effectName" value="${esc(entry.name)}"></label><label>Opis<textarea name="description">${esc(custom.description)}</textarea></label><p>Warunki i rodzaje efektów pozostają zachowane. Zaznacz modyfikator, aby go usunąć.</p>${rules.map((r,i)=>`<fieldset><legend>${esc(labels[r.target]??r.target)}</legend><label>Wartość<input name="value${i}" type="number" step="any" value="${esc(r.value)}"></label><label><input name="remove${i}" type="checkbox"> Usuń modyfikator</label></fieldset>`).join('')}</div>`,ok:{label:'Zapisz'}});
 if(!form)return;
 if(!String(form.effectName??'').trim())throw Error('Nazwa nie może być pusta.');
 const next=rules.flatMap((r,i)=>{if(form['remove'+i])return [];const raw=form['value'+i],value=Number(raw);if(raw===''||raw==null||!Number.isFinite(value))throw Error('Podaj poprawną wartość modyfikatora.');return [{...r,value}];});
 const patch={name:String(form.effectName).trim(),[`flags.${NS}.modifiers`]:next,[`flags.${NS}.custom137.description`]:String(form.description??'')};
 if(kind==='item')patch['system.description']=String(form.description??'');
 return entry.update(patch);
}
