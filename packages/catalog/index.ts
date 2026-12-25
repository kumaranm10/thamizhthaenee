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
export const ORG_ID = `${HOME}#org`;

export const SUBJECTS: Subject[] = [
  {
    id: "tamil", ta: "தமிழ்", en: "Tamil",
    about: "Free games that teach Tamil letters (uyir, mei and uyirmei), letter tracing, a letter chart with sound, and guides for parents.",
    ages: "3-8", url: "https://tamil.thamizhthaenee.com/", status: "open",
  },
  {
    id: "english", ta: "ஆங்கிலம்", en: "English",
    about: "Playful first English letters, sounds and words.", ages: "4-8", url: "https://english.thamizhthaenee.com/", status: "soon",
  },
  {
    id: "maths", ta: "கணிதம்", en: "Maths",
    about: "Counting, tens and ones, adding and times tables with real-life examples.", ages: "4-8", url: "https://maths.thamizhthaenee.com/", status: "soon",
  },
  {
    id: "science", ta: "அறிவியல்", en: "Science",
    about: "Living and non-living things, plants, animals and how the world works.", ages: "4-8", url: "https://science.thamizhthaenee.com/", status: "soon",
  },
];

/** Every site has a guide for AI assistants and a machine-readable catalogue. */
export const OPEN = SUBJECTS.filter((s) => s.status === "open");
