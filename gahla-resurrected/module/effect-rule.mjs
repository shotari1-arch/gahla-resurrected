/**
 * Efekt czaru zwykle nie wchodzi od razu: cel testuje odporność i dopiero porażka go nakłada.
 * Wyjątki zależą od czaru i efektu, więc MG ustawia je osobno dla każdego stanu na karcie czaru.
 */
export const effectRuleOf=(item,condition)=>item?.type==="spell"&&item.flags?.["gahla-resurrected"]?.effectRules?.[condition]==="auto"?"auto":"test";
export const effectRulesOf=(item,conditions)=>Object.fromEntries(conditions.map(key=>[key,effectRuleOf(item,key)]));
