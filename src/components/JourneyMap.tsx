'use client';

import React, { useState } from 'react';
import {
  BookOpen,
  Check,
  Crown,
  Headphones,
  Layers,
  Lock,
  Play,
  Puzzle,
  Sparkles,
  Star,
  Unlock,
  Zap,
} from 'lucide-react';
import { JOURNEYS } from '@/data/journeys';
import { CEFRLevel, Journey, JourneyStage, StageType } from '@/types/learning';
import { useGame } from '@/context/GameContext';
import { getJourneyCompletion, isStageUnlocked } from '@/lib/progress';
import { JOURNEY_THEMES } from '@/lib/themes';
import { JOURNEY_EN_META, tr } from '@/lib/i18n';

interface JourneyMapProps {
  onPlayStage: (journey: Journey, stage: JourneyStage) => void;
}

const STAGE_ICON: Record<StageType, React.ReactNode> = {
  flashcards: <Layers className="w-6 h-6" />,
  listening: <Headphones className="w-6 h-6" />,
  sentence: <Puzzle className="w-6 h-6" />,
  speed_quiz: <Zap className="w-6 h-6" />,
  boss: <Crown className="w-7 h-7" />,
};

const STAGE_LABEL: Record<StageType, string> = {
  flashcards: 'Flashcard Forge',
  listening: 'Listening Lab',
  sentence: 'Sentence Builder',
  speed_quiz: 'Speed Quiz',
  boss: 'Boss Challenge',
};

const NODE_OFFSETS = [
  'translate-x-0',
  'translate-x-10 sm:translate-x-16',
  '-translate-x-8 sm:-translate-x-14',
  'translate-x-8 sm:translate-x-14',
  'translate-x-0',
];

export default function JourneyMap({ onPlayStage }: JourneyMapProps) {
  const { progress, updateSettings, sfx } = useGame();
  const lang = progress.settings.uiLang || 'vi';
  const [selectedLevel, setSelectedLevel] = useState<'ALL' | CEFRLevel>('ALL');
  const [activeJourneyId, setActiveJourneyId] = useState<string>(JOURNEYS[0].id);

  const levelFilters: Array<{ id: 'ALL' | CEFRLevel; label: string }> = [
    { id: 'ALL', label: tr(lang, 'Tất cả (A1–C1)', 'All Levels (A1–C1)') },
    { id: 'A2', label: tr(lang, 'A1–A2 Cơ bản', 'A1–A2 Foundation') },
    { id: 'B1', label: tr(lang, 'B1 Trung cấp', 'B1 Intermediate') },
    { id: 'B2', label: tr(lang, 'B2 Khá', 'B2 Upper-Int') },
    { id: 'C1', label: tr(lang, 'C1 Nâng cao', 'C1 Advanced') },
  ];

  const filteredJourneys =
    selectedLevel === 'ALL'
      ? JOURNEYS
      : JOURNEYS.filter((j) => j.primaryLevel === selectedLevel);

  const activeJourney =
    filteredJourneys.find((j) => j.id === activeJourneyId) || filteredJourneys[0] || JOURNEYS[0];
  const activeEnMeta = JOURNEY_EN_META[activeJourney.id];
  const theme = JOURNEY_THEMES[activeJourney.theme];
  const stats = getJourneyCompletion(activeJourney, progress);

  return (
    <div className="space-y-6">
      {/* Top Level Filter + Free Explore Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {levelFilters.map((f) => {
            const active = selectedLevel === f.id;
            return (
              <button
                key={f.id}
                onClick={() => {
                  sfx('click');
                  setSelectedLevel(f.id);
                }}
                className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-bold transition-all border-2 ${
                  active
                    ? 'bg-slate-900 text-white border-slate-900 dark:bg-emerald-500 dark:border-emerald-500 dark:text-slate-950 shadow-sm'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <button
          onClick={() => {
            sfx('click');
            updateSettings({ freeExplore: !progress.settings.freeExplore });
          }}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border-2 transition-all ${
            progress.settings.freeExplore
              ? 'bg-amber-100 border-amber-400 text-amber-900 dark:bg-amber-950/60 dark:border-amber-700 dark:text-amber-300'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 hover:text-slate-800 dark:text-slate-400'
          }`}
          title={tr(
            lang,
            'Mở khóa tự do mọi chặng để trải nghiệm ngay',
            'Unlock all stages freely to jump anywhere'
          )}
        >
          {progress.settings.freeExplore ? (
            <>
              <Unlock className="w-3.5 h-3.5" /> Free Explore: ON
            </>
          ) : (
            <>
              <Lock className="w-3.5 h-3.5" /> {tr(lang, 'Chế độ Hành Trình', 'Guided Progression')}
            </>
          )}
        </button>
      </div>

      {/* Journey Selector Strip (Topic Worlds) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filteredJourneys.map((journey) => {
          const jStats = getJourneyCompletion(journey, progress);
          const jTheme = JOURNEY_THEMES[journey.theme];
          const jEn = JOURNEY_EN_META[journey.id];
          const isSelected = journey.id === activeJourney.id;
          return (
            <button
              key={journey.id}
              onClick={() => {
                sfx('click');
                setActiveJourneyId(journey.id);
              }}
              className={`text-left p-4 rounded-2xl border-2 transition-all relative overflow-hidden ${
                isSelected
                  ? `border-slate-900 dark:border-white bg-white dark:bg-slate-900 shadow-md ring-2 ring-offset-2 dark:ring-offset-slate-950 ${jTheme.nodeRing}`
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <span className="text-2xl leading-none">{journey.emoji}</span>
                <span className={`px-2 py-0.5 rounded-lg text-[11px] font-extrabold ${jTheme.badgeBg}`}>
                  {journey.levelRange}
                </span>
              </div>
              <h3 className="font-extrabold text-slate-900 dark:text-white text-sm sm:text-base leading-tight">
                {journey.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                {lang === 'en' && jEn ? jEn.subtitle : journey.subtitle}
              </p>
              <div className="mt-3">
                <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400 mb-1">
                  <span>
                    {jStats.completed}/{jStats.total} {tr(lang, 'chặng', 'stages')}
                  </span>
                  <span className="flex items-center gap-0.5 text-amber-500">
                    <Star className="w-3 h-3 fill-amber-400" />
                    {jStats.stars}/{jStats.maxStars}
                  </span>
                </div>
                <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${jTheme.progressBar}`}
                    style={{ width: `${jStats.percent}%` }}
                  />
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Journey Hero Banner */}
      <div className={`rounded-3xl p-6 text-white border-b-4 shadow-lg ${theme.bannerBg} ${theme.bannerBorder}`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-bold">
              <BookOpen className="w-3.5 h-3.5" />
              <span>{activeJourney.sourceInspiration}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
              <span>{activeJourney.emoji}</span>
              <span>{activeJourney.title}</span>
              <span className="text-sm font-bold bg-black/20 px-2.5 py-0.5 rounded-lg">
                {activeJourney.levelRange}
              </span>
            </h2>
            <p className="text-sm sm:text-base text-white/90 max-w-2xl">
              {lang === 'en' && activeEnMeta ? activeEnMeta.description : activeJourney.description}
            </p>
          </div>
          <div className="shrink-0 bg-black/20 backdrop-blur-sm rounded-2xl p-3.5 text-center min-w-[130px]">
            <div className="text-xs font-semibold text-white/80 uppercase tracking-wider">
              {tr(lang, 'Tiến độ', 'Progress')}
            </div>
            <div className="text-2xl font-black mt-0.5">{stats.percent}%</div>
            <div className="text-xs text-white/85 flex items-center justify-center gap-1 mt-0.5">
              <Crown className="w-3.5 h-3.5 text-amber-300" />
              {activeJourney.trophyName}
            </div>
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-white/20 text-xs sm:text-sm text-white/90 flex items-center gap-2">
          <Sparkles className="w-4 h-4 shrink-0 text-amber-200" />
          <span className="italic">
            {lang === 'en' && activeEnMeta ? activeEnMeta.storySetting : activeJourney.storySetting}
          </span>
        </div>
      </div>

      {/* Interactive Winding Journey Path */}
      <div className="card-surface p-6 sm:p-10 relative overflow-hidden">
        <div className="max-w-lg mx-auto relative">
          <div
            aria-hidden="true"
            className="absolute left-1/2 top-10 bottom-10 -translate-x-1/2 w-1.5 rounded-full bg-gradient-to-b from-slate-200 via-slate-300 to-slate-200 dark:from-slate-800 dark:via-slate-700 dark:to-slate-800"
          />

          <div className="space-y-10 relative z-10">
            {activeJourney.stages.map((stage, idx) => {
              const unlocked = isStageUnlocked(activeJourney, idx, progress);
              const record = progress.completedStages[stage.id];
              const isCompleted = Boolean(record);
              const isNextCurrent =
                unlocked &&
                !isCompleted &&
                activeJourney.stages
                  .slice(0, idx)
                  .every((prev) => Boolean(progress.completedStages[prev.id]));
              const offsetClass = NODE_OFFSETS[idx % NODE_OFFSETS.length];
              const isBoss = stage.type === 'boss';

              return (
                <div key={stage.id} className={`flex flex-col items-center ${offsetClass}`}>
                  {isNextCurrent && (
                    <div className="mb-2 px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-xs font-extrabold uppercase tracking-wider shadow-md animate-bounce">
                      {tr(lang, 'Chặng tiếp theo!', 'Next Stage!')}
                    </div>
                  )}

                  <div className="flex items-center gap-4 sm:gap-5 w-full max-w-md justify-center">
                    <button
                      disabled={!unlocked}
                      onClick={() => {
                        sfx('click');
                        onPlayStage(activeJourney, stage);
                      }}
                      aria-label={`Play ${stage.title}`}
                      className={`relative shrink-0 rounded-full flex items-center justify-center transition-all duration-150 ${
                        isBoss ? 'w-24 h-24' : 'w-20 h-20'
                      } ${
                        unlocked
                          ? `${theme.nodeBg} ${theme.nodeBorder} text-white border-b-[6px] active:border-b-0 active:translate-y-1.5 shadow-lg ${
                              isNextCurrent ? `ring-4 ${theme.nodeRing}` : ''
                            }`
                          : 'bg-slate-200 dark:bg-slate-800 border-b-[6px] border-slate-300 dark:border-slate-700 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      {isCompleted ? (
                        <div className="flex flex-col items-center">
                          {isBoss ? <Crown className="w-8 h-8 text-amber-200" /> : <Check className="w-8 h-8 stroke-[3]" />}
                        </div>
                      ) : unlocked ? (
                        STAGE_ICON[stage.type]
                      ) : (
                        <Lock className="w-6 h-6" />
                      )}

                      <span className="absolute -top-1 -right-1 w-7 h-7 rounded-full bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 text-xs font-extrabold flex items-center justify-center shadow-sm">
                        {isBoss ? '👑' : stage.order}
                      </span>
                    </button>

                    <div
                      onClick={() => {
                        if (!unlocked) return;
                        sfx('click');
                        onPlayStage(activeJourney, stage);
                      }}
                      className={`flex-1 rounded-2xl p-3.5 sm:p-4 border-2 transition-all ${
                        unlocked
                          ? 'cursor-pointer bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-400 dark:hover:border-slate-600 shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-900/50 border-slate-200/70 dark:border-slate-800/70 opacity-70'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-[11px] font-extrabold uppercase tracking-wider ${theme.textAccent}`}>
                          {STAGE_LABEL[stage.type]}
                        </span>
                        <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/50 px-2 py-0.5 rounded-md">
                          +{stage.xpReward} XP
                        </span>
                      </div>
                      <h4 className="font-extrabold text-slate-900 dark:text-white text-sm sm:text-base mt-0.5">
                        {stage.title}
                      </h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {lang === 'en'
                          ? `${STAGE_LABEL[stage.type]} • ~${stage.estimatedMinutes} min`
                          : stage.subtitle}
                      </p>

                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3].map((starNum) => (
                            <Star
                              key={starNum}
                              className={`w-4 h-4 ${
                                (record?.stars || 0) >= starNum
                                  ? 'text-amber-400 fill-amber-400'
                                  : 'text-slate-200 dark:text-slate-700'
                              }`}
                            />
                          ))}
                        </div>

                        {unlocked && (
                          <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                            <Play className="w-3.5 h-3.5 fill-current" />
                            {isCompleted ? tr(lang, 'Chơi lại', 'Replay') : tr(lang, 'Bắt đầu', 'Start')}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
