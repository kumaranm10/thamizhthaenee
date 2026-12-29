import { ARTICLES, GAMES } from "../data/games";
/** Built from the same lists as the pages, so a new game or article is never forgotten. */
export function GET({ site }: { site: URL }) {
  const paths = ["/", "/letters/", "/join/", "/words/", "/workbook/", ...GAMES.map((g) => `/games/${g.id}/`), "/parents/", ...ARTICLES.map((a) => `/parents/${a.slug}/`), "/privacy/"];
  const body = paths.map((p) => `  <url><loc>${new URL(p, site).href}</loc></url>`).join("\n");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`, { headers: { "Content-Type": "application/xml" } });
}
