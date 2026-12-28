/** Szansa trafienia pokazywana przed atakiem i przed Reakcją. MG widzi ją zawsze, gracze zależnie od ustawienia świata. */
import {successChance} from './rules.mjs';

const NS='gahla-resurrected';
export const showsChance=()=>Boolean(game.user?.isGM||game.settings.get(NS,'showHitChance')!==false);
const esc=v=>foundry.utils.escapeHTML(String(v??''));
const modeText=({advantage=false,disadvantage=false})=>advantage===disadvantage?'':advantage?' z Ułatwieniem':' z Utrudnieniem';
const line=(label,threshold,mode)=>`${esc(label)} <b>${Number(threshold)}</b>, szansa${esc(modeText(mode))} <b>${successChance(threshold,mode)}%</b>`;

/** Wiersz w oknie ataku. weave: czar Magicznego Manewru, który dzieli z ciosem jeden rzut. */
export function attackChanceHtml(preview){
  if(!preview||!showsChance())return '';
  if(preview.error)return `<p class="gahla-szansa">${esc(preview.error)}</p>`;
  const {threshold,weave}=preview;
  return `<p class="gahla-szansa">${line('Próg trafienia',threshold,preview)}.${weave?` ${line(`Próg ${weave.stat}`,weave.threshold,preview)}. Cios i czar razem: <b>${successChance(Math.min(threshold,weave.threshold),preview)}%</b>.`:''} Reakcja celu może ją zmniejszyć.</p>`;
}
/** Wiersz w oknie obrony: szansa atakującego po wybranej Reakcji i szansa Parowania. */
export function defenseChanceHtml(chance,{bonus=0,tactical=false,parry=null}={}){
  if(!chance||!showsChance())return '';
  const mode={advantage:chance.advantage,disadvantage:chance.disadvantage||tactical};
  return `<p class="gahla-szansa">${line('Próg trafienia atakującego',chance.threshold-bonus,mode)}.${parry===null?'':` ${line('Twój Próg Parowania',parry,{})}. Udane Parowanie zatrzymuje atak.`}</p>`;
}
