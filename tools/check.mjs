// Checks the built sites the way a visitor, a search engine and an AI assistant would meet them.
// No dependencies, so it keeps working for years. Run after `npm run build`.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const problems = [];
// a subject that is not open yet (status "soon" in the catalogue) is built and checked, but the front page must not link to it
const closed = new Set([...readFileSync("packages/catalog/index.ts", "utf8").matchAll(/id: "(\w+)", ta:[\s\S]*?status: "(\w+)"/g)].filter((m) => m[2] === "soon").map((m) => m[1]));
const words = (html) => html.split("<body").pop().replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length;
const fail = (m) => problems.push(m);
const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));

for (const site of readdirSync("sites")) {
  const dist = join("sites", site, "dist");
  if (!existsSync(dist)) {
    fail(`${site}: not built`);
    continue;
  }
  const has = (path) => existsSync(join(dist, path)) || existsSync(join(dist, path, "index.html"));
  for (const f of ["index.html", "404.html", "robots.txt", "sitemap.xml", "llms.txt", "site.webmanifest", "favicon.ico", "privacy", "images/og.jpg", "images/bee-180.png", "images/bee-512.png", "images/bee-maskable.png"]) if (!has(f)) fail(`${site}: missing ${f}`);
  if (site === "home") for (const c of closed) for (const f of walk(dist)) if (/\.(html|json|xml)$/.test(f) && !f.endsWith("catalog.json") && readFileSync(f, "utf8").includes(`https://${c}.thamizhthaenee.com`)) fail(`home: ${f} links to ${c}, which is not open yet`);
  const titles = new Map();
  const ids = {};
  const pages = walk(dist).filter((f) => f.endsWith(".html"));
  for (const f of pages) ids[f] = new Set([...readFileSync(f, "utf8").matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  for (const f of pages) {
    const html = readFileSync(f, "utf8");
    const name = f.slice(dist.length).replace(/index\.html$/, "");
    const title = html.match(/<title>([^<]+)/)?.[1];
    if (!title) fail(`${site}${name}: no title`);
    if (titles.has(title)) fail(`${site}${name}: same title as ${titles.get(title)}`);
    titles.set(title, name);
    if (!name.endsWith("404.html")) {
      if (!/<meta name="description" content="[^"]{50,}/.test(html)) fail(`${site}${name}: description missing or short`);
      if (name === "/" && words(html) < 150) fail(`${site}: the home page says too little about itself (${words(html)} words)`);
      if (!/<link rel="canonical"/.test(html)) fail(`${site}${name}: no canonical address`);
    }
    if (!/^\/404/.test(name)) {
      for (const [what, re] of [["language", /<html[^>]* lang="/], ["description of the sharing picture", /og:image:alt/], ["skip link", /class="skip"/], ["structured data", /application\/ld\+json/], ["copyright line", /©/]]) if (!re.test(html)) fail(`${site}${name}: no ${what}`);
      for (const p of ["about", "feedback", "contact", "terms", "privacy"]) if (!new RegExp(`/${p}/["#]`).test(html) && name !== `/${p}/`) fail(`${site}${name}: no link to ${p}`);
      if (name.startsWith("/games/")) for (const id of ["back", "pause", "p-sound", "p-full"]) if (!ids[f].has(id)) fail(`${site}${name}: no ${id} button`);
      for (const id of ["open-search", "search", "share"]) if (!ids[f].has(id)) fail(`${site}${name}: no ${id}`);
      if (!name.startsWith("/games/") && !ids[f].has("to-top")) fail(`${site}${name}: no way back to the top`);
      if (!html.includes("sitemap/\"") && name !== "/sitemap/") fail(`${site}${name}: no link to the site map`);
      if (site !== "home" && name !== "/" && !name.startsWith("/games/") && !/class="crumb/.test(html)) fail(`${site}${name}: no way back`);
    }
    for (const [, path] of html.matchAll(/href="https:\/\/thamizhthaenee\.com(\/[^"#]*)["#]/g)) if (!existsSync(join("sites/home/dist", path, "index.html"))) fail(`${site}${name}: main site has no ${path}`);
    if ((html.match(/<h1[\s>]/g) ?? []).length !== 1) fail(`${site}${name}: needs exactly one h1`);
    for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      try {
        JSON.parse(json);
      } catch {
        fail(`${site}${name}: broken structured data`);
      }
    }
    // no ads, on any page
    if (/googlesyndication|adsbygoogle|doubleclick/.test(html)) fail(`${site}${name}: loads ads`);
    for (const [, link] of html.matchAll(/(?:href|src)="(\/[^"/][^"]*|\/)"/g)) {
      const [path, hash] = link.split("#");
      if (!has(path.split("?")[0])) fail(`${site}${name}: broken link ${link}`);
      // games and practice sheets read the part after # themselves (one topic only)
      else if (hash && !/^\/(games|practice|word-test|feedback)\//.test(path) && !ids[join(dist, path, "index.html")]?.has(hash)) fail(`${site}${name}: no #${hash} on ${path}`);
    }
  }
}
// search lists and the site map must lead to real pages, and miss none
const local = (u) => {
  const m = u.match(/^https:\/\/(?:(\w+)\.)?thamizhthaenee\.com(\/.*)$/);
  return m ? join("sites", m[1] ?? "home", "dist", m[2], "index.html") : null;
};
const map = existsSync("sites/home/dist/sitemap/index.html") ? readFileSync("sites/home/dist/sitemap/index.html", "utf8") : "";
for (const site of readdirSync("sites")) {
  const dist = join("sites", site, "dist");
  if (!existsSync(join(dist, "search.json"))) {
    fail(`${site}: no search.json`);
    continue;
  }
  const list = JSON.parse(readFileSync(join(dist, "search.json"), "utf8"));
  for (const e of list) {
    if (!e.t || !e.d) fail(`${site}: search entry without words: ${e.u}`);
    const [page, hash] = e.u.split("#");
    const file = page.startsWith("/") ? join(dist, page, "index.html") : (local(page) ?? "");
    if (!existsSync(file) || (hash && !readFileSync(file, "utf8").includes(`id="${hash}"`))) fail(`${site}: search leads nowhere: ${e.u}`);
  }
  const listed = [...readFileSync(join(dist, "sitemap.xml"), "utf8").matchAll(/<loc>([^<]+)/g)].map((m) => m[1]);
  for (const u of listed) {
    if (!existsSync(local(u) ?? "")) fail(`${site}: sitemap.xml leads nowhere: ${u}`);
    const path = new URL(u).pathname;
    if (!map.includes(`href="${site === "home" ? path : u}"`) && path !== "/sitemap/" && !closed.has(site)) fail(`site map misses ${u}`);
  }
  const pages = walk(dist).filter((f) => f.endsWith("index.html")).map((f) => f.slice(dist.length).replace("index.html", ""));
  for (const p of pages) if (!listed.some((u) => new URL(u).pathname === p)) fail(`${site}: sitemap.xml misses ${p}`);
}
// safety: the browser may load nothing from other servers, and the PDFs hold nothing that runs or links
for (const site of readdirSync("sites")) {
  const headers = readFileSync(join("sites", site, "dist", "_headers"), "utf8");
  for (const rule of ["default-src 'self'", "object-src 'none'", "frame-ancestors 'self'", "nosniff"]) if (!headers.includes(rule)) fail(`${site}: _headers has no ${rule}`);
  for (const f of walk(join("sites", site, "dist")).filter((x) => x.endsWith(".pdf"))) {
    const s = readFileSync(f, "latin1");
    if (!s.startsWith("%PDF-") || !s.trimEnd().endsWith("%%EOF")) fail(`${f}: not a whole PDF`);
    if (/JavaScript|OpenAction|\/Launch|\/URI|EmbeddedFile|\/Encrypt/.test(s.replace(/stream\n[\s\S]*?\nendstream/g, ""))) fail(`${f}: a workbook must hold only drawings and words`);
    if (s.length > 1_500_000) fail(`${f}: too heavy for a phone`);
  }
}
const letters = JSON.parse(readFileSync("sites/tamil/dist/data/letters.json", "utf8"));
if (letters.count !== 247 || new Set(letters.letters.map((l) => l.char)).size !== 247) fail("letters.json: expected 247 different letters");
const catalog = JSON.parse(readFileSync("sites/home/dist/catalog.json", "utf8"));
for (const s of catalog.subjects) if (s.status === "open" && !existsSync(join("sites", s.id))) fail(`catalog: ${s.id} is open but sites/${s.id} does not exist`);

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log("All sites pass.");
