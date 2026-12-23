/** Shared presentation only. Never changes action handlers, document values or legality. */
export const ACTION_ROLES147={
  primary:new Set(['save','create','generate','createActor','finish','attack','castSpell','itemRoll','submit','gahla-trigger-fire','triggerFire']),
  danger:new Set(['removeItem','removeExperience','removeFeature','removeTemplate','delete','clear','reset','gahla-trigger-cancel','triggerCancel']),
  gm:new Set(['custom125','custom137','openCustom137','repair','importLibrary']),
  tertiary:new Set(['openItem','editAbility','exportPlayerCore']),
  utility:new Set(['print','refresh','sync','export','close']),
  toggle:new Set(['togglePrepared','toggleBoss','toggleEquipped','mode'])
};
export function actionRole147(button){
  if(button.classList.contains('gahla-danger-action')||button.dataset.operation==='delete')return 'danger';
  if(button.matches('[data-gahla-tab],[data-talent-filter]'))return 'filter';
  // Explicit primary markup must retain its visual priority, including in item rows.
  if(button.classList.contains('gahla-primary')||button.classList.contains('gahla-toolbar-primary'))return 'primary';
  if(button.closest('.gahla-row-actions,.gahla-effect139-actions'))return 'row';
  const action=button.dataset.action;
  for(const [role,actions]of Object.entries(ACTION_ROLES147))if(actions.has(action))return role;
  if(button.closest('.gahla-row-actions,.gahla-effect139-actions'))return 'row';
  return 'secondary';
}
export function normalizeUI147(root){
  if(!root?.querySelectorAll)return;
  const scopes=root.matches?.('.gahla,[class*="gahla-"]')?[root]:Array.from(root.querySelectorAll('.gahla'));
  for(const scope of scopes){
    scope.classList.add('gahla-ui147');
    for(const button of scope.querySelectorAll('button')){
      const role=actionRole147(button);
      for(const c of [...button.classList])if(c.startsWith('gahla-action--'))button.classList.remove(c);
      button.classList.add('gahla-action','gahla-action--'+role);button.dataset.actionRole=role;
      const text=button.textContent.trim(),name=button.getAttribute('aria-label')||button.title||text;
      if(name&&!button.getAttribute('aria-label'))button.setAttribute('aria-label',name);
      if(!text){button.classList.add('gahla-icon-action');if(!button.title&&name)button.title=name;}
      if(role==='toggle'||role==='filter')button.setAttribute('aria-pressed',button.getAttribute('aria-pressed')??String(button.classList.contains('active')));
      if(button.disabled&&!button.title)button.title='Ta czynność jest obecnie niedostępna. Sprawdź wymagania i wybrane dane.';
    }
    for(const details of scope.querySelectorAll('details')){
      const summary=details.querySelector(':scope > summary');if(!summary)continue;
      summary.setAttribute('aria-expanded',String(details.open));
      if(!details.dataset.aria147){details.dataset.aria147='1';details.addEventListener('toggle',()=>summary.setAttribute('aria-expanded',String(details.open)));}
    }
  }
}
export function registerUI147(){
  const observed=new WeakSet(),lastDiagnostics=new WeakMap();
  const inspect=(app,root)=>{
    if(!globalThis.game?.user?.isGM)return;
    try{
      const issues=auditUI147(root),signature=issues.join('\n');
      if(lastDiagnostics.get(app)===signature)return;
      lastDiagnostics.set(app,signature);
      if(issues.length)console.warn('[Gahla UI] Diagnostyka okna '+(app?.constructor?.name??'Gahla')+': '+issues.length+' uwag',issues);
    }catch(error){console.warn('[Gahla UI] Nie udało się przeprowadzić diagnostyki okna.',error);}
  };
  Hooks.on('renderApplicationV2',(app,element)=>{
    const root=element?.querySelectorAll?element:app.element?.[0]??app.element;
    normalizeUI147(root);
    if(!root?.querySelectorAll||!root.querySelector('.gahla')&&!root.matches?.('.gahla,[class*="gahla-"]'))return;
    inspect(app,root); // Read-only: checks semantics, never changes documents or UI.
    if(observed.has(root))return;
    observed.add(root);
    let raf=0;
    const observer=new MutationObserver(()=>{
      if(typeof requestAnimationFrame==='function'){
        if(raf)return;
        raf=requestAnimationFrame(()=>{raf=0;normalizeUI147(root);});
      }else{normalizeUI147(root);}
    });
    observer.observe(root,{childList:true,subtree:true});
    app._gahlaObserver147?.disconnect();app._gahlaObserver147=observer;
  });
  Hooks.on('closeApplicationV2',app=>{app._gahlaObserver147?.disconnect();lastDiagnostics.delete(app);});
}

export function auditUI147(root){
  const issues=[],ids=new Set();
  for(const el of root.querySelectorAll('[id]')){if(ids.has(el.id))issues.push('Powtórzone id: '+el.id);ids.add(el.id);}
  for(const button of root.querySelectorAll('button')){
    if(!button.dataset.actionRole)issues.push('Przycisk bez roli: '+button.outerHTML.slice(0,130));
    if(!button.textContent.trim()&&!button.getAttribute('aria-label'))issues.push('Ikona bez nazwy: '+button.outerHTML.slice(0,130));
    if(button.dataset.operation==='delete'&&button.dataset.actionRole!=='danger')issues.push('Usuwanie bez stylu ostrzegawczego');
  }
  for(const el of root.querySelectorAll('input:not([type=hidden]),select,textarea')){
    if(el.getAttribute('aria-label')||el.getAttribute('aria-labelledby')||el.closest('label')||el.id&&root.querySelector('label[for="'+CSS.escape(el.id)+'"]'))continue;
    issues.push('Pole bez etykiety: '+(el.name||el.id||el.outerHTML.slice(0,80)));
  }
  const english=/\b(Base Aspect Cost|Final Casting Cost|Favourite Budget|GM Custom|Base Cost)\b/g;
  for(const match of root.textContent.matchAll(english))issues.push('Angielska etykieta: '+match[0]);
  return issues;
}
