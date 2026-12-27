/**
 * 0.12.37: tokeny postaci graczy zawsze są powiązane z aktorem.
 * Niepowiązany token ma własną kopię danych: walka liczyła segmenty na kopii, a gracz działał z karty
 * aktora bazowego (0 segmentów) -> „Brak segmentów” u gracza, a u MG (karta z tokena) działało.
 */
const isCharacter=actor=>actor?.type==='character';
export function registerCharacterLink01237(){
  // Wystarcza hook tokena: każde postawienie tokena postaci (także z niepowiązanego prototypu) jest wiązane.
  Hooks.on('preCreateToken',(token,data)=>{
    const base=game.actors?.get(data?.actorId??token.actorId);
    if(isCharacter(base)&&!token.actorLink)token.updateSource?.({actorLink:true});
  });
}
/** Jednorazowo: prototypy i istniejące tokeny postaci na scenach. Powiązanie przyjmuje dane aktora bazowego. */
export async function migrateCharacterLinks01237(){
  const linked=[];
  for(const actor of game.actors??[])if(isCharacter(actor)&&actor.prototypeToken?.actorLink!==true){await actor.update({'prototypeToken.actorLink':true});linked.push(actor.name);}
  for(const scene of game.scenes??[]){
    const updates=Array.from(scene.tokens??[]).filter(t=>!t.actorLink&&isCharacter(game.actors?.get(t.actorId))).map(t=>({_id:t.id,actorLink:true}));
    if(updates.length){await scene.updateEmbeddedDocuments('Token',updates);linked.push(...updates.map(u=>scene.name+': token '+u._id));}
  }
  if(linked.length)console.info('[Gahla] 0.12.37 powiązano tokeny postaci:',linked);
  return linked;
}
