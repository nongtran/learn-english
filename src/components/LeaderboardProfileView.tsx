'use client';

import React, { useState } from 'react';
import {
  Award,
  Flame,
  Globe,
  Moon,
  RotateCcw,
  Sun,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useGame } from '@/context/GameContext';
import { BADGE_DEFS, buildLeaderboard } from '@/lib/progress';
import { BADGE_DESC_EN, tr } from '@/lib/i18n';

export default function LeaderboardProfileView() {
  const { progress, updateSettings, resetProgress, sfx, speak } = useGame();
  const lang = progress.settings.uiLang || 'vi';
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
              {tr(lang, 'Giải Đấu Tuần Này', 'Weekly League Standings')}
            </span>
            <h2 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2 mt-0.5">
              <Trophy className="w-6 h-6 text-amber-500" /> {leagueName}
            </h2>
          </div>
          <div className="px-4 py-2 rounded-2xl bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-sm font-extrabold text-amber-800 dark:text-amber-300">
            {tr(lang, `Hạng hiện tại: #${userRank}`, `Current Rank: #${userRank}`)}
          </div>
        </div>

        <div className="space-y-2">
          {leaderboard.map((entry, idx) => {
            const rank = idx + 1;
            const displayName = entry.isUser ? tr(lang, 'Bạn (You)', 'You') : entry.name;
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
                      {displayName}
                    </div>
                    <div className="text-xs text-slate-500 flex items-center gap-2">
                      <span>CEFR {entry.level}</span>
                      <span className="inline-flex items-center gap-0.5 text-orange-500 font-bold">
                        <Flame className="w-3 h-3 fill-orange-500" /> {entry.streak}{' '}
                        {tr(lang, 'ngày', 'days')}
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
            <Award className="w-5 h-5 text-indigo-500" />
            {tr(lang, 'Bộ Sưu Tập Huy Hiệu', 'Achievement Badges')} ({progress.badges.length}/
            {BADGE_DEFS.length})
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {BADGE_DEFS.map((b) => {
            const unlocked = progress.badges.includes(b.id);
            const desc =
              lang === 'en'
                ? BADGE_DESC_EN[b.id] ||
                  (b.id.startsWith('trophy-')
                    ? `Complete 100% of the ${b.name} journey`
                    : b.description)
                : b.description;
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
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Audio, Language & Display Settings */}
      <div className="card-surface p-6 space-y-4">
        <h3 className="text-xl font-black text-slate-900 dark:text-white">
          {tr(lang, 'Cài Đặt Học Tập & Ngôn Ngữ', 'Language & Study Settings')}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Display Language (VI / EN) */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 space-y-2 sm:col-span-2">
            <div className="text-xs font-extrabold uppercase text-slate-500 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-emerald-500" />
              {tr(lang, 'Ngôn ngữ hiển thị giao diện (Display Language)', 'Website Display Language')}
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => {
                  sfx('click');
                  updateSettings({ uiLang: 'vi' });
                }}
                className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold border-2 transition ${
                  lang === 'vi'
                    ? 'bg-emerald-500 border-emerald-600 text-white'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                }`}
              >
                🇻🇳 Tiếng Việt (Song ngữ Việt – Anh)
              </button>
              <button
                onClick={() => {
                  sfx('click');
                  updateSettings({ uiLang: 'en' });
                }}
                className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-extrabold border-2 transition ${
                  lang === 'en'
                    ? 'bg-emerald-500 border-emerald-600 text-white'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700'
                }`}
              >
                🇬🇧 English (Full English Immersion)
              </button>
            </div>
          </div>

          {/* Accent */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 space-y-2">
            <div className="text-xs font-extrabold uppercase text-slate-500">
              {tr(lang, 'Giọng đọc tiếng Anh', 'Default Spoken Accent')}
            </div>
            <div className="flex gap-2">
              {[
                {
                  code: 'en-GB' as const,
                  label: tr(lang, '🇬🇧 Anh-Anh (BBC)', '🇬🇧 British (BBC)'),
                },
                {
                  code: 'en-US' as const,
                  label: tr(lang, '🇺🇸 Anh-Mỹ (VOA)', '🇺🇸 American (VOA)'),
                },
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
            <div className="text-xs font-extrabold uppercase text-slate-500">
              {tr(lang, 'Tốc độ giọng đọc', 'Speech Speed')}
            </div>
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
              {tr(lang, 'Hiệu ứng âm thanh game', 'Game Sound Effects')}
            </span>
            <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
              {progress.settings.soundEnabled
                ? tr(lang, 'ĐANG BẬT', 'ON')
                : tr(lang, 'ĐANG TẮT', 'OFF')}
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
              {tr(lang, 'Giao diện tối (Dark Mode)', 'Dark Mode Theme')}
            </span>
            <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
              {progress.settings.darkMode
                ? tr(lang, 'TỐI', 'DARK')
                : tr(lang, 'SÁNG', 'LIGHT')}
            </span>
          </button>
        </div>

        {/* Reset Progress */}
        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            {tr(
              lang,
              'Tiến trình được lưu tự động trên trình duyệt (LocalStorage).',
              'Progress is saved automatically in your browser (LocalStorage).'
            )}
          </span>
          {!confirmReset ? (
            <button
              onClick={() => setConfirmReset(true)}
              className="text-xs font-bold text-rose-600 hover:underline flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              {tr(lang, 'Đặt lại tiến trình', 'Reset Progress')}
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
                {tr(lang, 'Xác nhận xóa', 'Confirm Reset')}
              </button>
              <button
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1 rounded-lg bg-slate-200 dark:bg-slate-800 text-xs font-bold"
              >
                {tr(lang, 'Hủy', 'Cancel')}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
