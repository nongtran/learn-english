import { DailyQuest, Journey, UserProgress } from '@/types/learning';
import { JOURNEYS } from '@/data/journeys';

export const STORAGE_KEY = 'lingoquest_progress_v1';

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createDailyQuests(): DailyQuest[] {
  return [
    {
      id: 'quest-stage',
      title: 'Hoàn thành 1 chặng Journey bất kỳ',
      target: 1,
      progress: 0,
      gemReward: 25,
      claimed: false,
    },
    {
      id: 'quest-xp',
      title: 'Đạt 100 XP trong hôm nay',
      target: 100,
      progress: 0,
      gemReward: 30,
      claimed: false,
    },
    {
      id: 'quest-srs',
      title: 'Ôn tập 3 thẻ từ vựng SRS',
      target: 3,
      progress: 0,
      gemReward: 20,
      claimed: false,
    },
  ];
}

export function createInitialProgress(): UserProgress {
  const today = getTodayKey();
  return {
    xp: 0,
    dailyXp: 0,
    dailyGoal: 100,
    streak: 1,
    lastActiveDate: today,
    hearts: 5,
    maxHearts: 5,
    gems: 80,
    cefrLevel: null,
    placementCompleted: false,
    inventory: {
      streakFreezes: 0,
      doubleXpUntil: null,
    },
    arcadeHighScores: {
      wordshake: 0,
      idiomDetective: 0,
      wordBomb: 0,
    },
    completedStages: {},
    completedArticles: [],
    srsDeck: {},
    badges: [],
    quests: {
      date: today,
      items: createDailyQuests(),
    },
    settings: {
      uiLang: 'vi',
      accent: 'en-GB',
      speechRate: 1.0,
      soundEnabled: true,
      darkMode: false,
      freeExplore: false,
    },
  };
}

export function loadProgress(): UserProgress {
  if (typeof window === 'undefined') return createInitialProgress();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<UserProgress>;
    const base = createInitialProgress();
    const today = getTodayKey();

    const merged: UserProgress = {
      ...base,
      ...parsed,
      cefrLevel: parsed.cefrLevel ?? null,
      placementCompleted: Boolean(parsed.placementCompleted),
      inventory: {
        ...base.inventory,
        ...(parsed.inventory || {}),
      },
      arcadeHighScores: {
        ...base.arcadeHighScores,
        ...(parsed.arcadeHighScores || {}),
      },
      settings: {
        ...base.settings,
        ...(parsed.settings || {}),
      },
      completedStages: parsed.completedStages || {},
      completedArticles: parsed.completedArticles || [],
      srsDeck: parsed.srsDeck || {},
      badges: parsed.badges || [],
      quests: parsed.quests || base.quests,
    };

    // Roll over daily quests & daily XP if it is a new calendar day
    if (merged.quests.date !== today) {
      merged.quests = { date: today, items: createDailyQuests() };
      merged.dailyXp = 0;
      merged.hearts = merged.maxHearts;
    }

    if (merged.lastActiveDate !== today) {
      if (merged.lastActiveDate === getYesterdayKey()) {
        // Streak continues seamlessly!
        merged.streak = Math.max(1, merged.streak + 1);
      } else if (merged.inventory.streakFreezes > 0) {
        // Streak Freeze saves the learner's streak!
        merged.inventory.streakFreezes -= 1;
      } else {
        merged.streak = 1;
      }
      merged.lastActiveDate = today;
    }

    return merged;
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(progress: UserProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // ignore quota errors
  }
}

// Leitner SRS box review intervals in milliseconds
export const SRS_INTERVALS_MS: Record<number, number> = {
  1: 10 * 60 * 1000, // 10 minutes
  2: 24 * 60 * 60 * 1000, // 1 day
  3: 3 * 24 * 60 * 60 * 1000, // 3 days
  4: 7 * 24 * 60 * 60 * 1000, // 7 days
  5: 14 * 24 * 60 * 60 * 1000, // 14 days
};

export function isStageUnlocked(
  journey: Journey,
  stageIndex: number,
  progress: UserProgress
): boolean {
  if (progress.settings.freeExplore) return true;
  // First stage of every journey is always unlocked so users can pick their CEFR level immediately!
  if (stageIndex === 0) return true;
  const prevStage = journey.stages[stageIndex - 1];
  return Boolean(prevStage && progress.completedStages[prevStage.id]);
}

export function getJourneyCompletion(journey: Journey, progress: UserProgress) {
  const completed = journey.stages.filter((s) => Boolean(progress.completedStages[s.id])).length;
  const total = journey.stages.length;
  const stars = journey.stages.reduce(
    (sum, s) => sum + (progress.completedStages[s.id]?.stars || 0),
    0
  );
  return {
    completed,
    total,
    percent: Math.round((completed / total) * 100),
    stars,
    maxStars: total * 3,
  };
}

export interface BadgeDef {
  id: string;
  name: string;
  description: string;
  emoji: string;
}

export const BADGE_DEFS: BadgeDef[] = [
  { id: 'first-step', name: 'First Footprint', description: 'Hoàn thành chặng đầu tiên trên bản đồ Journey', emoji: '👣' },
  { id: 'placement-pro', name: 'CEFR Compass', description: 'Hoàn thành bài kiểm tra định vị trình độ Placement Test', emoji: '🧭' },
  { id: 'vocab-collector', name: 'Oxford Collector', description: 'Thu thập 10+ từ vựng vào bộ thẻ SRS', emoji: '📚' },
  { id: 'boss-slayer', name: 'Boss Challenger', description: 'Đánh bại ít nhất 1 Boss cuối Journey', emoji: '🏆' },
  { id: 'bbc-reader', name: '6-Minute Scholar', description: 'Hoàn thành bài đọc chuẩn BBC trong Thư viện', emoji: '📰' },
  { id: 'wordshake-ninja', name: 'Wordshake Ninja', description: 'Đạt 100+ điểm trong game Wordshake Blitz', emoji: '🔤' },
  { id: 'comedy-detective', name: 'Idiom Detective', description: 'Phá án thành ngữ đạt 80+ điểm không sập bẫy nghĩa đen', emoji: '🕵️' },
  { id: 'bomb-squad', name: 'Bomb Squad Legend', description: 'Gỡ thành công 5+ quả bom từ vựng trong Word Bomb', emoji: '💣' },
  { id: 'xp-500', name: 'XP Trailblazer', description: 'Chạm mốc 500 XP tích lũy', emoji: '⚡' },
  ...JOURNEYS.map((j) => ({
    id: `trophy-${j.id}`,
    name: j.trophyName,
    description: `Hoàn thành 100% hành trình ${j.title}`,
    emoji: j.emoji,
  })),
];

export interface LeaderboardEntry {
  id: string;
  name: string;
  avatar: string;
  xp: number;
  streak: number;
  level: string;
  isUser?: boolean;
}

export function buildLeaderboard(userXp: number, userStreak: number): LeaderboardEntry[] {
  const peers: LeaderboardEntry[] = [
    { id: 'p1', name: 'Minh Anh', avatar: '🦊', xp: 1420, streak: 19, level: 'C1' },
    { id: 'p2', name: 'Hoàng Nam', avatar: '🦉', xp: 1180, streak: 14, level: 'B2' },
    { id: 'p3', name: 'Thảo Vy', avatar: '🐼', xp: 890, streak: 11, level: 'B2' },
    { id: 'p4', name: 'Quốc Bảo', avatar: '🦁', xp: 640, streak: 8, level: 'B1' },
    { id: 'p5', name: 'Linh Chi', avatar: '🐨', xp: 410, streak: 6, level: 'B1' },
    { id: 'p6', name: 'Đức Huy', avatar: '🐯', xp: 230, streak: 4, level: 'A2' },
    { id: 'p7', name: 'Khánh Ngọc', avatar: '🐰', xp: 110, streak: 2, level: 'A2' },
  ];

  const userLevel =
    userXp >= 1000 ? 'C1' : userXp >= 600 ? 'B2' : userXp >= 300 ? 'B1' : userXp >= 100 ? 'A2' : 'A1';

  const all: LeaderboardEntry[] = [
    ...peers,
    {
      id: 'you',
      name: 'Bạn (You)',
      avatar: '🚀',
      xp: userXp,
      streak: userStreak,
      level: userLevel,
      isUser: true,
    },
  ];

  return all.sort((a, b) => b.xp - a.xp);
}
