import { resolvedByGM, resetName } from "./talent-presentation.mjs";
import {DialogV2} from "./okna.mjs";
import {captureApplicationScroll,restoreApplicationScroll} from './ui-state.mjs';
import {currentRank,rankCost,rankStep} from './talent-ranks.mjs';
import { awardOptionalFateXP } from './canonical-runtime.mjs';
import { FAILURE_TABLES } from "./content.mjs";
import { resolveLingeringWound, WOUND_PROFILE_OPTIONS } from "./lingering-wounds.mjs";
import { NS, itemsOf, resourceState, activeRule, conditionLevel } from "./effects-engine.mjs";
import { growthOffer, auditBuild, aggregateLog, talentErrors } from "./automation-rules.mjs";
import { requireOwner, requireCharacter, requireGM, serial, activateTalent, buyGrowth, purchaseTalent, resetResources, automation } from "./automation-runtime.mjs";
import { ALL_TALENTS, CONDITIONS, randomUniform } from "./rules.mjs";
import { advanceParty, SESSION_XP } from "./development-ledger.mjs";
const {ApplicationV2,HandlebarsApplicationMixin}=foundry.applications.api;
const esc=s=>foundry.utils.escapeHTML(String(s??""));
export async function deployEncounter(entries,partyIds=[],{name="Starcie Gahla",start=false}={}){
  requireGM();if(!Array.isArray(entries)||!entries.length)throw Error("Starcie jest puste.");
  if(entries.some(e=>!e.stats||!Number.isInteger(Number(e.count))||e.count<1||e.count>99)||entries.reduce((n,e)=>n+Number(e.count),0)>200)throw Error("Niepoprawna liczba przeciwników (limit narzędzia: 200 tokenów).");
  const {createGeneratedEnemyActors}=await import("./encounter-builder.mjs");
  const created=[];let scene,combat;
  try{
    for(const entry of entries)for(let n=0;n<Number(entry.count);n++)created.push(...await createGeneratedEnemyActors({...entry,count:1,name:Number(entry.count)>1?`${entry.name} ${n+1}`:entry.name},{partyCount:partyIds.length||1}));
    const party=partyIds.map(id=>game.actors.get(id)).filter(Boolean),all=[...party,...created];
    const columns=10,rows=Math.ceil(all.length/columns),size=100;
    scene=await Scene.create({name,width:Math.max(2000,columns*300),height:Math.max(1500,rows*300+400),padding:0,grid:{type:1,size,distance:1,units:"m"}});
    const tokens=[];
    for(let i=0;i<all.length;i++){
      const doc=await all[i].getTokenDocument({x:100+(i%columns)*300,y:100+Math.floor(i/columns)*300,actorLink:true,disposition:i<party.length?1:-1});
      const data=doc.toObject();delete data._id;tokens.push(data);
    }
    const placed=await scene.createEmbeddedDocuments("Token",tokens);
    combat=await Combat.create({name,scene:scene.id,active:true});
    await combat.createEmbeddedDocuments("Combatant",placed.map(t=>({tokenId:t.id,sceneId:scene.id,actorId:t.actorId})));
    await scene.view();if(start)await combat.startCombat();await game.gahla.openTracker();
    return {scene,combat,actors:created};
  }catch(error){
    // Roll back only documents created by this operation; never existing party actors.
    if(combat)await combat.delete().catch(()=>{});
    if(scene)await scene.delete().catch(()=>{});
    for(const actor of created)await actor.delete().catch(()=>{});
    throw error;
  }
}
export async function saveEncounterTemplate(name,entries,partyIds=[]){
  requireGM();if(!name.trim()||!entries.length)throw Error("Podaj nazwę i dodaj przeciwników.");
  return serial("templates",async()=>{
    const templates=structuredClone(game.settings.get(NS,"encounterTemplates")??[]);
    templates.push({id:foundry.utils.randomID(),schema:1,name:name.trim(),entries:structuredClone(entries),partyIds:[...partyIds],version:game.system.version});
    await game.settings.set(NS,"encounterTemplates",templates);
  });
}
export const TOOL_LABELS={custom137:"Własne przedmioty i efekty",magicItems:"Generator przedmiotów magicznych",session:"Panel sesji MG",boss:"Bossowie",development:"Rozwój postaci",audit:"Kontrola postaci",active:"Aktywne talenty",builder:"Kreator zdolności",encounter:"Generator starć",tracker:"Tracker inicjatywy",library:"Narzędzia MG",firstAid:"Pierwsza Pomoc",failure:"Losuj Pecha",wound:"Losuj Trwałą Ranę"};
/** Tryby okna panelu. Pozostałe narzędzia otwierają własne okna albo od razu coś losują. */
const PANEL_MODES=["session","boss","active","development","audit"],TABLE_TOOLS=["failure","wound"];
const ISSUE_LABELS={error:"Niezgodne z zasadami",review:"Do sprawdzenia przez MG"};
/** Przeciągnięcie przycisku narzędzia na pasek makr tworzy makro. */
export function makeToolsDraggable(root,actorUuid=""){
  for(const node of root.querySelectorAll("[data-tool], [data-talent-drag]")){
    node.draggable=true;node.addEventListener("dragstart",e=>e.dataTransfer.setData("text/plain",JSON.stringify({type:"GahlaTool",action:node.dataset.tool??"talent",actorUuid:node.dataset.actorUuid??actorUuid,itemId:node.dataset.talentDrag??"",label:node.textContent.trim()})));
  }
}
export async function executeTool(action,actorUuid="",itemId=""){
  const actor=actorUuid?await fromUuid(actorUuid):globalThis.canvas?.tokens?.controlled?.[0]?.actor??game.user?.character;
  if(action==='custom137'){requireGM();const {GahlaCustom137}=await import('./custom137.mjs');return new GahlaCustom137({actor}).render({force:true});}
  if(action==='magicItems'){requireGM();const {GahlaMagicItemGenerator}=await import('./magic-item-app120.mjs');return new GahlaMagicItemGenerator().render({force:true});}
  if(action==="npc"){requireGM();return game.gahla.openEncounterBuilder();}
  if(action==="firstAid"){requireOwner(actor);const item=itemsOf(actor).find(i=>i.name==="Pierwsza Pomoc"&&i.system.learned);if(!item)throw Error("Postać nie zna Pierwszej Pomocy.");return promptTalent(actor,item.id);}
  if(action==="failure"||action==="wound"){requireGM();return rollTableTool(action);}
  if(action==="talent"){requireOwner(actor);return promptTalent(actor,itemId);}
  if(["custom137","magicItems","session","boss","encounter","npc","failure","wound","audit","library"].includes(action))requireGM();
  if(action==="builder")return game.gahla.openAbilityBuilder({actor});
  if(action==="encounter")return game.gahla.openEncounterBuilder();
  if(action==="tracker")return game.gahla.openTracker();
  if(action==="library")return game.gahla.openSetup();
  if(!TOOL_LABELS[action])throw Error("Nieznane narzędzie.");
  if(action==="development")requireCharacter(actor);
  else if(!["session","boss"].includes(action))requireOwner(actor);
  return new GahlaSessionPanel({mode:action,actor}).render({force:true});
}
export async function promptTalent(actor,itemId){
  const item=itemsOf(actor).find(i=>i.id===itemId),state=resourceState(actor,item);if(!state)throw Error("Brak automatycznej reguły tego talentu.");
  const rule=state.rule;
  if(rule.action==="weave")return activateTalent(actor,itemId);
  const modes=[{id:"use",label:"Użyj talentu"}];if(rule.replenish==="blood")modes.push({id:"replenish",label:"Po wypiciu krwi uzupełnij pulę"});if(rule.reset==="manual"&&game.user.isGM)modes.push({id:"replenish",label:"Przyznaj nową pulę"});
  const states=Object.entries(CONDITIONS).filter(([key])=>rule.action==="firstAid"||conditionLevel(actor,key));
  const content=`<p>${esc(item.system.description)}</p><p>${state.max!=null?`Użycia ${esc(resetName(rule.reset))}: ${Number(state.remaining)} / ${Number(state.max)}. `:""}${esc(rule.note??"")}</p>${modes.length>1?`<label>Działanie <select name="mode">${modes.map(m=>`<option value="${esc(m.id)}">${esc(m.label)}</option>`).join("")}</select></label>`:`<input type="hidden" name="mode" value="use">`}${["healOrCondition","firstAid"].includes(rule.action)?`<label>Leczenie / stan <select name="condition"><option value="">Lecz Rany</option>${states.map(([key,v])=>`<option value="${esc(key)}">${esc(v.label)}</option>`).join("")}</select></label>`:""}${rule.action==="firstAid"?`<label>Cel <select name="targetUuid">${Array.from(game.actors??[]).filter(a=>a.isOwner||game.user.isGM).map(a=>`<option value="${esc(a.uuid)}">${esc(a.name)}</option>`).join("")}</select></label>`:""}${rule.action==="foretell"?`<label>Wynik <select name="index">${(state.results??[]).map((r,i)=>`<option value="${i}">${esc(r)}</option>`).join("")}</select></label><label>Cel (widoczność potwierdza gracz/MG) <select name="targetUuid"><option value="${esc(actor.uuid)}">${esc(actor.name)}</option>${Array.from(game.actors??[]).filter(a=>a.uuid!==actor.uuid&&(a.isOwner||game.user.isGM)).map(a=>`<option value="${esc(a.uuid)}">${esc(a.name)}</option>`).join("")}</select></label>`:""}`;
  const fd=await DialogV2.input({window:{resizable:true,title:item.name},content,ok:{label:modes.length>1?"Potwierdź działanie":`Użyj talentu`}});if(!fd)return;
  return activateTalent(actor,itemId,{mode:fd.mode,condition:fd.condition,index:Number(fd.index??0),targetUuid:fd.targetUuid??""});
}
export class GahlaSessionPanel extends HandlebarsApplicationMixin(ApplicationV2){
  static DEFAULT_OPTIONS={classes:["gahla","gahla-tool120","gahla-session-panel"],tag:"div",position:{width:900,height:780},window:{resizable:true,title:"Panel sesji MG"},actions:{advance:GahlaSessionPanel.#advance,fateXP:GahlaSessionPanel.#fateXP,tool:GahlaSessionPanel.#tool,use:GahlaSessionPanel.#use,growth:GahlaSessionPanel.#growth,talent:GahlaSessionPanel.#talent,reset:GahlaSessionPanel.#reset,fate:GahlaSessionPanel.#fate,deploy:GahlaSessionPanel.#deploy,removeTemplate:GahlaSessionPanel.#removeTemplate,condition:GahlaSessionPanel.#condition,configure:GahlaSessionPanel.#configure,conditionDetails:GahlaSessionPanel.#conditionDetails,report:GahlaSessionPanel.#report}};
  static PARTS={main:{template:`systems/${NS}/templates/apps/session-panel.hbs`,scrollable:[""]}};
  constructor({mode="session",actor=null,...options}={}){super(options);this.mode=mode;this.actor=actor;}
  get title(){return TOOL_LABELS[this.mode]+(this.actor&&!["session","boss"].includes(this.mode)?`: ${this.actor.name}`:"");}
  async _prepareContext(){captureApplicationScroll(this);
    const actor=this.actor,isGM=Boolean(game.user.isGM),mode=this.mode;
    if(["session","boss","audit"].includes(mode))requireGM();else requireOwner(actor);
    const actors=mode==="boss"?[...new Map([...Array.from(game.actors??[]),...Array.from(game.combat?.combatants??[]).map(c=>c.actor).filter(Boolean)].filter(a=>["boss","bossPart"].includes(a.type)).map(a=>[a.uuid,a])).values()]:actor?[actor]:[];
    const rows=actors.map(a=>({uuid:a.uuid,name:a.name,reactions:a.system.combat.reactionLeft,reactionMax:a.system.combat.reactionMax,speed:a.system.combat.currentSegments,cap:a.system.npc.singleHitWoundCap,tags:a.system.npc.tags,conditions:Object.entries(CONDITIONS).map(([key,v])=>({key,label:v.label,description:v.description??"",active:conditionLevel(a,key)>0})),anyCondition:Object.keys(CONDITIONS).some(key=>conditionLevel(a,key)>0),active:itemsOf(a).filter(activeRule).map(i=>({id:i.id,name:i.name,actorUuid:a.uuid,canUse:!activeRule(i).gmOnly||isGM,...resourceState(a,i)})).map(i=>({...i,counter:i.max!=null?`${i.remaining} / ${i.max} ${resetName(i.rule?.reset)}`:""})),manual:itemsOf(a).filter(i=>i.type==="talent"&&i.system.learned&&!activeRule(i)).map(i=>({name:i.name,description:i.system.description}))}));
    const offer=actor?growthOffer(actor):null;
    const talents=actor?ALL_TALENTS.filter(d=>!/WIP/i.test(d.description)&&!["Wybraniec Boży","Święty Wojownik","Błogosławiony"].includes(d.name)).map(d=>{const current=itemsOf(actor).find(i=>i.name===d.name&&i.system.learned),level=current?currentRank(current,d)+1:1;const errors=talentErrors(actor,d,level,{purchase:true});return {...rankStep(d,level),name:d.name,byGM:resolvedByGM(d.name),level,cost:rankCost(d,level),errors:errors.join("; "),available:!errors.length};}):[];
    return {fateXPOptional:game.settings.get(NS,"fateXPOptional"),mode,isGM,actorUuid:actor?.uuid,xp:actor?.system.xp,development:mode==="development",audit:mode==="audit",showActors:["active","boss"].includes(mode),session:mode==="session",rows,offer,talents,issues:actor?auditBuild(actor).map(i=>({...i,label:ISSUE_LABELS[i.severity]??ISSUE_LABELS.review})):[],tools:[...PANEL_MODES,...TABLE_TOOLS].filter(key=>(isGM||!["session","boss","audit",...TABLE_TOOLS].includes(key))&&(actor?key!=="development"||actor.type==="character":!["active","development","audit"].includes(key))).map(key=>({key,label:TOOL_LABELS[key],panel:PANEL_MODES.includes(key),active:key===mode})),templates:game.settings.get(NS,"encounterTemplates")??[],groupFate:game.settings.get(NS,"groupFatePool"),combat:game.combat?{name:game.combat.name,round:game.combat.round,summary:JSON.stringify(aggregateLog(game.combat.flags?.[NS]?.events??[]))}:null,reports:game.settings.get(NS,"combatReports")??[]};
  }
  async _onRender(context,options){
    await super._onRender(context,options);restoreApplicationScroll(this);
    makeToolsDraggable(this.element,this.actor?.uuid??"");
  }
  static async #tool(e,t){
    const key=t.dataset.tool;if(!PANEL_MODES.includes(key))return guarded(()=>executeTool(key,this.actor?.uuid??""));
    if(key===this.mode)return;this.mode=key;await this.render({force:true,window:{title:this.title}});
  }
  static async #use(e,t){await guarded(async()=>promptTalent(await fromUuid(t.dataset.actorUuid),t.dataset.itemId));await this.render({force:true});}
  static async #growth(){
    const selected=Array.from(this.element.querySelectorAll('[name="growth"]:checked')).map(n=>n.value);await guarded(()=>buyGrowth(this.actor,selected));await this.render({force:true});
  }
  static async #talent(e,t){await guarded(()=>purchaseTalent(this.actor,t.dataset.name,Number(t.dataset.level),false));await this.render({force:true});}
  static async #reset(e,t){
    if(this._uiResetBusy)return;
    this._uiResetBusy=true;
    try{
      let confirmed=false;
      await guarded(async()=>{
        requireGM();
        const scope=t.dataset.scope;
        if(!["scene","session","rest"].includes(scope))return;
        const actors=scope==="scene"?Array.from(globalThis.canvas?.scene?.tokens??[]).map(t=>t.actor).filter(Boolean):Array.from(game.actors??[]);
        if(scope==="session")for(const scene of game.scenes??[])for(const token of scene.tokens??[])if(token.actor&&!token.actorLink)actors.push(token.actor);
        const unique=[...new Map(actors.map(a=>[a.uuid,a])).values()];
        const [what,label]={scene:["Zakończyć scenę i wygasić jej zasoby","Zakończ scenę"],session:["Rozpocząć nową sesję i odnowić zasoby liczone na sesję","Rozpocznij sesję"],rest:["Odnowić zasoby po odpoczynku","Odnów zasoby"]}[scope];
        if(!await DialogV2.confirm({window:{resizable:true,title:"Odnowienie zasobów"},yes:{label},no:{label:"Zostaw bez zmian"},content:`<p>${esc(what)}? Zmiana obejmie postacie: <b>${unique.length}</b>.</p><p>Tej zmiany nie można cofnąć.</p>`}))return;
        confirmed=true;
        for(const a of unique)await resetResources(a,scope);
      });
      if(confirmed)await this.render({force:true});
    }finally{this._uiResetBusy=false;}
  }
  static async #advance(){
    await guarded(async()=>{
      requireGM();const party=Array.from(game.actors??[]).filter(a=>a.type==="character");
      if(!party.length)throw Error("W świecie nie ma jeszcze postaci graczy.");
      const fd=await DialogV2.input({window:{resizable:true,title:"Rozwój drużyny"},content:`<label>Sesja albo kamień milowy <input name="label" type="text" required placeholder="np. Upadek Czarnej Wieży"></label><label>EXP dla każdej postaci <input name="xp" type="number" min="0" step="1" value="${SESSION_XP}"></label><label><input type="checkbox" name="level" value="1"> Awans na kolejny poziom za kamień milowy</label><fieldset><legend>Postacie</legend>${party.map(a=>`<label><input type="checkbox" name="actor_${esc(a.id)}" value="1" ${a.hasPlayerOwner?"checked":""}> ${esc(a.name)}, poziom ${Number(a.system.level)}</label>`).join("")}</fieldset>`,ok:{label:"Przyznaj drużynie"}});
      if(!fd)return;
      const done=await advanceParty(party.filter(a=>fd["actor_"+a.id]),{label:fd.label,xp:fd.xp,level:Boolean(fd.level)});
      ui.notifications.info(`Gahla: EXP dostało ${done.xp} postaci, awans ${done.level}.${done.max.length?` Najwyższy poziom mają już: ${done.max.join(", ")}.`:""}`);
    });
    await this.render({force:true});
  }
  static async #fateXP(){await awardOptionalFateXP();await this.render({force:true});}
  static async #fate(e,t){await guarded(async()=>{requireGM();await serial("group-fate",()=>game.settings.set(NS,"groupFatePool",Math.max(0,Number(game.settings.get(NS,"groupFatePool"))+Number(t.dataset.delta))));});await this.render({force:true});}
  static async #deploy(e,t){await guarded(async()=>{requireGM();const template=(game.settings.get(NS,"encounterTemplates")??[]).find(x=>x.id===t.dataset.id);if(!template||template.schema!==1)throw Error("Nieobsługiwany szablon.");await deployEncounter(template.entries,template.partyIds,{name:template.name,start:false});});}
  static async #removeTemplate(e,t){
    if(this._uiTemplateBusy)return;
    this._uiTemplateBusy=true;
    try{
      let removed=false;
      await guarded(async()=>{
        requireGM();
        const templates=game.settings.get(NS,"encounterTemplates")??[];
        const selected=templates.find(x=>x.id===t.dataset.id);
        if(!selected)return;
        const ok=await DialogV2.confirm({window:{resizable:true,title:"Usuwanie szablonu"},yes:{label:"Usuń szablon"},no:{label:"Zostaw szablon"},content:`<p>Usunąć szablon <b>${esc(selected.name)}</b>?</p><p>Utworzone z niego sceny i przeciwnicy zostaną. Usuniętego szablonu nie można przywrócić.</p>`});
        if(!ok)return;
        await game.settings.set(NS,"encounterTemplates",templates.filter(x=>x.id!==selected.id));
        removed=true;
      });
      if(removed)await this.render({force:true});
    }finally{this._uiTemplateBusy=false;}
  }
  static async #conditionDetails(e,t){await guarded(async()=>{
    const actor=await fromUuid(t.dataset.uuid);requireOwner(actor);
    const active=Object.entries(CONDITIONS).filter(([key])=>conditionLevel(actor,key));
    const fd=await DialogV2.input({window:{resizable:true,title:`Poziomy stanów: ${actor.name}`},content:active.map(([key,v])=>'<label>'+esc(v.label)+', poziom <input type="number" min="1" max="99" name="'+esc(key)+'" value="'+Number(conditionLevel(actor,key))+'"></label>').join('')+'<label>Źródło Przerażenia <select name="fear"><option value="">Nieustalone, bez Utrudnienia</option>'+Array.from(game.actors??[]).map(a=>'<option value="'+esc(a.uuid)+'" '+(actor.flags?.[NS]?.conditionSources?.frightened===a.uuid?'selected':'')+'>'+esc(a.name)+'</option>').join('')+'</select></label>',ok:{label:"Zapisz poziomy"}});if(!fd)return;
    const levels={};for(const [key]of active){const n=Number(fd[key]);if(!Number.isInteger(n)||n<1||n>99)throw Error("Poziom stanu musi być liczbą 1–99.");levels[key]=n;}
    await actor.update({['flags.'+NS+'.conditionLevels']:levels,['flags.'+NS+'.conditionSources.frightened']:String(fd.fear??"")});
  });await this.render({force:true});}
  static async #configure(e,t){await guarded(async()=>{
    requireGM();const actor=await fromUuid(t.dataset.uuid);
    const fd=await DialogV2.input({window:{resizable:true,title:"Zdolność z licznikiem użyć"},content:'<p>Możesz dodać dowolną zdolność, np. Legendarną Odporność. System liczy użycia, a skutek rozstrzyga MG.</p><label>Nazwa <input name="name" value="Legendarna Odporność"></label><label>Opis działania <textarea name="description" required></textarea></label><label>Liczba użyć <input name="max" type="number" min="1" max="99" required></label><label>Odnowienie <select name="reset"><option value="combat">Walka</option><option value="scene">Scena</option><option value="session">Sesja</option></select></label>',ok:{label:"Dodaj zdolność"}});if(!fd)return;
    const max=Number(fd.max);if(!Number.isInteger(max)||max<1||max>99||!String(fd.description??"").trim())throw Error("Podaj opis działania i liczbę użyć od 1 do 99.");
    await actor.createEmbeddedDocuments("Item",[{name:String(fd.name||"Zdolność MG"),type:"talent",system:{learned:true,level:1,description:String(fd.description)},flags:{[NS]:{activity:{id:"custom",max:[max],reset:fd.reset,action:"announce",note:"System liczy użycia, skutek rozstrzyga MG."}}}}]);
  });await this.render({force:true});}
  static async #condition(e,t){await guarded(async()=>{requireGM();const actor=await fromUuid(t.dataset.uuid);await actor.toggleCondition(t.dataset.key);});await this.render({force:true});}
  static async #report(e,t){await guarded(async()=>{requireGM();const report=t.dataset.id?(game.settings.get(NS,"combatReports")??[]).find(x=>x.id===t.dataset.id):{name:game.combat?.name,events:game.combat?.flags?.[NS]?.events??[]};if(!report)return;await showCombatReport(report);});}
}
export async function showCombatReport(report){
  const t=aggregateLog(report.events),labels={rounds:"Rundy",attacks:"Ataki",hits:"Trafienia",wounds:"Rany",hp:"Obrażenia HP",aura:"Wydana Aura",reactions:"Zużyte reakcje",deadly:"Wejścia w stan śmiertelny"};
  await DialogV2.wait({window:{resizable:true,title:`Raport: ${report.name??"Starcie"}`},content:`<table>${Object.entries(labels).map(([key,label])=>`<tr><th>${esc(label)}</th><td>${esc(t[key])}</td></tr>`).join("")}</table><p>Raport uwzględnia też ręczne zmiany zasobów.</p>`,buttons:[{action:"close",label:"Zamknij"},{action:"export",label:"Pobierz pełny zapis",callback:()=>foundry.utils.saveDataToFile(JSON.stringify(report,null,2),"application/json","gahla-raport.json")} ]});
}
export async function guarded(fn){try{return await fn();}catch(e){console.error("[Gahla]",e);ui.notifications.error(e.message);return null;}}
export function registerSessionTools(){
  for(const [key,type,initial]of [["encounterTemplates",Array,[]],["combatReports",Array,[]]])game.settings.register(NS,key,{scope:"world",config:false,type,default:initial});
  game.gahla.executeTool=executeTool;
  Hooks.on("getSceneControlButtons",(controls)=>{
    if(!game.user.isGM)return;
    const tokens=controls?.tokens;if(!tokens?.tools)return;
    tokens.tools["gahla-session-panel"]={name:"gahla-session-panel",title:"Gahla — Panel sesji MG",icon:"fas fa-scroll",order:Object.keys(tokens.tools).length,button:true,visible:true,onChange:()=>{void guarded(()=>executeTool("session"));}};
  });
  Hooks.on("hotbarDrop",(_bar,data,slot)=>{
    if(data?.type!=="GahlaTool")return;
    void guarded(async()=>{
      if(!TOOL_LABELS[data.action]&&data.action!=="talent")return;
      const command=`await game.gahla.executeTool(${JSON.stringify(String(data.action))},${JSON.stringify(String(data.actorUuid??""))},${JSON.stringify(String(data.itemId??""))});`;
      let macro=game.macros.find(m=>m.command===command&&m.isOwner);
      macro??=await Macro.create({name:String(data.label??"Gahla"),type:"script",command,img:"icons/svg/d20.svg"});await game.user.assignHotbarMacro(macro,slot);
    });return false;
  });
  Hooks.on("renderApplicationV2",(app,element)=>{
    const root=element?.querySelector?element:app.element;if(!root?.querySelector)return;
    const actor=app.actor;
    if(game.user.isGM&&app.constructor?.name==="ActorDirectory"&&!root.querySelector("[data-gahla-session]")){
      const b=document.createElement("button");b.dataset.gahlaSession="1";b.textContent="Panel sesji MG";b.addEventListener("click",()=>executeTool("session"));root.prepend?.(b);
    }
  });
}

async function rollTableTool(mode){
  const options=mode==="failure"?Object.keys(FAILURE_TABLES).map(key=>({key,label:key})):WOUND_PROFILE_OPTIONS.filter(p=>!["auto","none"].includes(p.key));
  const fd=await DialogV2.input({window:{resizable:true,title:mode==="failure"?"Losowanie Pecha":"Losowanie Trwałej Rany"},content:'<label>Tabela <select name="table">'+options.map(o=>'<option value="'+esc(o.key)+'">'+esc(o.label)+'</option>').join('')+'</select></label>'+(mode==="wound"?'<label>Lokacja <select name="location"><option value="body">Korpus</option><option value="head">Głowa</option><option value="leftArm">Ręka</option><option value="leftLeg">Noga</option></select></label><label>Modyfikator LW <input name="modifier" type="number" value="0"></label>':''),ok:{label:mode==="failure"?"Losuj Pecha":"Losuj Trwałą Ranę"}});if(!fd)return;
  const roll=Math.floor(randomUniform()*100)+1;let text;
  if(mode==="failure"){const row=FAILURE_TABLES[fd.table]?.find(([min,max])=>roll>=min&&roll<=max);text=row?row.slice(2).join(' — '):'Brak wiersza tabeli';}
  else{const result=await resolveLingeringWound({score:roll+Number(fd.modifier||0),profile:fd.table,location:fd.location});text=JSON.stringify(result);}
  await ChatMessage.create({content:'<p>k100: '+roll+'</p><p>'+esc(text)+'</p>',whisper:ChatMessage.getWhisperRecipients("GM").map(u=>u.id)});
}
