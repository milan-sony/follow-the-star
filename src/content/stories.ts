/**
 * Story panels. `narration` is original explanatory text written for this experience;
 * `scripture` refers to verified World English Bible quotations in scripture.ts;
 * `tradition` holds customs and historical notes that are not stated in the Bible.
 * Editors: keep narration short (2–3 short paragraphs). See CONTENT_GUIDE.md.
 */
import type { LocationMeta, Story } from "./types";

export const LOCATIONS: LocationMeta[] = [
  { id: "nazareth", name: "Nazareth", subtitle: "The Beginning of the Story", order: 1, milestone: "Nazareth discovered" },
  { id: "bethlehem", name: "Bethlehem", subtitle: "The Living Village", order: 2, milestone: "Bethlehem explored" },
  { id: "shepherds", name: "The Shepherds’ Field", subtitle: "The Good News", order: 3, milestone: "Shepherds’ field visited" },
  { id: "stable", name: "The Nativity Stable", subtitle: "The Heart of Christmas", order: 4, milestone: "Nativity stable discovered" },
  { id: "crib", name: "The Community of Light", subtitle: "The Wishing Crib", order: 5, milestone: "Christmas wish shared" },
];

export const STORIES: Story[] = [
  /* ---------------- Nazareth ---------------- */
  {
    id: "nz-marys-house",
    location: "nazareth",
    kicker: "Nazareth · Mary’s House",
    title: "Mary of Nazareth",
    narration: [
      "In Nazareth, a small village in the hills of Galilee, lived a young woman named Mary. She was engaged to marry Joseph, a descendant of King David.",
      "Her days were probably full of ordinary things: fetching water, baking bread and caring for her family. But God was about to invite her into the most extraordinary story of all.",
    ],
    scripture: ["luke-1-26-27"],
  },
  {
    id: "nz-annunciation",
    location: "nazareth",
    kicker: "Nazareth · The Annunciation",
    title: "The Angel’s Message",
    narration: [
      "One day the angel Gabriel came to Mary with astonishing news. She would have a son, and she was to name him Jesus.",
      "Mary was deeply troubled and asked how this could be. Yet she answered with trust. Christians call this moment the Annunciation, a word that simply means announcement.",
    ],
    scripture: ["luke-1-28", "luke-1-30-31", "luke-1-38"],
  },
  {
    id: "nz-joseph",
    location: "nazareth",
    kicker: "Nazareth · Joseph",
    title: "Joseph’s Dream",
    narration: [
      "Joseph was a righteous man. When he learned that Mary was expecting a child, an angel came to him in a dream and told him not to be afraid to take her as his wife.",
      "Joseph obeyed. He took Mary home as his wife, ready to protect and care for her and the child.",
    ],
    scripture: ["matthew-1-20-21", "matthew-1-24"],
  },
  {
    id: "nz-well",
    location: "nazareth",
    kicker: "Nazareth · The Spring",
    title: "Water for the Village",
    narration: [
      "Every village needed water. Women and children carried clay jars to the spring and back, often more than once a day, sharing news along the way.",
    ],
    tradition:
      "Tradition: a spring in Nazareth has long been known as “Mary’s Well”. The Bible does not mention it, but it reminds visitors of the everyday life Mary would have known.",
  },
  {
    id: "nz-path",
    location: "nazareth",
    kicker: "Nazareth · The Road South",
    title: "The Journey Begins",
    narration: [
      "The Roman emperor, Caesar Augustus, ordered a registration of the people. Because Joseph belonged to the family of David, he travelled with Mary to David’s town, Bethlehem in Judea.",
      "It was a journey of several days over hills and valleys, and Mary was expecting her baby.",
    ],
    scripture: ["luke-2-1", "luke-2-4-5"],
    tradition: "Tradition often shows Mary riding a donkey, but the Bible does not say how they travelled.",
    game: { id: "journey-question", cta: "Answer and continue to Bethlehem" },
  },
  {
    id: "nz-hunt",
    location: "nazareth",
    kicker: "Nazareth · Discovery",
    title: "Signs of Home",
    narration: ["Look closely around Mary’s home. Can you find three small things from everyday life in Nazareth?"],
    game: { id: "nazareth-hunt", cta: "Start the search" },
  },

  /* ---------------- Bethlehem ---------------- */
  {
    id: "bt-gate",
    location: "bethlehem",
    kicker: "Bethlehem · City of David",
    title: "Welcome to Bethlehem",
    narration: [
      "Bethlehem was a small town in the hills south of Jerusalem, the hometown of King David. Because of the registration, its streets were crowded with travellers.",
      "Centuries earlier, the prophet Micah had spoken of a ruler who would come from this little town.",
    ],
    scripture: ["micah-5-2"],
  },
  {
    id: "bt-market",
    location: "bethlehem",
    kicker: "Bethlehem · The Marketplace",
    title: "The Busy Market",
    narration: [
      "Merchants call out over baskets of figs and olives, jars of oil, rolls of dyed cloth and sacks of spices. With so many visitors in town, the market is busier than ever.",
      "A few treasures are hidden among the stalls. Can you find them?",
    ],
    game: { id: "market-hunt", cta: "Find the hidden objects" },
  },
  {
    id: "bt-bakery",
    location: "bethlehem",
    kicker: "Bethlehem · The Bakery",
    title: "The House of Bread",
    narration: [
      "In Hebrew, the name Bethlehem means “house of bread”. Here the baker starts work before dawn, shaping dough and baking flat loaves in a domed clay oven.",
      "With the town so full of guests, the baker needs help filling the village baskets.",
    ],
    tradition: "Later in the Gospels, Jesus calls himself “the bread of life”. Many Christians connect these words with Bethlehem’s name.",
    game: { id: "basket", cta: "Prepare the village basket" },
  },
  {
    id: "bt-workshop",
    location: "bethlehem",
    kicker: "Bethlehem · The Workshop",
    title: "The Carpenter’s Craft",
    narration: [
      "A village carpenter made doors, tables, ploughs, roof beams and yokes for oxen, using simple tools and great patience.",
      "Joseph was a craftsman too, and the Gospels later call Jesus “the carpenter’s son”. Jesus grew up in a family that lived by ordinary, honest work.",
    ],
    game: { id: "workshop-hunt", cta: "Find the carpenter’s tools" },
  },
  {
    id: "bt-inn",
    location: "bethlehem",
    kicker: "Bethlehem · The Inn",
    title: "No Room",
    narration: [
      "When Mary and Joseph arrived, the town was full. Luke simply tells us that there was no room for them in the inn, so Mary laid her newborn son in a feeding trough.",
    ],
    scripture: ["luke-2-6-7"],
    tradition:
      "Luke does not mention an innkeeper, and the Greek word for “inn” can also mean a guest room in a family home. Nativity plays often add a kind innkeeper to the story.",
    game: { id: "inn-question", cta: "Answer the innkeeper’s question" },
  },
  {
    id: "bt-square",
    location: "bethlehem",
    kicker: "Bethlehem · The Village Square",
    title: "News at the Well",
    narration: [
      "The well is the heart of the village. Neighbours meet, children play, travellers water their animals, and everyone shares the latest news.",
      "How well do you know the Christmas story? Try the villagers’ quiz.",
    ],
    game: { id: "quiz", cta: "Play the Christmas Bible Quiz" },
  },
  {
    id: "bt-villagers",
    location: "bethlehem",
    kicker: "Bethlehem · Villagers",
    title: "A Crowded Town",
    narration: [
      "Families from many places have come back to Bethlehem to be registered. Relatives squeeze into small houses, and every spare corner is taken.",
      "Somewhere in these crowded streets, the greatest news in history is quietly about to unfold.",
    ],
  },

  /* ---------------- Shepherds' Field ---------------- */
  {
    id: "sh-shepherds",
    location: "shepherds",
    kicker: "The Field · Shepherds",
    title: "Keeping Watch by Night",
    narration: [
      "In the fields near Bethlehem, shepherds were living out in the open, keeping watch over their flock through the night. They were ordinary working people, yet they were the first to hear the news.",
      "The old shepherd by the fire has a riddle for you.",
    ],
    scripture: ["luke-2-8-9"],
    game: { id: "riddle", cta: "Hear the Shepherd’s Riddle" },
  },
  {
    id: "sh-angels",
    location: "shepherds",
    kicker: "The Field · The Angels",
    title: "Good News of Great Joy",
    narration: [
      "An angel of the Lord appeared, and the glory of the Lord shone around the shepherds. The angel told them not to be afraid, because a Saviour had been born. Then a great company of angels appeared, praising God.",
    ],
    scripture: ["luke-2-10-11", "luke-2-12", "luke-2-13-14"],
    game: { id: "decode", cta: "Decode the Angels’ Message" },
  },
  {
    id: "sh-sky",
    location: "shepherds",
    kicker: "The Field · The Night Sky",
    title: "Light in the Darkness",
    narration: [
      "Far from the lamps of the town, the sky over the fields is deep and full of stars. Long before, the prophet Isaiah had promised that people walking in darkness would see a great light.",
      "Tonight, some stars have wandered from their places. Can you find them?",
    ],
    scripture: ["isaiah-9-2"],
    game: { id: "missing-star", cta: "Find the Missing Star" },
  },
  {
    id: "sh-flock",
    location: "shepherds",
    kicker: "The Field · The Flock",
    title: "Gather the Flock",
    narration: [
      "A good shepherd knows every one of his sheep. In all the excitement of the angels’ visit, a few lambs have wandered off among the rocks and bushes.",
    ],
    game: { id: "sheep-hunt", cta: "Find the sheep" },
  },
  {
    id: "sh-path",
    location: "shepherds",
    kicker: "The Field · The Path",
    title: "Let’s Go to Bethlehem",
    narration: ["The shepherds did not wait. They hurried off to Bethlehem to see what the Lord had told them about."],
    scripture: ["luke-2-15-16"],
  },

  /* ---------------- Nativity stable ---------------- */
  {
    id: "st-jesus",
    location: "stable",
    kicker: "The Nativity · The Manger",
    title: "Jesus, Born for Us",
    narration: [
      "Here, in the humblest of places, lies the child at the heart of Christmas. The Son of God came not to a palace but to a feeding trough, wrapped in cloth by his mother.",
      "Christians believe that in Jesus, God came to live among us. He is Immanuel, which means “God with us”.",
    ],
    scripture: ["luke-2-6-7", "matthew-1-23", "isaiah-9-6", "john-1-14"],
  },
  {
    id: "st-mary",
    location: "stable",
    kicker: "The Nativity · Mary",
    title: "Mary, the Mother of Jesus",
    narration: [
      "Mary had travelled a long way and given birth far from home. Now, as visitors came and went, she treasured everything that happened and thought about it deeply in her heart.",
    ],
    scripture: ["luke-2-19"],
    game: { id: "match-characters", cta: "Match the characters to their stories" },
  },
  {
    id: "st-joseph",
    location: "stable",
    kicker: "The Nativity · Joseph",
    title: "Joseph, the Faithful Protector",
    narration: [
      "Joseph trusted God’s message. He made the long journey with Mary and cared for her and the baby. He named the child Jesus, just as the angel had said.",
    ],
    scripture: ["matthew-1-24", "luke-2-4-5"],
  },
  {
    id: "st-angels",
    location: "stable",
    kicker: "The Nativity · Angels",
    title: "Messengers of Joy",
    narration: [
      "Angels carry God’s messages all through the Christmas story. Gabriel visited Mary, an angel spoke to Joseph in a dream, and a heavenly host filled the shepherds’ sky with praise.",
    ],
    scripture: ["luke-2-13-14"],
  },
  {
    id: "st-shepherds",
    location: "stable",
    kicker: "The Nativity · Shepherds",
    title: "The First Visitors",
    narration: [
      "The shepherds found Mary and Joseph, and the baby lying in the feeding trough, just as they had been told. They spread the news of what they had heard, then went back praising God.",
    ],
    scripture: ["luke-2-15-16", "luke-2-17-18", "luke-2-20"],
  },
  {
    id: "st-magi",
    location: "stable",
    kicker: "The Nativity · The Wise Men",
    title: "Wise Men from the East",
    narration: [
      "Wise men from the east followed a star to find the newborn king. When they found the child with Mary his mother, they bowed down and worshipped him. Then they opened their treasures and offered him gifts of gold, frankincense and myrrh.",
    ],
    scripture: ["matthew-2-1-2", "matthew-2-11"],
    tradition:
      "Matthew does not say how many wise men there were. We often picture three because there were three gifts. He also says they found the child in a house, so their visit may have come some time after the birth. Nativity scenes traditionally show everyone together.",
    game: { id: "gifts", cta: "Arrange the Three Gifts" },
  },
  {
    id: "st-star",
    location: "stable",
    kicker: "The Nativity · The Star",
    title: "The Star of Bethlehem",
    narration: [
      "The wise men saw a star and followed it until it stopped over the place where the child was. They were filled with great joy.",
      "Ever since, the star has been a sign of God guiding people to Jesus. That is why we follow the star tonight.",
    ],
    scripture: ["matthew-2-9-10"],
    game: { id: "match-verses", cta: "Match Bible verses to the scenes" },
  },
  {
    id: "st-animals",
    location: "stable",
    kicker: "The Nativity · The Animals",
    title: "The Ox and the Donkey",
    narration: [
      "A feeding trough suggests that animals were nearby. For centuries, Nativity scenes have shown an ox and a donkey keeping the baby warm.",
      "Look carefully around the stable. Some small things are waiting to be discovered.",
    ],
    tradition:
      "Tradition: the ox and the donkey are not mentioned in the Gospels. They appeared in Nativity art very early, inspired by Isaiah 1:3, which speaks of an ox and a donkey.",
    game: { id: "stable-hunt", cta: "Discover hidden objects in the stable" },
  },

  /* ---------------- Community of Light ---------------- */
  {
    id: "cr-light",
    location: "crib",
    kicker: "The Community of Light",
    title: "Add Your Light",
    narration: [
      "Every star in this sky is a Christmas wish, prayer or blessing shared by a visitor. Choose a star to read it, then add your own light to the sky above the stable.",
    ],
    scripture: ["john-1-5"],
  },
];

export const STORY_BY_ID: Record<string, Story> = Object.fromEntries(STORIES.map((s) => [s.id, s]));
