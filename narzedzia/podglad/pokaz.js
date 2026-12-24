/* Strona pokazowa: przełącza okna i ożywia to, co da się pokazać bez Foundry. */
const stol=document.querySelector('#stol'),wybor=document.querySelector('#wybor'),adres=n=>n.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ł/g,'l').replace(/\W+/g,'-');
function zakladka(karta,t){karta.closest('.application').dataset.activeTab=t;for(const b of karta.querySelectorAll('[data-gahla-tab]')){const j=b.dataset.gahlaTab===t;b.classList.toggle('active',j);for(const x of['aria-pressed','aria-selected'])if(b.hasAttribute(x))b.setAttribute(x,j);}for(const s of karta.querySelectorAll('.gahla-tab-content'))s.classList.toggle('active',s.dataset.tab===t);}
function pokaz(n){stol.innerHTML=WIDOKI[n];history.replaceState(null,'','#'+adres(n));for(const b of wybor.children)b.setAttribute('aria-pressed',b.textContent===n);const b=wybor.querySelector('[aria-pressed=true]');wybor.scrollLeft=b.offsetLeft-wybor.clientWidth/2+b.offsetWidth/2;scrollTo(0,0);}
wybor.innerHTML=Object.keys(WIDOKI).map(n=>`<button type="button">${n}</button>`).join('');
wybor.addEventListener('click',e=>{const b=e.target.closest('button');if(b)pokaz(b.textContent);});
stol.addEventListener('submit',e=>e.preventDefault());
stol.addEventListener('click',e=>{const b=e.target.closest('button,a');if(!b)return;if(b.tagName==='A')e.preventDefault();const karta=b.closest('.gahla-character-sheet');
  if(b.dataset.gahlaTab)return zakladka(karta,b.dataset.gahlaTab);
  if(b.closest('.gahla-condition-grid'))return b.setAttribute('aria-pressed',b.getAttribute('aria-pressed')!=='true');
  if(b.classList.contains('gahla-big-action')||b.closest('.gahla-tura'))return pokaz('Atak');
  if(b.matches('.gahla-okno [type=submit],.gahla-stat-test,[data-action=rollDerived],.gahla-atut'))return pokaz('Czat');
  if(b.closest('.gahla-filter-strip,.gahla-tree-categories,.settings-config nav'))for(const x of b.parentElement.querySelectorAll('button')){x.classList.toggle('active',x===b);if(x.hasAttribute('aria-pressed'))x.setAttribute('aria-pressed',x===b);}});
/* Rany z paska bocznego: przyciski − i + oraz wpisana liczba od razu wypalają feniksa */
const wypal=k=>k.querySelector('.gahla-feniks').style.setProperty('--ile',Math.max(0,parseInt(k.querySelector('.gahla-zywot input').value)||0));
stol.addEventListener('input',e=>{if(e.target.closest('.gahla-zywot'))wypal(e.target.closest('.gahla-character-sheet'));});
stol.addEventListener('click',e=>{const b=e.target.closest('[data-action=adjustResource],[data-action=adjustFate]');if(!b)return;const k=b.closest('.gahla-character-sheet'),d=Number(b.dataset.delta);if(b.dataset.action==='adjustFate'){const l=b.parentElement.querySelector('b');l.textContent=Math.max(0,Number(l.textContent)+d);return;}const p=b.closest('.gahla-bariera,.gahla-zywot').querySelector('input');p.value=Math.max(0,Number(p.value)+d);wypal(k);});
/* Dymek z wyjaśnieniem, jak w Foundry */
const dymek=Object.assign(document.createElement('div'),{className:'dymek',hidden:true,role:'tooltip'});document.body.append(dymek);
const podpowiedz=e=>{const c=e.target.closest?.('[data-tooltip]');dymek.hidden=!c||(e.pointerType==='touch'&&c.tagName==='BUTTON');if(dymek.hidden)return;dymek.textContent=c.dataset.tooltip;const r=c.getBoundingClientRect(),d=dymek.getBoundingClientRect();dymek.style.left=Math.max(8,Math.min(innerWidth-d.width-8,r.left+r.width/2-d.width/2))+'px';dymek.style.top=(r.top>d.height+16?r.top-d.height-8:r.bottom+8)+'px';};
for(const z of['pointerover','focusin'])stol.addEventListener(z,podpowiedz);addEventListener('scroll',()=>dymek.hidden=true,true);
const zAdresu=()=>pokaz(Object.keys(WIDOKI).find(n=>'#'+adres(n)===location.hash)??'Karta');addEventListener('hashchange',zAdresu);zAdresu();
