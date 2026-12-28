/*
 * Works without internet: pages and sounds that were opened once can be opened again.
 * The internet always comes first, so nobody is kept on an old version; the copy is used only when there is no answer.
 * To switch this off for everybody: replace the file by one that calls self.registration.unregister().
 */
const BOX = "thaenee-pages-v1";
const SLOW = 6000;
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== BOX).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
const mine = (u) => new URL(u, self.location.href).origin === self.location.origin;
const keep = (key, res) => {
  if (res.status !== 200 || res.redirected || res.type !== "basic") return;
  const copy = res.clone();
  return caches.open(BOX).then((c) => c.put(key, copy)).catch(() => undefined); // the device is full: carry on without a copy
};
const saved = (key) => caches.open(BOX).then((c) => c.match(key));
const nothing = () => new Response('<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>No internet</title><body style="font:700 1.4rem system-ui;text-align:center;padding:12vh 20px;background:#fff3cf;color:#4a2810"><p style="font-size:5rem;margin:0">🐝</p><p>No internet<br>இணைய இணைப்பு இல்லை</p><p><a href="/" style="display:inline-block;padding:14px 34px;border-radius:99px;background:#a3145a;color:#fff;text-decoration:none">🏠</a></p>', { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } });

async function answer(event, key, page) {
  const net = fetch(key).then((r) => { event.waitUntil(Promise.resolve(keep(key, r))); return r; });
  // names with a fingerprint never change: the copy is as good as the original
  if (/^\/(_astro|fonts)\//.test(new URL(key).pathname)) {
    const c = await saved(key);
    if (c) { net.catch(() => undefined); return c; }
  }
  try {
    const slow = new Promise((ok) => setTimeout(async () => { const c = await saved(key); if (c) ok(c); }, SLOW));
    return await Promise.race([net, slow]);
  } catch {
    return (await saved(key)) || (page ? nothing() : Response.error());
  }
}
/** Safari asks for sounds in pieces; cut the piece out of the whole */
async function piece(res, range) {
  const m = /^bytes=(\d+)-(\d*)$/.exec(range || "");
  if (!m || res.status !== 200) return res;
  const all = await res.arrayBuffer();
  const from = Number(m[1]);
  const to = Math.min(m[2] ? Number(m[2]) : all.byteLength - 1, all.byteLength - 1);
  if (from > to) return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${all.byteLength}` } });
  return new Response(all.slice(from, to + 1), { status: 206, headers: { "Content-Type": res.headers.get("Content-Type") || "audio/mpeg", "Content-Length": String(to - from + 1), "Content-Range": `bytes ${from}-${to}/${all.byteLength}`, "Accept-Ranges": "bytes" } });
}
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.method !== "GET" || !mine(r.url)) return;
  const u = new URL(r.url);
  const key = u.origin + u.pathname; // the part after ? changes nothing on these sites
  if (u.pathname === "/sw.js") return;
  const got = answer(e, key, r.mode === "navigate");
  e.respondWith(r.headers.has("range") ? got.then((x) => piece(x, r.headers.get("range"))) : got);
});
// the first page was loaded before this file: it tells us what it used
self.addEventListener("message", (e) => {
  if (!Array.isArray(e.data)) return;
  e.waitUntil(Promise.all(e.data.filter((u) => typeof u === "string" && mine(u)).slice(0, 80).map(async (u) => {
    const x = new URL(u, self.location.href);
    const key = x.origin + x.pathname;
    if (!(await saved(key))) await fetch(key).then((r) => keep(key, r)).catch(() => undefined);
  })));
});
