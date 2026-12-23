import {DialogV2} from "./okna.mjs";
import {normalizeCustom125,CUSTOM_TARGETS125,customPending125,featureEntries125,NS125,abilityState125,favouriteItems125} from './gm-custom125.mjs';
const esc=v=>foundry.utils.escapeHTML(String(v??''));
const dialog=()=>DialogV2;
const root=d=>d.element??d;
export async function confirmCustom125(entries){
 const out=normalizeCustom125(entries);
 for(const e of out){if(!e.enabled)continue;if(!e.modifiers.some(m=>customPending125(e,m)))continue;
  e.confirmed=await dialog().confirm({window:{resizable:true,title:'Ustal z MG — zastosować?'},content:'<p>Możliwy modyfikator: <b>'+esc(e.name)+'</b></p><p>'+esc(e.description)+'</p><p>'+esc(e.conditions||e.modifiers.map(m=>m.condition).filter(Boolean).join('; '))+'</p><p>Zastosować? TAK / NIE. Decyzja dotyczy tego rozliczenia lub aktywacji cechy.</p>'});
 }
 return out;
}
export async function editCustom125(initial=[],{context='all',title='Ustal z MG',targets=Object.keys(CUSTOM_TARGETS125),features=false}={}){
 let entries=normalizeCustom125(initial);
 while(true){
 const field=(name,label,value,type='text')=>'<label>'+label+'<input name="'+name+'" type="'+type+'" value="'+esc(value)+'"></label>';
 const content='<div class="gahla gahla-tool120"><p>Wartości ±X. Warunek opisowy lub tryb ręczny wymaga jawnego TAK / NIE. Tagi służą opisowi, nie są skryptem.</p>'+entries.map((e,i)=>'<fieldset><legend>'+esc(e.name)+'</legend>'+field(i+'.name','Nazwa',e.name)+field(i+'.description','Opis',e.description)+field(i+'.gmNote','Notatka MG',e.gmNote)+field(i+'.conditions','Warunek',e.conditions)+(features?'<label>Poziom cechy<select name="'+i+'.level">'+[3,6,11].map(l=>'<option value="'+l+'" '+((e.requiredLevel||3)===l?'selected':'')+'>'+l+'</option>').join('')+'</select></label>':'')+field(i+'.tags','Tagi (przecinki)',e.tags.join(', '))+'<label><input name="'+i+'.enabled" type="checkbox" '+(e.enabled?'checked':'')+'>Włączony</label><label><input name="'+i+'.remove" type="checkbox">Usuń wpis</label>'+e.modifiers.map((m,j)=>'<div class="gahla-custom-mod125"><label>Modyfikator<select name="'+i+'.'+j+'.target">'+targets.map(k=>'<option value="'+k+'" '+(m.target===k?'selected':'')+'>'+esc(CUSTOM_TARGETS125[k])+'</option>').join('')+'</select></label>'+field(i+'.'+j+'.value','±X',m.value,'number')+'<label>Tryb<select name="'+i+'.'+j+'.mode"><option value="automatic">Automatyczny</option><option value="manual" '+(m.mode==='manual'?'selected':'')+'>Ręczny / potwierdzenie</option></select></label>'+field(i+'.'+j+'.condition','Warunek',m.condition)+'</div>').join('')+'<label><input name="'+i+'.addModifier" type="checkbox">Dodaj kolejny modyfikator do wpisu</label></fieldset>').join('')+'</div>';
 const read=d=>{const r=root(d);return entries.filter((e,i)=>!r.querySelector('[name="'+i+'.remove"]')?.checked).map(e=>{const i=entries.indexOf(e),v=k=>r.querySelector('[name="'+i+'.'+k+'"]')?.value??'';const modifiers=e.modifiers.map((m,j)=>({...m,target:v(j+'.target'),value:Number(v(j+'.value')),mode:v(j+'.mode'),condition:v(j+'.condition'),source:v('name')}));if(r.querySelector('[name="'+i+'.addModifier"]')?.checked)modifiers.push({target:targets[0],value:0,mode:'automatic'});return {...e,requiredLevel:features?Number(v('level')):e.requiredLevel,name:v('name'),description:v('description'),gmNote:v('gmNote'),conditions:v('conditions'),tags:v('tags').split(',').map(t=>t.trim()).filter(Boolean),enabled:!!r.querySelector('[name="'+i+'.enabled"]')?.checked,confirmed:false,modifiers};});};
 const answer=await dialog().wait({window:{resizable:true,title},content,buttons:[{action:'save',label:'Zapisz',callback:(_ev,_b,d)=>({action:'save',entries:read(d)})},{action:'refresh',label:'Odśwież listę',callback:(_ev,_b,d)=>({action:'refresh',entries:read(d)})},{action:'add',label:'Dodaj wpis',callback:(_ev,_b,d)=>({action:'add',entries:read(d)})},{action:'cancel',label:'Anuluj',callback:()=>null}]});
 if(!answer)return null;entries=normalizeCustom125(answer.entries);
 if(answer.action==='save')return confirmCustom125(entries);
 if(answer.action==='add')entries.push({id:foundry.utils.randomID(),name:'Nowy wpis',description:'',gmNote:'',source:context,context,requiredLevel:features?3:0,enabled:true,conditions:'',tags:[],modifiers:[{target:targets[0],value:0,mode:'automatic'}]});
 }
}
export async function editFeatures125(actor){if(!actor.isOwner&&!game.user.isGM)throw Error('Brak uprawnień.');const entries=await editCustom125(featureEntries125(actor,{includeLocked:true}),{features:true,title:'Cechy Specjalne (poziomy 3 / 6 / 11) — mechanika',context:'all'});if(entries)await actor.update({['flags.'+NS125+'.customFeatures125']:entries});}
export async function confirmActorCustom125(actor){const entries=featureEntries125(actor);if(entries.some(e=>e.enabled&&e.modifiers.some(m=>customPending125(e,m)))){const confirmed=await confirmCustom125(entries);await actor.update({['flags.'+NS125+'.customFeatures125']:featureEntries125(actor,{includeLocked:true}).map(e=>confirmed.find(c=>c.id===e.id)??e)});}}
export async function confirmFavourite125(actor,item,state){
 if(!state.favourite)return true;
 const others=favouriteItems125(actor,state.mode).filter(i=>i.id!==item?.id);
 if(others.length&&!await dialog().confirm({window:{resizable:true,title:'Zmiana ulubionej zdolności'},content:'<p>Zastąpić: '+others.map(i=>esc(i.name)).join(', ')+'?</p><p>Nowa zdolność zajmuje normalny slot. Zmianę ulubionego czaru/cudu uzgodnij przy długim odpoczynku.</p>'}))return false;
 return true;
}
export async function clearOtherFavourites125(actor,item,state){
 if(!state.favourite)return;
 if(actor?.flags?.[NS125]?.favouriteMigration125)await actor.update({['flags.'+NS125+'.favouriteMigration125']:actor.flags[NS125].favouriteMigration125.filter(n=>!n.includes(state.mode+' —'))});
 for(const old of favouriteItems125(actor,state.mode).filter(i=>i.id!==item?.id)){
  const s=abilityState125(old);s.favourite=false;s.specialManeuver=false;
  await old.update({'system.builderState':JSON.stringify(s),['flags.'+NS125+'.favouriteReview125']:'LEGACY / REBUILD NEEDED: utrata budżetu ulubionego. Edytuj zdolność przed użyciem.'});
 }
}
