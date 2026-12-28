/**
 * Starcie, w którym bierze udział postać.
 * game.combat to starcie oglądane w zakładce walki: u gracza bywa puste, dopóki zakładka nie zostanie otwarta,
 * albo wskazuje inne starcie. Rozliczenie według niego dawało akcję bez kosztu, dlatego koszty, tury
 * i liczniki rund postaci biorą starcie stąd.
 */
const takesPart=(combat,actor)=>Boolean(combat?.started&&actor?.id)&&Array.from(combat.combatants?.contents??combat.combatants??[])
  .some(c=>(c.actorId??c.actor?.id)===actor.id&&(!actor.isToken||!c.tokenId||c.tokenId===actor.token?.id));
export function combatOf(actor){
  const game=globalThis.game,viewed=game?.combat??null;
  if(takesPart(viewed,actor))return viewed;
  const started=Array.from(game?.combats??[]).filter(c=>takesPart(c,actor));
  return started.find(c=>c.active)??started[0]??viewed;
}
