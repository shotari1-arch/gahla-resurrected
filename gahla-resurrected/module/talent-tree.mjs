import {DialogV2} from "./okna.mjs";
import { resolvedByGM, GM_RESOLVED_NOTE } from "./talent-presentation.mjs";
import { buildTalentTree } from "./talent-tree-rules.mjs";
import { teacherRequirement } from "./automation-rules.mjs";
import { ALL_TALENTS } from "./content.mjs";
import { captureApplicationScroll, restoreApplicationScroll } from "./ui-state.mjs";

const { HandlebarsApplicationMixin, ApplicationV2} = foundry.applications.api;

export class GahlaTalentTree extends HandlebarsApplicationMixin(ApplicationV2){
  static DEFAULT_OPTIONS={
    classes:["gahla","gahla-tool120","talent-tree"],
    position:{width:1080,height:820},
    window:{resizable:true,title:"Drzewko talentów",icon:"fas fa-sitemap"},
    actions:{buy:GahlaTalentTree.#buy}
  };
  static PARTS={form:{template:"systems/gahla-resurrected/templates/apps/talent-tree.hbs",scrollable:["",".gahla-tree-scroll"]}};

  constructor(options={}){
    const {actor=null,...appOptions}=options;
    super(appOptions);
    this.actor=actor||game.user?.character||game.gahla?.lastActor||null;
  }

  get title(){return this.actor?`Drzewko talentów: ${this.actor.name}`:"Drzewko talentów";}

  async _prepareContext(options){
    captureApplicationScroll(this);
    const context=await super._prepareContext(options);
    if(!this.actor) throw new Error("GahlaTalentTree: brak aktora.");
    const tree=buildTalentTree(this.actor);
    return {...context,actor:this.actor,tree,groups:tree.groups};
  }

  async _onRender(context,options){
    await super._onRender(context,options);
    const root=this.element;
    const search=root.querySelector("[data-talent-search]");
    const onlyAvailable=root.querySelector("[data-only-available]");
    const onlyKnown=root.querySelector("[data-only-known]");
    const showAll=root.querySelector("[data-show-all]");
    const categoryButtons=[...root.querySelectorAll("[data-tree-category]")];
    const saved=this._treeView??{};
    if(search)search.value=saved.search??'';
    if(onlyAvailable)onlyAvailable.checked=!!saved.available;
    if(onlyKnown)onlyKnown.checked=!!saved.known;
    if(showAll)showAll.checked=!!saved.all;
    let activeCategory=saved.category??"all";
    const apply=()=>{
      const q=String(search?.value||"").trim().toLocaleLowerCase("pl");
      const avail=Boolean(onlyAvailable?.checked), known=Boolean(onlyKnown?.checked), all=Boolean(showAll?.checked);
      this._treeView={search:search?.value??'',available:avail,known,all,category:activeCategory};
      for(const group of root.querySelectorAll("[data-tree-group]")){
        const category=group.dataset.treeGroup;
        const catVisible=activeCategory==="all"||activeCategory===category;
        let shown=0;
        for(const node of group.querySelectorAll("[data-talent-node]")){
          const matchesText=!q||String(node.dataset.search||"").includes(q);
          const matchesAvail=!avail||node.dataset.available==="true";
          const matchesKnown=!known||Number(node.dataset.level||0)>0;
          const matchesRelevant=all||node.dataset.relevant==="true"||Number(node.dataset.level||0)>0;
          const show=catVisible&&matchesText&&matchesAvail&&matchesKnown&&matchesRelevant;
          node.hidden=!show;if(show)shown++;
        }
        group.hidden=!catVisible||shown===0;
      }
      categoryButtons.forEach(b=>{const on=b.dataset.treeCategory===activeCategory;b.classList.toggle("active",on);b.setAttribute("aria-pressed",String(on));});
    };
    search?.addEventListener("input",apply);
    onlyAvailable?.addEventListener("change",apply);
    onlyKnown?.addEventListener("change",apply);
    showAll?.addEventListener("change",apply);
    categoryButtons.forEach(btn=>btn.addEventListener("click",e=>{e.preventDefault();activeCategory=btn.dataset.treeCategory||"all";apply();}));
    apply();
    restoreApplicationScroll(this);
  }

  static async #buy(_event,target){
    if(!this.actor) return;
    const name=target.dataset.name;
    const current=Number(target.dataset.current||0);
    const maxLevel=Math.max(1,Math.min(4,Number(target.dataset.maxLevel||4)));
    const next=current?current+1:1;
    if(next>maxLevel) return ui.notifications.warn(`Gahla: ten talent ma już najwyższą rangę (${maxLevel}).`);
    const normal=Number(target.dataset.cost||0);
    const lesson=current?null:teacherRequirement(ALL_TALENTS.find(t=>t.name===name),this.actor),needs=lesson&&!lesson.met;
    const fd=await DialogV2.input({
      window:{resizable:true,title:current?"Ulepszenie talentu":"Nauka talentu"},
      position:{width:560,height:"auto"},
      content:`<p><b>${foundry.utils.escapeHTML(name)}</b>, ranga ${Number(next)}. Koszt: <b>${Number(normal)} EXP</b>.</p><label><input type="checkbox" name="teacher" value="1"> Uczy mnie nauczyciel (połowa kosztu)</label>${needs?`<p class="gahla-note">Ta umiejętność ma wymaganie: <b>${foundry.utils.escapeHTML(lesson.text)}</b>. Zaznacz, jak postać je spełnia.</p>${lesson.other?`<label><input type="checkbox" name="requirementMet" value="1"> Zamiast nauczyciela: ${foundry.utils.escapeHTML(lesson.other)}, za zgodą MG</label>`:""}`:""}${resolvedByGM(name)?`<p class="gahla-note gahla-by-gm-note">${foundry.utils.escapeHTML(GM_RESOLVED_NOTE)}</p>`:""}`,
      ok:{label:current?`Kup rangę ${next}`:"Kup talent"}
    });
    if(!fd) return;
    const ok=await this.actor.buyTalent(name,next,{teacher:Boolean(fd.teacher),requirementMet:Boolean(fd.requirementMet)});
    if(ok){
      captureApplicationScroll(this);
      await this.render({force:true});
      try{await this.actor.sheet?.render?.({force:true});}catch(_e){}
    }
  }
}
