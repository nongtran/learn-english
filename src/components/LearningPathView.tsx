'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Brain,
  CheckCircle2,
  ChevronDown,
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
import {
  JOURNEY_EN_META,
  MASCOT_QUOTES_EN,
  ROADMAP_TIERS_EN,
  tr,
} from '@/lib/i18n';

interface LearningPathViewProps {
  onPlayStage: (journey: Journey, stage: JourneyStage) => void;
  onOpenJourneyMap: (levelFilter?: CEFRLevel) => void;
  onOpenArcade: () => void;
  onOpenReview: () => void;
  onOpenLibrary: () => void;
}

const PLACEMENT_EN_Q: Record<
  string,
  { question: string; options?: string[]; explanation: string }
> = {
  'pq-1': {
    question: 'Which is the most polite way to order tea in a London café?',
    explanation: '"Could I have..., please?" is the gold standard for polite A1–A2 requests.',
  },
  'pq-2': {
    question: 'Listen to the audio and pick the exact item the speaker requested:',
    options: ['A recipe (cooking instructions)', 'A receipt (proof of payment)', 'A ticket', 'A menu'],
    explanation: '"Receipt" is pronounced /rɪˈsiːt/ (silent p) and means proof of payment.',
  },
  'pq-3': {
    question: '"We are running out of time, so let\'s ___ the meeting and share the notes."',
    explanation: '"Wrap up" is an essential B1 workplace phrasal verb meaning to bring a meeting to a close.',
  },
  'pq-4': {
    question: 'Choose the grammatically CORRECT sentence:',
    explanation: 'In English, never pair "Although" with "but" in the same sentence.',
  },
  'pq-5': {
    question: 'Calling generative AI "a double-edged sword" means:',
    explanation: '"A double-edged sword" describes something with both strong benefits and serious drawbacks.',
  },
  'pq-6': {
    question: 'Listen to the audio: What does "resonated deeply with" mean?',
    options: [
      'Caused an angry argument with the audience',
      'Evoked strong shared emotion and connection in the audience',
      'Made the audience fall asleep',
      'Was strongly rejected by the audience',
    ],
    explanation: '"Resonate with someone" (B2) means creating a deep emotional connection with listeners.',
  },
  'pq-7': {
    question: 'Complete the C1 negative inversion: "Not only ___ congestion, but the new metro line also cut emissions."',
    explanation: 'Negative inversion with "Not only" at the start requires auxiliary + subject + base verb ("did it alleviate").',
  },
  'pq-8': {
    question: 'Which sentence demonstrates appropriate C1 academic hedging?',
    explanation: 'C1 academic writing avoids 100% absolutes, favouring cautious hedging like "may weaken" or "in some teams".',
  },
};

export default function LearningPathView({
  onPlayStage,
  onOpenJourneyMap,
  onOpenArcade,
  onOpenReview,
  onOpenLibrary,
}: LearningPathViewProps) {
  const { progress, isDoubleXp, setPlacementResult, speak, sfx } = useGame();
  const lang = progress.settings.uiLang || 'vi';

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

  const mascotQuote = useMemo(() => {
    const pool = lang === 'en' ? MASCOT_QUOTES_EN : MASCOT_QUOTES;
    return pool[(progress.streak + progress.completedArticles.length) % pool.length];
  }, [lang, progress.streak, progress.completedArticles.length]);

  const activeLevel: CEFRLevel =
    progress.cefrLevel ||
    (progress.xp >= 900 ? 'C1' : progress.xp >= 500 ? 'B2' : progress.xp >= 200 ? 'B1' : 'A2');

  const [selectedTierFilter, setSelectedTierFilter] = useState<'ALL' | string>('ALL');
  const [expandedTiers, setExpandedTiers] = useState<Record<string, boolean>>(() => {
    const matched = ROADMAP_TIERS.find((t) => t.targetLevel === activeLevel) || ROADMAP_TIERS[0];
    return { [matched.id]: true };
  });

  const toggleTier = (tierId: string) => {
    sfx('click');
    setExpandedTiers((prev) => ({ ...prev, [tierId]: !prev[tierId] }));
  };

  const visibleTiers = useMemo(
    () =>
      selectedTierFilter === 'ALL'
        ? ROADMAP_TIERS
        : ROADMAP_TIERS.filter((t) => t.id === selectedTierFilter),
    [selectedTierFilter]
  );

  const dueSrsCount = useMemo(
    () => Object.values(progress.srsDeck).filter((c) => c.nextReviewAt <= Date.now()).length,
    [progress.srsDeck]
  );

  const nextRecommendedStage = useMemo(() => {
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
  const enQ = PLACEMENT_EN_Q[currentQuestion.id];
  const displayQ = lang === 'en' && enQ ? enQ.question : currentQuestion.question;
  const displayOpts = lang === 'en' && enQ?.options ? enQ.options : currentQuestion.options;
  const displayExp = lang === 'en' && enQ ? enQ.explanation : currentQuestion.explanation;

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

  if (testing) {
    if (placementDoneLevel) {
      const matchedTier =
        ROADMAP_TIERS.find((t) => t.targetLevel === placementDoneLevel) || ROADMAP_TIERS[0];
      const tierTitle =
        lang === 'en'
          ? ROADMAP_TIERS_EN[matchedTier.id]?.title || matchedTier.title
          : matchedTier.title;
      return (
        <div className="max-w-xl mx-auto py-6">
          <div className="card-surface p-8 text-center space-y-5 animate-pop">
            <div className="text-6xl">🦊🧭</div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold">
              {tr(
                lang,
                `Kết quả chuẩn hóa CEFR (${totalRight}/${PLACEMENT_QUESTIONS.length} câu đúng)`,
                `CEFR Diagnostic Result (${totalRight}/${PLACEMENT_QUESTIONS.length} correct)`
              )}
            </div>
            <h2 className="text-3xl font-black text-slate-900 dark:text-white">
              {tr(
                lang,
                `Trình độ đề xuất: CEFR ${placementDoneLevel}`,
                `Recommended Level: CEFR ${placementDoneLevel}`
              )}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {tr(
                lang,
                'Cáo Lingo đã thiết lập lộ trình tối ưu cho bạn bắt đầu từ ',
                'Lingo the Fox has tailored your roadmap starting at '
              )}
              <strong className="text-emerald-600 dark:text-emerald-400">{tierTitle}</strong>!{' '}
              {tr(
                lang,
                'Bạn vẫn có thể tự do khám phá mọi cấp độ từ A1 đến C1 bất cứ lúc nào.',
                'You can still freely explore every level from A1 to C1 anytime.'
              )}
            </p>
            <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-4 text-xs font-bold text-amber-800 dark:text-amber-200">
              🎁{' '}
              {tr(
                lang,
                'Phần thưởng định vị: Nhận huy hiệu CEFR Compass & XP khởi động!',
                'Placement Reward: Unlocked the CEFR Compass Badge & starter XP!'
              )}
            </div>
            <button
              onClick={() => setTesting(false)}
              className="btn-3d w-full py-4 rounded-2xl bg-emerald-500 border-emerald-700 hover:bg-emerald-400 text-white font-extrabold text-base"
            >
              {tr(lang, 'Khám phá Lộ trình cá nhân hóa →', 'Explore My Personalised Path →')}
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
            ← {tr(lang, 'Thoát bài kiểm tra', 'Exit Placement Test')}
          </button>
          <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
            {tr(lang, 'Câu', 'Question')} {qIdx + 1} / {PLACEMENT_QUESTIONS.length} •{' '}
            {tr(lang, 'Cấp độ', 'Level')} {currentQuestion.level}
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
                <Volume2 className="w-4 h-4" /> {tr(lang, 'Nghe câu nói', 'Play Audio')}
              </button>
              <span className="text-xs text-slate-600 dark:text-slate-300">
                {tr(
                  lang,
                  'Nhấn để nghe phát âm tiếng Anh rồi chọn đáp án đúng bên dưới.',
                  'Tap to listen to the spoken English sentence, then choose the right answer.'
                )}
              </span>
            </div>
          )}

          <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white">
            {displayQ}
          </h3>

          <div className="space-y-2.5">
            {displayOpts.map((opt, idx) => {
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
                💡 {displayExp}
              </p>
              <button
                onClick={handleNextPlacement}
                className="btn-3d shrink-0 px-6 py-3 rounded-xl bg-emerald-500 border-emerald-700 hover:bg-emerald-400 text-white font-extrabold text-sm"
              >
                {qIdx + 1 < PLACEMENT_QUESTIONS.length
                  ? tr(lang, 'Câu tiếp theo →', 'Next Question →')
                  : tr(lang, 'Xem kết quả CEFR!', 'Reveal CEFR Level!')}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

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
                  {tr(lang, 'Lộ trình chuẩn CEFR Quốc tế', 'International CEFR Roadmap')}
                </span>
                {progress.cefrLevel && (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-slate-950 text-xs font-black">
                    {tr(lang, `Trình độ của bạn: ${progress.cefrLevel}`, `Your Level: ${progress.cefrLevel}`)}
                  </span>
                )}
                {isDoubleXp && (
                  <span className="px-2.5 py-0.5 rounded-full bg-cyan-300 text-slate-950 text-xs font-black animate-pulse">
                    ⚡ {tr(lang, 'ĐANG BẬT X2 XP!', '2X XP ACTIVE!')}
                  </span>
                )}
              </div>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
                {tr(lang, 'Chào mừng trở lại LingoQuest!', 'Welcome back to LingoQuest!')}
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
              ? tr(lang, 'Kiểm tra lại trình độ (2p)', 'Retake Placement (2m)')
              : tr(lang, 'Test trình độ 2 phút (+45 XP)', '2-Min Placement Test (+45 XP)')}
          </button>
        </div>
      </div>

      {/* ================================================================= */}
      {/* TODAY'S 15-MINUTE SMART ROUTINE                                   */}
      {/* ================================================================= */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
              <Target className="w-5 h-5 text-emerald-500" />
              {tr(
                lang,
                'Lộ Trình 15 Phút Hôm Nay (3 Bước Vàng)',
                "Today's 15-Minute Smart Routine (3 Golden Steps)"
              )}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {tr(
                lang,
                'Công thức khoa học kết hợp Khởi động não (Memrise) → Thực chiến (Busuu/Duolingo) → Nghe đọc thực tế (BBC/VOA).',
                'Proven micro-learning loop: Brain Warm-up (Memrise) → Core Journey (Busuu/Duolingo) → Authentic Input (BBC/VOA).'
              )}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Step 1: Warm-up */}
          <div className="card-surface p-5 flex flex-col justify-between gap-4 border-indigo-200 dark:border-indigo-900/70">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-xs font-extrabold">
                  {tr(lang, 'Bước 1 • 2 phút', 'Step 1 • 2 mins')}
                </span>
                {dueSrsCount > 0 ? (
                  <Brain className="w-5 h-5 text-indigo-500" />
                ) : (
                  <Gamepad2 className="w-5 h-5 text-rose-500" />
                )}
              </div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                {dueSrsCount > 0
                  ? tr(
                      lang,
                      `Ôn nhanh ${dueSrsCount} từ SRS đến hạn`,
                      `Review ${dueSrsCount} due SRS cards`
                    )
                  : tr(lang, 'Khởi động não với Game Arcade', 'Brain Warm-up in Game Arcade')}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {dueSrsCount > 0
                  ? tr(
                      lang,
                      'Củng cố trí nhớ dài hạn Leitner Box trước khi nạp kiến thức mới.',
                      'Lock words into long-term memory with Leitner SRS before learning new ones.'
                    )
                  : tr(
                      lang,
                      'Chơi 1 ván Wordshake Blitz hoặc Gỡ Bom Từ Vựng để kích hoạt phản xạ tiếng Anh!',
                      'Play a quick round of Wordshake Blitz or Word Bomb to activate fast English reflexes!'
                    )}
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
              {dueSrsCount > 0
                ? tr(lang, 'Vào ôn SRS ngay', 'Review SRS Now')
                : tr(lang, 'Chơi Game Khởi Động', 'Launch Warm-up Game')}{' '}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Step 2: Core Journey Stage */}
          <div className="card-surface p-5 flex flex-col justify-between gap-4 border-emerald-300 dark:border-emerald-800 ring-2 ring-emerald-500/20">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold">
                  {tr(lang, 'Bước 2 Trọng tâm • 8 phút', 'Step 2 Core • 8 mins')}
                </span>
                <Zap className="w-5 h-5 text-amber-500 fill-amber-400" />
              </div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                {nextRecommendedStage.journey.emoji} {nextRecommendedStage.stage.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {tr(lang, 'Thuộc hành trình ', 'From journey ')}
                <strong>{nextRecommendedStage.journey.title}</strong> (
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
              <Play className="w-3.5 h-3.5 fill-current" />
              {tr(lang, 'Học chặng tiếp theo', 'Start Next Stage')}
            </button>
          </div>

          {/* Step 3: Real-world BBC/VOA/TED Input */}
          <div className="card-surface p-5 flex flex-col justify-between gap-4 border-amber-200 dark:border-amber-900/70">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 text-xs font-extrabold">
                  {tr(lang, 'Bước 3 • 5 phút', 'Step 3 • 5 mins')}
                </span>
                <BookOpen className="w-5 h-5 text-amber-500" />
              </div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white line-clamp-1">
                {recommendedArticle.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                {recommendedArticle.level} • {tr(lang, recommendedArticle.subtitle, recommendedArticle.intro)}
              </p>
            </div>
            <button
              onClick={() => {
                sfx('click');
                onOpenLibrary();
              }}
              className="btn-3d w-full py-2.5 rounded-xl bg-amber-500 border-amber-700 hover:bg-amber-400 text-white font-extrabold text-xs flex items-center justify-center gap-1.5"
            >
              {tr(lang, 'Đọc & Nghe chuẩn bản xứ', 'Read & Listen Native Audio')}{' '}
              <ArrowRight className="w-3.5 h-3.5" />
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
              <Sparkles className="w-5 h-5 text-indigo-500" />
              {tr(
                lang,
                'Bản Đồ Lộ Trình 4 Cấp Độ (A1 → C1)',
                '4-Tier CEFR Mastery Roadmap (A1 → C1)'
              )}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {tr(
                lang,
                'Mỗi cấp độ đi kèm mục tiêu thực tế "Can-Do" rõ ràng và các hành trình chủ đề tương ứng.',
                'Each CEFR tier features clear real-world "Can-Do" outcomes and thematic interactive Journeys.'
              )}
            </p>
          </div>
          <button
            onClick={() => {
              sfx('click');
              onOpenJourneyMap();
            }}
            className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400 hover:underline"
          >
            {tr(lang, 'Xem toàn bộ Bản đồ S-Curve →', 'Open Full S-Curve Journey Map →')}
          </button>
        </div>

        {/* Sticky CEFR Level Quick-Nav Menu + Expand/Collapse All */}
        <div className="sticky top-2 z-20 flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-2 border-slate-200 dark:border-slate-800 shadow-sm">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              onClick={() => {
                sfx('click');
                setSelectedTierFilter('ALL');
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all border-2 ${
                selectedTierFilter === 'ALL'
                  ? 'bg-slate-900 text-white border-slate-900 dark:bg-emerald-500 dark:border-emerald-500 dark:text-slate-950 shadow-sm'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300'
              }`}
            >
              {tr(lang, 'Tất cả (A1–C1)', 'All (A1–C1)')}
            </button>
            {ROADMAP_TIERS.map((tier) => {
              const active = selectedTierFilter === tier.id;
              return (
                <button
                  key={tier.id}
                  onClick={() => {
                    sfx('click');
                    setSelectedTierFilter(tier.id);
                    setExpandedTiers((prev) => ({ ...prev, [tier.id]: true }));
                  }}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all border-2 ${
                    active
                      ? 'bg-slate-900 text-white border-slate-900 dark:bg-emerald-500 dark:border-emerald-500 dark:text-slate-950 shadow-sm'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  <span>{tier.emoji}</span>
                  <span>{tier.levelLabel}</span>
                  <span className="opacity-75">({tier.journeyIds.length})</span>
                </button>
              );
            })}
          </div>

          {selectedTierFilter === 'ALL' && (
            <button
              onClick={() => {
                sfx('click');
                const allOpen = visibleTiers.every((t) => expandedTiers[t.id]);
                const next: Record<string, boolean> = {};
                for (const t of visibleTiers) next[t.id] = !allOpen;
                setExpandedTiers(next);
              }}
              className="text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200 underline underline-offset-2 shrink-0"
            >
              {visibleTiers.every((t) => expandedTiers[t.id])
                ? tr(lang, 'Thu gọn tất cả', 'Collapse all')
                : tr(lang, 'Mở rộng tất cả', 'Expand all')}
            </button>
          )}
        </div>

        <div className="space-y-4 relative">
          {visibleTiers.map((tier) => {
            const theme = JOURNEY_THEMES[tier.theme];
            const enTier = ROADMAP_TIERS_EN[tier.id];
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
            const canDos = lang === 'en' && enTier ? enTier.canDoStatements : tier.canDoStatements;
            const isOpen = selectedTierFilter !== 'ALL' || Boolean(expandedTiers[tier.id]);

            return (
              <div
                key={tier.id}
                className={`card-surface overflow-hidden transition-all ${
                  isRecommendedTier
                    ? 'ring-2 ring-emerald-500 border-emerald-400 dark:border-emerald-700 shadow-md'
                    : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => toggleTier(tier.id)}
                  aria-expanded={isOpen}
                  className="w-full text-left p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded-lg text-xs font-black ${theme.badgeBg}`}>
                        CEFR {tier.levelLabel}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-400">
                        <Clock className="w-3.5 h-3.5" />
                        {lang === 'en' && enTier ? enTier.estimatedHours : tier.estimatedHours}
                      </span>
                      <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                        • {tierJourneys.length} {tr(lang, 'Journey', 'Journeys')}
                      </span>
                      {isRecommendedTier && (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-white text-[11px] font-black">
                          ★ {tr(lang, 'Chặng trọng tâm của bạn', 'Your Recommended Tier')}
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
                      <span>{tier.emoji}</span>
                      <span>{lang === 'en' && enTier ? enTier.title : tier.title}</span>
                    </h3>
                    <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                      {tier.subtitle}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                    <div className="sm:text-right min-w-[140px]">
                      <div className="text-xs font-extrabold text-slate-500">
                        {tr(lang, 'Hoàn thành', 'Completed')}: {completedStages}/{totalStages} ({tierPct}%)
                      </div>
                      <div className="h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden mt-1.5">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${theme.progressBar}`}
                          style={{ width: `${tierPct}%` }}
                        />
                      </div>
                    </div>
                    <ChevronDown
                      className={`w-5 h-5 text-slate-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </div>
                </button>

                {isOpen && (
                  <div className="px-5 pb-5 sm:px-6 sm:pb-6 pt-4 border-t border-slate-100 dark:border-slate-800">
                    {/* Can-Do Outcomes */}
                    <div className={`rounded-2xl p-4 ${theme.softBg} space-y-1.5`}>
                      <div className={`text-xs font-extrabold uppercase tracking-wider ${theme.textAccent}`}>
                        🎯{' '}
                        {tr(
                          lang,
                          'Kết quả đạt được sau chặng này (Can-Do Milestones):',
                          'Real-World "Can-Do" Outcomes:'
                        )}
                      </div>
                      <ul className="space-y-1">
                        {canDos.map((stmt, idx) => (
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
                        const enMeta = JOURNEY_EN_META[journey.id];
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
                                {lang === 'en' && enMeta ? enMeta.subtitle : journey.subtitle}
                              </p>
                            </div>

                            <div className="space-y-2">
                              <div className="flex items-center justify-between text-[11px] font-bold text-slate-400">
                                <span>
                                  {jStats.completed}/{jStats.total} {tr(lang, 'chặng', 'stages')}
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
                                  ? tr(lang, 'Bắt đầu Journey', 'Start Journey')
                                  : jStats.completed === jStats.total
                                  ? tr(lang, 'Ôn lại Journey', 'Replay Journey')
                                  : tr(lang, `Tiếp: Chặng ${nextStage.order}`, `Next: Stage ${nextStage.order}`)}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
