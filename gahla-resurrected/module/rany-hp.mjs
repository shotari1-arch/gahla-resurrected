/**
 * Rany a HP. Nie ma stałego przelicznika: jedna Rana to tyle HP, ile Żywotności ma cel.
 * Tak samo działają Progi Ran, gdzie kolejna Rana wypada co ŻYW obrażeń.
 */
export const woundHP=actor=>Math.max(1,Math.floor(Number(actor?.system?.stats?.zyw)||0));
export const isWounded=actor=>actor.usesHP?Number(actor.system.combat.hp.value)<Number(actor.system.combat.hp.max):Number(actor.system.combat.wounds.value)>0;
/** Zmiana dokumentu po uleczeniu podanej liczby Ran oraz tekst do komunikatu. */
export function healPatch(actor,wounds){
  const n=Math.max(0,Number(wounds)||0);
  if(actor.usesHP){
    const hp=actor.system.combat.hp,before=Number(hp.value)||0,after=Math.min(Number(hp.max)||0,before+n*woundHP(actor));
    return {patch:{'system.combat.hp.value':after,...(after>0?{'system.combat.deadly':false}:{})},healed:after-before,label:`${after-before} HP`};
  }
  const before=Math.max(0,Number(actor.system.combat.wounds.value)||0),after=Math.max(0,before-n);
  return {patch:{'system.combat.wounds.value':after},healed:before-after,label:`${before-after} Ran`};
}
/** Punkt Bariery zatrzymuje jedną Ranę, a u celu z HP: ŻYW obrażeń. */
export function absorbBarrierHP(damage,barrier,life){
  const amount=Math.max(0,Number(damage)||0),points=Math.max(0,Math.floor(Number(barrier)||0)),used=Math.min(points,Math.ceil(amount/life));
  return {damage:Math.max(0,amount-used*life),barrier:points-used,absorbed:used};
}
