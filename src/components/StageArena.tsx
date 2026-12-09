'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Crown,
  Flame,
  Gem,
  Heart,
  Mic,
  MicOff,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Star,
  Timer,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  Journey,
  JourneyStage,
  ListeningItem,
  QuizItem,
  SentenceItem,
  SpeakingItem,
  VocabItem,
} from '@/types/learning';
import { VOCAB_MAP } from '@/data/vocab';
import { useGame } from '@/context/GameContext';
import { JOURNEY_THEMES } from '@/lib/themes';
import { tr } from '@/lib/i18n';
import {
  isSpeechRecognitionSupported,
  scorePronunciation,
  startPronunciationCheck,
  stopSpeaking,
} from '@/lib/audio';

interface StageArenaProps {
  journey: Journey;
  stage: JourneyStage;
  onExit: () => void;
}

type ChallengeStep =
  | { kind: 'listening'; data: ListeningItem }
  | { kind: 'sentence'; data: SentenceItem }
  | { kind: 'quiz'; data: QuizItem }
  | { kind: 'speaking'; data: SpeakingItem };

function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function StageArena({ journey, stage, onExit }: StageArenaProps) {
  const {
    progress,
    completeStage,
    loseHeart,
    refillHeartsWithGems,
    practiceRefillHeart,
    speak,
    sfx,
  } = useGame();
  const lang = progress.settings.uiLang || 'vi';
  const theme = JOURNEY_THEMES[journey.theme];

  const [combo, setCombo] = useState(0);
  const [maxCombo, setMaxCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalAnswered, setTotalAnswered] = useState(0);
  const [finished, setFinished] = useState(false);
  const [earnedXp, setEarnedXp] = useState(0);
  const [earnedStars, setEarnedStars] = useState(3);
  const [shakeWrong, setShakeWrong] = useState(false);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  // =========================================================================
  // FLASHCARD FORGE STATE
  // =========================================================================
  const vocabList: VocabItem[] = useMemo(
    () => (stage.vocabIds || []).map((id) => VOCAB_MAP[id]).filter(Boolean),
    [stage.vocabIds]
  );
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [flashPhase, setFlashPhase] = useState<'learn' | 'match'>('learn');
  const [matchWords, setMatchWords] = useState<VocabItem[]>([]);
  const [matchMeanings, setMatchMeanings] = useState<VocabItem[]>([]);
  const [selectedWordId, setSelectedWordId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [matchErrorId, setMatchErrorId] = useState<string | null>(null);

  useEffect(() => {
    if (stage.type === 'flashcards' && vocabList.length > 0) {
      setMatchWords(shuffleArray(vocabList));
      setMatchMeanings(shuffleArray(vocabList));
    }
  }, [stage.type, vocabList]);

  // =========================================================================
  // STEP-BASED ENGINE
  // =========================================================================
  const steps: ChallengeStep[] = useMemo(() => {
    if (stage.type === 'listening') {
      return (stage.listeningItems || []).map((data) => ({ kind: 'listening', data }));
    }
    if (stage.type === 'sentence') {
      return (stage.sentenceItems || []).map((data) => ({ kind: 'sentence', data }));
    }
    if (stage.type === 'speed_quiz') {
      return (stage.quizItems || []).map((data) => ({ kind: 'quiz', data }));
    }
    if (stage.type === 'boss') {
      const list: ChallengeStep[] = [];
      (stage.listeningItems || []).forEach((data) => list.push({ kind: 'listening', data }));
      (stage.sentenceItems || []).forEach((data) => list.push({ kind: 'sentence', data }));
      (stage.quizItems || []).forEach((data) => list.push({ kind: 'quiz', data }));
      (stage.speakingItems || []).forEach((data) => list.push({ kind: 'speaking', data }));
      return list;
    }
    return [];
  }, [stage]);

  const [stepIdx, setStepIdx] = useState(0);
  const currentStep = steps[stepIdx];

  const [feedback, setFeedback] = useState<{
    status: 'idle' | 'correct' | 'wrong';
    message: string;
    detail?: string;
  }>({ status: 'idle', message: '' });

  const [selectedOpt, setSelectedOpt] = useState<string | number | null>(null);
  const [availableChunks, setAvailableChunks] = useState<{ id: string; text: string }[]>([]);
  const [chosenChunks, setChosenChunks] = useState<{ id: string; text: string }[]>([]);
  const [timeLeft, setTimeLeft] = useState(18);

  const [isRecording, setIsRecording] = useState(false);
  const [spokenTranscript, setSpokenTranscript] = useState('');
  const [speechError, setSpeechError] = useState('');
  const [speechScore, setSpeechScore] = useState<number | null>(null);
  const stopRecRef = useRef<(() => void) | null>(null);
  const speechSupported = useMemo(() => isSpeechRecognitionSupported(), []);

  useEffect(() => {
    setFeedback({ status: 'idle', message: '' });
    setSelectedOpt(null);
    setTimeLeft(18);
    setSpokenTranscript('');
    setSpeechError('');
    setSpeechScore(null);
    setIsRecording(false);
    stopRecRef.current?.();

    if (currentStep?.kind === 'sentence') {
      const all = [
        ...currentStep.data.chunks,
        ...(currentStep.data.distractors || []),
      ].map((text, i) => ({ id: `${stepIdx}-${i}-${text}`, text }));
      setAvailableChunks(shuffleArray(all));
      setChosenChunks([]);
    }
  }, [stepIdx, currentStep]);

  const finishStage = useCallback(
    (finalCorrect: number, finalTotal: number, bestCombo: number) => {
      const scorePercent =
        finalTotal > 0 ? Math.round((finalCorrect / finalTotal) * 100) : 100;
      const stars = scorePercent >= 90 ? 3 : scorePercent >= 65 ? 2 : 1;
      const comboBonus = Math.min(30, bestCombo * 5);
      const totalXp = stage.xpReward + comboBonus;

      setEarnedXp(totalXp);
      setEarnedStars(stars);
      setFinished(true);
      sfx('victory');

      completeStage({
        stageId: stage.id,
        journeyId: journey.id,
        isBoss: stage.type === 'boss',
        xpEarned: totalXp,
        stars,
        scorePercent,
        unlockedVocabIds: stage.vocabIds,
      });
    },
    [completeStage, journey.id, sfx, stage]
  );

  const registerAnswer = useCallback(
    (isCorrect: boolean, message: string, detail?: string) => {
      setTotalAnswered((t) => t + 1);
      if (isCorrect) {
        const nextCombo = combo + 1;
        setCombo(nextCombo);
        setMaxCombo((m) => Math.max(m, nextCombo));
        setCorrectCount((c) => c + 1);
        setFeedback({ status: 'correct', message, detail });
        sfx(nextCombo >= 2 ? 'combo' : 'correct', nextCombo);
      } else {
        setCombo(0);
        loseHeart();
        setFeedback({ status: 'wrong', message, detail });
        setShakeWrong(true);
        setTimeout(() => setShakeWrong(false), 400);
        sfx('wrong');
      }
    },
    [combo, loseHeart, sfx]
  );

  useEffect(() => {
    if (
      stage.type !== 'speed_quiz' ||
      finished ||
      feedback.status !== 'idle' ||
      progress.hearts <= 0
    ) {
      return;
    }
    if (timeLeft <= 0) {
      if (currentStep?.kind === 'quiz') {
        registerAnswer(
          false,
          tr(lang, 'Hết giờ mất rồi!', "Time's up!"),
          `${tr(lang, 'Đáp án đúng', 'Correct answer')}: "${
            currentStep.data.options[currentStep.data.correctIndex]
          }". ${lang === 'vi' ? currentStep.data.explanation : ''}`
        );
      }
      return;
    }
    const timer = setTimeout(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearTimeout(timer);
  }, [stage.type, finished, feedback.status, timeLeft, currentStep, registerAnswer, progress.hearts, lang]);

  const handleNextStep = () => {
    sfx('click');
    if (stepIdx + 1 < steps.length) {
      setStepIdx((i) => i + 1);
    } else {
      finishStage(correctCount, totalAnswered, maxCombo);
    }
  };

  const handleMatchMeaning = (vocab: VocabItem) => {
    if (!selectedWordId || matchedIds.includes(vocab.id)) return;
    if (selectedWordId === vocab.id) {
      const nextMatched = [...matchedIds, vocab.id];
      setMatchedIds(nextMatched);
      setSelectedWordId(null);
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setMaxCombo((m) => Math.max(m, nextCombo));
      setCorrectCount((c) => c + 1);
      setTotalAnswered((t) => t + 1);
      sfx(nextCombo >= 2 ? 'combo' : 'correct', nextCombo);
      speak(vocab.word);

      if (nextMatched.length === vocabList.length) {
        setTimeout(() => {
          finishStage(correctCount + 1, totalAnswered + 1, Math.max(maxCombo, nextCombo));
        }, 550);
      }
    } else {
      setMatchErrorId(vocab.id);
      setCombo(0);
      setTotalAnswered((t) => t + 1);
      loseHeart();
      sfx('wrong');
      setTimeout(() => setMatchErrorId(null), 500);
    }
  };

  const handleCheckListening = (option: string) => {
    if (feedback.status !== 'idle' || currentStep?.kind !== 'listening') return;
    setSelectedOpt(option);
    const isCorrect = option.toLowerCase() === currentStep.data.blankWord.toLowerCase();
    registerAnswer(
      isCorrect,
      isCorrect
        ? tr(lang, 'Chính xác tuyệt đối!', 'Spot on! Brilliant listening!')
        : tr(
            lang,
            `Chưa đúng — Đáp án là "${currentStep.data.blankWord}"`,
            `Not quite — the missing word was "${currentStep.data.blankWord}"`
          ),
      lang === 'vi' ? `Nghĩa: ${currentStep.data.meaningVi}` : `Full sentence: "${currentStep.data.sentence}"`
    );
  };

  const handleCheckQuiz = (optIndex: number) => {
    if (feedback.status !== 'idle' || currentStep?.kind !== 'quiz') return;
    setSelectedOpt(optIndex);
    const isCorrect = optIndex === currentStep.data.correctIndex;
    registerAnswer(
      isCorrect,
      isCorrect
        ? stage.type === 'speed_quiz' && timeLeft >= 10
          ? tr(lang, 'Siêu tốc độ! +Bonus Combo ⚡', 'Lightning fast! +Bonus Combo ⚡')
          : tr(lang, 'Chuẩn không cần chỉnh!', 'Nailed it!')
        : `${tr(lang, 'Đáp án đúng', 'Correct answer')}: "${
            currentStep.data.options[currentStep.data.correctIndex]
          }"`,
      lang === 'vi' ? currentStep.data.explanation : undefined
    );
  };

  const handleCheckSentence = () => {
    if (feedback.status !== 'idle' || currentStep?.kind !== 'sentence') return;
    const built = chosenChunks.map((c) => c.text).join(' ').trim();
    const normalize = (s: string) => s.replace(/\s+/g, ' ').trim().toLowerCase();
    const isCorrect = normalize(built) === normalize(currentStep.data.targetSentence);
    speak(currentStep.data.targetSentence);
    registerAnswer(
      isCorrect,
      isCorrect
        ? tr(lang, 'Cấu trúc câu quá mượt!', 'Natural English word order!')
        : `${tr(lang, 'Câu chuẩn', 'Target sentence')}: "${currentStep.data.targetSentence}"`,
      lang === 'vi' ? currentStep.data.grammarNote : undefined
    );
  };

  const handleStartSpeaking = () => {
    if (currentStep?.kind !== 'speaking') return;
    setSpeechError('');
    setSpokenTranscript('');
    setSpeechScore(null);
    setIsRecording(true);

    stopRecRef.current = startPronunciationCheck(
      progress.settings.accent,
      (transcript) => {
        setSpokenTranscript(transcript);
        const score = scorePronunciation(transcript, currentStep.data.targetPhrase);
        setSpeechScore(score);
        if (score >= 60) {
          registerAnswer(
            true,
            tr(
              lang,
              `Phát âm tuyệt vời! Độ khớp ${score}% 🎙️`,
              `Great pronunciation! ${score}% match 🎙️`
            ),
            `${tr(lang, 'Bạn đã đọc', 'You said')}: "${transcript}"`
          );
        } else {
          setSpeechError(
            tr(
              lang,
              `Độ khớp mới đạt ${score}% ("${transcript}"). Thử đọc lại chậm và rõ hơn nhé!`,
              `Match reached ${score}% ("${transcript}"). Try speaking a little clearer!`
            )
          );
          sfx('wrong');
        }
      },
      (err) => {
        setSpeechError(err);
      },
      () => {
        setIsRecording(false);
      }
    );
  };

  const handleSkipSpeakingWithListen = () => {
    if (currentStep?.kind !== 'speaking') return;
    speak(currentStep.data.targetPhrase);
    registerAnswer(
      true,
      tr(lang, 'Đã ghi nhận luyện nghe mẫu!', 'Audio shadowing practice recorded!'),
      `"${currentStep.data.targetPhrase}" (${currentStep.data.ipa})`
    );
  };

  const progressPercent =
    stage.type === 'flashcards'
      ? flashPhase === 'learn'
        ? Math.round(((cardIdx + 1) / Math.max(1, vocabList.length)) * 50)
        : 50 + Math.round((matchedIds.length / Math.max(1, vocabList.length)) * 50)
      : Math.round(((stepIdx + (feedback.status !== 'idle' ? 1 : 0)) / Math.max(1, steps.length)) * 100);

  const bossHpPercent =
    stage.type === 'boss'
      ? Math.max(0, Math.round(((steps.length - correctCount) / Math.max(1, steps.length)) * 100))
      : 100;

  // =========================================================================
  // OUT OF HEARTS GATE
  // =========================================================================
  if (progress.hearts <= 0 && !finished) {
    return (
      <div className="max-w-lg mx-auto py-12 px-4">
        <div className="card-surface p-8 text-center space-y-5 animate-pop">
          <div className="w-20 h-20 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-500 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-extrabold">
            {tr(lang, 'Bạn đã hết Tim rồi!', 'You ran out of Hearts!')}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {tr(
              lang,
              'Đừng lo, sai là cách nhanh nhất để nhớ lâu! Bạn có thể nạp đầy 5 tim bằng 30 Gems hoặc nhận ngay +1 Tim miễn phí để tiếp tục chinh phục chặng này.',
              'Mistakes are how your brain learns fastest! Refill all 5 Hearts for 30 Gems or grab +1 free Practice Heart to keep going.'
            )}
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <button
              onClick={() => {
                if (refillHeartsWithGems()) {
                  sfx('victory');
                } else {
                  sfx('wrong');
                }
              }}
              disabled={progress.gems < 30}
              className="btn-3d px-5 py-3 rounded-2xl font-extrabold text-white bg-cyan-500 border-cyan-700 hover:bg-cyan-400 disabled:opacity-40 flex items-center justify-center gap-2"
            >
              <Gem className="w-4 h-4" />
              {tr(lang, 'Nạp đầy Tim (30 Gems)', 'Refill Full Hearts (30 Gems)')}
            </button>
            <button
              onClick={() => {
                sfx('correct');
                practiceRefillHeart();
              }}
              className="btn-3d px-5 py-3 rounded-2xl font-extrabold text-white bg-emerald-500 border-emerald-700 hover:bg-emerald-400 flex items-center justify-center gap-2"
            >
              <Heart className="w-4 h-4 fill-current" />
              {tr(lang, 'Hồi +1 Tim miễn phí', 'Free +1 Practice Heart')}
            </button>
          </div>
          <button
            onClick={onExit}
            className="text-sm font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          >
            {tr(lang, 'Quay về Bản đồ Journey', 'Back to Journey Map')}
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // VICTORY SCREEN
  // =========================================================================
  if (finished) {
    return (
      <div className="max-w-xl mx-auto py-8 px-4">
        <div className="card-surface p-8 text-center space-y-6 animate-pop relative overflow-hidden">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-500 mx-auto shadow-inner">
            {stage.type === 'boss' ? <Crown className="w-12 h-12" /> : <Trophy className="w-12 h-12" />}
          </div>

          <div>
            <p className={`text-xs font-extrabold uppercase tracking-widest ${theme.textAccent}`}>
              {stage.type === 'boss' ? 'BOSS DEFEATED!' : 'STAGE COMPLETED!'}
            </p>
            <h2 className="text-3xl font-black mt-1 text-slate-900 dark:text-white">
              {stage.title}
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              {stage.type === 'boss'
                ? tr(
                    lang,
                    `Bạn đã hạ gục ${stage.bossName} và mở khóa cúp ${journey.trophyName}!`,
                    `You defeated ${stage.bossName} and unlocked the ${journey.trophyName} trophy!`
                  )
                : tr(
                    lang,
                    'Tuyệt vời! Các từ vựng mới đã được lưu vào bộ ôn tập SRS của bạn.',
                    'Awesome work! New vocabulary has been added to your SRS Review Deck.'
                  )}
            </p>
          </div>

          <div className="flex items-center justify-center gap-2">
            {[1, 2, 3].map((s) => (
              <Star
                key={s}
                className={`w-11 h-11 transition-transform ${
                  earnedStars >= s
                    ? 'text-amber-400 fill-amber-400 scale-110 drop-shadow'
                    : 'text-slate-200 dark:text-slate-700'
                }`}
              />
            ))}
          </div>

          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-200 dark:border-amber-800 p-3">
              <div className="text-[11px] font-bold text-amber-700 dark:text-amber-300 uppercase">
                {tr(lang, 'XP Nhận Được', 'XP Earned')}
              </div>
              <div className="text-xl font-black text-amber-600 dark:text-amber-400 mt-0.5">+{earnedXp}</div>
            </div>
            <div className="rounded-2xl bg-cyan-50 dark:bg-cyan-950/40 border-2 border-cyan-200 dark:border-cyan-800 p-3">
              <div className="text-[11px] font-bold text-cyan-700 dark:text-cyan-300 uppercase">
                {tr(lang, 'Gems Thưởng', 'Bonus Gems')}
              </div>
              <div className="text-xl font-black text-cyan-600 dark:text-cyan-400 mt-0.5">
                +{stage.type === 'boss' ? 35 : 10}
              </div>
            </div>
            <div className="rounded-2xl bg-orange-50 dark:bg-orange-950/40 border-2 border-orange-200 dark:border-orange-800 p-3">
              <div className="text-[11px] font-bold text-orange-700 dark:text-orange-300 uppercase">
                Max Combo
              </div>
              <div className="text-xl font-black text-orange-600 dark:text-orange-400 mt-0.5">x{Math.max(1, maxCombo)}</div>
            </div>
          </div>

          <button
            onClick={() => {
              sfx('click');
              onExit();
            }}
            className="btn-3d w-full py-4 rounded-2xl bg-emerald-500 border-emerald-700 hover:bg-emerald-400 text-white font-extrabold text-base shadow-md"
          >
            {tr(lang, 'Tiếp tục Hành Trình →', 'Continue Journey →')}
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // MAIN ARENA RENDER
  // =========================================================================
  return (
    <div className={`max-w-2xl mx-auto space-y-5 ${shakeWrong ? 'animate-shake' : ''}`}>
      <div className="flex items-center gap-3 sm:gap-4">
        <button
          onClick={() => {
            stopSpeaking();
            sfx('click');
            onExit();
          }}
          className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-400"
          aria-label={tr(lang, 'Thoát chặng', 'Exit stage')}
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <div className="flex-1 h-4 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden p-0.5">
          <div
            className={`h-full rounded-full transition-all duration-300 ${theme.progressBar}`}
            style={{ width: `${Math.max(6, progressPercent)}%` }}
          />
        </div>

        {combo >= 2 && (
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-orange-100 dark:bg-orange-950/60 text-orange-600 dark:text-orange-400 font-extrabold text-xs animate-pop">
            <Flame className="w-4 h-4 fill-orange-500" />
            <span>x{combo}</span>
          </div>
        )}

        <div className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 font-extrabold text-sm">
          <Heart className="w-4 h-4 fill-rose-500" />
          <span>{progress.hearts}</span>
        </div>
      </div>

      {/* Story Context Banner */}
      <div className={`rounded-2xl p-4 border-2 ${theme.softBg} border-slate-200/80 dark:border-slate-800`}>
        <div className="flex items-center justify-between gap-2">
          <span className={`text-xs font-extrabold uppercase tracking-wider ${theme.textAccent}`}>
            {journey.emoji} {journey.title} • {stage.title}
          </span>
          {stage.type === 'speed_quiz' && (
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-black ${
                timeLeft <= 5
                  ? 'bg-rose-500 text-white animate-pulse'
                  : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200'
              }`}
            >
              <Timer className="w-3.5 h-3.5" /> {timeLeft}s
            </span>
          )}
        </div>
        {lang === 'vi' && (
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">{stage.storyIntro}</p>
        )}
      </div>

      {/* BOSS HP BAR */}
      {stage.type === 'boss' && (
        <div className="card-surface p-4 flex items-center gap-4 border-amber-300 dark:border-amber-800 bg-gradient-to-r from-amber-50/60 to-rose-50/60 dark:from-amber-950/30 dark:to-rose-950/30">
          <div className="text-4xl shrink-0">{stage.bossEmoji || '👑'}</div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <div className="font-extrabold text-sm sm:text-base text-slate-900 dark:text-white truncate">
                {stage.bossName}
              </div>
              <span className="text-xs font-black text-rose-600 dark:text-rose-400">
                HP {bossHpPercent}%
              </span>
            </div>
            <div className="h-3 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden mt-1.5">
              <div
                className="h-full bg-gradient-to-r from-rose-500 to-amber-500 transition-all duration-500"
                style={{ width: `${bossHpPercent}%` }}
              />
            </div>
            <p className="text-xs italic text-slate-600 dark:text-slate-400 mt-1.5">
              &ldquo;{stage.bossTaunt}&rdquo;
            </p>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* GAME MODE 1: FLASHCARD FORGE                                          */}
      {/* ===================================================================== */}
      {stage.type === 'flashcards' && flashPhase === 'learn' && vocabList[cardIdx] && (
        <div className="space-y-4">
          {(() => {
            const card = vocabList[cardIdx];
            return (
              <div
                onClick={() => {
                  sfx('click');
                  setFlipped((f) => !f);
                }}
                className="card-surface p-6 sm:p-8 min-h-[300px] flex flex-col justify-between cursor-pointer hover:border-emerald-400 dark:hover:border-emerald-600 transition-all shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300">
                    {tr(lang, 'Thẻ', 'Card')} {cardIdx + 1} / {vocabList.length} • {card.source}
                  </span>
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-extrabold ${theme.badgeBg}`}>
                    {card.level} • {card.partOfSpeech}
                  </span>
                </div>

                <div className="my-6 text-center space-y-3">
                  <h3 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                    {card.word}
                  </h3>
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-sm font-mono text-slate-500 dark:text-slate-400">
                      {card.ipa}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speak(card.word);
                      }}
                      className="p-2 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-200 transition"
                      aria-label={`Pronounce ${card.word}`}
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>

                  {flipped ? (
                    <div className="pt-4 mt-4 border-t-2 border-dashed border-slate-200 dark:border-slate-800 space-y-3 text-left animate-pop">
                      <div className="text-center">
                        <div className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
                          {lang === 'en' ? card.definitionEn : card.meaningVi}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          {lang === 'en' ? `🇻🇳 ${card.meaningVi}` : card.definitionEn}
                        </p>
                      </div>
                      <div className="rounded-xl bg-slate-50 dark:bg-slate-800/70 p-3.5 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                            &ldquo;{card.example}&rdquo;
                          </p>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              speak(card.example);
                            }}
                            className="shrink-0 p-1.5 rounded-lg bg-white dark:bg-slate-900 text-emerald-600 border border-slate-200 dark:border-slate-700"
                            aria-label="Play example"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        {lang === 'vi' && (
                          <p className="text-xs text-slate-500 dark:text-slate-400">{card.exampleVi}</p>
                        )}
                      </div>
                      {lang === 'vi' && (
                        <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-3 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2">
                          <Sparkles className="w-4 h-4 shrink-0 text-amber-500 mt-0.5" />
                          <span>{card.usageTip}</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs font-bold text-slate-400 pt-6">
                      {tr(
                        lang,
                        'Chạm vào thẻ để lật xem nghĩa, ví dụ & mẹo chuẩn BBC/Oxford',
                        'Tap the card to flip for definition & authentic example sentence'
                      )}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    disabled={cardIdx === 0}
                    onClick={(e) => {
                      e.stopPropagation();
                      sfx('click');
                      setFlipped(false);
                      setCardIdx((i) => Math.max(0, i - 1));
                    }}
                    className="px-4 py-2.5 rounded-xl font-bold text-sm border-2 border-slate-200 dark:border-slate-700 disabled:opacity-40"
                  >
                    ← {tr(lang, 'Thẻ trước', 'Previous')}
                  </button>

                  {cardIdx + 1 < vocabList.length ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        sfx('click');
                        setFlipped(false);
                        setCardIdx((i) => i + 1);
                      }}
                      className="btn-3d px-6 py-2.5 rounded-xl font-extrabold text-sm bg-emerald-500 border-emerald-700 text-white hover:bg-emerald-400"
                    >
                      {tr(lang, 'Thẻ tiếp theo →', 'Next Card →')}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        sfx('click');
                        setFlashPhase('match');
                      }}
                      className="btn-3d px-6 py-2.5 rounded-xl font-extrabold text-sm bg-indigo-500 border-indigo-700 text-white hover:bg-indigo-400"
                    >
                      {tr(lang, 'Chơi Mini-game Ghép Thẻ! ⚡', 'Play Card Match Mini-Game! ⚡')}
                    </button>
                  )}
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {stage.type === 'flashcards' && flashPhase === 'match' && (
        <div className="card-surface p-6 space-y-4">
          <div className="text-center">
            <h3 className="text-lg font-extrabold">
              {tr(lang, 'Ghép Từ Với Nghĩa Tiếng Việt', 'Match Words With Their Definitions')}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {tr(
                lang,
                'Chọn 1 từ tiếng Anh ở cột trái rồi chọn nghĩa tương ứng ở cột phải!',
                'Select an English word on the left, then tap its matching definition on the right!'
              )}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-2.5">
              {matchWords.map((v) => {
                const isMatched = matchedIds.includes(v.id);
                const isSelected = selectedWordId === v.id;
                return (
                  <button
                    key={v.id}
                    disabled={isMatched}
                    onClick={() => {
                      sfx('click');
                      setSelectedWordId(v.id);
                      speak(v.word);
                    }}
                    className={`w-full p-3.5 rounded-xl border-2 font-extrabold text-left transition-all flex items-center justify-between ${
                      isMatched
                        ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-600 opacity-55'
                        : isSelected
                        ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-500 text-indigo-700 dark:text-indigo-300 shadow-sm'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-slate-400'
                    }`}
                  >
                    <span>{v.word}</span>
                    <Volume2 className="w-4 h-4 opacity-60" />
                  </button>
                );
              })}
            </div>
            <div className="space-y-2.5">
              {matchMeanings.map((v) => {
                const isMatched = matchedIds.includes(v.id);
                const isError = matchErrorId === v.id;
                return (
                  <button
                    key={v.id}
                    disabled={isMatched || !selectedWordId}
                    onClick={() => handleMatchMeaning(v)}
                    className={`w-full p-3.5 rounded-xl border-2 text-xs sm:text-sm font-bold text-left transition-all ${
                      isMatched
                        ? 'bg-emerald-50 dark:bg-emerald-950/30 border-emerald-300 dark:border-emerald-800 text-emerald-600 opacity-55'
                        : isError
                        ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-600 animate-shake'
                        : selectedWordId
                        ? 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 hover:border-emerald-500 cursor-pointer'
                        : 'bg-slate-50 dark:bg-slate-900/50 border-slate-200 dark:border-slate-800 opacity-75'
                    }`}
                  >
                    {lang === 'en' ? v.definitionEn : v.meaningVi}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* GAME MODE 2: LISTENING & DICTATION LAB                                */}
      {/* ===================================================================== */}
      {currentStep?.kind === 'listening' && (
        <div className="card-surface p-6 space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-sky-600 dark:text-sky-400">
              🎧 {tr(lang, 'Nghe & Điền Từ', 'Listen & Fill the Blank')} ({currentStep.data.speaker})
            </span>
            <span className="text-xs font-bold text-slate-400">
              {tr(lang, 'Câu', 'Item')} {stepIdx + 1}/{steps.length}
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 py-3">
            <button
              onClick={() => speak(currentStep.data.sentence, currentStep.data.accent, 1.0)}
              className="btn-3d px-6 py-3.5 rounded-2xl bg-sky-500 border-sky-700 hover:bg-sky-400 text-white font-extrabold flex items-center gap-2 shadow-md"
            >
              <Volume2 className="w-5 h-5" /> {tr(lang, 'Nghe chuẩn (1.0x)', 'Play Normal (1.0x)')}
            </button>
            <button
              onClick={() => speak(currentStep.data.sentence, currentStep.data.accent, 0.72)}
              className="btn-3d px-4 py-3.5 rounded-2xl bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-sm"
            >
              🐢 {tr(lang, 'Nghe chậm (0.75x)', 'Play Slow (0.75x)')}
            </button>
          </div>

          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-5 text-center border-2 border-slate-200 dark:border-slate-700">
            <p className="text-lg sm:text-xl font-extrabold leading-relaxed text-slate-900 dark:text-white">
              {currentStep.data.sentence
                .split(new RegExp(`(${currentStep.data.blankWord})`, 'i'))
                .map((part, i) =>
                  part.toLowerCase() === currentStep.data.blankWord.toLowerCase() ? (
                    <span
                      key={i}
                      className={`inline-block mx-1 px-3 py-0.5 rounded-lg border-b-2 ${
                        feedback.status === 'idle'
                          ? 'bg-sky-100 dark:bg-sky-900/60 border-sky-500 text-sky-700 dark:text-sky-300'
                          : feedback.status === 'correct'
                          ? 'bg-emerald-100 dark:bg-emerald-900/60 border-emerald-500 text-emerald-700 dark:text-emerald-300'
                          : 'bg-rose-100 dark:bg-rose-900/60 border-rose-500 text-rose-700 dark:text-rose-300'
                      }`}
                    >
                      {feedback.status === 'idle' ? '________' : currentStep.data.blankWord}
                    </span>
                  ) : (
                    <span key={i}>{part}</span>
                  )
                )}
            </p>
            {lang === 'vi' && (
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                Gợi ý: {currentStep.data.hint}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {currentStep.data.options.map((opt) => {
              const isSelected = selectedOpt === opt;
              const isRight = opt.toLowerCase() === currentStep.data.blankWord.toLowerCase();
              let style =
                'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-sky-400';
              if (feedback.status !== 'idle') {
                if (isRight) {
                  style = 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-700 dark:text-emerald-300';
                } else if (isSelected) {
                  style = 'bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-700 dark:text-rose-300';
                }
              }
              return (
                <button
                  key={opt}
                  disabled={feedback.status !== 'idle'}
                  onClick={() => handleCheckListening(opt)}
                  className={`btn-3d p-4 rounded-2xl border-2 font-extrabold text-base transition-all ${style}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* GAME MODE 3: SENTENCE BUILDER                                         */}
      {/* ===================================================================== */}
      {currentStep?.kind === 'sentence' && (
        <div className="card-surface p-6 space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              🧩 {tr(lang, 'Ghép Câu Hoàn Chỉnh', 'Sentence Builder')}
            </span>
            <span className="text-xs font-bold text-slate-400">
              {tr(lang, 'Câu', 'Item')} {stepIdx + 1}/{steps.length}
            </span>
          </div>

          <div className="rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 p-4 border border-indigo-200 dark:border-indigo-900">
            <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase mb-1">
              {tr(
                lang,
                'Dịch sang tiếng Anh tự nhiên:',
                'Listen or read the cue & assemble the natural English sentence:'
              )}
            </div>
            <div className="flex items-center justify-between gap-3">
              <div className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                {lang === 'vi'
                  ? currentStep.data.promptVi
                  : `🇻🇳 Meaning cue: "${currentStep.data.promptVi}"`}
              </div>
              {lang === 'en' && (
                <button
                  onClick={() => speak(currentStep.data.targetSentence)}
                  className="shrink-0 px-3 py-1.5 rounded-xl bg-indigo-500 text-white text-xs font-extrabold flex items-center gap-1.5"
                >
                  <Volume2 className="w-3.5 h-3.5" /> Audio Clue
                </button>
              )}
            </div>
          </div>

          <div className="min-h-[76px] rounded-2xl border-2 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 p-3 flex flex-wrap items-center gap-2">
            {chosenChunks.length === 0 ? (
              <span className="text-xs font-semibold text-slate-400 mx-auto">
                {tr(
                  lang,
                  'Chạm vào các mảnh từ bên dưới để ghép câu...',
                  'Tap the phrase tiles below to assemble the sentence...'
                )}
              </span>
            ) : (
              chosenChunks.map((chunk) => (
                <button
                  key={chunk.id}
                  disabled={feedback.status !== 'idle'}
                  onClick={() => {
                    sfx('click');
                    setChosenChunks((prev) => prev.filter((c) => c.id !== chunk.id));
                    setAvailableChunks((prev) => [...prev, chunk]);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-indigo-500 text-white font-bold text-sm shadow-sm hover:bg-indigo-400"
                >
                  {chunk.text}
                </button>
              ))
            )}
          </div>

          <div className="flex flex-wrap gap-2 justify-center">
            {availableChunks.map((chunk) => (
              <button
                key={chunk.id}
                disabled={feedback.status !== 'idle'}
                onClick={() => {
                  sfx('click');
                  setAvailableChunks((prev) => prev.filter((c) => c.id !== chunk.id));
                  setChosenChunks((prev) => [...prev, chunk]);
                }}
                className="btn-3d px-4 py-2.5 rounded-xl bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 font-bold text-sm hover:border-indigo-400"
              >
                {chunk.text}
              </button>
            ))}
          </div>

          {feedback.status === 'idle' && (
            <div className="flex items-center justify-between pt-2">
              <button
                onClick={() => {
                  sfx('click');
                  setAvailableChunks((prev) => shuffleArray([...prev, ...chosenChunks]));
                  setChosenChunks([]);
                }}
                className="text-xs font-bold text-slate-500 hover:text-slate-800 flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" /> {tr(lang, 'Xếp lại', 'Reset tiles')}
              </button>
              <button
                disabled={chosenChunks.length === 0}
                onClick={handleCheckSentence}
                className="btn-3d px-6 py-3 rounded-2xl bg-emerald-500 border-emerald-700 hover:bg-emerald-400 text-white font-extrabold text-sm disabled:opacity-40"
              >
                {tr(lang, 'Kiểm tra câu', 'Check Sentence')}
              </button>
            </div>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* GAME MODE 4: SPEED QUIZ / MULTIPLE CHOICE                             */}
      {/* ===================================================================== */}
      {currentStep?.kind === 'quiz' && (
        <div className="card-surface p-6 space-y-5">
          <div className="flex items-center justify-between">
            <span className="px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 text-xs font-extrabold">
              ⚡ {currentStep.data.category}
            </span>
            <span className="text-xs font-bold text-slate-400">
              {tr(lang, 'Câu', 'Question')} {stepIdx + 1}/{steps.length}
            </span>
          </div>

          <h3 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white leading-snug">
            {currentStep.data.question}
          </h3>

          <div className="space-y-2.5">
            {currentStep.data.options.map((opt, idx) => {
              const isSelected = selectedOpt === idx;
              const isRight = idx === currentStep.data.correctIndex;
              let style =
                'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-amber-400';
              if (feedback.status !== 'idle') {
                if (isRight) {
                  style = 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-800 dark:text-emerald-200';
                } else if (isSelected) {
                  style = 'bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-800 dark:text-rose-200';
                }
              }
              return (
                <button
                  key={idx}
                  disabled={feedback.status !== 'idle'}
                  onClick={() => handleCheckQuiz(idx)}
                  className={`btn-3d w-full p-4 rounded-2xl border-2 text-left font-bold text-sm sm:text-base flex items-center gap-3 transition-all ${style}`}
                >
                  <span className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-black flex items-center justify-center shrink-0">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* GAME MODE 5: SPEAKING / PRONUNCIATION CHECK                           */}
      {/* ===================================================================== */}
      {currentStep?.kind === 'speaking' && (
        <div className="card-surface p-6 space-y-5 text-center">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              🎙️ {tr(lang, 'Đòn Quyết Định: Luyện Phát Âm', 'Final Blow: Pronunciation Check')}
            </span>
            <span className="text-xs font-bold text-slate-400">
              {stepIdx + 1}/{steps.length}
            </span>
          </div>

          <p className="text-sm font-bold text-slate-600 dark:text-slate-300">
            {lang === 'vi'
              ? currentStep.data.promptVi
              : 'Read the target phrase aloud clearly into your microphone:'}
          </p>

          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 p-5 border-2 border-slate-200 dark:border-slate-700 space-y-2">
            <p className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              &ldquo;{currentStep.data.targetPhrase}&rdquo;
            </p>
            <p className="text-xs font-mono text-slate-500">{currentStep.data.ipa}</p>
            {lang === 'vi' && (
              <p className="text-xs text-amber-700 dark:text-amber-300 pt-1">
                💡 Mẹo: {currentStep.data.tip}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => speak(currentStep.data.targetPhrase)}
              className="btn-3d px-4 py-3 rounded-2xl bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 font-bold text-sm flex items-center gap-2"
            >
              <Volume2 className="w-4 h-4" /> {tr(lang, 'Nghe mẫu trước', 'Listen First')}
            </button>

            {feedback.status === 'idle' && (
              <button
                onClick={isRecording ? () => stopRecRef.current?.() : handleStartSpeaking}
                className={`btn-3d px-6 py-3 rounded-2xl font-extrabold text-white flex items-center gap-2 ${
                  isRecording
                    ? 'bg-rose-600 border-rose-800 animate-pulse'
                    : 'bg-emerald-500 border-emerald-700 hover:bg-emerald-400'
                }`}
              >
                {isRecording ? (
                  <>
                    <MicOff className="w-5 h-5" />
                    {tr(lang, 'Đang nghe... (Nhấn dừng)', 'Listening... (Tap to stop)')}
                  </>
                ) : (
                  <>
                    <Mic className="w-5 h-5" />
                    {tr(lang, 'Nhấn để đọc to', 'Tap to Speak Aloud')}
                  </>
                )}
              </button>
            )}
          </div>

          {spokenTranscript && (
            <div className="text-xs text-slate-600 dark:text-slate-300">
              {tr(lang, 'Hệ thống nghe được', 'Heard')}:{' '}
              <span className="font-bold">&ldquo;{spokenTranscript}&rdquo;</span>
              {speechScore !== null && ` • ${tr(lang, 'Độ khớp', 'Match')}: ${speechScore}%`}
            </div>
          )}

          {speechError && (
            <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">{speechError}</p>
          )}

          {feedback.status === 'idle' && (
            <button
              onClick={handleSkipSpeakingWithListen}
              className="text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 underline underline-offset-4"
            >
              {speechSupported
                ? tr(
                    lang,
                    'Đang ở nơi yên tĩnh? Chuyển sang chế độ nghe mẫu để hoàn thành',
                    "Can't speak right now? Tap to complete via audio shadowing"
                  )
                : tr(
                    lang,
                    'Trình duyệt không có mic — Nhấn để nghe mẫu và hoàn thành',
                    'Mic unavailable in this browser — Tap to listen & complete'
                  )}
            </button>
          )}
        </div>
      )}

      {/* ===================================================================== */}
      {/* FEEDBACK FOOTER BAR                                                   */}
      {/* ===================================================================== */}
      {feedback.status !== 'idle' && (
        <div
          className={`rounded-2xl p-4 sm:p-5 border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-pop ${
            feedback.status === 'correct'
              ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-400 dark:border-emerald-700'
              : 'bg-rose-50 dark:bg-rose-950/50 border-rose-400 dark:border-rose-700'
          }`}
        >
          <div className="flex items-start gap-3">
            {feedback.status === 'correct' ? (
              <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-6 h-6 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            )}
            <div>
              <div
                className={`font-extrabold text-sm sm:text-base ${
                  feedback.status === 'correct'
                    ? 'text-emerald-800 dark:text-emerald-200'
                    : 'text-rose-800 dark:text-rose-200'
                }`}
              >
                {feedback.message}
              </div>
              {feedback.detail && (
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 mt-0.5">
                  {feedback.detail}
                </p>
              )}
            </div>
          </div>

          <button
            onClick={handleNextStep}
            className={`btn-3d shrink-0 px-6 py-3 rounded-xl font-extrabold text-white text-sm ${
              feedback.status === 'correct'
                ? 'bg-emerald-500 border-emerald-700 hover:bg-emerald-400'
                : 'bg-rose-500 border-rose-700 hover:bg-rose-400'
            }`}
          >
            {stepIdx + 1 < steps.length
              ? tr(lang, 'Tiếp tục →', 'Continue →')
              : tr(lang, 'Hoàn thành chặng!', 'Finish Stage!')}
          </button>
        </div>
      )}
    </div>
  );
}
