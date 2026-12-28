/** Makes soon/worker.js: one small file that shows "under construction" on every address of the family. Run: node soon/build.mjs */
import { readFileSync, writeFileSync } from "node:fs";
const b64 = (p) => readFileSync(new URL(`../sites/home/public/${p}`, import.meta.url)).toString("base64");
const css = `@font-face{font-family:B;font-weight:400 800;src:url(data:font/woff2;base64,${b64("fonts/BalooThambi2-Latin.woff2")})format("woff2")}
@font-face{font-family:B;font-weight:400 800;src:url(data:font/woff2;base64,${b64("fonts/BalooThambi2.woff2")})format("woff2");unicode-range:U+B80-BFF,U+200C-200D,U+25CC}
*{box-sizing:border-box}html,body{margin:0;min-height:100%}
body{min-height:100vh;min-height:100svh;display:grid;place-items:center;padding:20px 16px 64px;background:var(--sky);color:#4a2810;font:600 1.15rem/1.45 B,system-ui,sans-serif;text-align:center;overflow-x:hidden}
main{width:min(100%,720px)}
.bee{display:block;position:relative;z-index:1;width:clamp(120px,27svh,210px);height:auto;margin:0 auto;animation:fly 3.2s ease-in-out infinite alternate;filter:drop-shadow(0 14px 12px rgba(74,40,16,.25))}
.card{position:relative;margin-top:-14px;padding:34px 20px 24px;border-radius:32px;background:#fffaf0;box-shadow:0 9px 0 rgba(74,40,16,.18);overflow:hidden}
.card:before{content:"";position:absolute;inset:0 0 auto;height:16px;background:repeating-linear-gradient(-45deg,#ffb01f 0 18px,#3a2414 18px 36px);background-size:51px 100%;animation:tape 3s linear infinite}
.name{margin:0;font-size:1.35rem;font-weight:700;color:#a3145a}
h1{margin:4px 0;font-size:clamp(1.9rem,8vw,3.1rem);line-height:1.15;font-weight:800;text-wrap:balance}
p{margin:6px 0 18px;text-wrap:balance}
nav{display:flex;flex-wrap:wrap;justify-content:center;gap:12px}
a{display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:4px 24px;border-radius:99px;background:var(--c);color:#fff;font-weight:700;text-decoration:none;box-shadow:0 5px 0 rgba(0,0,0,.25);transition:transform .15s}
a:hover{transform:translateY(-3px)}a:active{transform:translateY(3px)}a:focus-visible{outline:4px solid #1d5fae;outline-offset:3px}
a[aria-current]{background:#fff;color:#4a2810;box-shadow:inset 0 0 0 3px var(--c)}
.grass{position:fixed;inset:auto 0 0;height:44px;background:#5fae4c;border-radius:50% 50% 0 0/100% 100% 0 0;scale:1.1 1;z-index:-1}
@keyframes fly{from{transform:translate(-10px,6px) rotate(-3deg)}to{transform:translate(10px,-10px) rotate(4deg)}}
@keyframes tape{to{background-position:51px 0}}
@media(max-height:620px){body{padding-top:8px;padding-bottom:30px}.bee{width:104px}.card{padding:26px 14px 16px}h1{font-size:1.7rem}p{font-size:1rem;margin-bottom:12px}nav{gap:9px}a{min-height:48px;padding:2px 17px}.grass{height:26px}}
@media(max-height:480px) and (min-width:600px){main{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:12px}.bee{width:150px}.card{margin:0}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}`;
const SITES = {
  "": { name: "Thamizh Thaenee", label: "Home", c: "#8a4a1c", sky: "linear-gradient(#ffd9a0,#ffb98a 60%,#bfe3a0)", h: "Under construction", p: "Our honey bee is building free learning games for children. Please come back soon!" },
  tamil: { name: "தமிழ் தேனீ", label: "தமிழ்", c: "#a3145a", sky: "linear-gradient(#ffd08a,#ffe9c4 65%,#cfe39a)", h: "விரைவில் வருகிறோம்!", p: "தேனீ இந்தத் தளத்தைக் கட்டிக்கொண்டிருக்கிறது. மீண்டும் வாருங்கள்!", lang: "ta" },
  english: { name: "Thaenee English", label: "English", c: "#0b6b86", sky: "linear-gradient(#8fdcec,#dff6fb 65%,#cfe9b8)", h: "Under construction", p: "Letter, word and reading games are on their way. Please come back soon!" },
  maths: { name: "Thaenee Maths", label: "Maths", c: "#5b3fb0", sky: "linear-gradient(#b9a2f2,#ece4ff 65%,#c8e6bd)", h: "Under construction", p: "Number games are on their way. Please come back soon!" },
  science: { name: "Thaenee Science", label: "Science", c: "#187042", sky: "linear-gradient(#a6dcf5,#e6f7ff 65%,#bfe3a0)", h: "Under construction", p: "Science stories and games are on their way. Please come back soon!" },
};
const D = "thamizhthaenee.com";
const url = (id) => `https://${id ? `${id}.` : ""}${D}/`;
const page = (id) => {
  const s = SITES[id];
  // on the Tamil site every word is Tamil, on the others the Tamil button stays in Tamil
  const T = { "": "முகப்பு", english: "ஆங்கிலம்", maths: "கணிதம்", science: "அறிவியல்" };
  const links = Object.entries(SITES).map(([k, x]) => `<a href="${url(k)}" style="--c:${x.c}"${k === id ? ' aria-current="page"' : ""}${k === "tamil" && s.lang !== "ta" ? ' lang="ta"' : ""}>${s.lang === "ta" ? T[k] ?? x.label : x.label}</a>`).join("");
  return `<!doctype html><html lang="${s.lang ?? "en"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${s.name}: ${s.h}</title><meta name="robots" content="noindex"><meta name="theme-color" content="#ffb01f"><link rel="icon" href="data:image/webp;base64,${b64("images/bee-160.webp")}"><style>:root{--sky:${s.sky}}%CSS%</style></head><body><main><img class="bee" src="data:image/webp;base64,%BEE%" width="340" height="420" alt=""><div class="card"><p class="name">${s.name}</p><h1>${s.h}</h1><p>${s.p}</p><nav aria-label="${s.lang === "ta" ? "தளங்கள்" : "Our sites"}">${links}</nav></div></main><div class="grass"></div></body></html>`;
};
const pages = Object.fromEntries(Object.keys(SITES).map((k) => [url(k).slice(8, -1), page(k)]));
writeFileSync(new URL("worker.js", import.meta.url), `// Made by soon/build.mjs. Shows "under construction" on all addresses until the real sites are published.
const CSS = ${JSON.stringify(css)};
const BEE = ${JSON.stringify(b64("../../../soon/bee.webp"))};
const PAGES = ${JSON.stringify(pages, null, 1)};
const HEADERS = { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex", "x-content-type-options": "nosniff", "referrer-policy": "strict-origin-when-cross-origin", "content-security-policy": "default-src 'none'; img-src data:; font-src data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'" };
export default {
  fetch(request) {
    const url = new URL(request.url);
    const host = url.hostname.replace(/^www\\./, "");
    if (PAGES[host] && (url.protocol === "http:" || host !== url.hostname)) return new Response(null, { status: 302, headers: { location: "https://" + host + url.pathname + url.search, "cache-control": "no-store" } });
    if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method not allowed", { status: 405, headers: { allow: "GET, HEAD" } });
    const html = (PAGES[host] ?? PAGES["${D}"]).replace("%CSS%", () => CSS).replace("%BEE%", () => BEE);
    return new Response(request.method === "HEAD" ? null : html, { status: url.pathname === "/" ? 200 : 404, headers: HEADERS });
  },
};
`);
