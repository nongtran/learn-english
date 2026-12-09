import { DisplayLanguage } from '@/types/learning';

/**
 * Helper to pick localized text cleanly inline: tr(lang, 'Tiếng Việt', 'English')
 */
export function tr<T>(lang: DisplayLanguage | undefined, vi: T, en: T): T {
  return lang === 'en' ? en : vi;
}

/**
 * English translations for Daily Quests by ID (so existing localStorage quests switch instantly!)
 */
export const QUEST_TITLES_EN: Record<string, string> = {
  'quest-stage': 'Complete any 1 Journey stage',
  'quest-xp': 'Earn 100 XP today',
  'quest-srs': 'Review 3 SRS vocabulary cards',
};

/**
 * English translations for Badge descriptions by ID
 */
export const BADGE_DESC_EN: Record<string, string> = {
  'first-step': 'Complete your very first stage on the Journey Map',
  'placement-pro': 'Complete the 2-minute CEFR Placement Test',
  'vocab-collector': 'Collect 10+ words in your SRS Review Deck',
  'boss-slayer': 'Defeat at least 1 Journey Boss Challenge',
  'bbc-reader': 'Complete an interactive BBC/VOA/TED reading article',
  'wordshake-ninja': 'Score 100+ points in Wordshake Blitz',
  'comedy-detective': 'Score 80+ points in Idiom Detective without falling for literal traps',
  'bomb-squad': 'Defuse 5+ vocabulary bombs in Word Bomb Defusal',
  'xp-500': 'Reach 500 total accumulated XP',
};

/**
 * English metadata overrides for Journeys so switching to English gives full English Immersion!
 */
export const JOURNEY_EN_META: Record<
  string,
  { subtitle: string; description: string; storySetting: string }
> = {
  'journey-london': {
    subtitle: 'Morning routines, ordering coffee & polite British small talk',
    description:
      'Start your morning in London: queue at a Paddington café, navigate the Underground commute, and master polite British expressions.',
    storySetting: '7:45 AM — Paddington Station, London. Light drizzle outside and the aroma of fresh espresso...',
  },
  'journey-workplace': {
    subtitle: 'Team meetings, professional emails & office phrasal verbs',
    description:
      'Master international office English: prioritise tasks, send crisp follow-up emails, lead stand-up meetings, and meet tight deadlines.',
    storySetting: '9:30 AM — Canary Wharf Tech Hub. Your weekly sprint stand-up is about to begin!',
  },
  'journey-travel': {
    subtitle: 'Airports, customs declarations, itineraries & travel curveballs',
    description:
      'Travel the world with confidence! Catch gate announcements, clear customs smoothly, manage layovers, and beat jet lag.',
    storySetting: 'Terminal 5, Heathrow Airport — Your connecting flight gate just changed!',
  },
  'journey-tech': {
    subtitle: 'Artificial intelligence, breakthroughs & digital ethics',
    description:
      'Inspired by BBC 6 Minute English! Discuss technological breakthroughs, double-edged innovations, and sharp B2 arguments.',
    storySetting: 'BBC Podcast Studio, London — You are today’s guest debating the future of AI!',
  },
  'journey-idioms': {
    subtitle: 'Vivid native idioms & natural everyday expressions',
    description:
      'Go beyond textbook English! Master the colourful idioms native speakers actually use in conversations, films, and workplaces.',
    storySetting: 'Friday evening at a historic Soho pub in London — Lively banter is underway!',
  },
  'journey-global': {
    subtitle: 'International journalism, climate action & C1 discourse',
    description:
      'Conquer C1 fluency: analyse global headlines, articulate climate solutions with academic precision, and handle live media interviews.',
    storySetting: 'International Newsroom — The Global Climate Summit broadcast goes live in 3... 2... 1!',
  },
  'journey-dining': {
    subtitle: 'Table reservations, food allergies, recommendations & splitting bills',
    description:
      "Practical conversational listening inspired by Randall's ESL Lab & ELLLO: book tables, ask for dish recommendations, and split the bill naturally.",
    storySetting: '7:00 PM — A cosy Covent Garden Bistro. You are hosting international colleagues for dinner!',
  },
  'journey-health': {
    subtitle: 'Sleep science, immunity & digital work-life balance',
    description:
      'Clear American English inspired by VOA Learning English & News in Levels: explore sleep science, mental well-being, and burnout prevention.',
    storySetting: 'VOA Health Desk Studio, Washington D.C. — Special feature on sleep and brain memory!',
  },
  'journey-ted': {
    subtitle: 'The art of storytelling, persuasion & stage presence',
    description:
      'Learn how TED speakers craft compelling hooks, spark curiosity, articulate complex ideas, and leave an unforgettable key takeaway.',
    storySetting: 'Backstage at TEDx — Five minutes until you step onto the iconic red circle!',
  },
  'journey-ielts': {
    subtitle: 'Academic Word List, data trends & Band 7.5+ argumentation',
    description:
      'Boost academic proficiency: describe fluctuating data trends, apply formal cohesion, and use C1 academic hedging.',
    storySetting: 'Cambridge Assessment Hall — Your C1 Academic evaluation begins now!',
  },
};

/**
 * English translations for Roadmap Tiers
 */
export const ROADMAP_TIERS_EN: Record<
  string,
  { title: string; estimatedHours: string; canDoStatements: string[] }
> = {
  'tier-a2': {
    title: 'Tier 1: Everyday Communication Foundation',
    estimatedHours: '~25 practice hours',
    canDoStatements: [
      'Order coffee, book restaurant tables, state food allergies, and ask for receipts politely.',
      'Understand everyday conversations at stations and cafés in both UK and US accents.',
      'Avoid classic pronunciation traps such as silent letters in "receipt" and "queue".',
    ],
  },
  'tier-b1': {
    title: 'Tier 2: Workplace & International Travel Fluency',
    estimatedHours: '~40 practice hours',
    canDoStatements: [
      'Write follow-up emails, participate in stand-ups, and use workplace phrasal verbs naturally.',
      'Handle airport check-ins, layovers, and customs declarations with confidence.',
      'Understand VOA health & lifestyle reports and discuss work-life balance.',
    ],
  },
  'tier-b2': {
    title: 'Tier 3: Persuasive Speaking & Native Idioms',
    estimatedHours: '~55 practice hours',
    canDoStatements: [
      'Debate technology, AI, and double-edged innovations with nuance.',
      'Use authentic native idioms naturally without falling into word-for-word translation traps.',
      'Open talks with a compelling hook, spark curiosity, and deliver a clear TED-style key takeaway.',
    ],
  },
  'tier-c1': {
    title: 'Tier 4: C1 Academic, Journalism & IELTS 7.5+ Mastery',
    estimatedHours: '~70 practice hours',
    canDoStatements: [
      'Read and analyse international news broadcasts and global climate discourse.',
      'Master negative inversion ("Not only... did...") and objective academic hedging.',
      'Describe data fluctuations, correlations, and C1 arguments at IELTS Band 7.5–8.0.',
    ],
  },
};

export const MASCOT_QUOTES_EN = [
  '“15 focused minutes every day beats cramming for 3 hours on Sunday!” — Lingo the Fox 🦊',
  '“Don’t fear losing a Heart! Your brain remembers words 2x longer right after a funny mistake!” — Lingo the Fox 🦊',
  '“Need an energy boost? Hop into the Game Arcade and defuse a few Vocabulary Bombs!” — Lingo the Fox 🦊',
  '“BBC 6 Minute English secret: Never memorise isolated words — learn whole collocations!” — Lingo the Fox 🦊',
];

/**
 * English comedy options & roasts for Idiom Detective when DisplayLanguage === 'en'
 */
export const IDIOM_COMEDY_EN: Record<
  string,
  {
    literalTrap: string;
    realMeaning: string;
    distractor: string;
    funnyRoastOnTrap: string;
    cheerOnSuccess: string;
  }
> = {
  'ic-1': {
    literalTrap: 'Set cooking oil on fire at midnight to fry midnight snacks 🍤',
    realMeaning: 'Stay up late working or studying hard',
    distractor: 'Go to bed at 8 p.m. for beauty sleep',
    funnyRoastOnTrap: 'Whoa, put down the frying pan! You will trigger the smoke alarm! It means staying up late to study/work! 😂',
    cheerOnSuccess: 'Spot on, Detective! Zero cooking oil wasted tonight! 🕵️‍♂️',
  },
  'ic-2': {
    literalTrap: 'Stand underneath a raincloud watching the weather forecast ⛅',
    realMeaning: 'Feel slightly ill, tired, or unwell',
    distractor: 'Win the lottery and celebrate all day',
    funnyRoastOnTrap: 'Literal trap alert! Everyone stands under the sky — this idiom means feeling a bit sick! 🤧',
    cheerOnSuccess: 'Sharp eye! Warm ginger tea coming right up! 🍵',
  },
  'ic-3': {
    literalTrap: 'Smash ice cubes with a hammer for bubble tea 🧋',
    realMeaning: 'Make people feel relaxed and comfortable when first meeting',
    distractor: 'Break the office refrigerator by accident',
    funnyRoastOnTrap: 'Haha craving boba much?! No ice cubes were harmed — it means warming up an awkward first meeting! 😂',
    cheerOnSuccess: 'Brilliant! The awkward silence melted instantly! 🔥',
  },
  'ic-4': {
    literalTrap: 'Chew on a metal bullet to test how strong your teeth are 🦷',
    realMeaning: 'Force yourself to bravely do something difficult you kept delaying',
    distractor: 'Chew mint gum before a presentation',
    funnyRoastOnTrap: 'Dentists everywhere just screamed! It means summoning courage to tackle a tough task! 😆',
    cheerOnSuccess: 'Teeth intact and courage doubled! 💪',
  },
  'ic-5': {
    literalTrap: 'Trip over and spill a giant pot of baked beans across the floor 🥣',
    realMeaning: 'Accidentally reveal a secret too early',
    distractor: 'Buy green beans at the morning market',
    funnyRoastOnTrap: 'RIP imaginary bean soup! "Spill the beans" actually means giving away a secret! 🙊',
    cheerOnSuccess: 'Top-secret clearance approved! The surprise party is safe! 🎂',
  },
  'ic-6': {
    literalTrap: 'An exam paper printed on top of a strawberry sponge cake 🍓',
    realMeaning: 'Something very easy and effortless to accomplish',
    distractor: 'A test so exhausting it makes you starving',
    funnyRoastOnTrap: 'If exams were printed on cake, students would eat the test! It means "super easy"! 🍰',
    cheerOnSuccess: 'Easy as pie — or a piece of cake! Keep that combo rolling! 🚀',
  },
  'ic-7': {
    literalTrap: 'Accidentally hammer a nail onto your neighbour’s head 🤕',
    realMeaning: 'Describe the exact truth or core of a problem accurately',
    distractor: 'Buy a hammer to fix a wooden chair',
    funnyRoastOnTrap: 'Ouch!! Nobody’s head got hammered — it means hitting the nail’s flat top = being 100% accurate! 😂',
    cheerOnSuccess: 'Bullseye! Sherlock Holmes would be proud! 🎯',
  },
  'ic-8': {
    literalTrap: 'Use scissors to snip all four corners off an A4 sheet of paper ✂️',
    realMeaning: 'Do something carelessly or cheaply by skipping proper steps',
    distractor: 'Turn around a street corner to buy a sandwich',
    funnyRoastOnTrap: 'Put the craft scissors away! "Cut corners" means skipping quality standards to save time/money! 😆',
    cheerOnSuccess: 'Rock solid! Quality standards protected! 🛡️',
  },
  'ic-9': {
    literalTrap: 'The airline demands one arm and one leg before boarding 🦿',
    realMeaning: 'Be extremely expensive',
    distractor: 'Be completely free of charge',
    funnyRoastOnTrap: 'That sounds like a horror movie airline!! It just means ridiculously expensive! 💸',
    cheerOnSuccess: 'All limbs safe and your wallet is wisely warned! 😄',
  },
  'ic-10': {
    literalTrap: 'Unzip your backpack so your fluffy cat can stroll in the park 🐈',
    realMeaning: 'Accidentally let a secret slip out',
    distractor: 'Adopt a stray kitten at the office',
    funnyRoastOnTrap: 'Meow! Fluffy loves the park, but this idiom means accidentally revealing a secret! 🐱',
    cheerOnSuccess: 'Too clever! No sneaky cat can fool this detective! 🐾',
  },
};
