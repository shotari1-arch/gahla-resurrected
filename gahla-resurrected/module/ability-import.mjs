import {parseAbilityExport,prepareAbilityImport,equippedAbilityWeapons} from "./ability-import-core.mjs";
import {saveAuraManeuver119} from "./talent-aura119.mjs";

const DialogV2=()=>foundry.applications.api.DialogV2;
const esc=value=>foundry.utils.escapeHTML(String(value??""));
const n=value=>Number(value||0);
const fail=message=>{throw Error(message);};

async function chooseEquippedWeapon(actor,parsed){
  const weapons=equippedAbilityWeapons(actor);
  if(!weapons.length)fail("Najpierw wyposaż postać w broń, aby zaimportować manewr.");
  const hint=String(parsed.state.w_name||"").toLocaleLowerCase("pl");
  const preferred=weapons.find(w=>w.id===parsed.state.weaponId)||weapons.find(w=>w.name.toLocaleLowerCase("pl")===hint)||weapons[0];
  const options=weapons.map(w=>'<option value="'+esc(w.id)+'"'+(w.id===preferred.id?' selected':'')+'>'+esc(w.name)+' · '+esc(w.system?.damage)+' · '+esc(w.system?.delay)+' OP</option>').join("");
  const selected=await DialogV2().input({
    window:{title:"Gahla — dopasuj broń manewru",resizable:true},
    content:'<p>Manewr jest nakładką na atak. Wybierz wyposażoną broń tej postaci; nie korzystamy z ID broni zewnętrznego kreatora.</p><label>Broń postaci<select name="weaponId" style="width:100%;margin-top:8px">'+options+'</select></label>',
    ok:{label:"Sprawdź manewr"}
  });
  if(!selected)return null;
  const weapon=weapons.find(w=>w.id===selected.weaponId);
  if(!weapon)fail("Nie znaleziono wskazanej wyposażonej broni.");
  return weapon;
}

function previewBody(actor,result,duplicate){
  const {data,summary,warnings}=result;
  const isSpell=data.type==="spell";
  const details=isSpell
    ?'<dl><dt>Złożoność / limit</dt><dd>'+esc(summary.complexity)+' / '+esc(summary.limit)+'</dd>'+
      '<dt>Końcowy koszt rzucenia</dt><dd>'+esc(summary.finalCost)+'</dd>'+
      '<dt>Czas rzucania</dt><dd>'+esc(summary.op)+' OP</dd></dl>'
    :'<dl><dt>Broń</dt><dd>'+esc(summary.weapon)+'</dd>'+
      '<dt>Gwiazdki / opłacone</dt><dd>'+esc(summary.stars)+' / '+esc(summary.paid)+'</dd>'+
      '<dt>Obrażenia względem broni</dt><dd>'+esc(summary.damageDelta)+'k10</dd>'+
      '<dt>OP względem broni</dt><dd>'+esc(summary.delayDelta)+'</dd>'+
      '<dt>Rezerwacja Aury</dt><dd>'+esc(summary.aura)+'</dd></dl>';
  const messages=[
    ...(duplicate?['Na tej postaci już istnieje zdolność o tej nazwie. Zostanie dodany drugi przedmiot — bez nadpisywania.']:[]),
    ...warnings
  ];
  return '<section class="gahla-import-preview">'+
    '<p><strong>'+esc(data.name)+'</strong> · '+(isSpell?'Zaklęcie / cud':'Manewr')+'</p>'+
    '<p>Postać: <strong>'+esc(actor.name)+'</strong></p>'+details+
    (messages.length?'<p><strong>Uwagi:</strong></p><ul>'+messages.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'')+
    '<p><small>Koszty przeliczono według obecnego Foundry. Import tworzy nowy przedmiot nieprzygotowany do użycia; zgody MG nie są przenoszone z JSON.</small></p></section>';
}

export async function importAbilityFromText(actor,text,{fileName="zdolnosc.json"}={}){
  if(!actor?.system)fail("Brak postaci docelowej.");
  if(!actor.isOwner&&!game.user?.isGM)fail("Brak uprawnienia do tworzenia przedmiotów tej postaci.");
  if(new TextEncoder().encode(text).length>256*1024)fail("Plik przekracza limit 256 KB.");
  const parsed=parseAbilityExport(text);
  const weapon=parsed.type==="maneuver"?await chooseEquippedWeapon(actor,parsed):null;
  if(parsed.type==="maneuver"&&!weapon)return {cancelled:true};
  const prepared=prepareAbilityImport(parsed,actor,{weapon});
  const duplicate=Array.from(actor.items?.contents??actor.items??[]).some(i=>i.type===parsed.type&&i.name.toLocaleLowerCase("pl")===prepared.data.name.toLocaleLowerCase("pl"));
  const confirmed=await DialogV2().confirm({
    window:{title:"Gahla — potwierdzenie importu",resizable:true},
    content:previewBody(actor,prepared,duplicate),
    yes:{label:"Importuj jako nową zdolność"},
    no:{label:"Anuluj"}
  });
  if(!confirmed)return {cancelled:true};

  // Revalidate after the confirmation: the actor/weapon might have changed.
  const finalWeapon=weapon&&equippedAbilityWeapons(actor).find(i=>i.id===weapon.id);
  if(weapon&&!finalWeapon)fail("Wybrana broń przestała być wyposażona. Ponów import.");
  const fresh=prepareAbilityImport(parsed,actor,{weapon:finalWeapon});
  // create without retaining any external Item ID or GM approval flag.
  const item=fresh.data.type==="maneuver"
    ?await saveAuraManeuver119(actor,null,fresh.data)
    :(await actor.createEmbeddedDocuments("Item",[fresh.data]))[0];
  if(!item)fail("Foundry nie utworzyło przedmiotu.");
  ui.notifications.info('Gahla: zaimportowano '+item.name+' na '+actor.name+'. Zdolność wymaga przygotowania.');
  return {item,summary:fresh.summary};
}

/**
 * Opened directly by a user click on the actor sheet.
 * File picker cancellations do not trigger any changes to the actor.
 */
export function openAbilityImport(actor){
  if(!actor?.system)throw Error("Najpierw otwórz kartę postaci.");
  const input=document.createElement("input");
  input.type="file";
  input.accept=".json,application/json";
  input.setAttribute("aria-label","Wybierz JSON z Kreatora Zdolności");
  input.addEventListener("change",async()=>{
    const file=input.files?.[0];
    if(!file)return;
    try{
      if(file.size>256*1024)fail("Plik JSON jest za duży (maks. 256 KB).");
      await importAbilityFromText(actor,await file.text(),{fileName:file.name});
    }catch(error){
      console.error("[Gahla] Ability Import",error);
      ui.notifications.warn("Gahla — import przerwany: "+error.message);
    }
  },{once:true});
  input.click();
}
