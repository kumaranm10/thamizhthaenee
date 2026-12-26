/** Numbers, money and time as lists of voice clips. */
export const num = (v: number): string[] => (v <= 100 ? [`n/${v}`] : v % 100 ? [`ha/${Math.floor(v / 100)}`, `n/${v % 100}`] : [`h/${v / 100}`]);
export const money = (c: number): string[] => {
  const [d, r] = [Math.floor(c / 100), c % 100];
  return [...(d === 1 ? ["say-dollar"] : d ? [`n/${d}`, "say-dollars"] : []), ...(r ? [`n/${r}`, "say-cents"] : [])];
};
export const time = (h: number, m: number): string[] => (m === 0 ? [`n/${h}`, "say-oclock"] : m < 10 ? [`n/${h}`, "n/0", `n/${m}`] : [`n/${h}`, `n/${m}`]);
export const showTime = (h: number, m: number): string => `${h}:${String(m).padStart(2, "0")}`;
export const showMoney = (c: number): string => (c < 100 ? `${c}¢` : `$${Math.floor(c / 100)}.${String(c % 100).padStart(2, "0")}`);
/** a whole number from lo to hi */
export const rnd = (lo: number, hi: number): number => lo + Math.floor(Math.random() * (hi - lo + 1));
