/** The feedback page writes an email; the visitor sends it from their own email app. Nothing is sent or stored by the site. */
export const KINDS = {
  suggestion: { name: "Suggestion", text: "An idea for a game, a topic or a worksheet", ask: "What would you like to see?", hint: "Example: a game about the seven days of the week." },
  feedback: { name: "Feedback", text: "What you or your child liked, or did not like", ask: "What would you like to tell us?", hint: "Example: my son liked the balloon game, but it was too fast." },
  bug: { name: "Problem (bug)", text: "Something is wrong or does not work", ask: "What went wrong?", hint: "Example: I tapped Play in the clock game and nothing happened." },
} as const;
export type Kind = keyof typeof KINDS;
export const isKind = (x: unknown): x is Kind => typeof x === "string" && Object.hasOwn(KINDS, x);

export const PLACES = ["All sites", "Front page", "Maths", "Science", "Tamil", "English"] as const;
export type Place = (typeof PLACES)[number];

/** The page the visitor came from, out of "#page=…". Only addresses of these sites count. */
export function cameFrom(hash: string): { page: string; place: Place } | null {
  try {
    const u = new URL(new URLSearchParams(hash.replace(/^#/, "")).get("page") ?? "");
    const m = u.protocol === "https:" && !u.port && u.hostname.match(/^(?:(maths|science|tamil|english)\.)?thamizhthaenee\.com$/);
    if (!m) return null;
    const place = (m[1] ? m[1][0]!.toUpperCase() + m[1].slice(1) : "Front page") as Place;
    return { page: `${u.hostname}${u.pathname}`.slice(0, 120), place };
  } catch {
    return null;
  }
}

/** "iPhone, Safari, screen 390 x 844": enough to repeat a problem, and nothing about the person. */
export function device(ua: string, touch: number, w: number, h: number): string {
  const what = /iPhone/.test(ua) ? "iPhone" : /iPad/.test(ua) || (/Macintosh/.test(ua) && touch > 1) ? "iPad" : /Android/.test(ua) ? (/Mobile/.test(ua) ? "Android phone" : "Android tablet") : /CrOS/.test(ua) ? "Chromebook" : /Windows/.test(ua) ? "Windows computer" : /Macintosh/.test(ua) ? "Mac" : /Linux/.test(ua) ? "Linux computer" : "Other device";
  const with_ = /EdgA?\/|EdgiOS/.test(ua) ? "Edge" : /SamsungBrowser/.test(ua) ? "Samsung Internet" : /OPR\//.test(ua) ? "Opera" : /Firefox|FxiOS/.test(ua) ? "Firefox" : /Chrome|CriOS/.test(ua) ? "Chrome" : /Safari/.test(ua) ? "Safari" : "other browser";
  return `${what}, ${with_}, screen ${w} x ${h}`;
}

export interface Note { kind: Kind; place: Place; page: string; message: string; device: string }
/** a line break inside one line of the email would start a new line, so it becomes a space */
const line = (s: string) => s.replace(/\s+/g, " ").trim();

export function compose(n: Note): { subject: string; body: string } {
  const body = [n.message.trim(), "", "---", `Category: ${KINDS[n.kind].name}`, `Site: ${n.place}`];
  if (line(n.page)) body.push(`Page or game: ${line(n.page)}`);
  if (n.device) body.push(`Device: ${n.device}`);
  return { subject: `[Thaenee ${KINDS[n.kind].name}] ${n.place}`, body: body.join("\n") };
}
export const mailto = (to: string, m: { subject: string; body: string }) => `mailto:${to}?subject=${encodeURIComponent(m.subject)}&body=${encodeURIComponent(m.body.replace(/\n/g, "\r\n"))}`;
export const gmail = (to: string, m: { subject: string; body: string }) => `https://mail.google.com/mail/?${new URLSearchParams({ view: "cm", fs: "1", to, su: m.subject, body: m.body })}`;
