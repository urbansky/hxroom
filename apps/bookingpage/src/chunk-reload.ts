/**
 * Neuladen nach einem Deploy.
 *
 * Jeder Build gibt den Ansichten neue Dateinamen (`OfferDetailView-<hash>.js`), die alten fehlen
 * im neuen Image. Ein Tab, der vor dem Deploy geöffnet wurde, scheitert dann beim nächsten
 * Seitenwechsel: Der Klick auf ein Angebot täte scheinbar nichts. Vite meldet das als
 * `vite:preloadError` – hier lädt die Seite einmal neu und holt sich die aktuelle Fassung.
 *
 * Die Nuxt-Apps (Coach, Admin, Landing) brauchen das nicht, Nuxt lädt bei solchen Fehlern
 * selbst neu.
 */
const RELOAD_KEY = 'hxroom:chunk-reload';
// Scheitert es auch direkt nach dem Neuladen, liegt ein anderes Problem vor (Netz weg,
// Crawler mit knappem Budget): dann keine Schleife, sondern den Fehler normal melden.
const RELOAD_GUARD_MS = 10_000;

export function installChunkReload() {
  window.addEventListener('vite:preloadError', (event) => {
    let lastReload = 0;
    try {
      lastReload = Number(sessionStorage.getItem(RELOAD_KEY)) || 0;
    } catch {
      // Ohne sessionStorage (privater Modus, gesperrt) gibt es keinen Schleifenschutz – lieber
      // den Fehler zeigen als womöglich endlos neu laden.
      return;
    }
    if (Date.now() - lastReload < RELOAD_GUARD_MS) return;

    try {
      sessionStorage.setItem(RELOAD_KEY, String(Date.now()));
    } catch {
      return;
    }
    event.preventDefault();
    window.location.reload();
  });
}
