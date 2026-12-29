/**
 * What a game is, in the words a parent types into a search box. It follows the name of the game in the
 * title of its page: "Fruit Market: Addition Game up to 20". The name itself never changes.
 */
export const KINDS: Record<string, Record<string, string>> = {
  maths: {
    cookies: "Counting Game 1 to 10", train: "Missing Number Game", seesaw: "More or Fewer Game", tens: "Place Value Game", hundreds: "Place Value Game to 1000", compare: "Compare Numbers to 1000", "odd-even": "Number Game for Kids",
    ten: "Make 10 Game", add: "Addition Game up to 20", bonds: "Free Game for Kids", "add-2-digit": "Addition with Carrying Game", "subtract-2-digit": "Subtraction with Borrowing", "add-3-digit": "Addition with Regrouping", "subtract-3-digit": "Subtraction with Regrouping",
    stories: "Maths Word Problems", groups: "Multiplication Game", share: "Division Game", fractions: "Name, Compare and Add", coins: "Money Counting Game", shop: "Money and Change Game", clock: "Telling the Time Game", "set-clock": "Telling the Time Game", "how-long": "Elapsed Time Game",
    measure: "Length, Mass and Litres Game", shapes: "2D and 3D Shapes Game", patterns: "What Comes Next? Game", graph: "Reading Graphs Game", challenge: "Mixed Practice Test",
  },
  english: {
    fishing: "Alphabet Sounds Game", shells: "Capital and Small Letters Game", sand: "Letter Tracing Game", treasure: "Beginning Sounds Game", boat: "Word Building Game", lighthouse: "Sight Words Game", "picture-words": "Picture Vocabulary Game", "spell-it": "Spelling Game for Kids", opposites: "Matching Words Game",
    "odd-one-out": "Word Groups Game", riddles: "Easy Riddles for Kids", "a-an": "Articles Grammar Game", plurals: "Singular and Plural Game", "he-she": "Pronouns Game", "is-are": "Grammar Game for Kids", "question-words": "Who, What, Where, Why Game", "where-is-it": "Prepositions Game", "doing-now": "Present Tense Game", yesterday: "Past Tense Game",
    bigger: "Comparing Words Game", "some-many": "Much and Many Game", "can-must": "Modal Verbs Game", joining: "And, But, Because Game", "word-order": "Make a Sentence Game", "fix-it": "Punctuation Game", "story-order": "Sequencing Game", signs: "Reading Short Notices", "short-stories": "Reading Comprehension",
    "missing-words": "Cloze Passages for Kids", "listen-pick": "Listening Game for Kids", "listen-note": "Listening Comprehension", challenge: "Mixed English Test",
  },
  science: {
    alive: "Living and Non-Living Things Game", "plant-parts": "Parts of a Plant Game", "grow-up": "Animal Life Cycle Game", "animal-cover": "Animal Coverings Game", senses: "Sense Organs Game", sky: "Day, Night and Weather Quiz", "float-sink": "Science Game for Kids", water: "Solid, Liquid, Gas Game", magnet: "Magnets Game for Kids", challenge: "Mixed Science Test",
  },
};
/** search results show about 155 characters: whole words only, no half sentence hanging on a comma */
export function shorten(text: string, most = 158): string {
  if (text.length <= most) return text;
  const cut = text.slice(0, most - 1), stop = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("? "));
  if (stop > 90) return cut.slice(0, stop + 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:.]+$|\s+(and|or|the|a|with|of|to|in|for)$/g, "")}…`;
}
/** the name of the site at the end of a title is shorter where the title itself is long */
export const siteName = (title: string, long: string, short: string): string => `${title} | ${title.length + long.length > 58 ? short : long}`;
