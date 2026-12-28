/** /sw.js: the site without internet. One file for all sites: packages/play/sw.js */
import code from "@thaenee/play/sw.js?raw";
export const GET = () => new Response(code, { headers: { "Content-Type": "text/javascript; charset=utf-8" } });
