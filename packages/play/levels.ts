/**
 * The three levels of the games. They are not called after a school year, because every country counts differently:
 * the number and the age are for everyone, and SCHOOL tells a parent which school year is close to it.
 */
export const LEVELS = ["1", "2", "3"] as const;
export type Level = (typeof LEVELS)[number];
export const levelName = (l: string) => `Level ${l}`;
export const AGES: Record<Level, string> = { "1": "Age 4 to 6", "2": "Age 6 to 7", "3": "Age 7 to 8" };
/** about the same school year; ages differ a little from country to country */
export const SCHOOL: Array<[country: string, years: [string, string, string]]> = [
  ["India", ["LKG, UKG", "1st standard", "2nd standard"]],
  ["Singapore", ["K1, K2", "Primary 1", "Primary 2"]],
  ["England", ["Reception, Year 1", "Year 2", "Year 3"]],
  ["USA", ["Pre-K, Kinder\u00adgarten", "1st grade", "2nd grade"]],
];
/** what a parent may type in the search box: "grade 1", "class 2", "P1" */
export const schoolWords = (l?: string) => (l ? `level ${l} ${{ "1": "kindergarten K1 K2 LKG UKG reception preschool", "2": "P1 primary 1 1st first standard class grade 1 year 2", "3": "P2 primary 2 2nd second standard class grade 2 year 3" }[l]}` : "");
