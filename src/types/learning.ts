export type CEFRLevel = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';

export type AccentCode = 'en-GB' | 'en-US';

export type DisplayLanguage = 'vi' | 'en';

export type JourneyTheme = 'emerald' | 'indigo' | 'sky' | 'amber' | 'rose' | 'violet';

export type StageType = 'flashcards' | 'listening' | 'sentence' | 'speed_quiz' | 'boss';

export interface VocabItem {
  id: string;
  word: string;
  ipa: string;
  partOfSpeech: string;
  meaningVi: string;
  definitionEn: string;
  example: string;
  exampleVi: string;
  usageTip: string;
  level: CEFRLevel;
  topic: string;
  source:
    | 'BBC Learning English'
    | 'British Council'
    | 'Oxford 3000'
    | 'Oxford 5000'
    | 'Cambridge English'
    | 'VOA Learning English'
    | 'TED-Ed'
    | 'ESL Lab'
    | 'ELLLO'
    | 'News in Levels'
    | 'All Ears English'
    | (string & {});
}

export interface ResourceLink {
  id: string;
  name: string;
  url: string;
  accent: string;
  levels: string;
  category: string;
  bestFor: string;
  signaturePrograms: string;
  emoji: string;
}

export interface ListeningItem {
  id: string;
  sentence: string;
  meaningVi: string;
  speaker: string;
  accent: AccentCode;
  blankWord: string;
  options: string[];
  hint: string;
}

export interface SentenceItem {
  id: string;
  promptVi: string;
  targetSentence: string;
  chunks: string[];
  distractors?: string[];
  grammarNote: string;
}

export interface QuizItem {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  category: 'Grammar' | 'Vocabulary' | 'Idiom' | 'Collocation' | 'Nuance';
}

export interface SpeakingItem {
  id: string;
  promptVi: string;
  targetPhrase: string;
  ipa: string;
  tip: string;
}

export interface JourneyStage {
  id: string;
  journeyId: string;
  order: number;
  title: string;
  subtitle: string;
  type: StageType;
  xpReward: number;
  estimatedMinutes: number;
  storyIntro: string;
  vocabIds?: string[];
  listeningItems?: ListeningItem[];
  sentenceItems?: SentenceItem[];
  quizItems?: QuizItem[];
  speakingItems?: SpeakingItem[];
  bossName?: string;
  bossRole?: string;
  bossEmoji?: string;
  bossTaunt?: string;
}

export interface Journey {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  levelRange: string;
  primaryLevel: CEFRLevel;
  theme: JourneyTheme;
  emoji: string;
  sourceInspiration: string;
  description: string;
  storySetting: string;
  trophyName: string;
  stages: JourneyStage[];
}

export interface LibraryArticle {
  id: string;
  title: string;
  subtitle: string;
  level: CEFRLevel;
  source: string;
  readMinutes: number;
  category: string;
  intro: string;
  paragraphs: string[];
  keyVocabIds: string[];
  quiz: QuizItem[];
}

export interface IdiomEntry {
  id: string;
  phrase: string;
  level: CEFRLevel;
  meaningVi: string;
  meaningEn: string;
  originNote: string;
  dialogue: { speaker: string; line: string }[];
  example: string;
}

export interface GrammarGuide {
  id: string;
  title: string;
  level: CEFRLevel;
  source: string;
  summary: string;
  formula: string;
  examples: { en: string; vi: string; highlight: string }[];
  commonMistake: { wrong: string; right: string; why: string };
}

export interface SRSCard {
  vocabId: string;
  box: number; // 1 to 5
  nextReviewAt: number; // timestamp ms
  correctCount: number;
  wrongCount: number;
  lastReviewedAt: number;
}

export interface DailyQuest {
  id: string;
  title: string;
  target: number;
  progress: number;
  gemReward: number;
  claimed: boolean;
}

export type ArcadeGameId = 'wordshake' | 'idiomDetective' | 'wordBomb';

export interface PlacementQuestion {
  id: string;
  level: CEFRLevel;
  skill: 'Vocabulary' | 'Grammar' | 'Listening';
  audioText?: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface RoadmapTier {
  id: string;
  tierNumber: number;
  levelLabel: string;
  targetLevel: CEFRLevel;
  title: string;
  subtitle: string;
  theme: JourneyTheme;
  emoji: string;
  estimatedHours: string;
  canDoStatements: string[];
  journeyIds: string[];
  recommendedArticleId: string;
}

export interface IdiomComedyItem {
  id: string;
  idiom: string;
  emojiScene: string;
  contextSentence: string;
  literalTrap: string;
  realMeaning: string;
  distractors: string[];
  funnyRoastOnTrap: string;
  cheerOnSuccess: string;
  level: CEFRLevel;
}

export interface UserProgress {
  xp: number;
  dailyXp: number;
  dailyGoal: number;
  streak: number;
  lastActiveDate: string; // YYYY-MM-DD
  hearts: number;
  maxHearts: number;
  gems: number;
  cefrLevel: CEFRLevel | null;
  placementCompleted: boolean;
  inventory: {
    streakFreezes: number;
    doubleXpUntil: number | null;
  };
  arcadeHighScores: {
    wordshake: number;
    idiomDetective: number;
    wordBomb: number;
  };
  completedStages: Record<string, { stars: number; bestScore: number; completedAt: number }>;
  completedArticles: string[];
  srsDeck: Record<string, SRSCard>;
  badges: string[];
  quests: {
    date: string;
    items: DailyQuest[];
  };
  settings: {
    uiLang: DisplayLanguage;
    accent: AccentCode;
    speechRate: number;
    soundEnabled: boolean;
    darkMode: boolean;
    freeExplore: boolean;
  };
}
