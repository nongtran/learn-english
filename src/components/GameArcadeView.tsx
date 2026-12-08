'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Bomb,
  Flame,
  Gamepad2,
  Gem,
  Heart,
  RefreshCw,
  Shield,
  ShoppingBag,
  Sparkles,
  Timer,
  Trophy,
  Volume2,
  Zap,
} from 'lucide-react';
import {
  BONUS_VOCAB_WORDS,
  generateWordshakeGrid,
  IDIOM_COMEDY_BANK,
  WORD_BOMB_BANK,
  WORDSHAKE_DICTIONARY,
} from '@/data/arcade';
import { useGame } from '@/context/GameContext';
import { IdiomComedyItem } from '@/types/learning';

type ActiveArcade = 'hub' | 'wordshake' | 'idiomDetective' | 'wordBomb';

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export default function GameArcadeView() {
  const { progress, isDoubleXp, recordArcadeScore, buyShopItem, speak, sfx } = useGame();
  const [mode, setMode] = useState<ActiveArcade>('hub');
  const [shopToast, setShopToast] = useState<string | null>(null);

  const handleBuy = (item: 'streakFreeze' | 'doubleXp' | 'refillHearts') => {
    const res = buyShopItem(item);
    sfx(res.ok ? 'victory' : 'wrong');
    setShopToast(res.message);
    setTimeout(() => setShopToast(null), 3200);
  };

  if (mode === 'wordshake') {
    return (
      <WordshakeGame
        onFinish={(score, xp, gems) => {
          recordArcadeScore('wordshake', score, xp, gems);
        }}
        onExit={() => setMode('hub')}
      />
    );
  }

  if (mode === 'idiomDetective') {
    return (
      <IdiomDetectiveGame
        onFinish={(score, xp, gems) => {
          recordArcadeScore('idiomDetective', score, xp, gems);
        }}
        onExit={() => setMode('hub')}
      />
    );
  }

  if (mode === 'wordBomb') {
    return (
      <WordBombGame
        onFinish={(defused, xp, gems) => {
          recordArcadeScore('wordBomb', defused, xp, gems);
        }}
        onExit={() => setMode('hub')}
      />
    );
  }

  // =========================================================================
  // ARCADE HUB + GEM SHOP
  // =========================================================================
  return (
    <div className="space-y-7">
      {/* Hero Banner */}
      <div className="rounded-3xl p-6 bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500 text-white border-b-4 border-rose-800 shadow-lg">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-extrabold">
              <Gamepad2 className="w-3.5 h-3.5" /> Học mà chơi • Cười sảng khoái • Nhớ từ siêu tốc
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Khu Giải Trí English Arcade 🎮
            </h1>
            <p className="text-xs sm:text-sm text-white/90 max-w-2xl">
              Kết hợp game huyền thoại <strong>Wordshake</strong> (British Council), <strong>Thám Tử Thành Ngữ</strong> (né bẫy dịch nghĩa đen cười ra nước mắt) và <strong>Gỡ Bom Từ Vựng</strong> (Memrise Speed)!
            </p>
          </div>
          <div className="shrink-0 bg-black/20 backdrop-blur rounded-2xl px-4 py-3 text-center">
            <div className="text-xs font-bold text-white/80">Kho Gems của bạn</div>
            <div className="text-2xl font-black flex items-center justify-center gap-1 mt-0.5">
              <Gem className="w-5 h-5 text-cyan-200" /> {progress.gems}
            </div>
          </div>
        </div>
      </div>

      {/* 3 Funny Arcade Games Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Game 1: Wordshake Blitz */}
        <div className="card-surface p-5 flex flex-col justify-between gap-4 hover:border-indigo-400 transition">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-4xl">🔤</span>
              <span className="px-2.5 py-1 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-xs font-extrabold">
                British Council Classic
              </span>
            </div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white">Wordshake Blitz</h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              75 giây lắc bàn cờ 16 chữ cái để ghép càng nhiều từ tiếng Anh càng tốt! Ghép trúng từ vựng Oxford/BBC được <strong>nhân đôi điểm</strong>!
            </p>
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <span className="flex items-center gap-1">
                <Trophy className="w-3.5 h-3.5 text-amber-500" /> Kỷ lục: {progress.arcadeHighScores.wordshake} đ
              </span>
              <span className="text-emerald-600 dark:text-emerald-400">+XP & +Gems</span>
            </div>
            <button
              onClick={() => {
                sfx('click');
                setMode('wordshake');
              }}
              className="btn-3d w-full py-3 rounded-2xl bg-indigo-500 border-indigo-700 hover:bg-indigo-400 text-white font-extrabold text-sm"
            >
              Vào Lắc Chữ Ngay! 🎲
            </button>
          </div>
        </div>

        {/* Game 2: Idiom Detective */}
        <div className="card-surface p-5 flex flex-col justify-between gap-4 hover:border-rose-400 transition">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-4xl">🕵️😂</span>
              <span className="px-2.5 py-1 rounded-lg bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 text-xs font-extrabold">
                Comedy Quiz • BBC Style
              </span>
            </div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white">
              Thám Tử Thành Ngữ
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              &ldquo;Đốt dầu nửa đêm để chiên phồng tôm?&rdquo; Né ngay những cú lừa dịch từng chữ (literal traps) siêu lầy lội từ Cáo Lingo!
            </p>
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <span className="flex items-center gap-1">
                <Trophy className="w-3.5 h-3.5 text-amber-500" /> Kỷ lục: {progress.arcadeHighScores.idiomDetective} đ
              </span>
              <span className="text-emerald-600 dark:text-emerald-400">+XP & +Gems</span>
            </div>
            <button
              onClick={() => {
                sfx('click');
                setMode('idiomDetective');
              }}
              className="btn-3d w-full py-3 rounded-2xl bg-rose-500 border-rose-700 hover:bg-rose-400 text-white font-extrabold text-sm"
            >
              Phá Án Thành Ngữ! 🔍
            </button>
          </div>
        </div>

        {/* Game 3: Word Bomb Defusal */}
        <div className="card-surface p-5 flex flex-col justify-between gap-4 hover:border-amber-400 transition">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-4xl">💣⚡</span>
              <span className="px-2.5 py-1 rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 text-xs font-extrabold">
                Memrise Speed Reflex
              </span>
            </div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white">
              Gỡ Bom Từ Vựng
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              Dây cháy chậm đang xèo xèo! Bấm đúng thứ tự chữ cái của từ vựng trước khi <em>BÙM</em>. Càng gỡ nhiều, bom càng nhanh!
            </p>
          </div>

          <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs font-bold text-slate-500">
              <span className="flex items-center gap-1">
                <Bomb className="w-3.5 h-3.5 text-rose-500" /> Kỷ lục: {progress.arcadeHighScores.wordBomb} quả
              </span>
              <span className="text-emerald-600 dark:text-emerald-400">+XP & +Gems</span>
            </div>
            <button
              onClick={() => {
                sfx('click');
                setMode('wordBomb');
              }}
              className="btn-3d w-full py-3 rounded-2xl bg-amber-500 border-amber-700 hover:bg-amber-400 text-white font-extrabold text-sm"
            >
              Vào Đội Gỡ Bom! ✂️
            </button>
          </div>
        </div>
      </div>

      {/* ================================================================= */}
      {/* GEM SHOP (DUOLINGO-STYLE REWARD STORE)                            */}
      {/* ================================================================= */}
      <section className="card-surface p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-black text-slate-900 dark:text-white flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-cyan-500" /> Cửa Hàng Đạo Cụ Cáo Lingo
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Dùng Gems kiếm được từ Journey & Arcade để mua vật phẩm bảo vệ Streak và bứt tốc XP!
            </p>
          </div>
          {shopToast && (
            <div className="px-4 py-2 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-200 text-xs font-extrabold animate-pop">
              {shopToast}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Item 1: Streak Freeze */}
          <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-2xl bg-sky-100 dark:bg-sky-950 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                <Shield className="w-6 h-6" />
              </div>
              <div>
                <div className="font-extrabold text-sm text-slate-900 dark:text-white">
                  Khiên Băng Streak ({progress.inventory.streakFreezes}/2)
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Tự động bảo vệ chuỗi ngày học nếu bạn lỡ bận nghỉ 1 ngày.
                </p>
              </div>
            </div>
            <button
              onClick={() => handleBuy('streakFreeze')}
              disabled={progress.inventory.streakFreezes >= 2}
              className="btn-3d w-full py-2.5 rounded-xl bg-sky-500 border-sky-700 hover:bg-sky-400 disabled:opacity-40 text-white font-extrabold text-xs flex items-center justify-center gap-1.5"
            >
              <Gem className="w-3.5 h-3.5" />
              {progress.inventory.streakFreezes >= 2 ? 'Đã đầy túi (2/2)' : 'Mua ngay (40 Gems)'}
            </button>
          </div>

          {/* Item 2: Double XP Potion */}
          <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-950 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                <Zap className="w-6 h-6 fill-current" />
              </div>
              <div>
                <div className="font-extrabold text-sm text-slate-900 dark:text-white">
                  Thuốc X2 XP (15 Phút)
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Nhân đôi toàn bộ XP kiếm được từ Journey & Arcade để leo hạng thần tốc!
                </p>
              </div>
            </div>
            <button
              onClick={() => handleBuy('doubleXp')}
              className="btn-3d w-full py-2.5 rounded-xl bg-amber-500 border-amber-700 hover:bg-amber-400 text-white font-extrabold text-xs flex items-center justify-center gap-1.5"
            >
              <Gem className="w-3.5 h-3.5" />
              {isDoubleXp ? '⚡ Đang kích hoạt (Gia hạn 50 Gems)' : 'Kích hoạt (50 Gems)'}
            </button>
          </div>

          {/* Item 3: Full Hearts */}
          <div className="rounded-2xl border-2 border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <Heart className="w-6 h-6 fill-current" />
              </div>
              <div>
                <div className="font-extrabold text-sm text-slate-900 dark:text-white">
                  Bình Nạp Đầy Tim ({progress.hearts}/{progress.maxHearts})
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Hồi phục ngay lập tức 5/5 Tim để chinh phục các màn Boss khó nhằn.
                </p>
              </div>
            </div>
            <button
              onClick={() => handleBuy('refillHearts')}
              disabled={progress.hearts >= progress.maxHearts}
              className="btn-3d w-full py-2.5 rounded-xl bg-rose-500 border-rose-700 hover:bg-rose-400 disabled:opacity-40 text-white font-extrabold text-xs flex items-center justify-center gap-1.5"
            >
              <Gem className="w-3.5 h-3.5" />
              {progress.hearts >= progress.maxHearts ? 'Tim đang đầy 5/5' : 'Nạp đầy (30 Gems)'}
            </button>
          </div>
        </div>
      </section>

      {/* Speak sample teaser */}
      <div className="text-center text-xs text-slate-400">
        💡 Mẹo: Bật âm thanh game (SFX) để trải nghiệm hiệu ứng lắc chữ và gỡ bom cực đã tai! (Đang dùng giọng{' '}
        <button
          onClick={() => speak('Let us play some awesome English games!')}
          className="underline font-bold text-emerald-600 dark:text-emerald-400"
        >
          {progress.settings.accent === 'en-GB' ? 'Anh-Anh 🇬🇧' : 'Anh-Mỹ 🇺🇸'} — nghe thử
        </button>
        )
      </div>
    </div>
  );
}

// ============================================================================
// SUB-COMPONENT 1: WORDSHAKE BLITZ (4x4 LETTER GRID, 75s)
// ============================================================================
function WordshakeGame({
  onFinish,
  onExit,
}: {
  onFinish: (score: number, xp: number, gems: number) => void;
  onExit: () => void;
}) {
  const { speak, sfx } = useGame();
  const [grid, setGrid] = useState<string[]>(() => generateWordshakeGrid());
  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [foundWords, setFoundWords] = useState<Array<{ word: string; pts: number; bonus: boolean }>>([]);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(75);
  const [statusMsg, setStatusMsg] = useState<string>('Chạm các ô chữ cái bất kỳ để ghép từ (tối thiểu 3 chữ)!');
  const [done, setDone] = useState(false);

  const endGame = useCallback(
    (finalScore: number) => {
      setDone(true);
      sfx('victory');
      const xp = Math.max(15, Math.min(90, Math.round(finalScore * 0.45)));
      const gems = finalScore >= 100 ? 20 : finalScore >= 50 ? 12 : 6;
      onFinish(finalScore, xp, gems);
    },
    [onFinish, sfx]
  );

  useEffect(() => {
    if (done) return;
    if (timeLeft <= 0) {
      endGame(score);
      return;
    }
    const t = setTimeout(() => setTimeLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, done, endGame, score]);

  const currentWord = selectedIndices.map((i) => grid[i]).join('');

  const handleToggleTile = (idx: number) => {
    sfx('click');
    if (selectedIndices.includes(idx)) {
      // If clicking the last selected tile, pop it; otherwise trim from that position
      const pos = selectedIndices.indexOf(idx);
      setSelectedIndices((prev) => prev.slice(0, pos));
    } else {
      if (selectedIndices.length >= 12) return;
      setSelectedIndices((prev) => [...prev, idx]);
    }
  };

  const handleSubmitWord = () => {
    const lower = currentWord.toLowerCase();
    if (lower.length < 3) {
      sfx('wrong');
      setStatusMsg('Từ phải dài ít nhất 3 chữ cái nhé!');
      return;
    }
    if (foundWords.some((f) => f.word === lower)) {
      sfx('wrong');
      setStatusMsg(`Bạn đã ghép từ "${currentWord}" rồi! Thử từ khác nào!`);
      setSelectedIndices([]);
      return;
    }
    if (!WORDSHAKE_DICTIONARY.has(lower)) {
      sfx('wrong');
      setStatusMsg(`Hmm... Cáo Lingo chưa tìm thấy "${currentWord}" trong từ điển!`);
      setSelectedIndices([]);
      return;
    }

    const isOxfordBonus = BONUS_VOCAB_WORDS.has(lower) || lower.length >= 6;
    const basePts = lower.length * 10 + (lower.length >= 5 ? 15 : 0);
    const pts = isOxfordBonus ? basePts * 2 : basePts;

    setScore((s) => s + pts);
    setFoundWords((prev) => [{ word: lower, pts, bonus: isOxfordBonus }, ...prev]);
    setSelectedIndices([]);
    speak(lower);
    sfx(isOxfordBonus ? 'combo' : 'correct', isOxfordBonus ? 3 : 1);
    setStatusMsg(
      isOxfordBonus
        ? `🌟 SIÊU TỪ VỰNG "${currentWord}"! Nhân đôi +${pts} điểm! Oxford vỗ tay rần rần!`
        : `✨ Chuẩn! "${currentWord}" +${pts} điểm!`
    );
  };

  const handleShake = () => {
    sfx('click');
    setSelectedIndices([]);
    setGrid(generateWordshakeGrid());
    setStatusMsg('🎲 Đã lắc bàn cờ chữ mới tinh!');
  };

  if (done) {
    const rank =
      score >= 160
        ? '🥷 Ninja Từ Điển Oxford'
        : score >= 100
        ? '🧙‍♂️ Phù Thủy Wordshake'
        : score >= 50
        ? '🦊 Thợ Săn Chữ Cái'
        : '🐣 Khách Du Lịch Bảng Chữ';
    const xp = Math.max(15, Math.min(90, Math.round(score * 0.45)));
    const gems = score >= 100 ? 20 : score >= 50 ? 12 : 6;

    return (
      <div className="max-w-lg mx-auto py-8">
        <div className="card-surface p-8 text-center space-y-5 animate-pop">
          <div className="text-6xl">🔤🏆</div>
          <div className="inline-block px-3 py-1 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-xs font-black">
            Danh hiệu: {rank}
          </div>
          <h2 className="text-3xl font-black">{score} Điểm!</h2>
          <p className="text-sm text-slate-500">
            Bạn đã ghép thành công <strong>{foundWords.length} từ tiếng Anh</strong> trong 75 giây!
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 p-3 font-black text-amber-600">
              +{xp} XP
            </div>
            <div className="rounded-2xl bg-cyan-50 dark:bg-cyan-950/40 p-3 font-black text-cyan-600">
              +{gems} Gems 💎
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={onExit}
              className="flex-1 py-3.5 rounded-2xl border-2 border-slate-200 dark:border-slate-700 font-extrabold text-sm"
            >
              Về Khu Arcade
            </button>
            <button
              onClick={() => {
                setScore(0);
                setFoundWords([]);
                setTimeLeft(75);
                setGrid(generateWordshakeGrid());
                setSelectedIndices([]);
                setDone(false);
              }}
              className="btn-3d flex-1 py-3.5 rounded-2xl bg-indigo-500 border-indigo-700 text-white font-extrabold text-sm"
            >
              Lắc ván mới! 🎲
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          onClick={onExit}
          className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800"
          aria-label="Quay lại"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-3">
          <span
            className={`px-3.5 py-1.5 rounded-xl font-black text-sm flex items-center gap-1.5 ${
              timeLeft <= 12
                ? 'bg-rose-500 text-white animate-pulse'
                : 'bg-slate-900 text-white dark:bg-slate-800'
            }`}
          >
            <Timer className="w-4 h-4" /> {timeLeft}s
          </span>
          <span className="px-3.5 py-1.5 rounded-xl bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300 font-black text-sm">
            {score} đ
          </span>
        </div>
      </div>

      {/* Status Toast */}
      <div className="rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-200 dark:border-indigo-800 p-3.5 text-center text-xs sm:text-sm font-bold text-indigo-900 dark:text-indigo-200">
        {statusMsg}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-5 gap-5">
        {/* 4x4 Letter Grid */}
        <div className="md:col-span-3 card-surface p-5 space-y-4">
          {/* Current Word Display */}
          <div className="h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-between px-4">
            <span className="text-2xl font-black tracking-widest text-slate-900 dark:text-white">
              {currentWord || <span className="text-sm font-semibold text-slate-400 tracking-normal">Chọn chữ bên dưới...</span>}
            </span>
            {currentWord && (
              <button
                onClick={() => setSelectedIndices([])}
                className="text-xs font-extrabold text-rose-500 hover:underline"
              >
                Xóa
              </button>
            )}
          </div>

          <div className="grid grid-cols-4 gap-2.5">
            {grid.map((letter, idx) => {
              const order = selectedIndices.indexOf(idx);
              const picked = order !== -1;
              return (
                <button
                  key={idx}
                  onClick={() => handleToggleTile(idx)}
                  className={`btn-3d h-16 rounded-2xl font-black text-2xl relative transition-all ${
                    picked
                      ? 'bg-indigo-500 border-indigo-700 text-white scale-95'
                      : 'bg-white dark:bg-slate-800 border-2 border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white hover:border-indigo-400'
                  }`}
                >
                  {letter}
                  {picked && (
                    <span className="absolute top-1 right-1.5 text-[10px] font-extrabold bg-white/25 px-1 rounded">
                      {order + 1}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <div className="flex gap-2.5 pt-1">
            <button
              onClick={handleShake}
              className="btn-3d px-4 py-3 rounded-xl bg-amber-100 dark:bg-amber-950/60 border-2 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 font-extrabold text-xs flex items-center gap-1.5"
            >
              <RefreshCw className="w-4 h-4" /> Lắc Chữ Mới
            </button>
            <button
              disabled={currentWord.length < 3}
              onClick={handleSubmitWord}
              className="btn-3d flex-1 py-3 rounded-xl bg-emerald-500 border-emerald-700 hover:bg-emerald-400 disabled:opacity-40 text-white font-extrabold text-sm"
            >
              Chốt Từ! (+Điểm)
            </button>
          </div>
        </div>

        {/* Found Words Feed */}
        <div className="md:col-span-2 card-surface p-4 flex flex-col justify-between">
          <div>
            <h3 className="font-extrabold text-sm text-slate-700 dark:text-slate-200 pb-2 border-b border-slate-100 dark:border-slate-800">
              Từ đã ghép ({foundWords.length})
            </h3>
            <div className="mt-2.5 space-y-1.5 max-h-[260px] overflow-y-auto pr-1">
              {foundWords.length === 0 ? (
                <p className="text-xs text-slate-400 italic py-6 text-center">
                  Chưa có từ nào — hãy săn các từ 3–7 chữ cái nhé!
                </p>
              ) : (
                foundWords.map((item) => (
                  <div
                    key={item.word}
                    className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 text-xs font-bold"
                  >
                    <span className="uppercase font-extrabold flex items-center gap-1">
                      {item.word}
                      {item.bonus && <Sparkles className="w-3 h-3 text-amber-500" />}
                    </span>
                    <span className="text-emerald-600 dark:text-emerald-400">+{item.pts}</span>
                  </div>
                ))
              )}
            </div>
          </div>
          <button
            onClick={() => endGame(score)}
            className="mt-4 text-xs font-bold text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 underline"
          >
            Kết thúc sớm & Nhận thưởng
          </button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// SUB-COMPONENT 2: IDIOM DETECTIVE (LITERAL TRAP VS REAL MEANING)
// ============================================================================
function IdiomDetectiveGame({
  onFinish,
  onExit,
}: {
  onFinish: (score: number, xp: number, gems: number) => void;
  onExit: () => void;
}) {
  const { speak, sfx } = useGame();
  const questions = useMemo(() => shuffle(IDIOM_COMEDY_BANK).slice(0, 7), []);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const current: IdiomComedyItem = questions[idx];

  const options = useMemo(
    () => shuffle([current.realMeaning, current.literalTrap, ...current.distractors]),
    [current]
  );

  const handlePick = (opt: string) => {
    if (picked !== null) return;
    setPicked(opt);
    const isRight = opt === current.realMeaning;
    speak(current.idiom);
    if (isRight) {
      const nextCombo = combo + 1;
      setCombo(nextCombo);
      setScore((s) => s + 15 + nextCombo * 5);
      sfx(nextCombo >= 2 ? 'combo' : 'correct', nextCombo);
    } else {
      setCombo(0);
      sfx('wrong');
    }
  };

  const handleNext = () => {
    sfx('click');
    if (idx + 1 < questions.length) {
      setIdx((i) => i + 1);
      setPicked(null);
    } else {
      setDone(true);
      sfx('victory');
      const xp = Math.max(20, Math.round(score * 0.5));
      const gems = score >= 100 ? 22 : 12;
      onFinish(score, xp, gems);
    }
  };

  if (done) {
    const xp = Math.max(20, Math.round(score * 0.5));
    const gems = score >= 100 ? 22 : 12;
    return (
      <div className="max-w-lg mx-auto py-8">
        <div className="card-surface p-8 text-center space-y-5 animate-pop">
          <div className="text-6xl">🕵️‍♂️🎉</div>
          <h2 className="text-3xl font-black">Phá Án Hoàn Tất: {score} Điểm!</h2>
          <p className="text-sm text-slate-500">
            {score >= 100
              ? 'Sherlock Holmes gọi bạn bằng cụ! Không một cú lừa dịch nghĩa đen nào bẫy được bạn!'
              : 'Cười bể bụng với những pha dịch từng chữ nhưng giờ thì nhớ thành ngữ suốt đời rồi nhé!'}
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 p-3 font-black text-amber-600">
              +{xp} XP
            </div>
            <div className="rounded-2xl bg-cyan-50 dark:bg-cyan-950/40 p-3 font-black text-cyan-600">
              +{gems} Gems 💎
            </div>
          </div>
          <button
            onClick={onExit}
            className="btn-3d w-full py-3.5 rounded-2xl bg-rose-500 border-rose-700 text-white font-extrabold text-sm"
          >
            Quay về Khu Arcade
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex items-center justify-between gap-3">
        <button
          onClick={onExit}
          className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          {combo >= 2 && (
            <span className="px-3 py-1 rounded-xl bg-orange-100 dark:bg-orange-950 text-orange-600 font-black text-xs flex items-center gap-1 animate-pop">
              <Flame className="w-3.5 h-3.5 fill-orange-500" /> Combo x{combo}
            </span>
          )}
          <span className="px-3.5 py-1.5 rounded-xl bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 font-black text-sm">
            Vụ án {idx + 1}/{questions.length} • {score} đ
          </span>
        </div>
      </div>

      <div className="card-surface p-6 sm:p-8 space-y-5 animate-pop">
        <div className="text-center space-y-2">
          <div className="text-5xl">{current.emojiScene}</div>
          <div className="inline-flex items-center gap-2">
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              &ldquo;{current.idiom}&rdquo;
            </h3>
            <button
              onClick={() => speak(current.contextSentence)}
              className="p-2 rounded-full bg-rose-100 dark:bg-rose-950 text-rose-600 dark:text-rose-300"
              aria-label="Nghe câu ví dụ"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>
          <p className="text-sm italic text-slate-600 dark:text-slate-300">
            Ngữ cảnh: &ldquo;{current.contextSentence}&rdquo;
          </p>
        </div>

        <div className="space-y-2.5">
          {options.map((opt) => {
            const isPicked = picked === opt;
            const isRight = opt === current.realMeaning;
            let cls =
              'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-rose-400';
            if (picked !== null) {
              if (isRight) {
                cls = 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-800 dark:text-emerald-200';
              } else if (isPicked) {
                cls = 'bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-800 dark:text-rose-200';
              }
            }
            return (
              <button
                key={opt}
                disabled={picked !== null}
                onClick={() => handlePick(opt)}
                className={`btn-3d w-full p-4 rounded-2xl border-2 text-left font-bold text-sm sm:text-base transition ${cls}`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {picked !== null && (
          <div
            className={`rounded-2xl p-4 border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-pop ${
              picked === current.realMeaning
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-400'
                : 'bg-amber-50 dark:bg-amber-950/40 border-amber-400'
            }`}
          >
            <p className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100">
              🦊{' '}
              {picked === current.realMeaning
                ? current.cheerOnSuccess
                : picked === current.literalTrap
                ? current.funnyRoastOnTrap
                : `Chưa chuẩn rồi! Nghĩa thật là: "${current.realMeaning}" nhé!`}
            </p>
            <button
              onClick={handleNext}
              className="btn-3d shrink-0 px-5 py-2.5 rounded-xl bg-slate-900 dark:bg-emerald-500 border-slate-700 dark:border-emerald-700 text-white dark:text-slate-950 font-extrabold text-xs"
            >
              {idx + 1 < questions.length ? 'Vụ tiếp theo →' : 'Tổng kết điểm!'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ============================================================================
// SUB-COMPONENT 3: WORD BOMB DEFUSAL (TICKING FUSE SPELLING GAME)
// ============================================================================
function WordBombGame({
  onFinish,
  onExit,
}: {
  onFinish: (defused: number, xp: number, gems: number) => void;
  onExit: () => void;
}) {
  const { speak, sfx } = useGame();
  const bombs = useMemo(() => shuffle(WORD_BOMB_BANK), []);
  const [bombIdx, setBombIdx] = useState(0);
  const [defusedCount, setDefusedCount] = useState(0);
  const [fuseTime, setFuseTime] = useState(20);
  const [maxFuse, setMaxFuse] = useState(20);
  const [exploded, setExploded] = useState(false);
  const [tiles, setTiles] = useState<Array<{ id: string; ch: string; used: boolean }>>([]);
  const [typed, setTyped] = useState<string>('');
  const [sparkShake, setSparkShake] = useState(false);

  const currentBomb = bombs[bombIdx % bombs.length];

  const setupBomb = useCallback(
    (nextIdx: number, nextMaxFuse: number) => {
      const target = bombs[nextIdx % bombs.length];
      const scrambled = shuffle(
        target.word.split('').map((ch, i) => ({ id: `${nextIdx}-${i}-${ch}`, ch, used: false }))
      );
      setTiles(scrambled);
      setTyped('');
      setMaxFuse(nextMaxFuse);
      setFuseTime(nextMaxFuse);
    },
    [bombs]
  );

  useEffect(() => {
    setupBomb(0, 20);
  }, [setupBomb]);

  const triggerBoom = useCallback(
    (finalDefused: number) => {
      setExploded(true);
      sfx('wrong');
      const xp = Math.max(15, finalDefused * 15);
      const gems = Math.max(5, finalDefused * 4);
      onFinish(finalDefused, xp, gems);
    },
    [onFinish, sfx]
  );

  useEffect(() => {
    if (exploded) return;
    if (fuseTime <= 0) {
      triggerBoom(defusedCount);
      return;
    }
    const t = setTimeout(() => setFuseTime((f) => f - 1), 1000);
    return () => clearTimeout(t);
  }, [fuseTime, exploded, defusedCount, triggerBoom]);

  const handleTapLetter = (tileId: string, ch: string) => {
    const expectedChar = currentBomb.word[typed.length];
    if (ch === expectedChar) {
      const nextTyped = typed + ch;
      setTyped(nextTyped);
      setTiles((prev) => prev.map((t) => (t.id === tileId ? { ...t, used: true } : t)));

      if (nextTyped === currentBomb.word) {
        // Bomb defused!
        const nextDefused = defusedCount + 1;
        setDefusedCount(nextDefused);
        sfx('combo', nextDefused);
        speak(currentBomb.word.toLowerCase());
        const nextMax = Math.max(11, 20 - nextDefused);
        setTimeout(() => {
          setBombIdx((i) => i + 1);
          setupBomb(bombIdx + 1, nextMax);
        }, 450);
      } else {
        sfx('click');
      }
    } else {
      // Wrong wire! Fuse burns faster by 2s!
      sfx('wrong');
      setSparkShake(true);
      setFuseTime((f) => Math.max(0, f - 2));
      setTimeout(() => setSparkShake(false), 350);
    }
  };

  if (exploded) {
    const xp = Math.max(15, defusedCount * 15);
    const gems = Math.max(5, defusedCount * 4);
    return (
      <div className="max-w-lg mx-auto py-8">
        <div className="card-surface p-8 text-center space-y-5 animate-pop">
          <div className="text-6xl">💥🦊💨</div>
          <h2 className="text-3xl font-black">
            BÙM! Tóc Cáo Lingo dựng đứng rồi!
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Quả bom cuối cùng là từ <strong className="text-emerald-600">{currentBomb.word}</strong> ({currentBomb.meaningVi}).
            Bạn đã xuất sắc gỡ thành công <strong>{defusedCount} quả bom</strong> liên tiếp!
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 p-3 font-black text-amber-600">
              +{xp} XP
            </div>
            <div className="rounded-2xl bg-cyan-50 dark:bg-cyan-950/40 p-3 font-black text-cyan-600">
              +{gems} Gems 💎
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={onExit}
              className="flex-1 py-3.5 rounded-2xl border-2 border-slate-200 dark:border-slate-700 font-extrabold text-sm"
            >
              Về Khu Arcade
            </button>
            <button
              onClick={() => {
                setDefusedCount(0);
                setBombIdx(0);
                setExploded(false);
                setupBomb(0, 20);
              }}
              className="btn-3d flex-1 py-3.5 rounded-2xl bg-amber-500 border-amber-700 text-white font-extrabold text-sm"
            >
              Gỡ lại phục thù! ✂️
            </button>
          </div>
        </div>
      </div>
    );
  }

  const fusePct = Math.round((fuseTime / Math.max(1, maxFuse)) * 100);

  return (
    <div className={`max-w-xl mx-auto space-y-5 ${sparkShake ? 'animate-shake' : ''}`}>
      <div className="flex items-center justify-between gap-3">
        <button
          onClick={onExit}
          className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border-2 border-slate-200 dark:border-slate-800"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          <span className="px-3.5 py-1.5 rounded-xl bg-emerald-100 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 font-black text-sm">
            💣 Đã gỡ: {defusedCount}
          </span>
        </div>
      </div>

      <div className="card-surface p-6 sm:p-8 space-y-6 text-center">
        {/* Ticking Bomb Visual + Fuse Bar */}
        <div className="space-y-2">
          <div className={`text-6xl inline-block ${fuseTime <= 5 ? 'animate-bounce' : ''}`}>
            💣
          </div>
          <div className="flex items-center justify-between text-xs font-black">
            <span className="text-rose-500">🔥 Dây cháy chậm (-2s nếu bấm nhầm dây!)</span>
            <span className={fuseTime <= 5 ? 'text-rose-600 text-base animate-pulse' : ''}>
              {fuseTime}s
            </span>
          </div>
          <div className="h-3.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                fuseTime <= 5 ? 'bg-rose-500' : 'bg-gradient-to-r from-amber-400 to-orange-500'
              }`}
              style={{ width: `${fusePct}%` }}
            />
          </div>
        </div>

        {/* Clue Box */}
        <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 p-4 space-y-1.5">
          <div className="flex items-center justify-center gap-2">
            <span className="px-2 py-0.5 rounded bg-amber-200 dark:bg-amber-900 text-amber-900 dark:text-amber-200 text-[11px] font-black">
              CEFR {currentBomb.level}
            </span>
            <span className="font-mono text-xs text-slate-500">{currentBomb.ipa}</span>
            <button
              onClick={() => speak(currentBomb.word.toLowerCase())}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 text-xs font-extrabold text-amber-700 dark:text-amber-300"
            >
              <Volume2 className="w-3.5 h-3.5" /> Gợi ý âm thanh
            </button>
          </div>
          <div className="text-lg font-extrabold text-slate-900 dark:text-white">
            Nghĩa: &ldquo;{currentBomb.meaningVi}&rdquo;
          </div>
        </div>

        {/* Slots for target letters */}
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          {currentBomb.word.split('').map((_, i) => {
            const filled = typed[i];
            return (
              <div
                key={i}
                className={`w-9 h-11 sm:w-10 sm:h-12 rounded-xl border-b-4 font-black text-lg flex items-center justify-center ${
                  filled
                    ? 'bg-emerald-500 border-emerald-700 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-400'
                }`}
              >
                {filled || '_'}
              </div>
            );
          })}
        </div>

        {/* Scrambled Wire Letter Buttons */}
        <div className="flex flex-wrap gap-2 justify-center pt-2">
          {tiles.map((t) => (
            <button
              key={t.id}
              disabled={t.used}
              onClick={() => handleTapLetter(t.id, t.ch)}
              className={`btn-3d w-11 h-12 rounded-xl font-black text-lg transition ${
                t.used
                  ? 'bg-slate-100 dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-300 opacity-30'
                  : 'bg-white dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-600 hover:border-amber-500 text-slate-900 dark:text-white'
              }`}
            >
              {t.ch}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
