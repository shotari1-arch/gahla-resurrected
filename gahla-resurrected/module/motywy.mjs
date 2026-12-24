/** Motywy wyglądu. Każdy to osobny arkusz dokładany za gahla.css; motyw domyślny nie dokłada niczego. */
const NS="gahla-resurrected",DOMYSLNY="piora";
export const MOTYWY={
  piora:"Pióra (obecny, roboczy)",
  ciernie:"Smoła i ciernie (nowy kierunek)",
  lupek:"Łupek (propozycja 1)",
  grynszpan:"Grynszpan (propozycja 2)",
  witraz:"Witraż (propozycja 3)",
  kosc:"Kość i rzemień (propozycja 4)",
  czarnepioro:"Czarne pióro (propozycja 5)"
};

export function zastosujMotyw(id){
  const dok=globalThis.document;if(!dok?.head)return null;
  dok.getElementById("gahla-motyw")?.remove();
  if(!Object.hasOwn(MOTYWY,id)||id===DOMYSLNY)return null;
  const arkusz=dok.createElement("link");
  arkusz.id="gahla-motyw";arkusz.rel="stylesheet";arkusz.href=`systems/${NS}/styles/motyw-${id}.css`;
  dok.head.append(arkusz);
  return arkusz;
}

export function zarejestrujMotywy(){
  game.settings.register(NS,"motyw",{name:"Gahla — Motyw wyglądu",hint:"Wygląd kart i okien systemu. Każdy użytkownik wybiera go u siebie, zmiana działa od razu.",scope:"client",config:true,type:String,choices:MOTYWY,default:DOMYSLNY,onChange:zastosujMotyw});
  zastosujMotyw(game.settings.get(NS,"motyw"));
}
