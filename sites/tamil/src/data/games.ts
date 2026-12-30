/**
 * One entry per game, in the order a beginner would play them ("next game" follows this list):
 * cards on the home page, the games menu, search results, and the note for parents under each game.
 */
export const GAMES = [
  {
    id: "balloons", icon: "🎈", color: "#ffd3dc", name: "பலூன் பயணம்", en: "Balloon Ride", text: "எழுத்தைக் கண்டுபிடி, தேனீயைப் பறக்க விடு!",
    seo: "Free Tamil letter recognition game for kids. Find the balloon with the right Tamil letter and send Thenee the bee flying.",
    teaches: "Letter recognition: all 31 basic Tamil letters (12 vowels, 18 consonants and ஃ).",
    ta: "31 அடிப்படைத் தமிழ் எழுத்துக்களை அடையாளம் காணுதல்.",
    help: "Say the letter aloud together before your child taps. Tap the letter at the top to hear it again.",
  },
  {
    id: "feed-the-bee", icon: "🌸", color: "#e4d8ff", name: "தேனீயும் பூக்களும்", en: "Bee and Flowers", text: "ஒலியைக் கேள், பூவைக் கண்டுபிடி!",
    seo: "Free Tamil listening game for kids. Hear a Tamil vowel (uyir ezhuthu) and take the bee to the flower with that letter.",
    teaches: "Matching sound to letter, with the Tamil vowels (உயிர் எழுத்துக்கள்).",
    ta: "உயிர் எழுத்துக்களின் ஒலியையும் வடிவத்தையும் இணைத்தல்.",
    help: "Turn the sound on. Listen for short and long pairs such as அ and ஆ, and stretch the long one together.",
  },
  {
    id: "trace", icon: "✍️", color: "#ffe3a3", name: "எழுதிப் பழகு", en: "Trace a Letter", text: "விரலால் எழுது, தேன் ஊற்று!",
    seo: "Free Tamil letter tracing for kids. Follow the bee with a finger and write all 31 basic Tamil letters in the right stroke order, with sound.",
    teaches: "Writing: the strokes of all 31 basic Tamil letters, in order, with a finger.",
    ta: "31 அடிப்படை எழுத்துக்களைச் சரியான வரிசையில் எழுதப் பழகுதல்.",
    help: "Watch the little hand first, then let your child follow it with one finger. Say the letter aloud each time it is finished, then try it once on paper.",
  },
  {
    id: "mango-catch", icon: "🥭", color: "#ffd9a8", name: "மாம்பழம் பிடி", en: "Mango Catch", text: "எழுத்துப் பழத்தைப் பிடி, ஜூஸ் செய்!",
    seo: "Free Tamil alphabet game for kids. Catch the mango with the right Tamil letter, make juice, and watch out for the monkey.",
    teaches: "Quick letter recognition: spotting the right Tamil letter while it moves.",
    ta: "நகரும் எழுத்தை விரைவாக அடையாளம் காணுதல்.",
    help: "Best after your child knows a few letters from the balloon game. Drag the basket, or tap where it should go.",
  },
  {
    id: "two-hives", icon: "🐝", color: "#fff0b0", name: "இரண்டு கூடுகள்", en: "Two Hives", text: "உயிரா? மெய்யா? பிரித்து வை!",
    seo: "Free Tamil game for kids: sort letters into uyir (vowels) and mei (consonants) and fill the honeycomb.",
    teaches: "Telling vowels (உயிர்) from consonants (மெய்).",
    ta: "உயிர் எழுத்தையும் மெய் எழுத்தையும் பிரித்தறிதல்.",
    help: "Give one clue: a மெய் letter always wears a dot (புள்ளி) on top.",
  },
  {
    id: "make-a-letter", icon: "கா", color: "#d5f0c4", name: "எழுத்து சேர்", en: "Make a Letter", text: "க் + ஆ = கா. சேர்த்துப் பார்!",
    seo: "Free Tamil uyirmei game for kids. Join a consonant and a vowel, like க் + ஆ = கா, and make the garden bloom.",
    teaches: "Building combined letters (உயிர்மெய்): consonant + vowel.",
    ta: "மெய்யும் உயிரும் சேர்ந்து உயிர்மெய் ஆவதை அறிதல்.",
    help: "Say the two parts slowly, then faster, until they join: க் (ik)… ஆ (aa)… கா (kaa)!",
  },
  {
    id: "first-letter", icon: "🐘", color: "#cfe6ff", name: "விடுபட்ட எழுத்து", en: "Missing Letter", text: "படத்தைப் பார், முதல் எழுத்தைச் சேர்!",
    seo: "Free Tamil word game for kids. Look at the picture, hear the word and put the missing first letter in its place: 29 first Tamil words with sound.",
    teaches: "First Tamil words, and hearing which letter a word starts with.",
    ta: "முதல் சொற்களை அறிதல்; சொல்லின் முதல் எழுத்தைக் கேட்டுக் கண்டுபிடித்தல்.",
    help: "Say the word together and stretch its beginning: யா…னை. Then look for that letter. Look at the first words page together before you play.",
  },
] as const;
export type GameId = (typeof GAMES)[number]["id"];

export const ARTICLES = [
  { slug: "teach-tamil-letters-at-home", title: "How to teach Tamil letters at home", ta: "வீட்டிலேயே தமிழ் எழுத்து கற்பிப்பது எப்படி?", desc: "A simple order for teaching uyir, mei and uyirmei letters to children aged 3 to 8, in ten minutes a day." },
  { slug: "which-tamil-game-first", title: "Which Tamil game should my child play first?", ta: "எந்த விளையாட்டை முதலில் விளையாடலாம்?", desc: "What each Thamizh Thaenee game teaches, the best order to play them, and how to tell when your child is ready for the next." },
  { slug: "keep-tamil-alive-abroad", title: "Keeping Tamil alive for children abroad", ta: "வெளிநாட்டில் வளரும் குழந்தைக்குத் தமிழ்", desc: "Practical ways to help a child who answers in English to speak, hear and read more Tamil at home." },
] as const;

/** The game after this one; after the last comes the first again. */
export const nextGame = (id: GameId) => GAMES[(GAMES.findIndex((g) => g.id === id) + 1) % GAMES.length]!;

/** What a search engine should know about a game page. */
export function gameSchema(g: (typeof GAMES)[number]) {
  const home = "https://tamil.thamizhthaenee.com/";
  const url = `${home}games/${g.id}/`;
  return [
    { "@type": "LearningResource", name: `${g.name} (${g.en})`, description: g.seo, url, inLanguage: "ta", learningResourceType: "Game", interactivityType: "active", isAccessibleForFree: true, typicalAgeRange: "3-8", teaches: g.teaches, image: `${home}images/og.jpg`, provider: { "@id": "https://thamizhthaenee.com/#org" } },
    { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Thamizh Thaenee", item: home }, { "@type": "ListItem", position: 2, name: `${g.name} (${g.en})`, item: url }] },
  ];
}
