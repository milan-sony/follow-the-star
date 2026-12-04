/**
 * Editable content for every activity. Game logic lives in src/minigames; only the
 * words, answers and items live here (and can be overridden from the admin dashboard).
 */
import type { GameId, HuntDef, QuizQuestion, Riddle } from "./types";

export interface GameMeta {
  id: GameId;
  title: string;
  location: string;
  intro: string;
  objective: string;
  howTo: string;
  reward: string;
}

export const GAME_META: Record<GameId, GameMeta> = {
  basket: {
    id: "basket",
    title: "Prepare the Village Basket",
    location: "The Bakery",
    intro: "The baker has three orders from busy households. Fill each basket with exactly what was asked for.",
    objective: "Complete 3 orders",
    howTo: "Drag items into the basket, or click an item to add it. Click an item in the basket to take it out.",
    reward: "The baker’s thanks — and the smell of fresh bread!",
  },
  "market-hunt": {
    id: "market-hunt",
    title: "Find the Hidden Christmas Objects",
    location: "The Marketplace",
    intro: "Six small treasures are hidden among the market stalls.",
    objective: "Find all 6 objects",
    howTo: "Explore the village (drag to look around) and click each object when you spot it.",
    reward: "Sharp eyes! The merchants cheer.",
  },
  "workshop-hunt": {
    id: "workshop-hunt",
    title: "The Carpenter’s Tools",
    location: "The Workshop",
    intro: "The carpenter has misplaced his tools around the workshop.",
    objective: "Find all 4 tools",
    howTo: "Look around the workshop and click each tool when you find it.",
    reward: "Every tool is back in its place.",
  },
  "nazareth-hunt": {
    id: "nazareth-hunt",
    title: "Signs of Home",
    location: "Nazareth",
    intro: "Three small objects from everyday life are hidden around Mary’s home.",
    objective: "Find all 3 objects",
    howTo: "Look around Nazareth and click each object when you find it.",
    reward: "You have discovered everyday Nazareth.",
  },
  "sheep-hunt": {
    id: "sheep-hunt",
    title: "Find the Sheep",
    location: "The Shepherds’ Field",
    intro: "Five lambs have wandered off among the rocks, bushes and hills.",
    objective: "Find all 5 lambs",
    howTo: "Explore the field and click each lamb you find.",
    reward: "The whole flock is safe again.",
  },
  "stable-hunt": {
    id: "stable-hunt",
    title: "Hidden in the Stable",
    location: "The Nativity Stable",
    intro: "Four small objects are hidden around the stable.",
    objective: "Find all 4 objects",
    howTo: "Look carefully around the stable and click each object when you find it.",
    reward: "You noticed the little details of the Nativity.",
  },
  "missing-star": {
    id: "missing-star",
    title: "Find the Missing Star",
    location: "The Shepherds’ Field",
    intro: "Three star-pictures in the sky each have one star missing. The lost star is hiding somewhere among the others, glowing a little more golden.",
    objective: "Return 3 missing stars",
    howTo: "Find the golden wandering star and drag it to the empty ring — or click the star, then click the ring.",
    reward: "The sky is complete again.",
  },
  riddle: {
    id: "riddle",
    title: "The Shepherd’s Riddle",
    location: "The Shepherds’ Field",
    intro: "The old shepherd loves riddles. Can you solve all three?",
    objective: "Solve 3 riddles",
    howTo: "Read the riddle and choose an answer. You can try again as often as you like.",
    reward: "The shepherd smiles and gives you his wooden whistle.",
  },
  gifts: {
    id: "gifts",
    title: "Arrange the Three Gifts",
    location: "The Nativity Stable",
    intro: "The wise men brought three gifts. Place each gift on the cushion with its name.",
    objective: "Place all 3 gifts",
    howTo: "Drag each gift onto the right cushion — or click a gift, then click a cushion.",
    reward: "A golden glow fills the stable.",
  },
  decode: {
    id: "decode",
    title: "Decode the Angels’ Message",
    location: "The Shepherds’ Field",
    intro: "The angels’ song has been scattered across the sky. Put the words back in order.",
    objective: "Rebuild Luke 2:14",
    howTo: "Click the words in order (or drag them into the line). Click a placed word to send it back.",
    reward: "Glory to God! The sky rings with light.",
  },
  "match-characters": {
    id: "match-characters",
    title: "Match the Characters",
    location: "The Nativity Stable",
    intro: "Who did what in the Christmas story? Match each person to their part.",
    objective: "Match 6 characters",
    howTo: "Click a character, then click the story that belongs to them.",
    reward: "You know everyone in the Nativity!",
  },
  quiz: {
    id: "quiz",
    title: "Christmas Bible Quiz",
    location: "The Village Square",
    intro: "The villagers at the well have eight questions about the first Christmas.",
    objective: "Answer 8 questions",
    howTo: "Choose an answer. You’ll see an explanation after each question — mistakes are part of learning!",
    reward: "The village claps for you.",
  },
  "match-verses": {
    id: "match-verses",
    title: "Match the Verses",
    location: "The Nativity Stable",
    intro: "Each Bible verse belongs to a moment in the story. Match them up.",
    objective: "Match 5 verses",
    howTo: "Click a verse, then click the scene it describes.",
    reward: "You have walked the whole story through Scripture.",
  },
  "inn-question": {
    id: "inn-question",
    title: "The Innkeeper’s Question",
    location: "The Inn",
    intro: "The innkeeper has a question about what Luke tells us.",
    objective: "Answer 1 question",
    howTo: "Choose an answer.",
    reward: "The way to the stable is lit for you.",
  },
  "journey-question": {
    id: "journey-question",
    title: "Before the Journey",
    location: "Nazareth",
    intro: "A quick question before you set off for Bethlehem.",
    objective: "Answer 1 question",
    howTo: "Choose an answer.",
    reward: "The road to Bethlehem opens.",
  },
};

export const QUIZ: QuizQuestion[] = [
  {
    id: "q1",
    question: "Which angel brought the news to Mary?",
    options: ["Michael", "Gabriel", "Raphael", "The angel is not named"],
    answer: 1,
    explanation: "Luke tells us God sent the angel Gabriel to Nazareth.",
    ref: "Luke 1:26",
  },
  {
    id: "q2",
    question: "Why did Mary and Joseph travel to Bethlehem?",
    options: ["To visit family for a festival", "To register in the town of David", "To find work", "To meet the wise men"],
    answer: 1,
    explanation: "A decree required everyone to be enrolled, and Joseph was of the house and family of David.",
    ref: "Luke 2:1–5",
  },
  {
    id: "q3",
    question: "Where did Mary lay the newborn Jesus?",
    options: ["In a cradle", "In a feeding trough (manger)", "In a basket", "In the inn’s best bed"],
    answer: 1,
    explanation: "She wrapped him in bands of cloth and laid him in a feeding trough, because there was no room in the inn.",
    ref: "Luke 2:7",
  },
  {
    id: "q4",
    question: "Who were the first people told about Jesus’ birth by the angels?",
    options: ["Kings in their palaces", "Priests in the temple", "Shepherds in the fields", "The innkeeper"],
    answer: 2,
    explanation: "An angel appeared to shepherds keeping watch over their flock by night.",
    ref: "Luke 2:8–11",
  },
  {
    id: "q5",
    question: "What sign did the angel give the shepherds?",
    options: ["A rainbow", "A baby wrapped in strips of cloth, lying in a feeding trough", "A burning bush", "A dove"],
    answer: 1,
    explanation: "The sign was a baby wrapped in strips of cloth, lying in a feeding trough.",
    ref: "Luke 2:12",
  },
  {
    id: "q6",
    question: "What guided the wise men?",
    options: ["A map", "A star", "A shepherd", "A dream about a river"],
    answer: 1,
    explanation: "They saw his star in the east and it went before them until it stopped over where the child was.",
    ref: "Matthew 2:2, 9",
  },
  {
    id: "q7",
    question: "Which gifts did the wise men bring?",
    options: ["Bread, wine and oil", "Gold, frankincense and myrrh", "Silver, silk and spices", "Lambs, doves and figs"],
    answer: 1,
    explanation: "They opened their treasures and offered gold, frankincense and myrrh.",
    ref: "Matthew 2:11",
  },
  {
    id: "q8",
    question: "The name “Immanuel” means…",
    options: ["Prince of Peace", "God with us", "Son of David", "Light of the world"],
    answer: 1,
    explanation: "Matthew explains that Immanuel means “God with us”.",
    ref: "Matthew 1:23",
  },
];

export const INN_QUESTION: QuizQuestion[] = [
  {
    id: "inn1",
    question: "Why did Mary lay her baby in a feeding trough?",
    options: ["It was the warmest place", "There was no room for them in the inn", "The shepherds asked her to", "It was a Bethlehem custom"],
    answer: 1,
    explanation: "Luke says she laid him in a feeding trough “because there was no room for them in the inn.”",
    ref: "Luke 2:7",
  },
];

export const JOURNEY_QUESTION: QuizQuestion[] = [
  {
    id: "j1",
    question: "Which town were Mary and Joseph travelling to?",
    options: ["Jerusalem", "Nazareth", "Bethlehem, the city of David", "Jericho"],
    answer: 2,
    explanation: "Joseph went up from Nazareth to Judea, to the city of David, which is called Bethlehem.",
    ref: "Luke 2:4",
  },
];

export const RIDDLES: Riddle[] = [
  {
    id: "r1",
    riddle: "I was a bed for animals’ supper, but one holy night I held a King. What am I?",
    options: ["A cradle", "A feeding trough (manger)", "A saddle", "A basket"],
    answer: 1,
    explanation: "Mary laid Jesus in a feeding trough — usually where animals eat.",
  },
  {
    id: "r2",
    riddle: "We kept our watch in the dark and cold; we heard the news before the town was told. Who are we?",
    options: ["The wise men", "The innkeepers", "The shepherds", "The Roman soldiers"],
    answer: 2,
    explanation: "The shepherds were the first to hear the angels’ good news.",
  },
  {
    id: "r3",
    riddle: "I travelled far without feet, I led wise men without a voice, and I stopped above a child. What am I?",
    options: ["A camel", "A river", "The star", "A lantern"],
    answer: 2,
    explanation: "The star went before the wise men until it stopped over the place where the child was.",
  },
];

/** Luke 2:14 (WEB) split into tiles. Must match scripture.ts exactly when joined. */
export const DECODE_WORDS = ["Glory", "to", "God", "in", "the", "highest,", "on", "earth", "peace,", "good", "will", "toward", "men."];

export const CHARACTER_MATCHES = [
  { id: "mary", name: "Mary", story: "Said yes to God’s message and treasured everything in her heart" },
  { id: "joseph", name: "Joseph", story: "Obeyed an angel in a dream and named the child Jesus" },
  { id: "gabriel", name: "Gabriel", story: "Brought God’s message to Mary in Nazareth" },
  { id: "shepherds", name: "The Shepherds", story: "Hurried from the fields and told everyone what they had seen" },
  { id: "magi", name: "The Wise Men", story: "Followed a star from the east and offered treasures" },
  { id: "jesus", name: "Jesus", story: "Born in Bethlehem and laid in a feeding trough — Immanuel, God with us" },
];

export const VERSE_MATCHES = [
  { id: "annunciation", scene: "The Annunciation in Nazareth", verse: "luke-1-30-31" },
  { id: "journey", scene: "The journey to Bethlehem", verse: "luke-2-4-5" },
  { id: "birth", scene: "The birth in Bethlehem", verse: "luke-2-6-7" },
  { id: "field", scene: "Angels appear to the shepherds", verse: "luke-2-10-11" },
  { id: "magi", scene: "The wise men follow the star", verse: "matthew-2-9-10" },
] as const;

export const GIFTS = [
  {
    id: "gold",
    name: "Gold",
    meaning: "A precious metal fit for a king. Christians have long seen it as honouring Jesus as King.",
  },
  {
    id: "frankincense",
    name: "Frankincense",
    meaning: "A fragrant resin burned in worship. It is often understood as honouring Jesus as God.",
  },
  {
    id: "myrrh",
    name: "Myrrh",
    meaning: "A perfumed resin also used in burial. Many see it as pointing ahead to Jesus’ suffering and death.",
  },
] as const;

export const BASKET_ITEMS = [
  { id: "bread", label: "Loaf of bread" },
  { id: "figs", label: "Figs" },
  { id: "olives", label: "Olives" },
  { id: "cheese", label: "Goat’s cheese" },
  { id: "honey", label: "Jar of honey" },
  { id: "grapes", label: "Grapes" },
] as const;

export type BasketItemId = (typeof BASKET_ITEMS)[number]["id"];

export const BASKET_ORDERS: { customer: string; note: string; want: Partial<Record<BasketItemId, number>> }[] = [
  { customer: "Old Hannah", note: "“Two loaves and some figs, please — my grandchildren are visiting!”", want: { bread: 2, figs: 1 } },
  { customer: "The innkeeper", note: "“Three loaves, olives and cheese for the guests.”", want: { bread: 3, olives: 1, cheese: 1 } },
  { customer: "A travelling family", note: "“One loaf, honey and grapes for the road.”", want: { bread: 1, honey: 1, grapes: 1 } },
];

export const HUNTS: Record<"market-hunt" | "workshop-hunt" | "nazareth-hunt" | "sheep-hunt" | "stable-hunt", HuntDef> = {
  "market-hunt": {
    id: "market-hunt",
    location: "bethlehem",
    title: "Hidden in the Market",
    intro: GAME_META["market-hunt"].intro,
    reward: GAME_META["market-hunt"].reward,
    items: [
      { id: "scroll", label: "A scroll", hint: "Near the cloth merchant’s stall." },
      { id: "dove", label: "A white dove", hint: "Perched up high on a rooftop near the market." },
      { id: "lamp", label: "A clay oil lamp", hint: "Glowing on a ledge by the spice sacks." },
      { id: "coin", label: "A silver coin", hint: "Dropped on the street near the well." },
      { id: "toy", label: "A wooden toy donkey", hint: "Left by a child beside the pottery stall." },
      { id: "star", label: "A small golden star", hint: "Hanging by the bakery’s awning." },
    ],
  },
  "workshop-hunt": {
    id: "workshop-hunt",
    location: "bethlehem",
    title: "The Carpenter’s Tools",
    intro: GAME_META["workshop-hunt"].intro,
    reward: GAME_META["workshop-hunt"].reward,
    items: [
      { id: "hammer", label: "Hammer", hint: "Leaning against the workbench." },
      { id: "saw", label: "Saw", hint: "Beside the woodpile." },
      { id: "chisel", label: "Chisel", hint: "On the roof of the workshop shed." },
      { id: "plane", label: "Hand plane", hint: "Near the ladder." },
    ],
  },
  "nazareth-hunt": {
    id: "nazareth-hunt",
    location: "nazareth",
    title: "Signs of Home",
    intro: GAME_META["nazareth-hunt"].intro,
    reward: GAME_META["nazareth-hunt"].reward,
    items: [
      { id: "jar", label: "A water jar", hint: "Near the spring." },
      { id: "spindle", label: "A spindle for spinning wool", hint: "On the courtyard wall." },
      { id: "loaf", label: "A round loaf of bread", hint: "Under the olive tree." },
    ],
  },
  "sheep-hunt": {
    id: "sheep-hunt",
    location: "shepherds",
    title: "Find the Sheep",
    intro: GAME_META["sheep-hunt"].intro,
    reward: GAME_META["sheep-hunt"].reward,
    items: [
      { id: "lamb1", label: "Lamb by the big rocks", hint: "Behind the large rocks on the left." },
      { id: "lamb2", label: "Lamb under the olive tree", hint: "Resting under an olive tree." },
      { id: "lamb3", label: "Lamb on the far hill", hint: "Up on the hill toward Bethlehem." },
      { id: "lamb4", label: "Lamb by the bushes", hint: "Peeking out from bushes near the path." },
      { id: "lamb5", label: "Lamb near the fence", hint: "By the sheepfold fence." },
    ],
  },
  "stable-hunt": {
    id: "stable-hunt",
    location: "stable",
    title: "Hidden in the Stable",
    intro: GAME_META["stable-hunt"].intro,
    reward: GAME_META["stable-hunt"].reward,
    items: [
      { id: "lantern", label: "A lantern", hint: "Hanging from the stable beam." },
      { id: "dove", label: "A dove", hint: "On the rocks above the cave." },
      { id: "bell", label: "A shepherd’s bell", hint: "In the straw near the shepherds." },
      { id: "bucket", label: "A wooden water bucket", hint: "By the donkey." },
    ],
  },
};
