# LingoQuest — English Learning Journey Platform (A1–C1)

LingoQuest is a multi-level English learning website for learners at **A1 through C1**. It is built with **Next.js static export**, **TypeScript**, and **Tailwind CSS**, with lesson inspiration drawn from **BBC Learning English** (_6 Minute English_, _The English We Speak_, _English at Work_, and _Lingohack_), **British Council**, **Oxford 3000/5000**, **Cambridge English**, and **VOA Learning English**.

## Features

- **Six themed learning worlds**
  1. **Morning in London** (A1–A2) — Everyday morning conversations, ordering coffee, and polite British expressions
  2. **The Global Workplace** (B1) — Meetings, work emails, and office phrasal verbs
  3. **World Explorer & Travel** (A2–B1) — Airports, customs, and trip planning
  4. **6-Minute English: Tech & AI** (B2) — Technology, AI breakthroughs, and digital ethics
  5. **The English We Speak** (B2–C1) — Natural idioms and native-style expressions
  6. **News & Global Issues** (C1) — International news, climate change, and academic discourse

- **Five learning modes for every journey**
  - **Flashcard Forge** — Flip cards with IPA, UK/US pronunciation, examples, and usage tips, plus a card-matching mini-game
  - **Listening & Dictation Lab** — Practice UK/US listening at 1.0x and 0.75x speeds with the Web Speech API
  - **Sentence Builder** — Arrange sentence fragments and review instant grammar explanations
  - **Speed Quiz** — Answer timed 18-second questions and build combo streak multipliers (`x2`, `x3`, `x4`)
  - **Boss Challenge** — Complete a journey boss battle with boss health, XP rewards, and speech recognition practice, including a text fallback

- **Progress and review**
  - **Leitner spaced repetition** with five boxes for vocabulary review
  - XP, daily streaks, hearts, gems, daily missions, badges, and league rankings
  - Web Audio sound effects and dark mode

- **Learning library**
  - Short reading and listening exercises inspired by _6 Minute English_
  - Idioms and sample conversations from _The English We Speak_
  - Core grammar lessons with common learner-error warnings

## Tech Stack

- Next.js 14
- React 18
- TypeScript
- Tailwind CSS
- Lucide React
- Web Speech API
- Web Audio API

## Run Locally

Requirements:

- Node.js 18 or newer
- npm

Install dependencies and start the development server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Available Scripts

```bash
npm run dev    # Start the development server
npm run build  # Create a production static export
npm run start  # Start Next.js in production mode
npm run lint   # Run Next.js lint checks
```

## Build and Deploy

The project uses `output: 'export'` in `next.config.mjs`. A production build is exported to the `out/` directory.

```bash
npm run build
```

### Vercel

Push the repository to GitHub, import it into Vercel, and deploy. Vercel detects the Next.js configuration automatically.

### Cloudflare Pages

Connect the repository in Cloudflare Pages and use:

- Build command: `npm run build`
- Build output directory: `out`

### GitHub Pages

The repository includes `.github/workflows/deploy-pages.yml`. In the GitHub repository:

1. Open **Settings → Pages**.
2. Set **Source** to **GitHub Actions**.
3. Push changes to the `main` branch to publish automatically.
