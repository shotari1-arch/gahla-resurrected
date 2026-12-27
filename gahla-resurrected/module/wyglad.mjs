/** Dokłada arkusz „Smoła i ciernie” za gahla.css: w gahla.css jest układ, w tym arkuszu krój, materiał i kształt. */
export function wczytajWyglad(){
  const dok=globalThis.document;if(!dok?.head)return null;
  const jest=dok.getElementById("gahla-wyglad");if(jest)return jest;
  const arkusz=dok.createElement("link");
  arkusz.id="gahla-wyglad";arkusz.rel="stylesheet";arkusz.href="systems/gahla-resurrected/styles/motyw-ciernie.css";
  dok.head.append(arkusz);
  return arkusz;
}
