# LingoQuest — Gamified English Learning Journey Platform (A1 → C1)

**Live Demo:** https://nongtran.github.io/learn-english/

**LingoQuest** is a multi-level (**A1 → C1**) interactive English learning web application built with **Next.js (Static Export)**, **TypeScript**, and **Tailwind CSS**. It combines structured CEFR learning paths, authentic content modeled after the world's most trusted English learning platforms, and addictive arcade mini-games designed to make daily practice fun and memorable.

Content & pedagogy are inspired by **BBC Learning English** (*6 Minute English*, *The English We Speak*, *English at Work*, *Lingohack*), **British Council LearnEnglish**, **VOA Learning English**, **TED-Ed / TED Talks**, **Randall's ESL Cyber Listening Lab**, **ELLLO**, **News in Levels**, **Oxford 3000/5000 & AWL**, **Cambridge English**, and **Perfect English Grammar**.

---

## Key Features

### 1. Clear 4-Tier CEFR Learning Path & Placement Test
- **2-Minute Quick Placement Test**: 8 multi-skill diagnostic questions (Grammar, Vocabulary, and Listening via Web Speech API) that recommend your starting CEFR tier (`A2`, `B1`, `B2`, or `C1`).
- **Today's 15-Minute Smart Routine**: A guided 3-step daily study loop combining **Warm-up (SRS / Arcade)** → **Core Journey Stage** → **Real-World Reading & Listening Input**.
- **4-Tier Visual CEFR Roadmap (`A1–A2 → B1 → B2 → C1`)**: Organized around real-world **"Can-Do" milestones** with progress tracking per tier.

### 2. 10 Thematic Journeys (50 Playable Stages, A1 → C1)
Each Journey follows an interactive S-curve map with progressive stages (plus a **Free Explore** toggle to unlock all stages anytime):
1. **Morning in London** *(A1–A2)* — Everyday routines, ordering coffee & polite British expressions
2. **Everyday Survival & Dining** *(A1–A2)* — Reservations, allergies, dish recommendations & splitting bills (*ESL Lab & ELLLO*)
3. **The Global Workplace** *(B1)* — Stand-up meetings, follow-up emails & office phrasal verbs (*BBC English at Work*)
4. **World Explorer & Travel** *(A2–B1)* — Airports, layovers, customs declarations & jet lag
5. **VOA Health & Mindful Living** *(B1–B2)* — Sleep science, immunity & preventing burnout (*VOA & News in Levels*)
6. **6-Minute English: Tech & AI** *(B2)* — Breakthroughs, digital ethics & balanced arguments (*BBC 6 Minute English*)
7. **The English We Speak** *(B2–C1)* — Vivid everyday native idioms (*BBC The English We Speak*)
8. **TED-Ed Storytelling & Speaking** *(B2)* — Compelling hooks, sparking curiosity & stage delivery (*TED-Ed & TED Talks*)
9. **News & Global Issues** *(C1)* — International journalism, climate resilience & C1 inversion (*BBC Lingohack*)
10. **IELTS & Academic Power** *(B2–C1)* — Data trends, formal cohesion & academic hedging (*Cambridge & Oxford AWL*)

### 3. Five Playable Mini-Game Modes per Journey
- **Flashcard Forge**: Interactive flip cards with IPA, UK/US pronunciation, examples, usage tips, and a fast matching round.
- **Listening & Dictation Lab**: Web Speech API audio with **UK (`en-GB`) / US (`en-US`)** accents and `1.0x` / `0.75x` playback speeds.
- **Sentence Builder**: Tactile word-tile assembly with instant grammar explanations.
- **Speed Quiz**: 18-second countdown per question with **Combo Multipliers (`x2`, `x3`, `x4` XP)**.
- **Boss Challenge**: Multi-format boss battle with a **Boss HP bar** and optional microphone **Pronunciation Check** (`SpeechRecognition` with an audio-shadowing fallback).

### 4. Funny Game Arcade & Gem Shop
- **Wordshake Blitz**: 75-second 4×4 letter-grid word builder inspired by British Council's *Wordshake*, with 2x bonus points for Oxford/BBC vocabulary.
- **Idiom Detective**: Comedy quiz pitting real idiom meanings against hilarious literal-translation traps, complete with witty mascot reactions.
- **Word Bomb Defusal**: High-tension ticking-fuse spelling game where wrong letters burn the fuse faster and each defusal escalates the speed.
- **Gem Shop**: Spend earned Gems on **Streak Freeze Shields**, **2x XP Potions (15 mins)**, and **Full Heart Refills**.

### 5. Smart Retention, Global Library & Bilingual UI
- **Multi-Language Display Switcher (`🇻🇳 Tiếng Việt` / `🇬🇧 English`)**: Switch instantly between bilingual Vietnamese–English mode and full English Immersion mode (including English-to-English flashcard matching & SRS definitions).
- **Leitner SRS Review Deck (Box 1 → 5)**: Automatically collects learned words from the 50-word Oxford/BBC bank and schedules reviews at optimal intervals.
- **Global Reference Library**: 6 interactive read-aloud articles with comprehension quizzes, 10 idiom guides with dialogues, 7 grammar guides with common mistake alerts, and a **Top 10 Global English Websites** directory.
- **Gamification & Polish**: XP, Daily Streak, Hearts, Gems, Daily Quests, Achievement Badges, Weekly League Leaderboard, Web Audio API sound effects, Dark Mode, and automatic `localStorage` persistence.

---

## Tech Stack

- **Framework**: Next.js 14 (App Router, `output: 'export'`)
- **Language**: TypeScript
- **Styling**: Tailwind CSS + Lucide Icons
- **Audio & Speech**: Browser Web Speech API (`speechSynthesis` + `SpeechRecognition`) & Web Audio API (synthesized SFX)
- **Persistence**: Client-side `localStorage` (zero backend required)

---

## Getting Started Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

To run a production static build:

```bash
npm run build
```

---

## Deployment (Static Export)

This project is pre-configured with `output: 'export'` in `next.config.mjs`, generating a static site in `out/`.

### GitHub Pages (Included Workflow)
- `.github/workflows/deploy-pages.yml` automatically builds with `NEXT_PUBLIC_BASE_PATH=/<repo-name>` and publishes `./out` on every push to `main`.
- Enable **Settings → Pages → Source: GitHub Actions** in your repository.

### Vercel
- Import the GitHub repository into [Vercel](https://vercel.com) — Next.js is detected and deployed automatically.

### Cloudflare Pages
- Connect the repository on Cloudflare Pages:
  - **Build command**: `npm run build`
  - **Build output directory**: `out`
