/** Small drawings and helpers that more than one world uses. Everything is an SVG string in the pixels of the menu. */
import { K, L, total, doneCount } from "./kit";

export const lg = (id: string, ...c: string[]) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${c.map((x,i)=>`<stop offset="${i/(c.length-1)}" stop-color="${x}"/>`).join("")}</linearGradient></defs>`;
export const sky = (id: string, ...c: string[]) => lg(id,...c)+`<rect width="${L.W}" height="${L.H}" fill="url(#${id})"/>`;
export const stars = (n: number, h = 0.9) => [...Array(n)].map((_,i)=>`<circle class="${i%3?"":"w-tw"}" style="animation-delay:${i%7*.4}s" cx="${(i*173%100)/100*L.W}" cy="${(i*89%97)/97*L.H*h}" r="${1+i%3*.7}" fill="#fff"/>`).join("");
export const waves = (W: number, y: number, o = 0) => {let d=`M-130 ${y}`;for(let x=-130+o-40;x<W+260;x+=60)d+=`q30 -16 60 0`;return d};
export const GLOW='<span style="position:absolute;inset:-14%;border-radius:50%;background:radial-gradient(circle,rgba(255,212,79,.8) 45%,transparent 70%)"></span>';
/** how many of P pieces have grown, and whether piece i has just grown */
export const grown = (P: number, k = doneCount()) => Math.ceil((P * k) / total() - 1e-6);
export const isNew = (i: number, P: number) => K.fresh >= 0 && i >= grown(P, doneCount() - 1);
interface Box { x: number; y: number; w: number; h: number }
/** a strip kept free for the thing that grows */
export const strip = (where: "top" | "bottom", k = 1): { band: Box; B: Box } => {
  const { A, side, foot } = L;
  const h = Math.round((side ? 46 : foot ? Math.min(104, A.h * 0.17) : Math.min(150, A.h * 0.23)) * k);
  return where === "top" ? { band: { x: A.x, y: A.y, w: A.w, h }, B: { ...A, y: A.y + h + 6, h: A.h - h - 6 } } : { band: { x: A.x, y: A.y + A.h - h, w: A.w, h }, B: { ...A, h: A.h - h - 6 } };
};
export const GOLD = "linear-gradient(135deg,#fff0a8,#f0b429 45%,#b87a10)";
