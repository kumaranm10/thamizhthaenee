/** Switches on sw.js on our own sites only (not in previews), when the page has nothing more important to do. */
if ("serviceWorker" in navigator && /(^|\.)thamizhthaenee\.com$|^localhost$/.test(location.hostname)) {
  window.addEventListener("load", () => window.setTimeout(async () => {
    try {
      await navigator.serviceWorker.register("/sw.js");
      const ready = await navigator.serviceWorker.ready;
      ready.active?.postMessage([location.href, ...performance.getEntriesByType("resource").map((r) => r.name)]);
    } catch {
      /* without it the site works as before */
    }
  }, 1500));
}
export {};
