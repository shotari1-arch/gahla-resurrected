/** Samouczek: linki .gahla-tutorial-link otwieraja strone samouczka w oknie dialogowym Foundry.
 * Serwer plikow Foundry zwraca ten plik .html jako zwykly tekst (widac zrodlo zamiast strony),
 * dlatego tresc jest pobierana jako tekst i osadzana w ramce przez srcdoc - przegladarka
 * analizuje ja wtedy jak pelny dokument HTML, ze stylami i skryptem samouczka. */
const TUTORIAL_URL = "systems/gahla-resurrected/samouczek/gahla-samouczek.html";
let otwarteOkno = null;
let buforHtml = null;

async function pobierzHtmlSamouczka() {
  if (buforHtml) return buforHtml;
  const odp = await fetch(TUTORIAL_URL);
  if (!odp.ok) throw new Error("HTTP " + odp.status);
  buforHtml = await odp.text();
  return buforHtml;
}

export async function openTutorial() {
  if (otwarteOkno) { otwarteOkno.bringToFront?.(); return; }
  const {DialogV2} = foundry.applications.api;
  const dialog = new DialogV2({
    window: {title: "Samouczek \u2014 Gahla Resurrected", resizable: true},
    position: {width: 920, height: 720},
    classes: ["gahla-okno", "gahla-samouczek-okno"],
    content: '<iframe class="gahla-samouczek-frame" title="Samouczek Gahla Resurrected"></iframe>',
    buttons: [{action: "zamknij", label: "Zamknij", default: true}]
  });
  otwarteOkno = dialog;
  const zamknijOryginalne = dialog.close.bind(dialog);
  dialog.close = async (...args) => { if (otwarteOkno === dialog) otwarteOkno = null; return zamknijOryginalne(...args); };
  try {
    await dialog.render({force: true});
    const ramka = dialog.element?.querySelector?.(".gahla-samouczek-frame")
      ?? document.querySelector(".gahla-samouczek-okno .gahla-samouczek-frame");
    if (!ramka) throw new Error("brak ramki samouczka w oknie");
    ramka.srcdoc = await pobierzHtmlSamouczka();
  } catch (err) {
    console.warn("[Gahla] nie udalo sie otworzyc samouczka w oknie", err);
    ui.notifications?.warn("Nie udalo sie wczytac samouczka.");
    otwarteOkno = null;
    try { await zamknijOryginalne(); } catch {}
  }
}

export function registerTutorialLinks() {
  document.addEventListener("click", (event) => {
    if (!event.target?.closest?.("a.gahla-tutorial-link")) return;
    event.preventDefault();
    void openTutorial();
  });
}
