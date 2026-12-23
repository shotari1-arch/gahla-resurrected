export const rollModifierField129='<input name="modifier" type="text" inputmode="text" pattern="(?:[+−]|-)?[0-9]+" value="0" placeholder="+15 lub -20" aria-label="Modyfikator rzutu" autocomplete="off">';
export function parseRollModifier129(value){
 const text=String(value??'').trim().replaceAll('−','-');
 if(!text)return 0;
 if(!/^[+-]?\d+$/.test(text)||!Number.isSafeInteger(Number(text)))throw Error('Modyfikator musi być liczbą całkowitą, np. +15 lub -20.');
 return Number(text);
}

