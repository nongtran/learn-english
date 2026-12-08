'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  Clock,
  Compass,
  Gamepad2,
  Play,
  Sparkles,
  Star,
  Target,
  Volume2,
  Zap,
} from 'lucide-react';
import { JOURNEYS } from '@/data/journeys';
import { LIBRARY_ARTICLES } from '@/data/library';
import { MASCOT_QUOTES, PLACEMENT_QUESTIONS, ROADMAP_TIERS } from '@/data/roadmap';
import { CEFRLevel, Journey, JourneyStage } from '@/types/learning';
import { useGame } from '@/context/GameContext';
import { getJourneyCompletion } from '@/lib/progress';
import { JOURNEY_THEMES } from '@/lib/themes';

interface LearningPathViewProps {
  onPlayStage: (journey: Journey, stage: JourneyStage) => void;
  onOpenJourneyMap: (levelFilter?: CEFRLevel) => void;
  onOpenArcade: () => void;
  onOpenReview: () => void;
  onOpenLibrary: () => void;
}

export default function LearningPathView({
  onPlayStage,
  onOpenJourneyMap,
  onOpenArcade,
  onOpenReview,
  onOpenLibrary,
}: LearningPathViewProps) {
  const { progress, isDoubleXp, setPlacementResult, speak, sfx } = useGame();

  // Placement test modal/inline flow state
  const [testing, setTesting] = useState(false);
  const [qIdx, setQIdx] = useState(0);
  const [pickedOpt, setPickedOpt] = useState<number | null>(null);
  const [scoreByLevel, setScoreByLevel] = useState<Record<CEFRLevel, number>>({
    A1: 0,
    A2: 0,
    B1: 0,
    B2: 0,
    C1: 0,
  });
  const [totalRight, setTotalRight] = useState(0);
  const [placementDoneLevel, setPlacementDoneLevel] = useState<CEFRLevel | null>(null);

  const mascotQuote = useMemo(
    () => MASCOT_QUOTES[(progress.streak + progress.completedArticles.length) % MASCOT_QUOTES.length],
    [progress.streak, progress.completedArticles.length]
  );

  // Determine user's active target level (from placement test, or inferred from XP, defaulting to A2)
  const activeLevel: CEFRLevel =
    progress.cefrLevel ||
    (progress.xp >= 900 ? 'C1' : progress.xp >= 500 ? 'B2' : progress.xp >= 200 ? 'B1' : 'A2');

  // Compute Smart 15-Minute Daily Routine items
  const dueSrsCount = useMemo(
    () => Object.values(progress.srsDeck).filter((c) => c.nextReviewAt <= Date.now()).length,
    [progress.srsDeck]
  );

  const nextRecommendedStage = useMemo(() => {
    // Prioritize journeys matching activeLevel first, then any uncompleted stage
    const orderedJourneys = [
      ...JOURNEYS.filter((j) => j.primaryLevel === activeLevel),
      ...JOURNEYS.filter((j) => j.primaryLevel !== activeLevel),
    ];
    for (const j of orderedJourneys) {
      for (const st of j.stages) {
        if (!progress.completedStages[st.id]) {
          return { journey: j, stage: st };
        }
      }
    }
    return { journey: JOURNEYS[0], stage: JOURNEYS[0].stages[0] };
  }, [activeLevel, progress.completedStages]);

  const recommendedArticle = useMemo(() => {
    return (
      LIBRARY_ARTICLES.find(
        (a) => a.level === activeLevel && !progress.completedArticles.includes(a.id)
      ) ||
      LIBRARY_ARTICLES.find((a) => !progress.completedArticles.includes(a.id)) ||
      LIBRARY_ARTICLES[0]
    );
  }, [activeLevel, progress.completedArticles]);

  // Placement test handlers
  const startPlacement = () => {
    sfx('click');
    setTesting(true);
    setQIdx(0);
    setPickedOpt(null);
    setTotalRight(0);
    setPlacementDoneLevel(null);
    setScoreByLevel({ A1: 0, A2: 0, B1: 0, B2: 0, C1: 0 });
  };

  const currentQuestion = PLACEMENT_QUESTIONS[qIdx];

  const handleSelectPlacementAnswer = (idx: number) => {
    if (pickedOpt !== null) return;
    setPickedOpt(idx);
    const isCorrect = idx === currentQuestion.correctIndex;
    if (isCorrect) {
      sfx('correct');
      setTotalRight((r) => r + 1);
      setScoreByLevel((prev) => ({
        ...prev,
        [currentQuestion.level]: (prev[currentQuestion.level] || 0) + 1,
      }));
    } else {
      sfx('wrong');
    }
  };

  const handleNextPlacement = () => {
    sfx('click');
    if (qIdx + 1 < PLACEMENT_QUESTIONS.length) {
      setQIdx((i) => i + 1);
      setPickedOpt(null);
    } else {
      // Calculate recommended CEFR level
      let diagnosed: CEFRLevel = 'A2';
      if (totalRight >= 7 && scoreByLevel.C1 >= 1) diagnosed = 'C1';
      else if (totalRight >= 5 && (scoreByLevel.B2 >= 1 || scoreByLevel.C1 >= 1)) diagnosed = 'B2';
      else if (totalRight >= 3) diagnosed = 'B1';
      else diagnosed = 'A2';

      setPlacementDoneLevel(diagnosed);
      setPlacementResult(diagnosed);
      sfx('victory');
    }
  };

  // =========================================================================
  // PLACEMENT TEST ACTIVE SCREEN
  // =========================================================================
  if (testing) {
    if (placementDoneLevel) {
      const matchedTier =
        ROADMAP_TIERS.find((t) => t.targetLevel === placementDoneLevel) || ROADMAP_TIERS[0];
      return (
        <div className="max-w-xl mx-auto py-6">
          <div className="card-surface p-8 text-center space-y-5 animate-pop">
            <div className="text-6xl">🦊🧭</div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold">
              Kết quả chuẩn hóa CEFR ({totalRight}/{PLACEMENT_QUESTIONS.length} câu đúng)
            </div>
            <h2 className="text-3xl font-black text-slate-900 dark:text-white">
              Trình độ đề xuất: CEFR {placementDoneLevel}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Cáo Lingo đã thiết lập lộ trình tối ưu cho bạn bắt đầu từ{' '}
              <strong className="text-emerald-600 dark:text-emerald-400">{matchedTier.title}</strong>!
              Bạn vẫn có thể tự do khám phá mọi cấp độ từ A1 đến C1 bất cứ lúc nào.
            </p>
            <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-4 text-xs font-bold text-amber-800 dark:text-amber-200">
              🎁 Phần thưởng định vị: Nhận huy hiệu CEFR Compass & XP khởi động!
            </div>
            <button
              onClick={() => setTesting(false)}
              className="btn-3d w-full py-4 rounded-2xl bg-emerald-500 border-emerald-700 hover:bg-emerald-400 text-white font-extrabold text-base"
            >
              Khám phá Lộ trình cá nhân hóa →
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="max-w-2xl mx-auto space-y-5">
        <div className="flex items-center justify-between gap-4">
          <button
            onClick={() => setTesting(false)}
            className="text-sm font-extrabold text-slate-500 hover:text-slate-900 dark:hover:text-white"
          >
            ← Thoát bài kiểm tra
          </button>
          <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
            Câu {qIdx + 1} / {PLACEMENT_QUESTIONS.length} • Cấp độ {currentQuestion.level}
          </span>
        </div>

        <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 transition-all duration-300"
            style={{ width: `${Math.round(((qIdx + 1) / PLACEMENT_QUESTIONS.length) * 100)}%` }}
          />
        </div>

        <div className="card-surface p-6 sm:p-8 space-y-5 animate-pop">
          <div className="flex items-center justify-between">
            <span className="px-2.5 py-1 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-xs font-extrabold">
              {currentQuestion.skill} Check • {currentQuestion.level}
            </span>
          </div>

          {currentQuestion.audioText && (
            <div className="flex items-center gap-3 p-4 rounded-2xl bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800">
              <button
                onClick={() => speak(currentQuestion.audioText!)}
                className="btn-3d px-4 py-2.5 rounded-xl bg-sky-500 border-sky-700 hover:bg-sky-400 text-white font-extrabold text-xs flex items-center gap-2 shrink-0"
              >
                <Volume2 className="w-4 h-4" /> Nghe câu nói
              </button>
              <span className="text-xs text-slate-600 dark:text-slate-300">
                Nhấn để nghe phát âm tiếng Anh rồi chọn đáp án đúng bên dưới.
              </span>
            </div>
          )}

          <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
            {currentQuestion.question}
          </h3>

          <div className="space-y-2.5">
            {currentQuestion.options.map((opt, idx) => {
              const isPicked = pickedOpt === idx;
              const isRight = idx === currentQuestion.correctIndex;
              let cls =
                'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-indigo-400';
              if (pickedOpt !== null) {
                if (isRight) {
                  cls = 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-800 dark:text-emerald-200';
                } else if (isPicked) {
                  cls = 'bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-800 dark:text-rose-200';
                }
              }
              return (
                <button
                  key={idx}
                  disabled={pickedOpt !== null}
                  onClick={() => handleSelectPlacementAnswer(idx)}
                  className={`btn-3d w-full p-4 rounded-2xl border-2 text-left font-bold text-sm sm:text-base flex items-center gap-3 ${cls}`}
                >
                  <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-black flex items-center justify-center shrink-0">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {pickedOpt !== null && (
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-pop">
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                💡 {currentQuestion.explanation}
              </p>
              <button
                onClick={handleNextPlacement}
                className="btn-3d shrink-0 px-6 py-3 rounded-xl bg-emerald-500 border-emerald-700 hover:bg-emerald-400 text-white font-extrabold text-sm"
              >
                {qIdx + 1 < PLACEMENT_QUESTIONS.length ? 'Câu tiếp theo →' : 'Xem kết quả CEFR!'}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  // =========================================================================
  // MAIN LEARNING PATH VIEW
  // =========================================================================
  return (
    <div className="space-y-7">
      {/* Mascot Hero + Placement Test Banner */}
      <div className="rounded-3xl p-6 bg-gradient-to-r from-indigo-600 via-violet-600 to-emerald-600 text-white border-b-4 border-indigo-900 shadow-lg relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="w-16 h-16 rounded-2xl bg-white/15 backdrop-blur flex items-center justify-center text-4xl shrink-0 shadow-inner animate-float">
              🦊
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-extrabold">
                  Lộ trình chuẩn CEFR Quốc tế
                </span>
                {progress.cefrLevel && (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-xs font-black">
                    Trình độ của bạn: {progress.cefrLevel}
                  </span>
                )}
                {isDoubleXp && (
                  <span className="px-2.5 py-0.5 rounded-full bg-cyan-300 text-slate-950 text-xs font-black animate-pulse">
                    ⚡ ĐANG BẬT X2 XP!
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                Chào mừng trở lại LingoQuest!
              </h1>
              <p className="text-xs sm:text-sm text-white/90 italic max-w-2xl">{mascotQuote}</p>
            </div>
          </div>

          <button
            onClick={startPlacement}
            className="btn-3d shrink-0 px-5 py-3.5 rounded-2xl bg-amber-400 border-amber-600 hover:bg-amber-300 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-md"
          >
            <Compass className="w-4 h-4" />
            {progress.placementCompleted
              ? 'Kiểm tra lại trình độ (2p)'
              : 'Test trình độ 2 phút (+45 XP)'}
          </button>
        </div>
      </div>

      {/* ================================================================= */}
      {/* TODAY'S 15-MINUTE SMART ROUTINE (DUOLINGO + MEMRISE + BBC LOOP)   */}
      {/* ================================================================= */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Target className="w-5 h-5 text-emerald-500" /> Lộ Trình 15 Phút Hôm Nay (3 Bước Vàng)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Công thức khoa học kết hợp Khởi động não (Memrise) → Thực chiến (Busuu/Duolingo) → Nghe đọc thực tế (BBC/VOA).
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Step 1: Warm-up */}
          <div className="card-surface p-5 flex flex-col justify-between gap-4 border-indigo-200 dark:border-indigo-900/70">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-xs font-extrabold">
                  Bước 1 • 2 phút
                </span>
                {dueSrsCount > 0 ? (
                  <Brain className="w-5 h-5 text-indigo-500" />
                ) : (
                  <Gamepad2 className="w-5 h-5 text-rose-500" />
                )}
              </div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                {dueSrsCount > 0
                  ? `Ôn nhanh ${dueSrsCount} từ SRS đến hạn`
                  : 'Khởi động não với Game Arcade'}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {dueSrsCount > 0
                  ? 'Củng cố trí nhớ dài hạn Leitner Box trước khi nạp kiến thức mới.'
                  : 'Chơi 1 ván Wordshake Blitz hoặc Gỡ Bom Từ Vựng để kích hoạt phản xạ tiếng Anh!'}
              </p>
            </div>
            <button
              onClick={() => {
                sfx('click');
                if (dueSrsCount > 0) onOpenReview();
                else onOpenArcade();
              }}
              className="btn-3d w-full py-2.5 rounded-xl bg-indigo-500 border-indigo-700 hover:bg-indigo-400 text-white font-extrabold text-xs flex items-center justify-center gap-1.5"
            >
              {dueSrsCount > 0 ? 'Vào ôn SRS ngay' : 'Chơi Game Khởi Động'} <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Step 2: Core Journey Stage */}
          <div className="card-surface p-5 flex flex-col justify-between gap-4 border-emerald-300 dark:border-emerald-800 ring-2 ring-emerald-500/20">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold">
                  Bước 2 Trọng tâm • 8 phút
                </span>
                <Zap className="w-5 h-5 text-amber-500 fill-amber-400" />
              </div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                {nextRecommendedStage.journey.emoji} {nextRecommendedStage.stage.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Thuộc hành trình <strong>{nextRecommendedStage.journey.title}</strong> (
                {nextRecommendedStage.journey.levelRange}) • +{nextRecommendedStage.stage.xpReward} XP
              </p>
            </div>
            <button
              onClick={() => {
                sfx('click');
                onPlayStage(nextRecommendedStage.journey, nextRecommendedStage.stage);
              }}
              className="btn-3d w-full py-2.5 rounded-xl bg-emerald-500 border-emerald-700 hover:bg-emerald-400 text-white font-extrabold text-xs flex items-center justify-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5 fill-current" /> Học chặng tiếp theo
            </button>
          </div>

          {/* Step 3: Real-world BBC/VOA/TED Input */}
          <div className="card-surface p-5 flex flex-col justify-between gap-4 border-amber-200 dark:border-amber-900/70">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 text-xs font-extrabold">
                  Bước 3 • 5 phút
                </span>
                <BookOpen className="w-5 h-5 text-amber-500" />
              </div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white line-clamp-1">
                {recommendedArticle.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                {recommendedArticle.level} • {recommendedArticle.subtitle}
              </p>
            </div>
            <button
              onClick={() => {
                sfx('click');
                onOpenLibrary();
              }}
              className="btn-3d w-full py-2.5 rounded-xl bg-amber-500 border-amber-700 hover:bg-amber-400 text-white font-extrabold text-xs flex items-center justify-center gap-1.5"
            >
              Đọc & Nghe chuẩn bản xứ <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* ================================================================= */}
      {/* 4-TIER CEFR VISUAL ROADMAP                                        */}
      {/* ================================================================= */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-500" /> Bản Đồ Lộ Trình 4 Cấp Độ (A1 → C1)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Mỗi cấp độ đi kèm mục tiêu thực tế &ldquo;Can-Do&rdquo; rõ ràng và các hành trình chủ đề tương ứng.
            </p>
          </div>
          <button
            onClick={() => {
              sfx('click');
              onOpenJourneyMap();
            }}
            className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 hover:underline"
          >
            Xem toàn bộ Bản đồ S-Curve →
          </button>
        </div>

        <div className="space-y-5 relative">
          {ROADMAP_TIERS.map((tier) => {
            const theme = JOURNEY_THEMES[tier.theme];
            const tierJourneys = tier.journeyIds
              .map((id) => JOURNEYS.find((j) => j.id === id))
              .filter((j): j is Journey => Boolean(j));

            const totalStages = tierJourneys.reduce((acc, j) => acc + j.stages.length, 0);
            const completedStages = tierJourneys.reduce(
              (acc, j) => acc + getJourneyCompletion(j, progress).completed,
              0
            );
            const tierPct = totalStages > 0 ? Math.round((completedStages / totalStages) * 100) : 0;
            const isRecommendedTier = tier.targetLevel === activeLevel;

            return (
              <div
                key={tier.id}
                className={`card-surface p-5 sm:p-6 transition-all ${
                  isRecommendedTier
                    ? 'ring-2 ring-emerald-500 border-emerald-400 dark:border-emerald-700 shadow-md'
                    : ''
                }`}
              >
                {/* Tier Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded-lg text-xs font-black ${theme.badgeBg}`}>
                        CEFR {tier.levelLabel}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-400">
                        <Clock className="w-3.5 h-3.5" /> {tier.estimatedHours}
                      </span>
                      {isRecommendedTier && (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-white text-[11px] font-black">
                          ★ Chặng trọng tâm của bạn
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                      <span>{tier.emoji}</span>
                      <span>{tier.title}</span>
                    </h3>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {tier.subtitle}
                    </p>
                  </div>

                  <div className="sm:text-right shrink-0 min-w-[140px]">
                    <div className="text-xs font-extrabold text-slate-500">
                      Hoàn thành: {completedStages}/{totalStages} bài ({tierPct}%)
                    </div>
                    <div className="h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mt-1.5">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${theme.progressBar}`}
                        style={{ width: `${tierPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Can-Do Outcomes */}
                <div className={`mt-4 rounded-2xl p-4 ${theme.softBg} space-y-1.5`}>
                  <div className={`text-xs font-extrabold uppercase tracking-wider ${theme.textAccent}`}>
                    🎯 Kết quả đạt được sau chặng này (Can-Do Milestones):
                  </div>
                  <ul className="space-y-1">
                    {tier.canDoStatements.map((stmt, idx) => (
                      <li
                        key={idx}
                        className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 flex items-start gap-2"
                      >
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            tierPct === 100 ? 'text-emerald-500' : 'text-slate-400'
                          }`}
                        />
                        <span>{stmt}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Journeys inside this Tier */}
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {tierJourneys.map((journey) => {
                    const jStats = getJourneyCompletion(journey, progress);
                    const nextStage =
                      journey.stages.find((s) => !progress.completedStages[s.id]) ||
                      journey.stages[0];

                    return (
                      <div
                        key={journey.id}
                        className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between gap-3 bg-white dark:bg-slate-900 hover:border-slate-400 dark:hover:border-slate-600 transition"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-2xl">{journey.emoji}</span>
                            <span className="text-xs font-bold text-amber-500 flex items-center gap-0.5">
                              <Star className="w-3.5 h-3.5 fill-amber-400" />
                              {jStats.stars}/{jStats.maxStars}
                            </span>
                          </div>
                          <h4 className="font-extrabold text-sm text-slate-900 dark:text-white mt-1.5">
                            {journey.title}
                          </h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-2">
                            {journey.subtitle}
                          </p>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
                            <span>
                              {jStats.completed}/{jStats.total} chặng
                            </span>
                            <span>{jStats.percent}%</span>
                          </div>
                          <button
                            onClick={() => {
                              sfx('click');
                              onPlayStage(journey, nextStage);
                            }}
                            className="btn-3d w-full py-2 rounded-xl bg-slate-900 dark:bg-emerald-500 border-slate-700 dark:border-emerald-700 text-white dark:text-slate-950 text-xs font-extrabold hover:opacity-95 flex items-center justify-center gap-1.5"
                          >
                            <Play className="w-3 h-3 fill-current" />
                            {jStats.completed === 0
                              ? 'Bắt đầu Journey'
                              : jStats.completed === jStats.total
                              ? 'Ôn lại Journey'
                              : `Tiếp: Chặng ${nextStage.order}`}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
