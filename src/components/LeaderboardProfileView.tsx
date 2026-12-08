'use client';

import React, { useState } from 'react';
import {
  Award,
  Flame,
  Moon,
  RotateCcw,
  Sun,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useGame } from '@/context/GameContext';
import { BADGE_DEFS, buildLeaderboard } from '@/lib/progress';

export default function LeaderboardProfileView() {
  const { progress, updateSettings, resetProgress, sfx, speak } = useGame();
  const [confirmReset, setConfirmReset] = useState(false);

  const leaderboard = buildLeaderboard(progress.xp, progress.streak);
  const userRank = leaderboard.findIndex((e) => e.isUser) + 1;
  const leagueName =
    progress.xp >= 1000
      ? 'Diamond League 💎'
      : progress.xp >= 500
      ? 'Gold League 🥇'
      : progress.xp >= 200
      ? 'Silver League 🥈'
      : 'Bronze League 🥉';

  return (
    <div className="space-y-6">
      {/* League Leaderboard */}
      <div className="card-surface p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Giải Đấu Tuần Này
            </span>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2 mt-0.5">
              <Trophy className="w-6 h-6 text-amber-500" /> {leagueName}
            </h2>
          </div>
          <div className="px-4 py-2 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-sm font-extrabold text-amber-800 dark:text-amber-300">
            Hạng hiện tại: #{userRank}
          </div>
        </div>

        <div className="space-y-2">
          {leaderboard.map((entry, idx) => {
            const rank = idx + 1;
            return (
              <div
                key={entry.id}
                className={`flex items-center justify-between gap-3 p-3.5 rounded-2xl border-2 transition ${
                  entry.isUser
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400 dark:border-emerald-700 shadow-sm'
                    : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-8 h-8 rounded-xl flex items-center justify-center font-black text-sm shrink-0 ${
                      rank === 1
                        ? 'bg-amber-400 text-slate-950'
                        : rank === 2
                        ? 'bg-slate-300 text-slate-900'
                        : rank === 3
                        ? 'bg-orange-300 text-slate-950'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    {rank}
                  </span>
                  <span className="text-2xl">{entry.avatar}</span>
                  <div className="min-w-0">
                    <div className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white truncate">
                      {entry.name}
                    </div>
                    <div className="text-xs text-slate-500 flex items-center gap-2">
                      <span>CEFR {entry.level}</span>
                      <span className="inline-flex items-center gap-0.5 text-orange-500 font-bold">
                        <Flame className="w-3 h-3 fill-orange-500" /> {entry.streak} ngày
                      </span>
                    </div>
                  </div>
                </div>
                <div className="font-black text-sm sm:text-base text-amber-600 dark:text-amber-400 shrink-0">
                  {entry.xp} XP
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Achievements & Trophies */}
      <div className="card-surface p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="w-5 h-5 text-indigo-500" /> Bộ Sưu Tập Huy Hiệu ({progress.badges.length}/
            {BADGE_DEFS.length})
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {BADGE_DEFS.map((b) => {
            const unlocked = progress.badges.includes(b.id);
            return (
              <div
                key={b.id}
                className={`p-4 rounded-2xl border-2 flex items-start gap-3 transition ${
                  unlocked
                    ? 'bg-amber-50/60 dark:bg-amber-950/30 border-amber-300 dark:border-amber-800'
                    : 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 opacity-55 grayscale'
                }`}
              >
                <span className="text-3xl leading-none">{b.emoji}</span>
                <div>
                  <div className="font-extrabold text-sm text-slate-900 dark:text-white">
                    {b.name}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {b.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Audio & Display Settings */}
      <div className="card-surface p-6 space-y-4">
        <h3 className="text-xl font-black text-slate-900 dark:text-white">Cài Đặt Học Tập</h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Accent */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 space-y-2">
            <div className="text-xs font-extrabold uppercase text-slate-500">Giọng đọc mặc định</div>
            <div className="flex gap-2">
              {[
                { code: 'en-GB' as const, label: '🇬🇧 Anh-Anh (BBC)' },
                { code: 'en-US' as const, label: '🇺🇸 Anh-Mỹ (VOA)' },
              ].map((a) => (
                <button
                  key={a.code}
                  onClick={() => {
                    updateSettings({ accent: a.code });
                    speak('Welcome to LingoQuest!', a.code);
                  }}
                  className={`flex-1 py-2 px-3 rounded-xl text-xs font-extrabold border-2 transition ${
                    progress.settings.accent === a.code
                      ? 'bg-emerald-500 border-emerald-600 text-white'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {a.label}
                </button>
              ))}
            </div>
          </div>

          {/* Speech Rate */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 space-y-2">
            <div className="text-xs font-extrabold uppercase text-slate-500">Tốc độ giọng đọc</div>
            <div className="flex gap-2">
              {[0.75, 1.0, 1.2].map((rate) => (
                <button
                  key={rate}
                  onClick={() => {
                    sfx('click');
                    updateSettings({ speechRate: rate });
                  }}
                  className={`flex-1 py-2 rounded-xl text-xs font-extrabold border-2 transition ${
                    progress.settings.speechRate === rate
                      ? 'bg-indigo-500 border-indigo-600 text-white'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {rate}x
                </button>
              ))}
            </div>
          </div>

          {/* Sound Effects */}
          <button
            onClick={() => updateSettings({ soundEnabled: !progress.settings.soundEnabled })}
            className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between font-bold text-sm"
          >
            <span className="flex items-center gap-2">
              {progress.settings.soundEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-500" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400" />
              )}
              Hiệu ứng âm thanh game
            </span>
            <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
              {progress.settings.soundEnabled ? 'ĐANG BẬT' : 'ĐANG TẮT'}
            </span>
          </button>

          {/* Dark Mode */}
          <button
            onClick={() => {
              sfx('click');
              updateSettings({ darkMode: !progress.settings.darkMode });
            }}
            className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between font-bold text-sm"
          >
            <span className="flex items-center gap-2">
              {progress.settings.darkMode ? (
                <Moon className="w-4 h-4 text-indigo-400" />
              ) : (
                <Sun className="w-4 h-4 text-amber-500" />
              )}
              Giao diện tối (Dark Mode)
            </span>
            <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
              {progress.settings.darkMode ? 'TỐI' : 'SÁNG'}
            </span>
          </button>
        </div>

        {/* Reset Progress */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            Tiến trình được lưu tự động trên trình duyệt (LocalStorage).
          </span>
          {!confirmReset ? (
            <button
              onClick={() => setConfirmReset(true)}
              className="text-xs font-bold text-rose-600 hover:underline flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Đặt lại tiến trình
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  resetProgress();
                  setConfirmReset(false);
                }}
                className="px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-bold"
              >
                Xác nhận xóa
              </button>
              <button
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 text-xs font-bold"
              >
                Hủy
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
