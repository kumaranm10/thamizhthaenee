// @ts-nocheck: only drawing. Numbers go in, an SVG string comes out.
/** Maths: the rocket. One tap and it is in space; it counts down to 0 and reaches the moon with the last game of a topic. */
import { K, L, SVG, act, burst, cell, cells, doneCount, from, gameHexes, grid, note, ok, topicHex, total, type World } from "./kit";
import { grown, isNew, lg, sky, stars, strip, waves } from "./bits";

const ROCKET=(fire)=>`${fire?'<path class="w-flick" d="M-17 44Q0 104 17 44Z" fill="#ff9d2e"/><path class="w-flick" d="M-9 44Q0 80 9 44Z" fill="#fff3b0"/>':""}<path d="M-22 18-40 48l20-6ZM22 18l18 30-20-6Z" fill="#e8447f"/><path d="M0-70C30-40 30 10 20 46H-20C-30 10-30-40 0-70Z" fill="#fff"/><path d="M0-70C13-57 20-42 23-28H-23C-20-42-13-57 0-70Z" fill="#e8447f"/><circle cy="-6" r="13" fill="#7fd0ff" stroke="#48329a" stroke-width="5"/><path d="M-21 32h42l-1 14h-40Z" fill="#48329a"/>`;

export const rocket: World = {
  id: "rocket",
  burst: "fly",
  bg(){const {W,H,A}=L,g=A.y+A.h-20;return SVG(sky("w-rb","#4b3a9e","#c86fae","#ffc18a")+stars(14,.3)+`<path d="M0 ${g-30}l${W*.12}-46 ${W*.1} 30 ${W*.14}-60 ${W*.18} 66 ${W*.16}-50 ${W*.14} 44 ${W*.16}-34V${H}H0Z" fill="#8a4a86"/><path d="M0 ${g}H${W}V${H}H0Z" fill="#5a3a78"/><path d="M${W*.28} ${g}h${W*.44}l24 24H${W*.28-24}Z" fill="#8f84b5"/>`)},
  night(){const {W,H}=L;return SVG(sky("w-rn","#080b2e","#1b1f63","#3a2f86")+stars(70,1)+`<circle cx="${W*.1}" cy="${H*1.02}" r="${Math.min(W,H)*.32}" fill="#3f8fd6"/><path d="M${W*.02} ${H*.8}q40 14 70-8t40 34-60 30Z" fill="#5cc46a"/>`)},
  topics(){ const {A,W,H}=L,g0=A.y+A.h;const rw=Math.min(A.w*(L.foot?.23:.2),230),cw=Math.min((A.w-rw)/2-4,(A.h-14)/3.5,176),mx=A.x+A.w/2,room=(A.w-rw)/2-cw,arc=L.foot?0:Math.min(cw*.3,room*.5),gx=rw/2+cw/2+(L.foot?room/2:Math.min(4,room*.2)),l={w:cw,at:[0,1,2].map(i=>[mx-gx-(i===1?arc:0),A.y+A.h*.5-6+(i-1)*cw*1.17])},r=l.at.map(([x,y])=>[2*mx-x,y]),sc=Math.min(rw/86,A.h/150),cx=A.x+A.w/2,cy=g0-20-54*sc;
   const cells=(p,k)=>cell(k,p,l.w,{...topicHex(k,l.w),rim:"linear-gradient(#e6e0ff,#9f92d6)"});
   return SVG(`<g stroke="#6b5fa6" stroke-width="7"><path d="M${cx+rw*.44} ${g0-20}V${cy-60*sc}"/><path d="M${cx+rw*.44} ${cy}h${-rw*.16}"/></g><g transform="translate(${cx} ${cy}) scale(${sc})">${ROCKET(0)}</g>`)+l.at.map((p,k)=>cells(p,k)).join("")+r.map((p,k)=>cells(p,k+3)).join("") },
  games(){ const {A,W,H}=L,g0=A.y+A.h;const {band:b,B}=strip("top",1.05),n=total(),k=doneCount(),g=grid(cells(),B,{sx:1.08,rk:.96,max:182}),mr=b.h*.4,x0=b.x+b.h*.4,x1=b.x+b.w-mr-(L.small?4:70),pt=i=>{const u=i/n;return[x0+(x1-x0)*u,b.y+b.h*(.72-.5*Math.sin(u*Math.PI*.55))]},r=L.foot?12.5:L.side?12:22;
  let s=`<path d="M${[...Array(41)].map((_,i)=>pt(i/40*n).map(v=>v.toFixed(1)).join(" ")).join("L")}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="1 10" stroke-linecap="round" opacity=".7"/>`;
  s+=`<circle cx="${x1}" cy="${pt(n)[1]}" r="${mr}" fill="#fff3cf"/><circle cx="${x1-mr*.35}" cy="${pt(n)[1]-mr*.3}" r="${mr*.18}" fill="#e6d6a4"/><circle cx="${x1+mr*.4}" cy="${pt(n)[1]+mr*.3}" r="${mr*.24}" fill="#e6d6a4"/>`;
  for(let i=0;i<=n;i++){const [x,y]=pt(i),on=i<=k;s+=`<circle cx="${x}" cy="${y}" r="${r}" fill="${on?"#ffd44f":"#5a4fb0"}" stroke="#fff" stroke-width="2"/><text x="${x}" y="${y+r*.42}" text-anchor="middle" font-size="${r*1.25}" fill="${on?"#4a2810":"#fff"}">${n-i}</text>`}
  const [ax,ay]=pt(k),[px,py]=pt(Math.max(0,k-1)),z=b.h/190;
  s+=`<g class="${K.fresh>=0?"w-glide":""}" style="--fx:${px-ax}px;--fy:${py-ay}px"><g transform="translate(${ax} ${ay-(L.small?18:36)}) rotate(64) scale(${z})">${ROCKET(1)}</g></g>`;
  return SVG(s)+gameHexes(g.at,g.w,(j,won)=>({...(won?{}:{rim:"#b9b0ee"}),under:`<svg class="w-deco" style="left:-13%;top:26%;width:126%" viewBox="0 0 126 50"><ellipse cx="63" cy="25" rx="60" ry="15" fill="none" stroke="${won?"#ffd44f":["#ff9a5c","#ff7fae","#7fe3b4","#b79bff"][j%4]}" stroke-width="6" transform="rotate(-12 63 25)"/></svg>`})) },
  dress: '<circle cx="172" cy="126" r="153" fill="#bfeaff" fill-opacity=".2" stroke="#fff" stroke-width="12"/><path d="M52 96q18-68 82-88" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".9"/><path d="M84 246q88 44 176 0l8 24q-96 48-192 0Z" fill="#e8447f" stroke="#fff" stroke-width="5"/><path d="M58 424V196" stroke="#f0d196" stroke-width="12" stroke-linecap="round"/><circle cx="58" cy="190" r="12" fill="#ffd44f"/><path d="M54 204Q18 184-16 204T-84 202V280Q-50 300-16 282T54 284Z" fill="#ff8a2a" stroke="#fff" stroke-width="6" stroke-linejoin="round"/><text x="-15" y="262" text-anchor="middle" font-size="52" fill="#fff">123</text>',
};
