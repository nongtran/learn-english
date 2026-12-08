'use client';

import React, { useState } from 'react';
import {
  BookOpen,
  Brain,
  CheckCircle2,
  Compass,
  Flame,
  Gamepad2,
  Gem,
  Heart,
  Map,
  Moon,
  Shield,
  Sun,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import { Journey, JourneyStage } from '@/types/learning';
import { useGame } from '@/context/GameContext';
import LearningPathView from '@/components/LearningPathView';
import JourneyMap from '@/components/JourneyMap';
import GameArcadeView from '@/components/GameArcadeView';
import StageArena from '@/components/StageArena';
import LibraryView from '@/components/LibraryView';
import SrsReviewView from '@/components/SrsReviewView';
import LeaderboardProfileView from '@/components/LeaderboardProfileView';

type NavTab = 'path' | 'journey' | 'arcade' | 'library' | 'review' | 'leaderboard';

export default function AppShell() {
  const { progress, isDoubleXp, claimQuest, updateSettings, sfx } = useGame();
  const [activeTab, setActiveTab] = useState<NavTab>('path');
  const [playingSession, setPlayingSession] = useState<{
    journey: Journey;
    stage: JourneyStage;
  } | null>(null);

  const dueSrsCount = Object.values(progress.srsDeck).filter(
    (c) => c.nextReviewAt <= Date.now()
  ).length;

  const dailyGoalPct = Math.min(
    100,
    Math.round((progress.dailyXp / Math.max(1, progress.dailyGoal)) * 100)
  );

  const navItems: Array<{
    id: NavTab;
    label: string;
    shortLabel: string;
    icon: React.ReactNode;
    badge?: number | string;
  }> = [
    {
      id: 'path',
      label: 'Lộ Trình Học CEFR',
      shortLabel: 'Lộ trình',
      icon: <Map className="w-5 h-5" />,
      badge: progress.cefrLevel || undefined,
    },
    {
      id: 'journey',
      label: 'Bản Đồ Journey',
      shortLabel: 'Journey',
      icon: <Compass className="w-5 h-5" />,
    },
    {
      id: 'arcade',
      label: 'Game Arcade Vui',
      shortLabel: 'Arcade',
      icon: <Gamepad2 className="w-5 h-5" />,
      badge: 'HOT',
    },
    {
      id: 'library',
      label: 'Thư Viện Quốc Tế',
      shortLabel: 'Thư viện',
      icon: <BookOpen className="w-5 h-5" />,
    },
    {
      id: 'review',
      label: 'Ôn Tập SRS',
      shortLabel: 'Ôn SRS',
      icon: <Brain className="w-5 h-5" />,
      badge: dueSrsCount > 0 ? dueSrsCount : undefined,
    },
    {
      id: 'leaderboard',
      label: 'Xếp Hạng & Hồ Sơ',
      shortLabel: 'Hồ sơ',
      icon: <Trophy className="w-5 h-5" />,
    },
  ];

  // If currently inside a playable game stage, show focused full-width Arena
  if (playingSession) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-5 px-4 sm:px-6">
        <StageArena
          journey={playingSession.journey}
          stage={playingSession.stage}
          onExit={() => setPlayingSession(null)}
        />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row max-w-[1440px] mx-auto">
      {/* ================================================================= */}
      {/* DESKTOP LEFT SIDEBAR                                              */}
      {/* ================================================================= */}
      <aside className="hidden lg:flex lg:flex-col w-64 shrink-0 border-r-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sticky top-0 h-screen justify-between">
        <div className="space-y-6">
          {/* Brand */}
          <div className="flex items-center gap-2.5 px-2">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-400 to-teal-600 text-white flex items-center justify-center font-black text-xl shadow-md">
              L
            </div>
            <div>
              <div className="font-black text-xl tracking-tight text-slate-900 dark:text-white leading-none">
                LingoQuest
              </div>
              <div className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                English Journey A1–C1
              </div>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="space-y-1.5" aria-label="Điều hướng chính">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    sfx('click');
                    setActiveTab(item.id);
                  }}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl font-extrabold text-sm transition-all border-2 ${
                    active
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-400 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300'
                      : 'border-transparent text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    {item.icon}
                    {item.label}
                  </span>
                  {item.badge !== undefined && (
                    <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[11px] font-black">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom quick toggles */}
        <div className="space-y-2 pt-4 border-t border-slate-100 dark:border-slate-800">
          <div className="flex gap-2">
            <button
              onClick={() => {
                sfx('click');
                updateSettings({
                  accent: progress.settings.accent === 'en-GB' ? 'en-US' : 'en-GB',
                });
              }}
              className="flex-1 py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-extrabold text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
            >
              {progress.settings.accent === 'en-GB' ? '🇬🇧 Giọng UK' : '🇺🇸 Giọng US'}
            </button>
            <button
              onClick={() => {
                sfx('click');
                updateSettings({ darkMode: !progress.settings.darkMode });
              }}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700"
              aria-label="Đổi giao diện sáng/tối"
            >
              {progress.settings.darkMode ? (
                <Sun className="w-4 h-4 text-amber-400" />
              ) : (
                <Moon className="w-4 h-4 text-indigo-500" />
              )}
            </button>
          </div>
          <p className="text-[11px] text-slate-400 text-center">
            Chuẩn hóa theo BBC • British Council • Oxford
          </p>
        </div>
      </aside>

      {/* ================================================================= */}
      {/* MOBILE TOP HUD                                                    */}
      {/* ================================================================= */}
      <header className="lg:hidden sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b-2 border-slate-200 dark:border-slate-800 px-4 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 text-white flex items-center justify-center font-black">
            L
          </div>
          <span className="font-black text-base tracking-tight">LingoQuest</span>
        </div>
        <div className="flex items-center gap-2.5 text-xs font-extrabold">
          <span className="flex items-center gap-1 text-orange-500">
            <Flame className="w-4 h-4 fill-orange-500" /> {progress.streak}
          </span>
          <span className="flex items-center gap-1 text-amber-500">
            <Zap className="w-4 h-4 fill-amber-400" /> {progress.xp}
          </span>
          <span className="flex items-center gap-1 text-cyan-500">
            <Gem className="w-4 h-4" /> {progress.gems}
          </span>
          <span className="flex items-center gap-1 text-rose-500">
            <Heart className="w-4 h-4 fill-rose-500" /> {progress.hearts}
          </span>
        </div>
      </header>

      {/* ================================================================= */}
      {/* MAIN CONTENT AREA                                                 */}
      {/* ================================================================= */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 pb-24 lg:pb-10">
        {activeTab === 'path' && (
          <LearningPathView
            onPlayStage={(journey, stage) => setPlayingSession({ journey, stage })}
            onOpenJourneyMap={() => setActiveTab('journey')}
            onOpenArcade={() => setActiveTab('arcade')}
            onOpenReview={() => setActiveTab('review')}
            onOpenLibrary={() => setActiveTab('library')}
          />
        )}
        {activeTab === 'journey' && (
          <JourneyMap
            onPlayStage={(journey, stage) => setPlayingSession({ journey, stage })}
          />
        )}
        {activeTab === 'arcade' && <GameArcadeView />}
        {activeTab === 'library' && <LibraryView />}
        {activeTab === 'review' && <SrsReviewView />}
        {activeTab === 'leaderboard' && <LeaderboardProfileView />}
      </main>

      {/* ================================================================= */}
      {/* DESKTOP RIGHT GAMIFICATION RAIL                                   */}
      {/* ================================================================= */}
      <aside className="hidden xl:block w-80 shrink-0 p-6 space-y-5 border-l-2 border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40">
        {/* Top Stats Bar */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="card-surface p-3 flex items-center gap-2.5">
            <Flame className="w-6 h-6 text-orange-500 fill-orange-500 shrink-0" />
            <div>
              <div className="text-base font-black leading-none">{progress.streak} ngày</div>
              <div className="text-[11px] font-bold text-slate-400 mt-0.5">Chuỗi Streak</div>
            </div>
          </div>
          <div className="card-surface p-3 flex items-center gap-2.5">
            <Zap className="w-6 h-6 text-amber-500 fill-amber-400 shrink-0" />
            <div>
              <div className="text-base font-black leading-none">{progress.xp} XP</div>
              <div className="text-[11px] font-bold text-slate-400 mt-0.5">Tổng kinh nghiệm</div>
            </div>
          </div>
          <div className="card-surface p-3 flex items-center gap-2.5">
            <Heart className="w-6 h-6 text-rose-500 fill-rose-500 shrink-0" />
            <div>
              <div className="text-base font-black leading-none">
                {progress.hearts}/{progress.maxHearts}
              </div>
              <div className="text-[11px] font-bold text-slate-400 mt-0.5">Tim năng lượng</div>
            </div>
          </div>
          <div className="card-surface p-3 flex items-center gap-2.5">
            <Gem className="w-6 h-6 text-cyan-500 shrink-0" />
            <div>
              <div className="text-base font-black leading-none">{progress.gems}</div>
              <div className="text-[11px] font-bold text-slate-400 mt-0.5">Gems thưởng</div>
            </div>
          </div>
        </div>

        {/* Active Boosts Banner */}
        {(isDoubleXp || progress.inventory.streakFreezes > 0) && (
          <div className="flex flex-wrap gap-2">
            {isDoubleXp && (
              <span className="flex-1 px-3 py-2 rounded-xl bg-amber-100 dark:bg-amber-950/60 border border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-200 text-xs font-black flex items-center justify-center gap-1.5 animate-pulse">
                <Zap className="w-3.5 h-3.5 fill-current" /> Đang bật X2 XP!
              </span>
            )}
            {progress.inventory.streakFreezes > 0 && (
              <span className="flex-1 px-3 py-2 rounded-xl bg-sky-100 dark:bg-sky-950/60 border border-sky-300 dark:border-sky-800 text-sky-800 dark:text-sky-200 text-xs font-black flex items-center justify-center gap-1.5">
                <Shield className="w-3.5 h-3.5" /> {progress.inventory.streakFreezes} Khiên Streak
              </span>
            )}
          </div>
        )}

        {/* Daily Goal Card */}
        <div className="card-surface p-4 space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
              <Target className="w-4 h-4 text-emerald-500" /> Mục tiêu hôm nay
            </span>
            <span className="text-xs font-black text-emerald-600 dark:text-emerald-400">
              {progress.dailyXp}/{progress.dailyGoal} XP
            </span>
          </div>
          <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full transition-all duration-500"
              style={{ width: `${dailyGoalPct}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-500">
            {dailyGoalPct >= 100
              ? '🎉 Xuất sắc! Bạn đã hoàn thành mục tiêu hôm nay!'
              : `Còn ${Math.max(0, progress.dailyGoal - progress.dailyXp)} XP nữa để giữ lửa streak!`}
          </p>
        </div>

        {/* Daily Quests */}
        <div className="card-surface p-4 space-y-3">
          <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
            🎯 Nhiệm Vụ Hằng Ngày
          </h3>
          <div className="space-y-3">
            {progress.quests.items.map((q) => {
              const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
              const canClaim = !q.claimed && q.progress >= q.target;
              return (
                <div
                  key={q.id}
                  className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/70 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-xs font-bold text-slate-700 dark:text-slate-200 leading-snug">
                      {q.title}
                    </span>
                    <span className="shrink-0 text-[11px] font-black text-cyan-600 dark:text-cyan-400">
                      +{q.gemReward} 💎
                    </span>
                  </div>
                  <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-amber-400 rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-slate-400">
                      {q.progress}/{q.target}
                    </span>
                    {q.claimed ? (
                      <span className="text-emerald-600 dark:text-emerald-400 font-extrabold inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Đã nhận
                      </span>
                    ) : canClaim ? (
                      <button
                        onClick={() => {
                          sfx('victory');
                          claimQuest(q.id);
                        }}
                        className="px-2.5 py-0.5 rounded-lg bg-amber-400 text-slate-950 font-black hover:bg-amber-300 animate-pulse"
                      >
                        Nhận thưởng!
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </aside>

      {/* ================================================================= */}
      {/* MOBILE BOTTOM NAVIGATION                                          */}
      {/* ================================================================= */}
      <nav
        aria-label="Điều hướng di động"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white dark:bg-slate-900 border-t-2 border-slate-200 dark:border-slate-800 px-1.5 py-1.5 grid grid-cols-6 gap-0.5"
      >
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                sfx('click');
                setActiveTab(item.id);
              }}
              className={`relative flex flex-col items-center justify-center py-1.5 rounded-xl text-[10px] font-extrabold transition ${
                active
                  ? 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              {item.icon}
              <span className="mt-0.5 truncate max-w-full px-0.5">{item.shortLabel}</span>
              {item.badge !== undefined && typeof item.badge === 'number' && (
                <span className="absolute top-0.5 right-2 px-1 rounded-full bg-rose-500 text-white text-[9px] font-black">
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
