/** Okna dialogowe systemu: działają jak DialogV2 Foundry i dostają klasę motywu Gahli. */
const okno=typ=>(opcje={})=>foundry.applications.api.DialogV2[typ]({...opcje,classes:[...(opcje.classes??[]),"gahla-okno"]});
export const DialogV2=Object.freeze({input:okno("input"),confirm:okno("confirm"),wait:okno("wait"),prompt:okno("prompt")});
