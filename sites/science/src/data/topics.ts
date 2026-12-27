import type { Topic } from "@thaenee/play/subject.ts";
const T = (t: string) => `<circle cx="50" cy="50" r="46" fill="#fff"/><text x="50" y="68" text-anchor="middle" font-size="50">${t}</text>`;
/** The first ideas of science, from what a child sees every day to what lies behind it. */
export const TOPICS: Topic[] = [
  { id: "living", name: "Living Things", text: "What is alive, and what is not", colour: "#1f7a4d", icon: T("🐾"),
    can: ["tell living things from things that are not alive", "say what living things need", "explain that plants are alive too"],
    ideas: [["Four signs of life", "Living things need food and water, they grow, they breathe, and they can have babies."], ["Moving is not enough", "A car and a cloud move, but they are not alive. A tree stays in one place, and it is alive."], ["Once alive", "A wooden chair was once part of a tree. The tree was alive. The chair is not."]] },
  { id: "plants", name: "Plants", text: "Roots, stem, leaves and flowers", colour: "#4d7a12", icon: T("🌱"),
    can: ["name the parts of a plant", "say what each part does", "tell how a seed grows into a plant"],
    ideas: [["Each part has a job", "Roots drink water, the stem carries it up, leaves make food, and flowers make seeds."], ["What plants need", "Plants need water, air and light. Green leaves use them to make food."], ["We eat plants", "A carrot is a root, spinach is leaves, and an apple is a fruit with seeds inside."]] },
  { id: "animals", name: "Animals", text: "How animals grow, and what covers them", colour: "#b3470f", icon: T("🦋"),
    can: ["put the life of a butterfly, a frog and a hen in order", "say what covers an animal's body", "say how the cover helps it"],
    ideas: [["Some babies look different", "A caterpillar does not look like a butterfly, and a tadpole does not look like a frog."], ["Some look the same", "A kitten looks like a small cat, and a baby turtle looks like a small turtle."], ["Fur, feathers, scales", "Fur keeps animals warm. Feathers help birds to fly. Scales and shells protect the body."]] },
  { id: "body", name: "My Body", text: "Five senses, and where food goes", colour: "#b8326a", icon: T("🖐️"),
    can: ["name the five senses", "say which part of the body we use for each sense", "tell where our food goes"],
    ideas: [["Five senses", "We see with our eyes, hear with our ears, smell with our nose, taste with our tongue, and feel with our skin."], ["Food gives energy", "Your body turns food into what it needs to run, think and grow."], ["Chew well", "Small bits are easier for your stomach. Take your time when you eat."]] },
  { id: "sky", name: "Sky and Weather", text: "Rain, day and night", colour: "#2a63b0", icon: T("⛅"),
    can: ["tell where rain comes from", "explain why there is day and night", "say what the sun does for us"],
    ideas: [["Water goes round", "Water goes up from the sea, makes clouds, falls as rain and runs back to the sea. This is called the water cycle."], ["The Earth turns", "One full turn takes 24 hours. When it is day for us, it is night on the other side of the Earth."], ["Take care of your eyes", "The sun gives us light and warmth. Never look straight at it, not even with sunglasses."]] },
  { id: "things", name: "Ice, Water and Magnets", text: "What things are made of, and what they do", colour: "#6a45a8", icon: T("🧲"),
    can: ["tell a solid, a liquid and a gas apart", "say how ice, water and vapour change into each other", "find out what floats and what sinks", "find out what a magnet pulls"],
    ideas: [["Solid, liquid, gas", "A solid keeps its shape. A liquid flows. A gas spreads out and fills all the space it has."], ["Big things can float", "A big log floats, and a small coin sinks. What matters is how heavy a thing is for its size."], ["Not every metal", "A magnet pulls iron and most kinds of steel. It does not pull gold or silver."]] },
];
