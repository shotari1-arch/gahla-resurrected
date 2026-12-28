/**
 * Stół z dwoma klientami: MG i gracz w osobnych wątkach, a między nimi serwer, który ustala kolejność zmian.
 * Zwykła atrapa ma jednego użytkownika naraz, więc nie pokaże błędów widocznych tylko u gracza.
 */
import {Worker} from 'node:worker_threads';
export const MG='UzytkownikMG00001',GRACZ='UzytkownikGracz1';
const uzytkownicy=[{_id:MG,name:'MG',isGM:true,active:true},{_id:GRACZ,name:'Gracz',isGM:false,active:true}];

export async function otworzStol({opoznienie={}}={}){
  const klienci=new Map(),czeka=new Map();let nr=0,ruch=0;
  const start=[[MG,1e6],[GRACZ,2e6]].map(([id,numer])=>new Promise((ok,zle)=>{
    const w=new Worker(new URL('./klient.mjs',import.meta.url),{workerData:{id,numer,uzytkownicy,opoznienie:opoznienie[id]??0}});klienci.set(id,w);
    w.on('error',zle);
    w.on('message',m=>{
      if(m.typ==='gotowy')return ok();
      if(m.typ==='wykonane'){const c=czeka.get(m.nr);czeka.delete(m.nr);return m.blad?c.zle(Error(m.blad)):c.ok(m.wynik);}
      ruch++;
      if(m.typ==='operacja')for(const k of klienci.values())k.postMessage(m);
      else if(m.typ==='zapytanie')klienci.get(m.tresc.do).postMessage(m);
      else if(m.typ==='odpowiedz')klienci.get(m.do).postMessage(m);
    });
  }));
  await Promise.all(start);
  const popros=(id,m)=>new Promise((ok,zle)=>{const n=++nr;czeka.set(n,{ok,zle});klienci.get(id).postMessage({...m,nr:n});});
  const stan=id=>popros(id,{typ:'stan'});
  /** Czeka, aż przez chwilę nic nie przejdzie przez serwer i nikt nie czeka na odpowiedź. */
  const spokoj=async()=>{for(let i=0;i<200;i++){const bylo=ruch;await new Promise(r=>setTimeout(r,25));const s=await Promise.all([stan(MG),stan(GRACZ)]);if(ruch===bylo&&!s.some(x=>x.czeka))return;}throw Error('Stół nie doszedł do spokoju.');};
  return {
    /** Funkcja działa u wskazanego klienta; nie widzi zmiennych z testu, dane podaje się w arg. */
    wykonaj:(id,f,arg)=>popros(id,{typ:'wykonaj',kod:String(f),arg}),
    stan,spokoj,zamknij:()=>Promise.all([...klienci.values()].map(w=>w.terminate()))
  };
}
