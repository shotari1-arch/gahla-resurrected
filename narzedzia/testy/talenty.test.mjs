import{test}from'node:test';import assert from'node:assert/strict';
import*as F from'../silnik/wezel.mjs';
import{migawka,odtworz}from'../silnik/walka.mjs';
const K=F.postacie,P=K.zasady;
const wzor={};async function bohaterowie(){if(wzor.gotowe)return wzor.gotowe;const l=[];
  for(const p of P.LIFE_PATHS.filter(p=>!p.special&&P.RACES[p.species])){if(l.some(x=>x.rasa===p.species&&x.arch===p.archetype)&&!/Święty Rycerz|Ojczulek|Znawca Run/.test(p.lifePath))continue;
    const a=await K.postac({nazwa:p.lifePath,rasa:p.species,archetyp:p.archetype,sciezka:p.lifePath,rasowy:p.species==='niziolek'?'Niski Profil':'Widzenie w Ciemności',...(p.archetype==='kaplan'?{bostwo:'Gida'}:{}),poziom:11,nacisk:['sf']}).catch(()=>null);if(a)l.push({rasa:p.species,arch:p.archetype,m:migawka(a)});}
  return wzor.gotowe=l;}
test('każdy talent albo da się kupić na 11. poziomie, albo system mówi dlaczego nie',async()=>{
  const l=await bohaterowie(),nikt=[];
  F.ustawDialog((t,c)=>/<select/.test(c.content??'')?Object.fromEntries([...c.content.matchAll(/<select[^>]*name="([^"]+)"[^>]*>[\s\S]*?<option[^>]*value="([^"]+)"/g)].map(m=>[m[1],m[2]])):t==='input'?Object.fromEntries([...String(c.content).matchAll(/<input[^>]*name="([^"]+)"/g)].map(m=>[m[1],'Kowalstwo'])):true);
  for(const t of P.ALL_TALENTS){let ok=false,powod='';const kolej=l.filter(x=>t.category!=='deity'||x.arch==='kaplan').sort((a,b)=>Number((t.requirements??'').toLowerCase().includes(b.arch.slice(0,5)))-Number((t.requirements??'').toLowerCase().includes(a.arch.slice(0,5))));
    for(const x of kolej){const a=await odtworz(x.m);if(t.deity)await a.update({'system.deity':t.deity});if(t.name==='Duchowa Pięść')await K.kupTalent(a,'Szkolenie Mnicha',1);
      const kup=async(n,r,g=0)=>{const w=await K.kupTalent(a,n,r).catch(e=>({ok:false,bledy:[e.message]}));if(w.ok||g>3)return w;for(const b of w.bledy)for(const m of b.matchAll(/Wymagany (.+?) T(\d)/g))if(P.ALL_TALENTS.some(q=>q.name===m[1]))await kup(m[1],Number(m[2]),g+1);return K.kupTalent(a,n,r).catch(e=>({ok:false,bledy:[e.message]}));};
      const w=await kup(t.name,1);if(w.ok){ok=true;break;}powod=w.bledy.join('; ');assert.ok(powod.length>3,t.name+': odmowa bez powodu');await a.delete();}
    if(!ok)nikt.push(t.name+' — '+powod);}
  // Te wpisy są celowo niedostępne: niegrywalna rasa, Cechy Specjalne Ścieżki i darmowe formy Therianina.
  const wolno=/Przewodnik Mocy|Wybraniec Boży|Święty Wojownik|Błogosławiony|Bestialska Hybryda|Zmiennokształtny/;
  assert.deepEqual(nikt.filter(x=>!wolno.test(x)),[]);assert.deepEqual(F.bledy,[]);
});
