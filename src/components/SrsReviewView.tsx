'use client';

import React, { useMemo, useState } from 'react';
import {
  Brain,
  Check,
  Plus,
  RotateCw,
  Search,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { VOCAB_BANK, VOCAB_MAP } from '@/data/vocab';
import { useGame } from '@/context/GameContext';
import { tr } from '@/lib/i18n';

export default function SrsReviewView() {
  const { progress, addVocabToSrs, reviewSrsCard, speak, sfx } = useGame();
  const lang = progress.settings.uiLang || 'vi';
  const [reviewing, setReviewing] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [search, setSearch] = useState('');

  const srsEntries = Object.values(progress.srsDeck);
  const now = Date.now();
  const dueCards = useMemo(
    () =>
      srsEntries
        .filter((c) => c.nextReviewAt <= now && VOCAB_MAP[c.vocabId])
        .sort((a, b) => a.box - b.box),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [progress.srsDeck]
  );

  const masteredCount = srsEntries.filter((c) => c.box >= 4).length;
  const activeCard = dueCards[0] ? VOCAB_MAP[dueCards[0].vocabId] : null;
  const activeSrsMeta = dueCards[0] || null;

  const filteredBank = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return VOCAB_BANK;
    return VOCAB_BANK.filter(
      (v) =>
        v.word.toLowerCase().includes(q) ||
        v.meaningVi.toLowerCase().includes(q) ||
        v.definitionEn.toLowerCase().includes(q) ||
        v.topic.toLowerCase().includes(q) ||
        v.level.toLowerCase().includes(q)
    );
  }, [search]);

  const handleReviewAnswer = (remembered: boolean) => {
    if (!activeCard) return;
    sfx(remembered ? 'correct' : 'wrong');
    reviewSrsCard(activeCard.id, remembered);
    setFlipped(false);
  };

  return (
    <div className="space-y-6">
      {/* SRS Summary Hero */}
      <div className="card-surface p-6 bg-gradient-to-r from-indigo-600 to-violet-600 text-white border-indigo-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold bg-white/20 px-3 py-1 rounded-full mb-2">
              <Brain className="w-3.5 h-3.5" />
              {tr(
                lang,
                'Hệ thống lặp lại ngắt quãng (Leitner SRS Box 1 → 5)',
                'Spaced Repetition System (Leitner SRS Box 1 → 5)'
              )}
            </div>
            <h2 className="text-2xl sm:text-3xl font-black">
              {tr(lang, 'Kho Ôn Tập Từ Vựng Thông Minh', 'Smart SRS Vocabulary Deck')}
            </h2>
            <p className="text-sm text-white/85 mt-1">
              {tr(
                lang,
                'Ôn đúng thời điểm trước khi quên giúp ghi nhớ dài hạn gấp 3 lần — đồng thời tặng +10 XP và hồi Tim!',
                'Reviewing words right before you forget boosts long-term retention 3x — plus awards +10 XP and restores Hearts!'
              )}
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 shrink-0 text-center">
            <div className="bg-black/20 rounded-xl p-3">
              <div className="text-xl font-black">{dueCards.length}</div>
              <div className="text-[11px] text-white/80 font-bold">
                {tr(lang, 'Cần ôn ngay', 'Due Now')}
              </div>
            </div>
            <div className="bg-black/20 rounded-xl p-3">
              <div className="text-xl font-black">{srsEntries.length}</div>
              <div className="text-[11px] text-white/80 font-bold">
                {tr(lang, 'Trong kho', 'In Deck')}
              </div>
            </div>
            <div className="bg-black/20 rounded-xl p-3">
              <div className="text-xl font-black">{masteredCount}</div>
              <div className="text-[11px] text-white/80 font-bold">
                {tr(lang, 'Đã thuộc sâu', 'Mastered')}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Active SRS Review Session */}
      {reviewing && activeCard && activeSrsMeta ? (
        <div className="card-surface p-6 sm:p-8 max-w-xl mx-auto space-y-5 animate-pop">
          <div className="flex items-center justify-between">
            <span className="px-2.5 py-1 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-xs font-extrabold">
              Box {activeSrsMeta.box} / 5 •{' '}
              {tr(lang, `Còn ${dueCards.length} thẻ đến hạn`, `${dueCards.length} due left`)}
            </span>
            <button
              onClick={() => {
                setReviewing(false);
                setFlipped(false);
              }}
              className="text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-white"
            >
              {tr(lang, 'Đóng phiên ôn', 'Close Session')}
            </button>
          </div>

          <div
            onClick={() => {
              sfx('click');
              setFlipped((f) => !f);
            }}
            className="min-h-[220px] rounded-2xl border-2 border-dashed border-slate-200 dark:border-slate-700 p-6 flex flex-col items-center justify-center text-center cursor-pointer hover:border-indigo-400 transition"
          >
            <h3 className="text-3xl font-black text-slate-900 dark:text-white">{activeCard.word}</h3>
            <div className="flex items-center gap-2 mt-2">
              <span className="font-mono text-sm text-slate-500">{activeCard.ipa}</span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  speak(activeCard.word);
                }}
                className="p-2 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-300"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>

            {flipped ? (
              <div className="mt-5 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2 w-full animate-pop">
                <div className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400">
                  {lang === 'en' ? activeCard.definitionEn : activeCard.meaningVi}
                </div>
                <p className="text-sm italic text-slate-600 dark:text-slate-300">
                  &ldquo;{activeCard.example}&rdquo;
                </p>
                <p className="text-xs text-slate-400">
                  {lang === 'en' ? `🇻🇳 ${activeCard.meaningVi}` : activeCard.exampleVi}
                </p>
              </div>
            ) : (
              <p className="text-xs font-bold text-slate-400 mt-6 flex items-center gap-1">
                <RotateCw className="w-3.5 h-3.5" />
                {tr(lang, 'Chạm vào thẻ để kiểm tra trí nhớ', 'Tap card to reveal definition')}
              </p>
            )}
          </div>

          {flipped && (
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => handleReviewAnswer(false)}
                className="btn-3d py-3.5 rounded-2xl bg-rose-500 border-rose-700 text-white font-extrabold text-sm hover:bg-rose-400"
              >
                {tr(lang, '😅 Chưa nhớ (Về Box 1)', '😅 Forgot (Back to Box 1)')}
              </button>
              <button
                onClick={() => handleReviewAnswer(true)}
                className="btn-3d py-3.5 rounded-2xl bg-emerald-500 border-emerald-700 text-white font-extrabold text-sm hover:bg-emerald-400"
              >
                {tr(lang, '🚀 Nhớ rõ! (+10 XP)', '🚀 Remembered! (+10 XP)')}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="card-surface p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                {dueCards.length > 0
                  ? tr(
                      lang,
                      `Bạn có ${dueCards.length} từ đến hạn ôn tập ngay!`,
                      `You have ${dueCards.length} cards due for review right now!`
                    )
                  : srsEntries.length > 0
                  ? tr(
                      lang,
                      'Tuyệt vời! Bạn đã ôn hết các từ đến hạn hôm nay.',
                      'All caught up! Zero due SRS cards right now.'
                    )
                  : tr(
                      lang,
                      'Kho SRS của bạn đang trống — hãy chơi 1 chặng Flashcard hoặc thêm từ bên dưới!',
                      'Your SRS deck is empty — play a Flashcard stage or add words below!'
                    )}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {tr(
                  lang,
                  'Mỗi thẻ nhớ chính xác sẽ tự động tăng khoảng thời gian ôn (10 phút → 1 ngày → 3 ngày → 7 ngày → 14 ngày).',
                  'Each remembered card automatically expands its review interval (10m → 1d → 3d → 7d → 14d).'
                )}
              </p>
            </div>
          </div>

          {dueCards.length > 0 ? (
            <button
              onClick={() => {
                sfx('click');
                setReviewing(true);
                setFlipped(false);
              }}
              className="btn-3d shrink-0 px-6 py-3 rounded-2xl bg-emerald-500 border-emerald-700 hover:bg-emerald-400 text-white font-extrabold text-sm"
            >
              {tr(lang, `Bắt đầu ôn ngay (${dueCards.length})`, `Start Review (${dueCards.length})`)}
            </button>
          ) : (
            <button
              onClick={() => {
                sfx('click');
                addVocabToSrs(VOCAB_BANK.slice(0, 5).map((v) => v.id));
              }}
              className="btn-3d shrink-0 px-5 py-3 rounded-2xl bg-indigo-500 border-indigo-700 hover:bg-indigo-400 text-white font-extrabold text-xs sm:text-sm"
            >
              {tr(lang, '+ Thêm nhanh 5 từ A2 vào SRS', '+ Quick-Add 5 Starter Words')}
            </button>
          )}
        </div>
      )}

      {/* Full Oxford/BBC Vocab Explorer */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">
            {tr(
              lang,
              `Kho Từ Vựng Oxford 3000/5000 & BBC (${VOCAB_BANK.length} từ cốt lõi)`,
              `Oxford 3000/5000 & BBC Vocabulary Bank (${VOCAB_BANK.length} core words)`
            )}
          </h3>
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={tr(
                lang,
                'Tìm từ, nghĩa, hoặc trình độ (B2)...',
                'Search word, meaning, or level (B2)...'
              )}
              className="w-full pl-10 pr-4 py-2 rounded-xl border-2 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm focus:outline-none focus:border-emerald-500"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filteredBank.map((v) => {
            const inDeck = Boolean(progress.srsDeck[v.id]);
            const box = progress.srsDeck[v.id]?.box;
            return (
              <div
                key={v.id}
                className="card-surface p-4 flex items-start justify-between gap-3 hover:border-slate-300 dark:hover:border-slate-700 transition"
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-extrabold text-base text-slate-900 dark:text-white">
                      {v.word}
                    </span>
                    <span className="font-mono text-xs text-slate-400">{v.ipa}</span>
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-extrabold text-slate-600 dark:text-slate-300">
                      {v.level}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    {lang === 'en' ? v.definitionEn : v.meaningVi}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                    &ldquo;{v.example}&rdquo;
                  </p>
                </div>

                <div className="flex flex-col items-end gap-2 shrink-0">
                  <button
                    onClick={() => speak(v.word)}
                    className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-emerald-100 hover:text-emerald-700"
                    aria-label={`Play ${v.word}`}
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                  {inDeck ? (
                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 text-[11px] font-extrabold">
                      <Check className="w-3 h-3" /> Box {box}
                    </span>
                  ) : (
                    <button
                      onClick={() => {
                        sfx('click');
                        addVocabToSrs([v.id]);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 text-[11px] font-extrabold hover:bg-indigo-100"
                    >
                      <Plus className="w-3 h-3" /> {tr(lang, 'Thêm SRS', 'Add SRS')}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
