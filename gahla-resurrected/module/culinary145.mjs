import {DialogV2} from "./okna.mjs";
import {requireOwner} from './automation-runtime.mjs';
import {itemsOf,levelOf} from './effects-engine.mjs';
import {grantBarrier123} from './barrier123.mjs';
/** Meal qualification/recipients remain a human decision; no invented frequency or duration. */
export async function serveMeal145(actor,target){
 requireOwner(actor);requireOwner(target);
 if(!itemsOf(actor).some(i=>i.type==='talent'&&i.system.learned&&i.name==='Sztuka Kulinarna'&&levelOf(i)>=3))throw Error('Sztuka Kulinarna wymaga drugiej rangi (T3).');
 return grantBarrier123(target,1,null,{source:'Sztuka Kulinarna — '+actor.name,manualDuration:true});
}
export async function mealDialog145(actor){
 requireOwner(actor);
 const targets=Array.from(game.actors??[]).filter(a=>a.isOwner||game.user.isGM);
 const esc=foundry.utils.escapeHTML;
 const fd=await DialogV2.input({window:{resizable:true,title:'Sztuka Kulinarna — posiłek'},content:'<p>Po rozliczeniu właściwego posiłku wybierz odbiorcę. Czas i częstotliwość nie są określone w danych — rozstrzyga MG. Bariera 1 nie zwiększa ŻYW ani Progów.</p><label>Odbiorca<select name="target">'+targets.map(a=>'<option value="'+esc(a.uuid)+'">'+esc(a.name)+'</option>').join('')+'</select></label>',ok:{label:'Nałóż Barierę 1'}});
 if(!fd)return null;const target=targets.find(a=>a.uuid===fd.target);if(!target)throw Error('Nieprawidłowy odbiorca.');return serveMeal145(actor,target);
}
