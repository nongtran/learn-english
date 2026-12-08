'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Globe,
  MessageSquareQuote,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GRAMMAR_GUIDES, IDIOM_GUIDE, LIBRARY_ARTICLES, TRUSTED_RESOURCES } from '@/data/library';
import { VOCAB_MAP } from '@/data/vocab';
import { LibraryArticle } from '@/types/learning';
import { useGame } from '@/context/GameContext';
import { stopSpeaking } from '@/lib/audio';

type LibTab = 'articles' | 'idioms' | 'grammar' | 'resources';

export default function LibraryView() {
  const { progress, speak, sfx, completeArticle } = useGame();
  const [tab, setTab] = useState<LibTab>('articles');
  const [selectedArticle, setSelectedArticle] = useState<LibraryArticle | null>(null);
  const [isReadingAloud, setIsReadingAloud] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [selectedVocabId, setSelectedVocabId] = useState<string | null>(null);

  const openArticle = (article: LibraryArticle) => {
    sfx('click');
    stopSpeaking();
    setIsReadingAloud(false);
    setSelectedArticle(article);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setSelectedVocabId(null);
  };

  const handleReadArticle = (article: LibraryArticle) => {
    if (isReadingAloud) {
      stopSpeaking();
      setIsReadingAloud(false);
      return;
    }
    setIsReadingAloud(true);
    const fullText = [article.title, article.intro, ...article.paragraphs].join('. ');
    speak(fullText);
  };

  const handleSubmitArticleQuiz = (article: LibraryArticle) => {
    setQuizSubmitted(true);
    const correct = article.quiz.filter((q) => quizAnswers[q.id] === q.correctIndex).length;
    if (correct === article.quiz.length) {
      sfx('victory');
      completeArticle(article.id, 40, article.keyVocabIds);
    } else {
      sfx('correct');
      completeArticle(article.id, 20, article.keyVocabIds);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card-surface p-5 sm:p-6 bg-gradient-to-r from-slate-900 to-slate-800 dark:from-slate-900 dark:to-indigo-950 text-white border-slate-800">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold bg-white/15 px-3 py-1 rounded-full mb-2">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          Nguồn tham khảo: BBC Learning English • British Council • VOA • TED-Ed • ESL Lab • ELLLO • Oxford & Cambridge
        </div>
        <h2 className="text-2xl sm:text-3xl font-black tracking-tight">Thư Viện Tiếng Anh Chuẩn Quốc Tế</h2>
        <p className="text-sm text-slate-300 mt-1 max-w-2xl">
          Đọc bài 6-Minute English có giọng đọc bản xứ UK/US, học thành ngữ sống động từ &ldquo;The English We Speak&rdquo; và tra cứu ngữ pháp cô đọng kèm lỗi người Việt hay mắc.
        </p>
      </div>

      {/* Sub-tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'articles' as const, label: '📰 Bài Đọc BBC / VOA / TED', count: LIBRARY_ARTICLES.length },
          { id: 'idioms' as const, label: '🔥 Thành Ngữ Sống Động', count: IDIOM_GUIDE.length },
          { id: 'grammar' as const, label: '📐 Ngữ Pháp Trọng Tâm', count: GRAMMAR_GUIDES.length },
          { id: 'resources' as const, label: '🌐 Nguồn Học Quốc Tế', count: TRUSTED_RESOURCES.length },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => {
              sfx('click');
              stopSpeaking();
              setIsReadingAloud(false);
              setSelectedArticle(null);
              setTab(item.id);
            }}
            className={`px-4 py-2.5 rounded-xl text-sm font-extrabold border-2 transition-all flex items-center gap-2 ${
              tab === item.id
                ? 'bg-emerald-500 border-emerald-700 text-white btn-3d'
                : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-400'
            }`}
          >
            <span>{item.label}</span>
            <span className="text-xs px-1.5 py-0.5 rounded-md bg-black/10 dark:bg-white/10">
              {item.count}
            </span>
          </button>
        ))}
      </div>

      {/* ================================================================= */}
      {/* TAB 1: 6-MINUTE ARTICLES                                          */}
      {/* ================================================================= */}
      {tab === 'articles' && !selectedArticle && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {LIBRARY_ARTICLES.map((art) => {
            const done = progress.completedArticles.includes(art.id);
            return (
              <div
                key={art.id}
                onClick={() => openArticle(art)}
                className="card-surface p-5 cursor-pointer hover:border-emerald-500 transition-all flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="px-2.5 py-0.5 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 text-xs font-extrabold">
                      {art.level} • {art.category}
                    </span>
                    {done && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 className="w-4 h-4" /> Đã đọc
                      </span>
                    )}
                  </div>
                  <h3 className="font-extrabold text-lg text-slate-900 dark:text-white leading-snug">
                    {art.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">{art.subtitle}</p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800 text-xs font-bold text-slate-500">
                  <span>⏱ {art.readMinutes} phút đọc & nghe</span>
                  <span className="text-emerald-600 dark:text-emerald-400">Đọc ngay (+40 XP) →</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'articles' && selectedArticle && (
        <div className="card-surface p-6 sm:p-8 space-y-6 animate-pop">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={() => {
                stopSpeaking();
                setIsReadingAloud(false);
                setSelectedArticle(null);
              }}
              className="text-sm font-extrabold text-slate-500 hover:text-slate-900 dark:hover:text-white"
            >
              ← Quay lại danh sách bài đọc
            </button>
            <button
              onClick={() => handleReadArticle(selectedArticle)}
              className={`btn-3d px-4 py-2 rounded-xl text-xs font-extrabold text-white flex items-center gap-2 ${
                isReadingAloud
                  ? 'bg-rose-500 border-rose-700'
                  : 'bg-sky-500 border-sky-700 hover:bg-sky-400'
              }`}
            >
              {isReadingAloud ? (
                <>
                  <VolumeX className="w-4 h-4" /> Dừng đọc bài
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4" /> Nghe đọc cả bài ({progress.settings.accent === 'en-GB' ? 'UK' : 'US'})
                </>
              )}
            </button>
          </div>

          <div>
            <div className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase">
              {selectedArticle.level} • {selectedArticle.source}
            </div>
            <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white mt-1">
              {selectedArticle.title}
            </h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">{selectedArticle.subtitle}</p>
          </div>

          <div className="space-y-4 text-base leading-relaxed text-slate-700 dark:text-slate-200">
            <p className="font-semibold text-slate-900 dark:text-white">{selectedArticle.intro}</p>
            {selectedArticle.paragraphs.map((p, idx) => (
              <p key={idx}>{p}</p>
            ))}
          </div>

          {/* Key Vocab Interactive Chips */}
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-4 sm:p-5 border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5">
              <BookOpen className="w-4 h-4" /> Từ vựng nổi bật trong bài (Chạm để nghe & xem nghĩa)
            </div>
            <div className="flex flex-wrap gap-2">
              {selectedArticle.keyVocabIds.map((vid) => {
                const v = VOCAB_MAP[vid];
                if (!v) return null;
                const active = selectedVocabId === vid;
                return (
                  <button
                    key={vid}
                    onClick={() => {
                      setSelectedVocabId(vid);
                      speak(v.word);
                    }}
                    className={`px-3 py-1.5 rounded-xl text-sm font-bold border-2 flex items-center gap-1.5 transition ${
                      active
                        ? 'bg-emerald-500 border-emerald-600 text-white'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-emerald-400'
                    }`}
                  >
                    <span>{v.word}</span>
                    <Volume2 className="w-3.5 h-3.5 opacity-75" />
                  </button>
                );
              })}
            </div>
            {selectedVocabId && VOCAB_MAP[selectedVocabId] && (
              <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-emerald-200 dark:border-emerald-800 text-sm animate-pop">
                <div className="font-extrabold text-slate-900 dark:text-white">
                  {VOCAB_MAP[selectedVocabId].word}{' '}
                  <span className="font-mono text-xs text-slate-400">
                    {VOCAB_MAP[selectedVocabId].ipa}
                  </span>
                </div>
                <div className="text-emerald-600 dark:text-emerald-400 font-bold mt-0.5">
                  {VOCAB_MAP[selectedVocabId].meaningVi}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  💡 {VOCAB_MAP[selectedVocabId].usageTip}
                </p>
              </div>
            )}
          </div>

          {/* Comprehension Quick Check */}
          <div className="space-y-4 pt-2 border-t-2 border-slate-100 dark:border-slate-800">
            <h4 className="font-extrabold text-base">Kiểm tra đọc hiểu nhanh (+40 XP & Lưu từ vào SRS)</h4>
            {selectedArticle.quiz.map((q, qIdx) => (
              <div key={q.id} className="space-y-2">
                <p className="font-bold text-sm text-slate-800 dark:text-slate-100">
                  {qIdx + 1}. {q.question}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, optIdx) => {
                    const picked = quizAnswers[q.id] === optIdx;
                    const isRight = optIdx === q.correctIndex;
                    let cls = 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700';
                    if (quizSubmitted) {
                      if (isRight) cls = 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-500 text-emerald-700 dark:text-emerald-300';
                      else if (picked) cls = 'bg-rose-50 dark:bg-rose-950/50 border-rose-500 text-rose-700 dark:text-rose-300';
                    } else if (picked) {
                      cls = 'bg-indigo-50 dark:bg-indigo-950/50 border-indigo-500 text-indigo-700 dark:text-indigo-300';
                    }
                    return (
                      <button
                        key={optIdx}
                        disabled={quizSubmitted}
                        onClick={() => setQuizAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                        className={`p-3 rounded-xl border-2 text-left text-xs sm:text-sm font-bold transition ${cls}`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {quizSubmitted && (
                  <p className="text-xs text-slate-600 dark:text-slate-400">👉 {q.explanation}</p>
                )}
              </div>
            ))}

            {!quizSubmitted ? (
              <button
                disabled={Object.keys(quizAnswers).length < selectedArticle.quiz.length}
                onClick={() => handleSubmitArticleQuiz(selectedArticle)}
                className="btn-3d px-6 py-3 rounded-xl bg-emerald-500 border-emerald-700 text-white font-extrabold text-sm disabled:opacity-40"
              >
                Nộp bài & Nhận XP
              </button>
            ) : (
              <div className="p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 text-sm font-bold text-emerald-800 dark:text-emerald-200">
                🎉 Hoàn thành bài đọc! Toàn bộ từ vựng nổi bật đã được thêm vào bộ ôn tập SRS của bạn.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 2: THE ENGLISH WE SPEAK (IDIOMS)                              */}
      {/* ================================================================= */}
      {tab === 'idioms' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {IDIOM_GUIDE.map((item) => (
            <div key={item.id} className="card-surface p-5 space-y-3.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="px-2 py-0.5 rounded-md bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 text-[11px] font-extrabold">
                    {item.level} • BBC Style Idiom
                  </span>
                  <h3 className="text-xl font-black text-slate-900 dark:text-white mt-1">
                    {item.phrase}
                  </h3>
                </div>
                <button
                  onClick={() => speak(`${item.phrase}. ${item.example}`)}
                  className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 hover:bg-rose-100"
                  aria-label={`Nghe ${item.phrase}`}
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              </div>

              <div>
                <div className="font-extrabold text-emerald-600 dark:text-emerald-400 text-sm">
                  {item.meaningVi}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{item.meaningEn}</p>
              </div>

              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3 space-y-1.5 text-xs">
                <div className="font-extrabold text-slate-500 flex items-center gap-1">
                  <MessageSquareQuote className="w-3.5 h-3.5" /> Hội thoại thực tế:
                </div>
                {item.dialogue.map((line, i) => (
                  <p key={i} className="text-slate-700 dark:text-slate-200">
                    <span className="font-extrabold text-indigo-600 dark:text-indigo-400">
                      {line.speaker}:
                    </span>{' '}
                    &ldquo;{line.line}&rdquo;
                  </p>
                ))}
              </div>

              <p className="text-xs text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 p-2.5 rounded-xl">
                📜 Nguồn gốc: {item.originNote}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 3: GRAMMAR GUIDES                                             */}
      {/* ================================================================= */}
      {tab === 'grammar' && (
        <div className="space-y-4">
          {GRAMMAR_GUIDES.map((g) => (
            <div key={g.id} className="card-surface p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="px-2.5 py-0.5 rounded-lg bg-violet-100 dark:bg-violet-950 text-violet-700 dark:text-violet-300 text-xs font-extrabold">
                    {g.level} • {g.source}
                  </span>
                  <h3 className="text-xl font-black text-slate-900 dark:text-white mt-1.5">
                    {g.title}
                  </h3>
                </div>
              </div>

              <p className="text-sm text-slate-600 dark:text-slate-300">{g.summary}</p>

              <div className="rounded-xl bg-slate-900 text-emerald-300 font-mono text-xs sm:text-sm p-3.5 overflow-x-auto">
                {g.formula}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {g.examples.map((ex, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-slate-50 dark:bg-slate-800/60 p-3.5 border border-slate-200 dark:border-slate-700 space-y-1"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold text-slate-900 dark:text-white">{ex.en}</p>
                      <button
                        onClick={() => speak(ex.en.split('(')[0])}
                        className="shrink-0 p-1.5 rounded-lg bg-white dark:bg-slate-900 text-emerald-600 border border-slate-200 dark:border-slate-700"
                        aria-label="Nghe ví dụ"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{ex.vi}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 p-4 space-y-1.5">
                <div className="text-xs font-extrabold text-rose-700 dark:text-rose-300 flex items-center gap-1.5 uppercase">
                  <AlertTriangle className="w-4 h-4" /> Lỗi người Việt hay gặp:
                </div>
                <div className="text-sm">
                  <span className="line-through text-rose-600 dark:text-rose-400 font-bold mr-3">
                    ✗ {g.commonMistake.wrong}
                  </span>
                  <span className="text-emerald-700 dark:text-emerald-300 font-extrabold">
                    ✓ {g.commonMistake.right}
                  </span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{g.commonMistake.why}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ================================================================= */}
      {/* TAB 4: TRUSTED GLOBAL ENGLISH RESOURCES DIRECTORY                 */}
      {/* ================================================================= */}
      {tab === 'resources' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 p-4 text-sm text-emerald-900 dark:text-emerald-200 flex items-start gap-2.5">
            <Globe className="w-5 h-5 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
            <div>
              <strong>Bản đồ 10 website học tiếng Anh uy tín nhất thế giới</strong> — Nội dung các Journey và Thư viện trong LingoQuest đều được biên soạn theo chuẩn sư phạm của các nguồn này. Bạn có thể kết hợp luyện thêm trực tiếp tại trang gốc!
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {TRUSTED_RESOURCES.map((res) => (
              <a
                key={res.id}
                href={res.url}
                target="_blank"
                rel="noopener noreferrer"
                className="card-surface p-5 hover:border-emerald-500 transition-all flex flex-col justify-between gap-3 group"
              >
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl">{res.emoji}</span>
                      <div>
                        <h3 className="font-extrabold text-base text-slate-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition">
                          {res.name}
                        </h3>
                        <div className="text-[11px] font-bold text-slate-500 flex items-center gap-2">
                          <span>{res.accent}</span>
                          <span>•</span>
                          <span className="text-indigo-600 dark:text-indigo-400">{res.levels}</span>
                        </div>
                      </div>
                    </div>
                    <ExternalLink className="w-4 h-4 text-slate-400 group-hover:text-emerald-500 shrink-0 mt-1" />
                  </div>

                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {res.bestFor}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="font-extrabold text-slate-700 dark:text-slate-200">Series nổi bật: </span>
                  {res.signaturePrograms}
                </div>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
