import {DialogV2} from "./okna.mjs";
import {NS125,normalizeCustom125,customTotal125} from './gm-custom125.mjs';
import {effectiveSegments} from './tracker-rules.mjs';
import {modified} from './effects-engine.mjs';
import {requireOwner,serial,consumeStun} from './automation-runtime.mjs';
import {combatOf} from './starcie.mjs';
const esc=v=>foundry.utils.escapeHTML(String(v??''));
export function specialActionCost125(actor,entry,success){const a=entry.action??{},base=Math.max(0,customTotal125([entry],'op','encounter')),reduction=success?Math.max(0,Number(a.reduction)||0):0;return Math.max(success&&a.allowZero?0:Math.min(1,base),modified(actor,base,'delay',{kind:'special'})-reduction);}
export async function specialActionDialog125(actor){
 requireOwner(actor);const saved=actor.flags?.[NS125]?.specialAction125??{name:'Akcja Specjalna',description:'',action:{stat:'',testModifier:0,reduction:0,success:'',failure:'',allowZero:false},modifiers:[{target:'op',value:3}]};
 const field=(key,label,value,type='text')=>'<label>'+esc(label)+'<input name="'+esc(key)+'" type="'+esc(type)+'" value="'+esc(value)+'" '+(!game.user.isGM?'disabled':'')+'></label>';
 const content='<div class="gahla gahla-tool120"><p>Koszt i warunki ustala MG.</p>'+field('name','Nazwa',saved.name)+field('description','Opis',saved.description)+field('op','Koszt OP',saved.modifiers?.[0]?.value??3,'number')+'<label>Opcjonalny test<select name="stat" '+(!game.user.isGM?'disabled':'')+'>'+['','sf','zr','per','er','um','wia','og','physicalResistance','mentalResistance','magicalResistance','spiritualResistance'].map(k=>'<option value="'+esc(k)+'" '+(saved.action.stat===k?'selected':'')+'>'+esc(k||'Bez testu')+'</option>').join('')+'</select></label>'+field('testModifier','Modyfikator testu',saved.action.testModifier,'number')+field('reduction','O ile mniej OP po sukcesie',saved.action.reduction,'number')+field('success','Opis sukcesu',saved.action.success)+field('failure','Opis porażki',saved.action.failure)+'<label><input type="checkbox" name="allowZero" '+(saved.action.allowZero?'checked':'')+' '+(!game.user.isGM?'disabled':'')+'>MG pozwala po sukcesie obniżyć koszt do 0</label></div>';
 const get=d=>{if(!game.user.isGM)return saved;const r=d.element,v=k=>r.querySelector('[name="'+k+'"]')?.value??'';return {...normalizeCustom125([{id:saved.id||foundry.utils.randomID(),name:v('name'),description:v('description'),source:'Encounter',context:'encounter',modifiers:[{target:'op',value:Number(v('op'))}]}])[0],action:{stat:v('stat'),testModifier:Number(v('testModifier')),reduction:Math.max(0,Number(v('reduction'))),success:v('success'),failure:v('failure'),allowZero:r.querySelector('[name="allowZero"]').checked},approved:true};};
 return DialogV2.wait({window:{resizable:true,title:'Akcja Specjalna: '+actor.name},content,buttons:[{action:'run',label:'Wykonaj akcję',callback:(_e,_b,d)=>({entry:get(d),run:true})},...(game.user.isGM?[{action:'save',label:'Tylko zapisz akcję',callback:(_e,_b,d)=>({entry:get(d),run:false})}]:[]),{action:'cancel',label:'Anuluj',callback:()=>null}]});
}
export async function executeSpecial125(actor,entry){
 requireOwner(actor);if(!entry.approved)throw Error('MG musi najpierw zapisać parametry akcji.');
 return serial('special125:'+actor.uuid,async()=>{
 const s=actor.system.combat;if(!combatOf(actor)?.started||s.passedThisRound||s.done||s.longDebt||s.longReady)throw Error('Akcja własna nie jest teraz dostępna.');
 const baseSpecialCost=specialActionCost125(actor,entry,false);
 if(effectiveSegments(s)<baseSpecialCost){const transfer=await actor.promptTransferIfShort?.(baseSpecialCost);if(transfer?.offered)return transfer.transferred?{transferred:true}:null;throw Error('Brak SZ na pełny koszt akcji przed testem.');}
 if(await consumeStun(actor))return null;
 const result=entry.action.stat?await actor.rollTest(entry.action.stat,{modifier:Number(entry.action.testModifier||0),promptModifier:false,label:entry.name}):null;
 if(entry.action.stat&&!result)return null;
 const success=!!result?.success,cost=specialActionCost125(actor,entry,success);
 if(cost){const paid=await actor.trackerAction(cost,'n');if(!paid.ok)throw Error(paid.error);}
 await ChatMessage.create({speaker:ChatMessage.getSpeaker({actor}),content:'<div class="gahla-chat"><h3>'+esc(entry.name)+'</h3><p>'+esc(entry.description)+'</p><p>OP: '+cost+'</p><p>'+esc(success?entry.action.success:entry.action.stat?entry.action.failure:'Bez testu')+'</p></div>'});return {cost,success};
 });
}
