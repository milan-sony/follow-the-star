// World English Bible (WEB) — public domain. Verified against https://ebible.org/eng-web/ (LUK01, LUK02, MAT01, MAT02, MIC05, ISA09, JHN01 .htm; ebible.org/web/<BOOK><CH>.htm now returns 404) and cross-checked with https://www.biblegateway.com/passage/?version=WEB on 2026-12-04.
export type ScriptureKey =
  | 'luke-1-26-27'
  | 'luke-1-28'
  | 'luke-1-30-31'
  | 'luke-1-32-33'
  | 'luke-1-35'
  | 'luke-1-38'
  | 'matthew-1-20-21'
  | 'matthew-1-23'
  | 'matthew-1-24'
  | 'luke-2-1'
  | 'luke-2-4-5'
  | 'luke-2-6-7'
  | 'luke-2-8-9'
  | 'luke-2-10-11'
  | 'luke-2-12'
  | 'luke-2-13-14'
  | 'luke-2-14'
  | 'luke-2-15-16'
  | 'luke-2-17-18'
  | 'luke-2-19'
  | 'luke-2-20'
  | 'matthew-2-1-2'
  | 'matthew-2-9-10'
  | 'matthew-2-11'
  | 'micah-5-2'
  | 'isaiah-9-6'
  | 'isaiah-9-2'
  | 'john-1-5'
  | 'john-1-14';
export interface Scripture { ref: string; text: string; translation: 'WEB'; }
export const SCRIPTURE: Record<ScriptureKey, Scripture> = {
  'luke-1-26-27': { ref: 'Luke 1:26–27', text: "Now in the sixth month, the angel Gabriel was sent from God to a city of Galilee named Nazareth, to a virgin pledged to be married to a man whose name was Joseph, of David's house. The virgin's name was Mary.", translation: 'WEB' },
  'luke-1-28': { ref: 'Luke 1:28', text: "Having come in, the angel said to her, \"Rejoice, you highly favored one! The Lord is with you. Blessed are you among women!\"", translation: 'WEB' },
  'luke-1-30-31': { ref: 'Luke 1:30–31', text: "The angel said to her, \"Don't be afraid, Mary, for you have found favor with God. Behold, you will conceive in your womb and give birth to a son, and shall name him 'Jesus.'", translation: 'WEB' },
  'luke-1-32-33': { ref: 'Luke 1:32–33', text: "He will be great and will be called the Son of the Most High. The Lord God will give him the throne of his father David, and he will reign over the house of Jacob forever. There will be no end to his Kingdom.\"", translation: 'WEB' },
  'luke-1-35': { ref: 'Luke 1:35', text: "The angel answered her, \"The Holy Spirit will come on you, and the power of the Most High will overshadow you. Therefore also the holy one who is born from you will be called the Son of God.", translation: 'WEB' },
  'luke-1-38': { ref: 'Luke 1:38', text: "Mary said, \"Behold, the servant of the Lord; let it be done to me according to your word.\" Then the angel departed from her.", translation: 'WEB' },
  'matthew-1-20-21': { ref: 'Matthew 1:20–21', text: "But when he thought about these things, behold, an angel of the Lord appeared to him in a dream, saying, \"Joseph, son of David, don't be afraid to take to yourself Mary as your wife, for that which is conceived in her is of the Holy Spirit. She shall give birth to a son. You shall name him Jesus, for it is he who shall save his people from their sins.\"", translation: 'WEB' },
  'matthew-1-23': { ref: 'Matthew 1:23', text: "\"Behold, the virgin shall be with child, and shall give birth to a son. They shall call his name Immanuel,\" which is, being interpreted, \"God with us.\"", translation: 'WEB' },
  'matthew-1-24': { ref: 'Matthew 1:24', text: "Joseph arose from his sleep, and did as the angel of the Lord commanded him, and took his wife to himself;", translation: 'WEB' },
  'luke-2-1': { ref: 'Luke 2:1', text: "Now in those days, a decree went out from Caesar Augustus that all the world should be enrolled.", translation: 'WEB' },
  'luke-2-4-5': { ref: 'Luke 2:4–5', text: "Joseph also went up from Galilee, out of the city of Nazareth, into Judea, to David's city, which is called Bethlehem, because he was of the house and family of David, to enroll himself with Mary, who was pledged to be married to him as wife, being pregnant.", translation: 'WEB' },
  'luke-2-6-7': { ref: 'Luke 2:6–7', text: "While they were there, the day had come for her to give birth. She gave birth to her firstborn son. She wrapped him in bands of cloth and laid him in a feeding trough, because there was no room for them in the inn.", translation: 'WEB' },
  'luke-2-8-9': { ref: 'Luke 2:8–9', text: "There were shepherds in the same country staying in the field, and keeping watch by night over their flock. Behold, an angel of the Lord stood by them, and the glory of the Lord shone around them, and they were terrified.", translation: 'WEB' },
  'luke-2-10-11': { ref: 'Luke 2:10–11', text: "The angel said to them, \"Don't be afraid, for behold, I bring you good news of great joy which will be to all the people. For there is born to you today, in David's city, a Savior, who is Christ the Lord.", translation: 'WEB' },
  'luke-2-12': { ref: 'Luke 2:12', text: "This is the sign to you: you will find a baby wrapped in strips of cloth, lying in a feeding trough.\"", translation: 'WEB' },
  'luke-2-13-14': { ref: 'Luke 2:13–14', text: "Suddenly, there was with the angel a multitude of the heavenly army praising God and saying, \"Glory to God in the highest, on earth peace, good will toward men.\"", translation: 'WEB' },
  'luke-2-14': { ref: 'Luke 2:14', text: "\"Glory to God in the highest, on earth peace, good will toward men.\"", translation: 'WEB' },
  'luke-2-15-16': { ref: 'Luke 2:15–16', text: "When the angels went away from them into the sky, the shepherds said to one another, \"Let's go to Bethlehem, now, and see this thing that has happened, which the Lord has made known to us.\" They came with haste and found both Mary and Joseph, and the baby was lying in the feeding trough.", translation: 'WEB' },
  'luke-2-17-18': { ref: 'Luke 2:17–18', text: "When they saw it, they publicized widely the saying which was spoken to them about this child. All who heard it wondered at the things which were spoken to them by the shepherds.", translation: 'WEB' },
  'luke-2-19': { ref: 'Luke 2:19', text: "But Mary kept all these sayings, pondering them in her heart.", translation: 'WEB' },
  'luke-2-20': { ref: 'Luke 2:20', text: "The shepherds returned, glorifying and praising God for all the things that they had heard and seen, just as it was told them.", translation: 'WEB' },
  'matthew-2-1-2': { ref: 'Matthew 2:1–2', text: "Now when Jesus was born in Bethlehem of Judea in the days of King Herod, behold, wise men from the east came to Jerusalem, saying, \"Where is he who is born King of the Jews? For we saw his star in the east, and have come to worship him.\"", translation: 'WEB' },
  'matthew-2-9-10': { ref: 'Matthew 2:9–10', text: "They, having heard the king, went their way; and behold, the star, which they saw in the east, went before them until it came and stood over where the young child was. When they saw the star, they rejoiced with exceedingly great joy.", translation: 'WEB' },
  'matthew-2-11': { ref: 'Matthew 2:11', text: "They came into the house and saw the young child with Mary, his mother, and they fell down and worshiped him. Opening their treasures, they offered to him gifts: gold, frankincense, and myrrh.", translation: 'WEB' },
  'micah-5-2': { ref: 'Micah 5:2', text: "But you, Bethlehem Ephrathah, being small among the clans of Judah, out of you one will come out to me who is to be ruler in Israel; whose goings out are from of old, from ancient times.", translation: 'WEB' },
  'isaiah-9-6': { ref: 'Isaiah 9:6', text: "For a child is born to us. A son is given to us; and the government will be on his shoulders. His name will be called Wonderful Counselor, Mighty God, Everlasting Father, Prince of Peace.", translation: 'WEB' },
  'isaiah-9-2': { ref: 'Isaiah 9:2', text: "The people who walked in darkness have seen a great light. The light has shined on those who lived in the land of the shadow of death.", translation: 'WEB' },
  'john-1-5': { ref: 'John 1:5', text: "The light shines in the darkness, and the darkness hasn't overcome it.", translation: 'WEB' },
  'john-1-14': { ref: 'John 1:14', text: "The Word became flesh and lived among us. We saw his glory, such glory as of the only born Son of the Father, full of grace and truth.", translation: 'WEB' },
};
