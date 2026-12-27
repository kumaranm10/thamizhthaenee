/** A ready-made PDF as a file of the site (Astro endpoint). */
import type { Paper } from "./paper.ts";
export const pdfFile = async (p: Paper): Promise<Response> => new Response(await p.pdf(), { headers: { "Content-Type": "application/pdf" } });
