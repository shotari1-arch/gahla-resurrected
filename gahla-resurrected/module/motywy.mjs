/** Motywy wyglądu. Każdy to osobny arkusz dokładany za gahla.css; „Pióra” to sam gahla.css, bez dokładki. */
const NS="gahla-resurrected",DOMYSLNY="ciernie",BAZOWY="piora";
export const MOTYWY={
  ciernie:"Smoła i ciernie",
  piora:"Pióra (poprzedni)"
};

export function zastosujMotyw(id){
  const dok=globalThis.document;if(!dok?.head)return null;
  dok.getElementById("gahla-motyw")?.remove();
  if(!Object.hasOwn(MOTYWY,id))id=DOMYSLNY;
  if(id===BAZOWY)return null;
  const arkusz=dok.createElement("link");
  arkusz.id="gahla-motyw";arkusz.rel="stylesheet";arkusz.href=`systems/${NS}/styles/motyw-${id}.css`;
  dok.head.append(arkusz);
  return arkusz;
}

export function zarejestrujMotywy(){
  game.settings.register(NS,"motyw",{name:"Gahla — Motyw wyglądu",hint:"Wygląd kart i okien systemu. Każdy użytkownik wybiera go u siebie, zmiana działa od razu.",scope:"client",config:true,type:String,choices:MOTYWY,default:DOMYSLNY,onChange:zastosujMotyw});
  zastosujMotyw(game.settings.get(NS,"motyw"));
}
