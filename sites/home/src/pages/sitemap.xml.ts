import { HOME } from "@thaenee/catalog";
export const GET = () =>
  new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${["", "workbooks/", "about/", "feedback/", "contact/", "terms/", "privacy/", "sitemap/"].map((p) => `  <url><loc>${HOME}${p}</loc></url>`).join("\n")}\n</urlset>\n`, { headers: { "Content-Type": "application/xml" } });
