/** Samouczek: linki .gahla-tutorial-link otwierają stronę samouczka w oknie dialogowym Foundry, zamiast w nowej karcie przeglądarki. */
import {DialogV2} from "./okna.mjs";

const TUTORIAL_URL = "systems/gahla-resurrected/samouczek/gahla-samouczek.html";
let otwarte = false;

export async function openTutorial() {
  if (otwarte) return;
  otwarte = true;
  try {
    await DialogV2.wait({
      window: {title: "Samouczek \u2014 Gahla Resurrected", resizable: true},
      position: {width: 920, height: 720},
      classes: ["gahla-samouczek-okno"],
      content: `<iframe class="gahla-samouczek-frame" src="${TUTORIAL_URL}" title="Samouczek Gahla Resurrected"></iframe>`,
      buttons: [{action: "zamknij", label: "Zamknij", default: true}],
      rejectClose: false
    });
  } catch (err) {
    console.warn("[Gahla] nie udalo sie otworzyc samouczka w oknie", err);
  } finally {
    otwarte = false;
  }
}

export function registerTutorialLinks() {
  document.addEventListener("click", (event) => {
    if (!event.target?.closest?.("a.gahla-tutorial-link")) return;
    event.preventDefault();
    void openTutorial();
  });
}
