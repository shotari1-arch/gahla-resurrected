/** 0.12.36: pamięć pozycji okien Gahla (tylko widok, localStorage klienta; bez danych świata). */
const STORE='gahla-resurrected.windowPositions';
const isGahla=app=>{const e=app?.element;const root=e?.[0]??e;return Boolean(app?.options?.classes?.includes?.('gahla')||root?.matches?.('.gahla'));};
export function windowKey(app){const doc=app?.document;return (app?.constructor?.name||'App')+(doc?.uuid?':'+doc.uuid:'');}
function load(){try{return JSON.parse(globalThis.localStorage?.getItem(STORE)||'{}')||{};}catch{return {};}}
function save(all){try{globalThis.localStorage?.setItem(STORE,JSON.stringify(all));}catch{}}
/** Zachowaj pozycję na ekranie: okno nie może wylądować poza widokiem po zmianie rozdzielczości. */
export function clampPosition(pos,view={width:globalThis.innerWidth||1920,height:globalThis.innerHeight||1080}){
  const out={};
  if(Number.isFinite(pos?.width))out.width=Math.max(200,Math.min(pos.width,view.width));
  if(Number.isFinite(pos?.height))out.height=Math.max(150,Math.min(pos.height,view.height));
  if(Number.isFinite(pos?.left))out.left=Math.max(0,Math.min(pos.left,view.width-(out.width??300)));
  if(Number.isFinite(pos?.top))out.top=Math.max(0,Math.min(pos.top,view.height-60));
  return out;
}
export function rememberPosition(app){
  const p=app?.position;if(!p)return;
  const entry={left:p.left,top:p.top};
  // Wymiary zapisujemy tylko dla okien ze zmienianym rozmiarem; „auto” zostaje auto.
  if(app.options?.window?.resizable){if(Number.isFinite(p.width))entry.width=p.width;if(Number.isFinite(p.height))entry.height=p.height;}
  const all=load();all[windowKey(app)]=entry;save(all);
}
export function restorePosition(app){
  const saved=load()[windowKey(app)];if(!saved)return false;
  app.setPosition(clampPosition(saved));return true;
}
export function registerWindowPositions01236(){
  Hooks.on('renderApplicationV2',(app,_el,_ctx,options)=>{
    if(!isGahla(app))return;
    // Tylko przy otwarciu okna; zwykłe odświeżenie treści nie rusza pozycji.
    if(options?.isFirstRender)restorePosition(app);
    if(app._gahlaPositionWrapped)return;
    app._gahlaPositionWrapped=true;
    // Przeciąganie/zmiana rozmiaru idą przez setPosition: zapis z opóźnieniem, by nie pisać przy każdym pikselu.
    const setPosition=app.setPosition;let timer=null;
    app.setPosition=function(...args){const r=setPosition.apply(this,args);clearTimeout(timer);timer=setTimeout(()=>rememberPosition(this),300);return r;};
  });
  Hooks.on('closeApplicationV2',app=>{if(isGahla(app))rememberPosition(app);});
}
