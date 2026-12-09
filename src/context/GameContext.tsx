'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AccentCode, ArcadeGameId, CEFRLevel, UserProgress } from '@/types/learning';
import { JOURNEYS } from '@/data/journeys';
import {
  createInitialProgress,
  getTodayKey,
  loadProgress,
  saveProgress,
  SRS_INTERVALS_MS,
} from '@/lib/progress';
import { playSfx, SfxType, speakText } from '@/lib/audio';

interface CompleteStagePayload {
  stageId: string;
  journeyId: string;
  isBoss: boolean;
  xpEarned: number;
  stars: number;
  scorePercent: number;
  unlockedVocabIds?: string[];
}

export type ShopItemId = 'streakFreeze' | 'doubleXp' | 'refillHearts';

interface GameContextValue {
  progress: UserProgress;
  hydrated: boolean;
  isDoubleXp: boolean;
  completeStage: (payload: CompleteStagePayload) => void;
  loseHeart: () => void;
  refillHeartsWithGems: () => boolean;
  practiceRefillHeart: () => void;
  addVocabToSrs: (vocabIds: string[]) => void;
  reviewSrsCard: (vocabId: string, remembered: boolean) => void;
  claimQuest: (questId: string) => void;
  completeArticle: (articleId: string, xpReward: number, vocabIds: string[]) => void;
  setPlacementResult: (level: CEFRLevel, bonusXp?: number) => void;
  recordArcadeScore: (game: ArcadeGameId, score: number, xpEarned: number, gemsEarned: number) => void;
  buyShopItem: (item: ShopItemId) => { ok: boolean; message: string };
  updateSettings: (partial: Partial<UserProgress['settings']>) => void;
  resetProgress: () => void;
  speak: (text: string, overrideAccent?: AccentCode, overrideRate?: number) => void;
  sfx: (type: SfxType, comboCount?: number) => void;
}

const GameContext = createContext<GameContextValue | null>(null);

function computeBadges(p: UserProgress): string[] {
  const badges = new Set(p.badges);
  const completedIds = Object.keys(p.completedStages);
  if (completedIds.length >= 1) badges.add('first-step');
  if (p.placementCompleted) badges.add('placement-pro');
  if (Object.keys(p.srsDeck).length >= 10) badges.add('vocab-collector');
  if (p.completedArticles.length >= 1) badges.add('bbc-reader');
  if (p.arcadeHighScores.wordshake >= 100) badges.add('wordshake-ninja');
  if (p.arcadeHighScores.idiomDetective >= 80) badges.add('comedy-detective');
  if (p.arcadeHighScores.wordBomb >= 5) badges.add('bomb-squad');
  if (p.xp >= 500) badges.add('xp-500');

  for (const journey of JOURNEYS) {
    const boss = journey.stages.find((s) => s.type === 'boss');
    if (boss && p.completedStages[boss.id]) {
      badges.add('boss-slayer');
    }
    const allDone = journey.stages.every((s) => Boolean(p.completedStages[s.id]));
    if (allDone) {
      badges.add(`trophy-${journey.id}`);
    }
  }
  return Array.from(badges);
}

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [progress, setProgress] = useState<UserProgress>(createInitialProgress);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const loaded = loadProgress();
    setProgress(loaded);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    saveProgress(progress);
    if (typeof document !== 'undefined') {
      document.documentElement.classList.toggle('dark', progress.settings.darkMode);
      document.documentElement.lang = progress.settings.uiLang || 'vi';
    }
  }, [progress, hydrated]);

  const updateAndSave = useCallback((updater: (prev: UserProgress) => UserProgress) => {
    setProgress((prev) => {
      const next = updater(prev);
      next.badges = computeBadges(next);
      return next;
    });
  }, []);

  const completeStage = useCallback(
    ({ stageId, isBoss, xpEarned, stars, scorePercent, unlockedVocabIds }: CompleteStagePayload) => {
      updateAndSave((prev) => {
        const existing = prev.completedStages[stageId];
        const nextCompleted = {
          ...prev.completedStages,
          [stageId]: {
            stars: Math.max(existing?.stars || 0, stars),
            bestScore: Math.max(existing?.bestScore || 0, scorePercent),
            completedAt: Date.now(),
          },
        };

        const nextSrs = { ...prev.srsDeck };
        if (unlockedVocabIds) {
          const now = Date.now();
          for (const vid of unlockedVocabIds) {
            if (!nextSrs[vid]) {
              nextSrs[vid] = {
                vocabId: vid,
                box: 1,
                nextReviewAt: now, // ready for first review
                correctCount: 0,
                wrongCount: 0,
                lastReviewedAt: now,
              };
            }
          }
        }

        const mult =
          prev.inventory.doubleXpUntil && prev.inventory.doubleXpUntil > Date.now() ? 2 : 1;
        const effectiveXp = xpEarned * mult;
        const bonusGems = isBoss ? 35 : 10;
        const nextDailyXp = prev.dailyXp + effectiveXp;

        const nextQuests = prev.quests.items.map((q) => {
          if (q.id === 'quest-stage') {
            return { ...q, progress: Math.min(q.target, q.progress + 1) };
          }
          if (q.id === 'quest-xp') {
            return { ...q, progress: Math.min(q.target, nextDailyXp) };
          }
          return q;
        });

        return {
          ...prev,
          xp: prev.xp + effectiveXp,
          dailyXp: nextDailyXp,
          gems: prev.gems + bonusGems,
          lastActiveDate: getTodayKey(),
          completedStages: nextCompleted,
          srsDeck: nextSrs,
          quests: { ...prev.quests, items: nextQuests },
        };
      });
    },
    [updateAndSave]
  );

  const loseHeart = useCallback(() => {
    updateAndSave((prev) => ({
      ...prev,
      hearts: Math.max(0, prev.hearts - 1),
    }));
  }, [updateAndSave]);

  const refillHeartsWithGems = useCallback(() => {
    let success = false;
    setProgress((prev) => {
      if (prev.gems < 30) return prev;
      success = true;
      return {
        ...prev,
        gems: prev.gems - 30,
        hearts: prev.maxHearts,
      };
    });
    return success;
  }, []);

  const practiceRefillHeart = useCallback(() => {
    updateAndSave((prev) => ({
      ...prev,
      hearts: Math.min(prev.maxHearts, prev.hearts + 1),
    }));
  }, [updateAndSave]);

  const addVocabToSrs = useCallback(
    (vocabIds: string[]) => {
      updateAndSave((prev) => {
        const nextSrs = { ...prev.srsDeck };
        const now = Date.now();
        for (const vid of vocabIds) {
          if (!nextSrs[vid]) {
            nextSrs[vid] = {
              vocabId: vid,
              box: 1,
              nextReviewAt: now,
              correctCount: 0,
              wrongCount: 0,
              lastReviewedAt: now,
            };
          }
        }
        return { ...prev, srsDeck: nextSrs };
      });
    },
    [updateAndSave]
  );

  const reviewSrsCard = useCallback(
    (vocabId: string, remembered: boolean) => {
      updateAndSave((prev) => {
        const now = Date.now();
        const existing = prev.srsDeck[vocabId] || {
          vocabId,
          box: 1,
          nextReviewAt: now,
          correctCount: 0,
          wrongCount: 0,
          lastReviewedAt: now,
        };
        const nextBox = remembered ? Math.min(5, existing.box + 1) : 1;
        const interval = SRS_INTERVALS_MS[nextBox] || SRS_INTERVALS_MS[1];
        const xpGain = remembered ? 10 : 4;
        const nextDailyXp = prev.dailyXp + xpGain;

        const nextQuests = prev.quests.items.map((q) => {
          if (q.id === 'quest-srs') {
            return { ...q, progress: Math.min(q.target, q.progress + 1) };
          }
          if (q.id === 'quest-xp') {
            return { ...q, progress: Math.min(q.target, nextDailyXp) };
          }
          return q;
        });

        return {
          ...prev,
          xp: prev.xp + xpGain,
          dailyXp: nextDailyXp,
          hearts: remembered ? Math.min(prev.maxHearts, prev.hearts + (prev.hearts < prev.maxHearts ? 1 : 0)) : prev.hearts,
          srsDeck: {
            ...prev.srsDeck,
            [vocabId]: {
              ...existing,
              box: nextBox,
              nextReviewAt: now + interval,
              correctCount: existing.correctCount + (remembered ? 1 : 0),
              wrongCount: existing.wrongCount + (remembered ? 0 : 1),
              lastReviewedAt: now,
            },
          },
          quests: { ...prev.quests, items: nextQuests },
        };
      });
    },
    [updateAndSave]
  );

  const claimQuest = useCallback(
    (questId: string) => {
      updateAndSave((prev) => {
        let reward = 0;
        const nextItems = prev.quests.items.map((q) => {
          if (q.id === questId && !q.claimed && q.progress >= q.target) {
            reward = q.gemReward;
            return { ...q, claimed: true };
          }
          return q;
        });
        if (reward === 0) return prev;
        return {
          ...prev,
          gems: prev.gems + reward,
          quests: { ...prev.quests, items: nextItems },
        };
      });
    },
    [updateAndSave]
  );

  const completeArticle = useCallback(
    (articleId: string, xpReward: number, vocabIds: string[]) => {
      updateAndSave((prev) => {
        const alreadyDone = prev.completedArticles.includes(articleId);
        const addedXp = alreadyDone ? 10 : xpReward;
        const nextDailyXp = prev.dailyXp + addedXp;
        const nextSrs = { ...prev.srsDeck };
        const now = Date.now();
        for (const vid of vocabIds) {
          if (!nextSrs[vid]) {
            nextSrs[vid] = {
              vocabId: vid,
              box: 1,
              nextReviewAt: now,
              correctCount: 0,
              wrongCount: 0,
              lastReviewedAt: now,
            };
          }
        }
        return {
          ...prev,
          xp: prev.xp + addedXp,
          dailyXp: nextDailyXp,
          completedArticles: alreadyDone ? prev.completedArticles : [...prev.completedArticles, articleId],
          srsDeck: nextSrs,
        };
      });
    },
    [updateAndSave]
  );

  const setPlacementResult = useCallback(
    (level: CEFRLevel, bonusXp = 45) => {
      updateAndSave((prev) => {
        const reward = prev.placementCompleted ? 10 : bonusXp;
        const nextDailyXp = prev.dailyXp + reward;
        const nextQuests = prev.quests.items.map((q) =>
          q.id === 'quest-xp' ? { ...q, progress: Math.min(q.target, nextDailyXp) } : q
        );
        return {
          ...prev,
          cefrLevel: level,
          placementCompleted: true,
          xp: prev.xp + reward,
          dailyXp: nextDailyXp,
          gems: prev.gems + (prev.placementCompleted ? 0 : 25),
          quests: { ...prev.quests, items: nextQuests },
        };
      });
    },
    [updateAndSave]
  );

  const recordArcadeScore = useCallback(
    (game: ArcadeGameId, score: number, xpEarned: number, gemsEarned: number) => {
      updateAndSave((prev) => {
        const mult =
          prev.inventory.doubleXpUntil && prev.inventory.doubleXpUntil > Date.now() ? 2 : 1;
        const effectiveXp = xpEarned * mult;
        const nextDailyXp = prev.dailyXp + effectiveXp;
        const nextQuests = prev.quests.items.map((q) =>
          q.id === 'quest-xp' ? { ...q, progress: Math.min(q.target, nextDailyXp) } : q
        );
        return {
          ...prev,
          xp: prev.xp + effectiveXp,
          dailyXp: nextDailyXp,
          gems: prev.gems + gemsEarned,
          arcadeHighScores: {
            ...prev.arcadeHighScores,
            [game]: Math.max(prev.arcadeHighScores[game] || 0, score),
          },
          quests: { ...prev.quests, items: nextQuests },
        };
      });
    },
    [updateAndSave]
  );

  const buyShopItem = useCallback((item: ShopItemId): { ok: boolean; message: string } => {
    let result = { ok: false, message: 'Not enough Gems!' };
    setProgress((prev) => {
      const en = prev.settings.uiLang === 'en';
      if (item === 'streakFreeze') {
        if (prev.gems < 40) {
          result = {
            ok: false,
            message: en ? 'Need 40 Gems for a Streak Freeze!' : 'Cần 40 Gems để mua Khiên Băng Streak!',
          };
          return prev;
        }
        if (prev.inventory.streakFreezes >= 2) {
          result = {
            ok: false,
            message: en ? 'You already hold the max 2 Streak Freezes!' : 'Bạn đã tích tối đa 2 Khiên Băng Streak rồi!',
          };
          return prev;
        }
        result = {
          ok: true,
          message: en ? 'Equipped +1 Streak Freeze Shield! 🛡️' : 'Đã trang bị +1 Khiên Băng bảo vệ Streak! 🛡️',
        };
        return {
          ...prev,
          gems: prev.gems - 40,
          inventory: {
            ...prev.inventory,
            streakFreezes: prev.inventory.streakFreezes + 1,
          },
        };
      }
      if (item === 'doubleXp') {
        if (prev.gems < 50) {
          result = {
            ok: false,
            message: en ? 'Need 50 Gems for 2x XP Potion!' : 'Cần 50 Gems để kích hoạt Thuốc X2 XP!',
          };
          return prev;
        }
        result = {
          ok: true,
          message: en ? '2x XP Boost activated for 15 minutes! ⚡' : 'Kích hoạt X2 XP trong 15 phút tới! ⚡',
        };
        return {
          ...prev,
          gems: prev.gems - 50,
          inventory: {
            ...prev.inventory,
            doubleXpUntil: Date.now() + 15 * 60 * 1000,
          },
        };
      }
      if (item === 'refillHearts') {
        if (prev.hearts >= prev.maxHearts) {
          result = {
            ok: false,
            message: en ? 'Your Hearts are already full (5/5)!' : 'Tim của bạn đang đầy 5/5 rồi!',
          };
          return prev;
        }
        if (prev.gems < 30) {
          result = {
            ok: false,
            message: en ? 'Need 30 Gems to refill 5 Hearts!' : 'Cần 30 Gems để hồi đầy 5 Tim!',
          };
          return prev;
        }
        result = {
          ok: true,
          message: en ? 'Refilled 5/5 Energy Hearts! ❤️' : 'Đã hồi đầy 5/5 Tim năng lượng! ❤️',
        };
        return {
          ...prev,
          gems: prev.gems - 30,
          hearts: prev.maxHearts,
        };
      }
      return prev;
    });
    return result;
  }, []);

  const updateSettings = useCallback(
    (partial: Partial<UserProgress['settings']>) => {
      updateAndSave((prev) => ({
        ...prev,
        settings: { ...prev.settings, ...partial },
      }));
    },
    [updateAndSave]
  );

  const resetProgress = useCallback(() => {
    const fresh = createInitialProgress();
    setProgress(fresh);
    saveProgress(fresh);
  }, []);

  const speak = useCallback(
    (text: string, overrideAccent?: AccentCode, overrideRate?: number) => {
      speakText(
        text,
        overrideAccent || progress.settings.accent,
        overrideRate || progress.settings.speechRate
      );
    },
    [progress.settings.accent, progress.settings.speechRate]
  );

  const sfx = useCallback(
    (type: SfxType, comboCount = 1) => {
      playSfx(type, progress.settings.soundEnabled, comboCount);
    },
    [progress.settings.soundEnabled]
  );

  const isDoubleXp = Boolean(
    progress.inventory.doubleXpUntil && progress.inventory.doubleXpUntil > Date.now()
  );

  return (
    <GameContext.Provider
      value={{
        progress,
        hydrated,
        isDoubleXp,
        completeStage,
        loseHeart,
        refillHeartsWithGems,
        practiceRefillHeart,
        addVocabToSrs,
        reviewSrsCard,
        claimQuest,
        completeArticle,
        setPlacementResult,
        recordArcadeScore,
        buyShopItem,
        updateSettings,
        resetProgress,
        speak,
        sfx,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used within GameProvider');
  return ctx;
}
