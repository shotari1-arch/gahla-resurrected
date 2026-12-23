/**
 * Pomoc dla raportu. Talent bez wpływu na walkę może działać poza walką, czekać na sytuację,
 * której boty nie tworzą, albo nie mieć reguły w kodzie. Trzeci przypadek wykrywamy sami.
 */
import { readdir, readFile } from 'node:fs/promises'; import { fileURLToPath } from 'node:url';
const MODUL=fileURLToPath(new URL('../../gahla-resurrected/module/',import.meta.url));
/** Pliki z samymi opisami, listami i migracjami: wzmianka w nich nie jest regułą. */
const OPISOWE=/^(content|canon-names|canon-texts|canon-migration|talent-ranks|talent-tree|talent-presentation|talent-canon119|talent-balance|talent-eligibility|creator|creation-catalog|automation-rules|setup|.*migration.*)/;
export const POZA_WALKA=new Set(['Widzenie w Ciemności','Czytanie/Pisanie','Pierwsza Pomoc','Medycyna Zaawansowana','Jeździectwo','Wiedza Wybrana','Dyplomata','Heraldyka / Etykieta','Wnikliwość','Większa Ogłada','Odporność na Klimat','Mocne Płuca','Pływak','Wspinacz','Naturalna Ochrona Trucizny','Zwinność Akrobaty','Otwieranie Zamków','Rozbrajanie Pułapek','Kartograf','Sztuka Rysunku','Poliglota','Sztuka Kulinarna','Zielarstwo','Opanowanie Instrumentu','Uzdolnienie Artystyczne','Znawca Bestii','Znawca Rynku','Mistrz Ukrywania','Cichy Ruch','Runotwórstwo','Mistrz Run','Plotkowanie','Uczony','Krasnoludzkie Rzemiosło','Nasycenie Źródła Mocy','Rzemieślnik (wybrany fach)','Niezmordowany']);
/** Kod zna talent, ale badana walka nie daje mu okazji. */
export const BEZ_OKAZJI={
  'Szybkie Dobycie':'boty nie zmieniają broni','Nienaturalnie Odporny':'przerzut testu odporności, a Żołnierze rzadko nakładają stany','Odporny Psychicznie':'brak ataków psychicznych','Odporny Magicznie':'generator nie daje przeciwnikom zaklęć','Odporny Duchowo':'generator nie daje przeciwnikom cudów',
  'Umiejętności Magiczne':'podnosi limit kosztu czaru, ale limit wynika już z Tieru postaci','Modlitwa':'podnosi limit kosztu cudu, ale limit wynika już z Tieru postaci','Pamięć Maga':'więcej przygotowanych czarów, a bot rzuca najlepszy','Ulubione zaklęcie / cud':'gracz musi wskazać czar','Osłona Koncentracji':'obrona deklarowana ręcznie, boty jej nie używają','Święte Dłonie':'leczenie sojuszników, a bohater walczy sam','Desperacka Inkantacja':'kosztuje Punkt Losu, a boty ich nie używają',
  'Walka Wręcz':'otwiera Sekwencje, a boty ich nie używają','Mistrz Sekwencji':'wymaga Sekwencji','Kontrolowana Sekwencja':'wymaga Sekwencji','Specjalny Manewr':'gracz musi wskazać Manewr','Śmiertelny Cios':'dodaje do Ran Długotrwałych, a te nie decydują o wyniku walki','Nieustępliwe Uderzenie':'działa na Powalonych, a wybrany Manewr nie powala',
  'Mistrz Tarczy':'zasłania kolejne lokacje, ale trzeba je wskazać na karcie','Przycelowanie':'bot uznał, że zwykły strzał jest opłacalniejszy','Celny Strzał':'pozwala celować dłużej, ale z Sokolim Okiem Próg 95 jest osiągalny już przy 4 segmentach','Taktyczny Wybór':'wymaga ukrycia albo Powalonego celu','Przygotowany Atak':'działa na Oszołomionych, a ataki bota nie oszałamiają','Ruch Cienia':'tańszy Unik, a bot paruje lub nie ma lekkiej broni','Blokada Aury':'wymaga gry bez zbroi','Chwyt Tytana':'boty nie atakują dwiema broniami','Przeczucie Przyszłości':'podmianę rzutu deklaruje gracz','Gniew Gidy':'Kapłan bota rzuca cuda zamiast bić bronią',
  'Wybraniec Boży':'otwiera cuda, a badany Rycerz ich nie przygotowuje','Święty Wojownik':'żywioł bóstwa wybiera gracz','Błogosławiony':'wymaga 11. poziomu'};
let tresc;
/** Czy jakikolwiek plik z regułami wymienia talent z nazwy. */
export async function maRegule(nazwa){
  tresc??=(await Promise.all((await readdir(MODUL)).filter(f=>f.endsWith('.mjs')&&!OPISOWE.test(f)).map(f=>readFile(MODUL+f,'utf8')))).join('\n').replace(/export const PROFILES119=\{[\s\S]*?\n\};/,'').toLocaleLowerCase('pl');
  // Nazwa musi stać sama: „Wojak” to nie „Doświadczony Wojak”.
  const n=nazwa.toLocaleLowerCase('pl').replace(/[.*+?^${}()|[\]\\/]/g,'\\$&');return new RegExp('["\'`|/(]'+n+'["\'`|/)]').test(tresc);
}
