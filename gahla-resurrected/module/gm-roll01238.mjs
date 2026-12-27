import {DialogV2} from "./okna.mjs";
/**
 * 0.12.38: MG — prawy przycisk na przycisku rzutu karty ustawia własny wynik k100.
 * Korzysta z istniejącej podmiany rzutu (automation.pendingRoll, rollWithDeclarations): ten sam pipeline testu.
 */
import {automation} from './automation-runtime.mjs';
const NS='gahla-resurrected';
export const GM_ROLL_ACTIONS=Object.freeze(['rollStat','attack','itemRoll']);
/** null = anuluj, '' = wyczyść zapisany wynik, 1–100 = wynik. */
export function parseGmRoll(value){
  const text=String(value??'').trim();if(text==='')return '';
  const n=Number(text);if(!Number.isInteger(n)||n<1||n>100)throw Error('Wynik k100 musi być liczbą całkowitą 1–100.');
  return n;
}
export async function setGmRoll(actor,value){
  if(!game.user?.isGM)throw Error('Własny wynik rzutu może ustawić tylko MG.');
  const a=automation(actor);a.pendingRoll=value===''?null:value;
  await actor.setFlag(NS,'automation',a);return a.pendingRoll;
}
export function bindGmRoll01238(root,actor){
  if(!game.user?.isGM||!actor)return;
  root.querySelectorAll(GM_ROLL_ACTIONS.map(a=>`[data-action="${a}"]`).join(',')).forEach(button=>{
    if(button._gahlaGmRoll)return;button._gahlaGmRoll=true;
    button.addEventListener('contextmenu',async event=>{
      event.preventDefault();event.stopPropagation();
      const current=automation(actor).pendingRoll;
      const fd=await DialogV2.input({window:{title:`Własny rzut MG — ${actor.name}`},position:{width:420,height:'auto'},
        content:`<p>Następny test k100 tej postaci użyje podanego wyniku zamiast losowania (bez korekty przewagi i dubletów).</p><label>Wynik k100 (1–100) <input name="roll" type="number" min="1" max="100" step="1" value="${foundry.utils.escapeHTML(String(current??''))}" autofocus></label><p class="gahla-note">Puste pole czyści zapisany wynik.</p>`,
        ok:{label:'Ustaw i rzuć'}});
      if(!fd)return;
      let value;try{value=parseGmRoll(fd.roll);}catch(error){return ui.notifications.warn(error.message);}
      await setGmRoll(actor,value);
      if(value==='')return ui.notifications.info(`Wyczyszczono własny wynik dla ${actor.name}.`);
      ui.notifications.info(`${actor.name}: następny rzut k100 = ${value}.`);
      button.click();
    });
  });
}
