/** Porównuje podpięcia (data-action, name, data-*) szablonów z wybraną wersją: node podglad/haki.mjs [rewizja=HEAD] */
import {execSync} from 'node:child_process';import fs from 'node:fs';import path from 'node:path';
const rew=process.argv[2]??'HEAD',R=path.resolve(import.meta.dirname,'../..'),T='gahla-resurrected/templates';
const haki=t=>{const m=new Map();for(const x of t.matchAll(/\b(data-[\w-]+|name|id)="([^"]*)"/g)){if(x[1]==='data-tooltip')continue;const k=x[1]+'='+x[2].replace(/\s+/g,' ');m.set(k,(m.get(k)??0)+1);}for(const x of t.matchAll(/\s(data-[\w-]+)(?=[\s>])/g)){const k=x[1];m.set(k,(m.get(k)??0)+1);}return m;};
let zle=0;for(const p of execSync(`git ls-tree -r --name-only ${rew} ${T}`,{cwd:R,encoding:'utf8'}).trim().split('\n')){
  const a=haki(execSync(`git show ${rew}:${p}`,{cwd:R,encoding:'utf8'})),b=haki(fs.existsSync(R+'/'+p)?fs.readFileSync(R+'/'+p,'utf8'):'');
  for(const[k,n]of a)if((b.get(k)??0)<n){zle++;console.log('brak',path.basename(p),k,`${b.get(k)??0}/${n}`);}
  for(const k of b.keys())if(!a.has(k))console.log('nowe',path.basename(p),k);}
console.log(zle?`Utracone podpięcia: ${zle}`:'Wszystkie podpięcia zachowane');process.exitCode=zle?1:0;
