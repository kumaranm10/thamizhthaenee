/**
 * The one list of learning sites. The home page, its search data, catalog.json and llms.txt are all
 * built from it. To open a new subject: build sites/<id>, then change its status here to "open".
 */
export interface Subject {
  id: "tamil" | "english" | "maths" | "science" | (string & {});
  /** Tamil name, for the data only: just the Tamil site is shown in Tamil */
  ta: string;
  en: string;
  /** for search engines and AI assistants */
  about: string;
  ages: string;
  url: string;
  status: "open" | "soon";
}

export const HOME = "https://thamizhthaenee.com/";
export const YOUTUBE = "https://www.youtube.com/@thamizhthaenee";
/** Shown on the contact page once it is filled in. Must be an address that somebody reads. */
export const CONTACT_EMAIL = "kumaran.business101@gmail.com";
/** The feedback page, told which page the visitor comes from. The part after # stays in the browser. */
export const feedbackLink = (path: string, site?: URL) => `${HOME}feedback/#page=${encodeURIComponent(new URL(path, site ?? HOME).href)}`;
export const ORG_ID = `${HOME}#org`;

export const SUBJECTS: Subject[] = [
  {
    id: "maths", ta: "கணிதம்", en: "Maths",
    about: "Free maths games by topic from counting to three-digit sums: number bonds, adding and taking away with carrying and borrowing, times tables, fractions, money, time and measuring, with printable practice sheets.", ages: "4-8", url: "https://maths.thamizhthaenee.com/", status: "open",
  },
  {
    id: "science", ta: "அறிவியல்", en: "Science",
    about: "Free science for young children: eight animated stories with a voice and ten games about living things, plants, animals, the body, the sky, water and magnets.", ages: "4-8", url: "https://science.thamizhthaenee.com/", status: "open",
  },
  {
    id: "tamil", ta: "தமிழ்", en: "Tamil",
    about: "Free games that teach Tamil letters (uyir, mei and uyirmei), letter tracing, a letter chart with sound, and guides for parents.",
    ages: "3-8", url: "https://tamil.thamizhthaenee.com/", status: "open",
  },
  {
    id: "english", ta: "ஆங்கிலம்", en: "English",
    about: "Free English games by topic from first letters to reading stories: 1,755 words with moving pictures and a word test, grammar, sentences, reading and listening, with printable practice sheets and a path for AEIS and A2 Key for Schools.", ages: "4-8", url: "https://english.thamizhthaenee.com/", status: "open",
  },
];

/** Every site has a guide for AI assistants and a machine-readable catalogue. */
export const OPEN = SUBJECTS.filter((s) => s.status === "open");
