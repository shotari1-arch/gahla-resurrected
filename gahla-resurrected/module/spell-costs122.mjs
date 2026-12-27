/** Canonical purchase prices; legacy numbers are old paired selector IDs, not prices. */
export const CONDITION_COSTS122={prone:3,burning:2,bleeding:3,stunned:4,poisoned:4,frightened:4,blind:5,fatigued:6,asleep:7,slowed:8,hasted:9};
export const LEGACY_STATES122={2:['prone','burning'],3:['bleeding','stunned'],4:['poisoned','frightened'],5:['slowed']};
export const conditionKeys122=value=>CONDITION_COSTS122[value]?[value]:(LEGACY_STATES122[value]??[]);
export const conditionCost122=value=>Math.max(0,...conditionKeys122(value).map(k=>CONDITION_COSTS122[k]));
export const NATURAL_END122=new Set(['prone','burning','bleeding','asleep','stunned','shocked','pushed']);
export function directTimedConditions122(s){return [...conditionKeys122(s.state),...(s.haste?['hasted']:[]),...Object.keys(s.extraAspects??{}).filter(k=>s.extraAspects[k]&&CONDITION_COSTS122[k])].filter(k=>!NATURAL_END122.has(k));}
export const customRiskSignature122=s=>JSON.stringify({cost:Number(s.risks?.r_custom_cost||0),description:String(s.risks?.r_custom_desc||'').trim()});
