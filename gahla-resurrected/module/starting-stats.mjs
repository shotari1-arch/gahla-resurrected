/** Sposoby ustalania cech startowych. MG wybiera jeden z nich dla graczy w ustawieniach świata. */
const NS="gahla-resurrected";
export const STAT_KEYS=["sf","zr","per","er","um","og","wia"];
export const POINT_BUY_ZYW=2, POINT_BUY_POOL=40, POINT_BUY_MAX=10;
export const ASSIGN_MIN=STAT_KEYS.length, ASSIGN_MAX=20;
export const STAT_METHODS={
  random:"Jeden rzut na cechę (1k3 ŻYW, 1k10 na pozostałe)",
  assign:"Rzuty do przydzielenia: gracz rozkłada wyniki na cechy",
  pointbuy:`Rozdział punktów (+${POINT_BUY_ZYW} ŻYW, ${POINT_BUY_POOL} pkt, maks. ${POINT_BUY_MAX} na cechę)`,
  manual:"Inny sposób: wpisz wartości ustalone z MG"
};
const setting=(key,fallback)=>{try{return game.settings.get(NS,key)??fallback;}catch{return fallback;}};
export const gmStatMethod=()=>{const m=setting("startStatMethod","random");return m==="choice"||STAT_METHODS[m]?m:"random";};
export const assignRolls=()=>Math.max(ASSIGN_MIN,Math.min(ASSIGN_MAX,Math.trunc(Number(setting("startStatRolls",ASSIGN_MIN)))||ASSIGN_MIN));
/** Gracz trzyma się sposobu wybranego przez MG; MG tworzy postać dowolnym. */
export function allowedStatMethods(user=globalThis.game?.user){
  const method=gmStatMethod(),all=Object.keys(STAT_METHODS);
  if(method==="choice")return all;
  return user?.isGM?[method,...all.filter(m=>m!==method)]:[method];
}
export const statMethodOf=draft=>draft?.statMode==="random"&&draft.manualRolls===true?"manual":STAT_METHODS[draft?.statMode]?draft.statMode:"random";

const roll=async formula=>(await new Roll(formula).evaluate()).total;
/** Świeży zestaw wartości dla sposobu: rzuty, pula do przydzielenia albo puste punkty. */
export async function freshStats(method,previous={}){
  if(method==="pointbuy")return {rolls:{zyw:POINT_BUY_ZYW,...Object.fromEntries(STAT_KEYS.map(k=>[k,0]))}};
  if(method==="manual"&&Object.keys(previous).length)return {rolls:{...previous}};
  const rolls={zyw:await roll("1d3")};
  if(method==="assign"){
    const pool=[];for(let i=0;i<assignRolls();i++)pool.push(await roll("1d10"));
    return {rolls:assignedRolls({zyw:rolls.zyw},pool,{}),pool,assign:{}};
  }
  for(const key of STAT_KEYS)rolls[key]=await roll("1d10");
  return {rolls};
}
export const assignedRolls=(rolls,pool=[],assign={})=>({zyw:Number(rolls?.zyw||0),...Object.fromEntries(STAT_KEYS.map(k=>[k,Number(pool[assign[k]]??0)]))});
/** Wynik zajęty przez inną cechę zamienia się miejscami, więc żaden nie jest użyty dwa razy. */
export function moveAssign(assign,key,index){
  const next={...assign},old=next[key];
  if(index===null||index===undefined||index===""){delete next[key];return next;}
  const n=Number(index),other=STAT_KEYS.find(k=>k!==key&&next[k]===n);
  if(other){if(old===undefined)delete next[other];else next[other]=old;}
  next[key]=n;return next;
}
export function statDraftError(draft,{rolls:expected=null}={}){
  const method=statMethodOf(draft),r=draft.rolls??{};
  if(method==="pointbuy"){
    if(Number(r.zyw)!==POINT_BUY_ZYW)return `W wariancie rozdziału punktów premia ŻYW wynosi dokładnie +${POINT_BUY_ZYW}.`;
    let spent=0;
    for(const k of STAT_KEYS){
      const v=Number(r[k]??0);
      if(!Number.isInteger(v)||v<0||v>POINT_BUY_MAX)return `W rozdziale punktów każda cecha może otrzymać od 0 do ${POINT_BUY_MAX} pkt.`;
      spent+=v;
    }
    if(spent!==POINT_BUY_POOL)return `Rozdziel dokładnie ${POINT_BUY_POOL} punktów na 7 cech (obecnie: ${spent} / ${POINT_BUY_POOL}).`;
  }
  if(method==="assign"){
    const pool=Array.isArray(draft.pool)?draft.pool:[],assign=draft.assign??{},used=STAT_KEYS.map(k=>assign[k]);
    if(pool.length<ASSIGN_MIN||pool.length>ASSIGN_MAX||pool.some(v=>!Number.isInteger(v)||v<1||v>10))return "Brak kompletnej puli rzutów do przydzielenia.";
    if(expected&&pool.length!==expected)return `MG ustalił ${expected} rzutów do przydzielenia, a pula ma ${pool.length}.`;
    if(used.some(i=>!Number.isInteger(i)||i<0||i>=pool.length))return "Przydziel wynik rzutu do każdej cechy.";
    if(new Set(used).size!==used.length)return "Każdy wynik rzutu może trafić tylko do jednej cechy.";
    if(STAT_KEYS.some(k=>Number(r[k])!==pool[assign[k]]))return "Cechy nie zgadzają się z przydzielonymi rzutami.";
  }
  return "";
}
export function registerStartStatSettings(){
  game.settings.register(NS,"startStatMethod",{name:"Gahla — Cechy startowe graczy",hint:"Sposób, w jaki gracze ustalają cechy w Kreatorze postaci. MG może użyć każdego z nich.",scope:"world",config:true,type:String,default:"random",choices:{...STAT_METHODS,choice:"Gracz wybiera sposób"}});
  game.settings.register(NS,"startStatRolls",{name:"Gahla — Liczba rzutów do przydzielenia",hint:`Ile razy gracz rzuca 1k10, zanim rozłoży wyniki na 7 cech. Nadmiarowe wyniki przepadają. ŻYW ma osobny rzut 1k3. Od ${ASSIGN_MIN} do ${ASSIGN_MAX}.`,scope:"world",config:true,type:Number,default:ASSIGN_MIN,range:{min:ASSIGN_MIN,max:ASSIGN_MAX,step:1}});
}
