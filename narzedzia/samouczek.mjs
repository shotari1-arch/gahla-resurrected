#!/usr/bin/env node
/**
 * Składa gahla-resurrected/samouczek/gahla-samouczek.html: jeden plik, który działa bez internetu.
 * Liczby (rasy, Ścieżki, broń, talenty, przykładowa postać) i zasady (k100, segmenty, Rany) pochodzą z kodu systemu,
 * więc po zmianie zasad wystarczy uruchomić ten skrypt jeszcze raz.
 */
import{readFile,writeFile}from'node:fs/promises';import{fileURLToPath}from'node:url';
import*as F from'./silnik/wezel.mjs';
const S='../gahla-resurrected/',modul=n=>import(S+'module/'+n+'.mjs'),plik=p=>fileURLToPath(new URL(p,import.meta.url));
const[R,C,T,Rk,Tr,Kr,Pr,Pb,J]=await Promise.all(['rules','content','talent-eligibility','talent-ranks','tracker-rules','canonical-rules','progression118','starting-stats','creation-catalog147'].map(modul));
const{STARTING_ARMORS}=await modul('creator');

/** Zasady przepisane do strony słowo w słowo z systemu. Kolejność nie ma znaczenia: to deklaracje funkcji. */
export const ZASADY=[R.ceil10,R.tierFromLevel,R.reverseD100,R.naturalCritical,R.d100Result,R.rollD100,R.evaluateTest,R.applyIgnoreLow,R.statUpgradeLimit,R.pickHitLocation,Kr.thresholdWounds,Pr.levelBenefits,
  Tr.effectiveSegments,Tr.isBossCombatant,Tr.bossPauseKey,Tr.bossPauseActive,Tr.nextGahlaCombatant,Tr.trackerReactionMax,Tr.normalizeTrackerState,Tr.startTrackerRound,Tr.applyTrackerReaction,Tr.applyTrackerAction,Tr.applyTrackerPass];
export const zrodloZasad=`const TIERS=${JSON.stringify(R.TIERS)};\nconst randomUniform=()=>Math.random();\n`+ZASADY.map(f=>f.toString()).join('\n').replaceAll('\r\n','\n');

const NAZWY={zyw:'Żywotność',sf:'Siła Fizyczna',zr:'Zręczność',per:'Percepcja',er:'Erudycja',um:'Umiejętności Magiczne',og:'Ogłada',wia:'Wiara',sz:'Szybkość',bgl:'Biegłość'};
const zwykle=C.LIFE_PATHS.filter(p=>!p.special&&C.RACES[p.species]?.stats);
const rangi=t=>Rk.rankSteps(t).map(s=>({tier:s.requiredTier,koszt:Rk.rankCost(t,s.rank)}));
const talent=t=>({nazwa:t.name,opis:t.description,rangi:rangi(t)});
const DARMOWA=['tauros','dwarf','erusanin'];
const rasy=Object.values(C.RACES).filter(r=>zwykle.some(p=>p.species===r.key)).map(r=>({id:r.key,nazwa:r.label,cechy:r.stats,jestestwo:J.RACE_IDENTITY[r.key]?.description??'',
  talenty:C.RACIAL_TALENTS.filter(t=>T.talentAllowedForRace(t,r.key)&&!/WIP/i.test(t.description)&&!(DARMOWA.includes(r.key)&&t.name==='Mocna Skóra')).map(talent),darmowaSkora:DARMOWA.includes(r.key)}));
const archetypy=['wojownik','lowca','polmag','kaplan'].map(k=>C.ARCHETYPES[k]).map(a=>({id:a.key,nazwa:a.label,bgl:a.bgl,sz:a.speed,obrona:a.defense,bojowy:!!a.combat,
  talenty:C.ARCHETYPE_TALENTS.filter(t=>T.archetypeTalentAvailableAtCreation(t,a.key)&&!/WIP/i.test(t.description)).map(talent)}));
const sciezki=zwykle.map(p=>({rasa:p.species,arch:p.archetype,nazwa:p.lifePath,zyw:p.zyw,cechy:p.values,przyrost:p.growth}));
const bron=C.WEAPONS.filter(w=>w.name!=='Walka bez broni').map(w=>({nazwa:w.name,kosci:w.system.damage,op:w.system.delay,rece:w.system.hands,przeladowanie:Number(w.system.reload||0),cechy:w.system.traits}));
const zbroje=STARTING_ARMORS.map(a=>({nazwa:a.name,pancerz:a.system.armor,obrona:a.system.defenseMod}));
const ogolne=C.GENERAL_TALENTS.filter(t=>!/WIP/i.test(t.description)&&T.minimumTalentTier(t,C.GENERAL_TALENTS)<=1).map(talent);

/** Przykładowa postać i przeciwnik to prawdziwe dokumenty z systemu, z policzonymi wartościami. */
F.ustawLos(F.los(17));
const bram=await F.postacie.postac({nazwa:'Bram Kruk',archetyp:'wojownik',sciezka:'Bojownik',rasowy:'Wytrzymały',archetypowy:'Mocny Cios',bron:'Długi Miecz',druga:'Sztylet',zbroja:'Średnia Zbroja'});
const[zbir]=await F.postacie.przeciwnicy({poziom:1,archetyp:'bestia_brutal',kategoria:'elita_lieutenant',nazwa:'Zbój'});
const kosci=w=>R.parseDiceFormula(w.system.damage).count,progi=a=>{const{baseI,baseII,passive,life,minimum}=Kr.effectiveThresholds(a,'physical');return{baseI,baseII,passive,life,minimum};};
const wzor=a=>({nazwa:a.name.replace(/ \d+$/,''),progi:progi(a),cechy:{...a.system.stats},obrona:a.system.derived.defense,op:a.mainWeapon.system.delay,bron:a.mainWeapon.name,kosci:kosci(a.mainWeapon),stale:Number(a.mainWeapon.system.flatDamage||0)+Number(a.system.derived.flatMelee||0),pancerz:Number(a.system.derived.armor.body||0),ignoruj:Math.max(0,...a.activeArmor.map(i=>Number(i.system.ignoreLow||0))),parujaca:a.mainWeapon.system.traits.includes('Parująca')?10:0});
export const DANE={nazwy:NAZWY,rasy,archetypy,sciezki,bron,zbroje,ogolne,punkty:{zyw:Pb.POINT_BUY_ZYW,pula:Pb.POINT_BUY_POOL,max:Pb.POINT_BUY_MAX},
  miejsca:Object.fromEntries(R.LOCATIONS),bram:{...wzor(bram),sciezka:bram.system.lifePath,rasa:'human',plec:'M',talenty:['Wytrzymały','Mocny Cios']},zbir:wzor(zbir)};

const data64=async(p,t)=>`data:${t};base64,${(await readFile(plik(p))).toString('base64')}`;
export async function zloz(){
  const[html,css,liczenie,js,wersja]=await Promise.all([...['samouczek.html','samouczek.css','liczenie.js','samouczek.js'].map(n=>readFile(plik('../docs/samouczek/zrodlo/'+n),'utf8')),readFile(plik(S+'system.json'),'utf8').then(t=>JSON.parse(t).version)]);
  let styl=css;for(const[,p]of css.matchAll(/url\(system\/([^)]+)\)/g))if(styl.includes(`url(system/${p})`))styl=styl.replaceAll(`url(system/${p})`,`url(${await data64(S+'assets/'+p,p.endsWith('svg')?'image/svg+xml':p.endsWith('webp')?'image/webp':'font/woff2')})`);
  const bezpieczny=t=>t.replaceAll('</script','<\\/script');
  return html.replace('/*STYL*/',()=>styl).replace('/*ZASADY*/',()=>bezpieczny(zrodloZasad)).replace('/*DANE*/',()=>bezpieczny('const DANE='+JSON.stringify(DANE)+';')).replace('/*LICZENIE*/',()=>bezpieczny(liczenie)).replace('/*SKRYPT*/',()=>bezpieczny(js)).replaceAll('{{WERSJA}}',wersja);
}
if(process.argv[1]===fileURLToPath(import.meta.url)){const cel=plik('../gahla-resurrected/samouczek/gahla-samouczek.html'),t=await zloz();await writeFile(cel,t);console.log(`Zapisano gahla-resurrected/samouczek/gahla-samouczek.html (${Math.round(t.length/1024)} KB)`);}
