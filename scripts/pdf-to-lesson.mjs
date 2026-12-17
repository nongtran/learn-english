#!/usr/bin/env node
/**
 * Token-saving PDF -> LingoQuest Lesson CLI
 *
 * Step 1 (0 tokens): Extract text page-by-page locally with pdfjs-dist, strip repeated
 *   headers/footers/noise, detect units/chapters, and save cleaned text to .pdf-cache/.
 * Step 2 (Minimal tokens): Send compact cleaned text to Gemini API with strict JSON schema,
 *   cache raw output by content hash, deterministically hydrate full Journey + VocabItem[],
 *   and write modular JSON files into src/data/generated/.
 *
 * Usage:
 *   npm run import-pdf -- context/pronunciation\ exercises.pdf --dry-run
 *   npm run import-pdf -- "context/EC 3 full version 2.0.pdf" --pages 1-20 --dry-run
 *   GEMINI_API_KEY=... npm run import-pdf -- "context/EC 3 full version 2.0.pdf" --unit 1
 *   npm run import-pdf -- --rebuild-index
 */

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import * as pdfjsLib from 'pdfjs-dist/legacy/build/pdf.mjs';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const GENERATED_DIR = path.join(ROOT_DIR, 'src', 'data', 'generated');
const CACHE_DIR = path.join(ROOT_DIR, '.pdf-cache');
const EXISTING_VOCAB_PATH = path.join(ROOT_DIR, 'src', 'data', 'vocab.ts');

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const DEFAULT_MAX_CHARS = 12000; // ~3,000 tokens per unit
const DEFAULT_MIN_CHARS = 1500; // skip tiny stub/appendix pages
const DEFAULT_DELAY_MS = 1200; // polite pacing between API calls

// Load .env.local / .env automatically if present (without overriding existing env vars)
function loadEnvFiles() {
  for (const name of ['.env.local', '.env']) {
    const p = path.join(ROOT_DIR, name);
    if (!fs.existsSync(p)) continue;
    const lines = fs.readFileSync(p, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
      if (!m) continue;
      const key = m[1];
      let val = m[2].trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (!process.env[key]) process.env[key] = val;
    }
  }
}
loadEnvFiles();

// ---------------------------------------------------------------------------
// CLI Argument Parsing
// ---------------------------------------------------------------------------
function parseArgs(argv) {
  const opts = {
    inputs: [],
    dryRun: false,
    single: false,
    force: false,
    rebuildIndex: false,
    pages: null,
    units: null,
    level: null,
    slug: null,
    model: process.env.GEMINI_MODEL || DEFAULT_MODEL,
    maxChars: DEFAULT_MAX_CHARS,
    minChars: DEFAULT_MIN_CHARS,
    delayMs: DEFAULT_DELAY_MS,
    limit: Infinity,
    help: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--dry-run' || arg === '--extract-only') {
      opts.dryRun = true;
    } else if (arg === '--single') {
      opts.single = true;
    } else if (arg === '--force') {
      opts.force = true;
    } else if (arg === '--rebuild-index') {
      opts.rebuildIndex = true;
    } else if (arg === '--pages' && argv[i + 1]) {
      opts.pages = parsePageRanges(argv[++i]);
    } else if (arg === '--unit' && argv[i + 1]) {
      opts.units = argv[++i]
        .split(',')
        .map((s) => Number(s.trim()))
        .filter((n) => Number.isFinite(n) && n > 0);
    } else if (arg === '--level' && argv[i + 1]) {
      const lv = argv[++i].toUpperCase();
      if (['A1', 'A2', 'B1', 'B2', 'C1'].includes(lv)) opts.level = lv;
    } else if (arg === '--slug' && argv[i + 1]) {
      opts.slug = slugify(argv[++i]);
    } else if (arg === '--model' && argv[i + 1]) {
      opts.model = argv[++i];
    } else if (arg === '--max-chars' && argv[i + 1]) {
      const n = Number(argv[++i]);
      if (Number.isFinite(n) && n >= 1000) opts.maxChars = n;
    } else if (arg === '--min-chars' && argv[i + 1]) {
      const n = Number(argv[++i]);
      if (Number.isFinite(n) && n >= 0) opts.minChars = n;
    } else if (arg === '--delay' && argv[i + 1]) {
      const n = Number(argv[++i]);
      if (Number.isFinite(n) && n >= 0) opts.delayMs = n;
    } else if (arg === '--limit' && argv[i + 1]) {
      const n = Number(argv[++i]);
      if (Number.isFinite(n) && n >= 1) opts.limit = n;
    } else if (!arg.startsWith('--')) {
      opts.inputs.push(arg);
    }
  }
  return opts;
}

function parsePageRanges(spec) {
  const set = new Set();
  for (const part of spec.split(',')) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const match = trimmed.match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!match) continue;
    const start = Number(match[1]);
    const end = match[2] ? Number(match[2]) : start;
    for (let p = Math.min(start, end); p <= Math.max(start, end); p++) {
      if (p >= 1) set.add(p);
    }
  }
  return set.size > 0 ? Array.from(set).sort((a, b) => a - b) : null;
}

function printHelp() {
  console.log(`
LingoQuest PDF -> Lesson Importer (Token-Saving 2-Stage Pipeline)

Usage:
  npm run import-pdf -- <pdf-file-or-dir> [options]

Options:
  --dry-run, --extract-only   Extract & clean text locally (0 API tokens) and print token estimates
  --pages <ranges>            1-indexed page ranges, e.g. --pages 5-18 or --pages 5-12,20-28
  --single                    Treat extracted pages as 1 Journey (disable auto Unit splitting)
  --unit <indices>            Only generate specific detected unit(s), e.g. --unit 1 or --unit 1,2
  --level <CEFR>              Force CEFR level: A1 | A2 | B1 | B2 | C1
  --model <name>              Gemini model (default: ${DEFAULT_MODEL})
  --max-chars <n>             Max cleaned chars per unit sent to LLM (default: ${DEFAULT_MAX_CHARS})
  --force                     Ignore local LLM cache and regenerate
  --rebuild-index             Regenerate src/data/generated/index.ts from existing JSON files
  -h, --help                  Show this help

Environment:
  GEMINI_API_KEY              Required for Step 2 (not needed for --dry-run)
`);
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function slugify(str) {
  return String(str)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'lesson';
}

function cleanSourceName(filePath) {
  const base = path.basename(filePath, path.extname(filePath));
  return base
    .replace(/_39_s/g, "'s")
    .replace(/[_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function inferLevelFromFilename(name) {
  const lower = name.toLowerCase();
  if (/\bc1\b|advanced/.test(lower)) return 'C1';
  if (/\bb2\b|upper[- ]?intermediate/.test(lower)) return 'B2';
  if (/\bb1\b|pre[- ]?intermediate|intermediate/.test(lower)) return 'B1';
  if (/\ba2\b|elementary/.test(lower)) return 'A2';
  if (/\ba1\b|beginner|starter/.test(lower)) return 'A1';
  return null;
}

function estimateTokens(text) {
  // ~4 chars per token for English text
  return Math.ceil(text.length / 4);
}

function sha256Short(str) {
  return crypto.createHash('sha256').update(str).digest('hex').slice(0, 16);
}

function themeForLevel(level) {
  switch (level) {
    case 'A1':
    case 'A2':
      return 'emerald';
    case 'B1':
      return 'sky';
    case 'B2':
      return 'amber';
    case 'C1':
      return 'violet';
    default:
      return 'indigo';
  }
}

// Read existing word -> id map from src/data/vocab.ts and src/data/generated/*.json
function loadExistingVocabWordMap() {
  const map = new Map();
  if (fs.existsSync(EXISTING_VOCAB_PATH)) {
    const content = fs.readFileSync(EXISTING_VOCAB_PATH, 'utf8');
    const blockRe = /id:\s*'([^']+)'[\s\S]*?word:\s*'([^']+)'/g;
    let m;
    while ((m = blockRe.exec(content)) !== null) {
      map.set(m[2].toLowerCase().trim(), m[1]);
    }
  }
  if (fs.existsSync(GENERATED_DIR)) {
    for (const f of fs.readdirSync(GENERATED_DIR).filter((x) => x.endsWith('.json')).sort()) {
      try {
        const bundle = JSON.parse(fs.readFileSync(path.join(GENERATED_DIR, f), 'utf8'));
        for (const v of bundle.vocab || []) {
          if (v?.word && v?.id) {
            const key = String(v.word).toLowerCase().trim();
            if (!map.has(key)) map.set(key, v.id);
          }
        }
      } catch {
        // ignore malformed file
      }
    }
  }
  return map;
}

// ---------------------------------------------------------------------------
// Step 1: Local PDF Extraction & Noise Stripping (0 tokens)
// ---------------------------------------------------------------------------
async function extractPdfPages(pdfPath, requestedPages) {
  const data = new Uint8Array(fs.readFileSync(pdfPath));
  const loadingTask = pdfjsLib.getDocument({
    data,
    useSystemFonts: true,
    disableFontFace: true,
    verbosity: 0,
  });
  const doc = await loadingTask.promise;
  const totalPages = doc.numPages;

  const pageNumbers = requestedPages
    ? requestedPages.filter((p) => p >= 1 && p <= totalPages)
    : Array.from({ length: totalPages }, (_, idx) => idx + 1);

  const pages = [];
  for (const pageNum of pageNumbers) {
    const page = await doc.getPage(pageNum);
    const textContent = await page.getTextContent();

    // Group items into lines by rounded Y coordinate
    const lineBuckets = new Map();
    for (const item of textContent.items) {
      if (!('str' in item)) continue;
      const str = item.str;
      if (!str || !str.trim()) continue;
      const x = item.transform?.[4] ?? 0;
      const y = Math.round((item.transform?.[5] ?? 0) / 3) * 3;
      if (!lineBuckets.has(y)) lineBuckets.set(y, []);
      lineBuckets.get(y).push({ x, str });
    }

    // Sort top-to-bottom (higher Y first in PDF coordinates), left-to-right within line
    const sortedYs = Array.from(lineBuckets.keys()).sort((a, b) => b - a);
    const lines = sortedYs
      .map((y) => {
        const parts = lineBuckets.get(y).sort((a, b) => a.x - b.x);
        return parts
          .map((p) => p.str)
          .join(' ')
          .replace(/\s+/g, ' ')
          .trim();
      })
      .filter(Boolean);

    pages.push({ pageNum, lines });
    page.cleanup();
  }

  await doc.destroy();
  return { totalPages, pages };
}

function cleanPages(pages) {
  // Count line frequency across distinct pages to strip repeated headers/footers
  const linePageCounts = new Map();
  for (const page of pages) {
    const uniqueLines = new Set(page.lines.map((l) => l.toLowerCase()));
    for (const l of uniqueLines) {
      linePageCounts.set(l, (linePageCounts.get(l) || 0) + 1);
    }
  }

  const repeatThreshold = pages.length >= 4 ? Math.max(3, Math.floor(pages.length * 0.35)) : Infinity;

  return pages.map((page) => {
    const cleanedLines = page.lines.filter((line) => {
      const lower = line.toLowerCase();
      // Drop repeated headers/footers
      if ((linePageCounts.get(lower) || 0) >= repeatThreshold && line.length < 90) {
        return false;
      }
      // Drop standalone page numbers or Roman numerals
      if (/^(\d{1,4}|[ivxlcdm]{1,6}|page\s+\d+)$/i.test(line)) {
        return false;
      }
      // Drop copyright / ISBN boilerplate
      if (/^(©|copyright|all rights reserved|isbn|printed in|photocopiable)/i.test(line)) {
        return false;
      }
      // Drop symbol-only noise
      if (/^[\s._\-–—•·|*+=/\\()[\]{}:;,]+$/.test(line)) {
        return false;
      }
      return true;
    });

    // Merge hyphenated line breaks and normalize spaces
    const text = cleanedLines
      .join('\n')
      .replace(/-\n([a-z])/g, '$1')
      .replace(/\n{3,}/g, '\n\n')
      .trim();

    return { pageNum: page.pageNum, lines: cleanedLines, text };
  });
}

function isLikelyTocPage(page) {
  const unitHits = page.lines.filter((l) =>
    /^(unit|lesson|module|chapter)\s+(\d+|[a-z])\b/i.test(l)
  ).length;
  const dottedPageRefs = page.lines.filter((l) => /\.{3,}\s*\d+/.test(l)).length;
  return unitHits >= 3 || dottedPageRefs >= 4 || /\b(contents|table of contents)\b/i.test(page.lines.slice(0, 5).join(' '));
}

function splitIntoUnits(cleanedPages, sourceTitle, singleMode) {
  const nonEmptyPages = cleanedPages.filter((p) => p.text.length > 0);
  if (nonEmptyPages.length === 0) return [];

  if (singleMode) {
    return [
      {
        index: 1,
        title: sourceTitle,
        startPage: nonEmptyPages[0].pageNum,
        endPage: nonEmptyPages[nonEmptyPages.length - 1].pageNum,
        text: nonEmptyPages.map((p) => p.text).join('\n\n'),
      },
    ];
  }

  const unitHeadingRe = /^(?:(unit|lesson|module|chapter|topic|part)\s+(\d{1,2})\b[:.\-–—\s]*(.*))$/i;
  const starts = [];
  const seenUnitKeys = new Set();

  for (let i = 0; i < nonEmptyPages.length; i++) {
    const page = nonEmptyPages[i];
    if (isLikelyTocPage(page)) continue;

    // Check top 8 lines of each page for a Unit/Lesson heading
    const topLines = page.lines.slice(0, 8);
    for (let li = 0; li < topLines.length; li++) {
      const line = topLines[li];
      const match = line.match(unitHeadingRe);
      if (match) {
        const label = `${match[1][0].toUpperCase()}${match[1].slice(1).toLowerCase()} ${match[2]}`;
        let subtitle = (match[3] || '').trim();
        if (!subtitle && topLines[li + 1] && topLines[li + 1].length <= 70 && !/^\d+$/.test(topLines[li + 1])) {
          subtitle = topLines[li + 1].trim();
        }
        const fullTitle = subtitle ? `${label}: ${subtitle}` : label;
        const key = label.toLowerCase();
        // Skip duplicate unit headers (e.g., running headers or appendix repeats)
        if (!seenUnitKeys.has(key)) {
          seenUnitKeys.add(key);
          starts.push({ pageIdx: i, unitKey: key, title: fullTitle });
        }
        break;
      }
    }
  }

  if (starts.length >= 2) {
    const units = [];
    for (let u = 0; u < starts.length; u++) {
      const fromIdx = starts[u].pageIdx;
      const toIdx = u + 1 < starts.length ? starts[u + 1].pageIdx - 1 : nonEmptyPages.length - 1;
      const slice = nonEmptyPages.slice(fromIdx, toIdx + 1);
      const text = slice.map((p) => p.text).join('\n\n').trim();
      if (text.length < 120) continue;
      units.push({
        index: units.length + 1,
        title: starts[u].title,
        startPage: slice[0].pageNum,
        endPage: slice[slice.length - 1].pageNum,
        text,
      });
    }
    if (units.length > 0) return units;
  }

  // Fallback: single unit
  return [
    {
      index: 1,
      title: sourceTitle,
      startPage: nonEmptyPages[0].pageNum,
      endPage: nonEmptyPages[nonEmptyPages.length - 1].pageNum,
      text: nonEmptyPages.map((p) => p.text).join('\n\n'),
    },
  ];
}

function compactTextForBudget(text, maxChars) {
  if (text.length <= maxChars) return text;
  // Keep beginning (intro/vocab/reading) and end (review/summary) proportionally
  const headChars = Math.floor(maxChars * 0.75);
  const tailChars = maxChars - headChars - 40;
  return `${text.slice(0, headChars).trim()}\n\n[...middle trimmed to save tokens...]\n\n${text.slice(-tailChars).trim()}`;
}

// ---------------------------------------------------------------------------
// Step 2: Compact Gemini Structured Generation
// ---------------------------------------------------------------------------
const COMPACT_LESSON_SCHEMA = {
  type: 'object',
  properties: {
    title: { type: 'string', description: 'Short engaging English Journey title (3-6 words)' },
    subtitle: { type: 'string', description: 'Concise Vietnamese subtitle describing what the learner masters' },
    level: { type: 'string', enum: ['A1', 'A2', 'B1', 'B2', 'C1'] },
    emoji: { type: 'string', description: 'Single emoji representing the topic' },
    description: { type: 'string', description: '1-2 sentence Vietnamese description of the Journey' },
    storySetting: { type: 'string', description: 'Short immersive 1-sentence Vietnamese scene setting' },
    trophyName: { type: 'string', description: 'Short English badge/trophy name (2-4 words)' },
    topic: { type: 'string', description: 'Short English topic label (e.g. Business Communication, Pronunciation)' },
    accent: { type: 'string', enum: ['en-GB', 'en-US'] },
    vocab: {
      type: 'array',
      description: '5 to 6 high-value words/phrases/collocations directly from the source text',
      items: {
        type: 'object',
        properties: {
          word: { type: 'string' },
          ipa: { type: 'string' },
          partOfSpeech: { type: 'string' },
          meaningVi: { type: 'string' },
          definitionEn: { type: 'string' },
          example: { type: 'string' },
          exampleVi: { type: 'string' },
          usageTip: { type: 'string', description: 'Short Vietnamese usage/pronunciation tip' },
        },
        required: ['word', 'ipa', 'partOfSpeech', 'meaningVi', 'definitionEn', 'example', 'exampleVi', 'usageTip'],
      },
    },
    listening: {
      type: 'array',
      description: '3 listening fill-in-the-blank items using the vocab/context from the source text',
      items: {
        type: 'object',
        properties: {
          sentence: { type: 'string', description: 'Complete English sentence containing blankWord verbatim' },
          meaningVi: { type: 'string' },
          speaker: { type: 'string', description: 'e.g. Manager (UK) or Colleague (US)' },
          blankWord: { type: 'string', description: 'Exact word/phrase in sentence to blank out' },
          options: { type: 'array', items: { type: 'string' }, description: '4 choices including blankWord' },
          hint: { type: 'string', description: 'Short Vietnamese hint' },
        },
        required: ['sentence', 'meaningVi', 'speaker', 'blankWord', 'options', 'hint'],
      },
    },
    sentences: {
      type: 'array',
      description: '3 sentence-building exercises practicing key structures from the source text',
      items: {
        type: 'object',
        properties: {
          promptVi: { type: 'string' },
          targetSentence: { type: 'string' },
          chunks: { type: 'array', items: { type: 'string' }, description: '4-6 chunks that join with spaces to form targetSentence' },
          distractors: { type: 'array', items: { type: 'string' }, description: '1-2 plausible wrong chunks' },
          grammarNote: { type: 'string', description: 'Concise Vietnamese grammar/usage note' },
        },
        required: ['promptVi', 'targetSentence', 'chunks', 'grammarNote'],
      },
    },
    quiz: {
      type: 'array',
      description: '4 multiple-choice questions testing vocab, grammar, collocation, or nuance from the source',
      items: {
        type: 'object',
        properties: {
          question: { type: 'string' },
          options: { type: 'array', items: { type: 'string' }, description: '4 choices' },
          correctIndex: { type: 'integer', description: '0-based index of the correct option' },
          explanation: { type: 'string', description: 'Concise Vietnamese explanation' },
          category: { type: 'string', enum: ['Grammar', 'Vocabulary', 'Idiom', 'Collocation', 'Nuance'] },
        },
        required: ['question', 'options', 'correctIndex', 'explanation', 'category'],
      },
    },
    boss: {
      type: 'object',
      description: 'Final boss stage combining 1 listening, 1 sentence, 1 quiz, and 2 speaking items',
      properties: {
        bossName: { type: 'string' },
        bossRole: { type: 'string', description: 'Short Vietnamese role title' },
        bossEmoji: { type: 'string' },
        bossTaunt: { type: 'string', description: 'Fun 1-sentence English challenge line' },
        listening: {
          type: 'object',
          properties: {
            sentence: { type: 'string' },
            meaningVi: { type: 'string' },
            speaker: { type: 'string' },
            blankWord: { type: 'string' },
            options: { type: 'array', items: { type: 'string' } },
            hint: { type: 'string' },
          },
          required: ['sentence', 'meaningVi', 'speaker', 'blankWord', 'options', 'hint'],
        },
        sentence: {
          type: 'object',
          properties: {
            promptVi: { type: 'string' },
            targetSentence: { type: 'string' },
            chunks: { type: 'array', items: { type: 'string' } },
            grammarNote: { type: 'string' },
          },
          required: ['promptVi', 'targetSentence', 'chunks', 'grammarNote'],
        },
        quiz: {
          type: 'object',
          properties: {
            question: { type: 'string' },
            options: { type: 'array', items: { type: 'string' } },
            correctIndex: { type: 'integer' },
            explanation: { type: 'string' },
            category: { type: 'string', enum: ['Grammar', 'Vocabulary', 'Idiom', 'Collocation', 'Nuance'] },
          },
          required: ['question', 'options', 'correctIndex', 'explanation', 'category'],
        },
        speaking: {
          type: 'array',
          description: '2 practical spoken phrases from the unit',
          items: {
            type: 'object',
            properties: {
              promptVi: { type: 'string' },
              targetPhrase: { type: 'string' },
              ipa: { type: 'string' },
              tip: { type: 'string', description: 'Concise Vietnamese pronunciation/intonation tip' },
            },
            required: ['promptVi', 'targetPhrase', 'ipa', 'tip'],
          },
        },
      },
      required: ['bossName', 'bossRole', 'bossEmoji', 'bossTaunt', 'listening', 'sentence', 'quiz', 'speaking'],
    },
  },
  required: [
    'title',
    'subtitle',
    'level',
    'emoji',
    'description',
    'storySetting',
    'trophyName',
    'topic',
    'accent',
    'vocab',
    'listening',
    'sentences',
    'quiz',
    'boss',
  ],
};

const SYSTEM_PROMPT = `You are an expert English curriculum designer for Vietnamese learners (LingoQuest).
Convert the provided textbook excerpt into a compact, high-quality interactive English Journey JSON.
Rules:
- Stay faithful to the vocabulary, grammar, and communicative functions in the source text.
- Write all explanations, meanings, hints, prompts, and descriptions in natural, concise Vietnamese.
- Every listening item's blankWord MUST appear verbatim in its sentence and in its 4 options.
- Every sentence item's chunks MUST join cleanly with spaces to equal targetSentence.
- Keep output concise and accurate. Output ONLY valid JSON matching the schema.`;

async function generateCompactLesson({ apiKey, model, sourceTitle, unitTitle, levelHint, text }) {
  const ai = new GoogleGenAI({ apiKey });
  const userPrompt = [
    `Source: ${sourceTitle}`,
    `Unit: ${unitTitle}`,
    levelHint ? `Target CEFR Level: ${levelHint}` : 'Target CEFR Level: infer from content (A1/A2/B1/B2/C1)',
    '',
    '--- SOURCE EXCERPT ---',
    text,
  ].join('\n');

  let rawText = '';
  let usage = null;

  if (ai.interactions && typeof ai.interactions.create === 'function') {
    // Modern Interactions API (@google/genai >= 3.x)
    const interaction = await ai.interactions.create({
      model,
      system_instruction: SYSTEM_PROMPT,
      input: userPrompt,
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: COMPACT_LESSON_SCHEMA,
      },
    });
    rawText = interaction.output_text || '';
    usage = interaction.usage || null;
  } else {
    // Compatible fallback for @google/genai 1.x (Node 18)
    const response = await ai.models.generateContent({
      model,
      contents: userPrompt,
      config: {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: 'application/json',
        responseSchema: COMPACT_LESSON_SCHEMA,
        temperature: 0.3,
      },
    });
    rawText = response.text || '';
    usage = response.usageMetadata || null;
  }

  const parsed = JSON.parse(rawText);
  return { parsed, usage };
}

async function generateWithRetry(params, maxAttempts = 4) {
  let lastErr;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await generateCompactLesson(params);
    } catch (err) {
      lastErr = err;
      const msg = String(err?.message || err);
      const isRetryable = /429|503|500|quota|rate|temporarily|ECONNRESET|ETIMEDOUT|fetch failed/i.test(msg);
      if (!isRetryable || attempt === maxAttempts) throw err;
      const waitMs = Math.min(30000, 2000 * Math.pow(2, attempt - 1));
      console.warn(`    [Retry ${attempt}/${maxAttempts - 1}] ${msg.slice(0, 120)} — waiting ${waitMs / 1000}s...`);
      await new Promise((r) => setTimeout(r, waitMs));
    }
  }
  throw lastErr;
}
// ---------------------------------------------------------------------------
function ensureValidListening(item, id, defaultAccent) {
  let options = Array.isArray(item.options) ? item.options.filter(Boolean).slice(0, 4) : [];
  const blank = String(item.blankWord || '').trim();
  if (blank && !options.some((o) => o.toLowerCase() === blank.toLowerCase())) {
    options = [blank, ...options.slice(0, 3)];
  }
  while (options.length < 4) {
    options.push(`option-${options.length + 1}`);
  }
  return {
    id,
    sentence: String(item.sentence || ''),
    meaningVi: String(item.meaningVi || ''),
    speaker: String(item.speaker || 'Speaker'),
    accent: defaultAccent,
    blankWord: blank,
    options,
    hint: String(item.hint || ''),
  };
}

function ensureValidSentence(item, id) {
  const target = String(item.targetSentence || '').trim();
  let chunks = Array.isArray(item.chunks) ? item.chunks.map((c) => String(c).trim()).filter(Boolean) : [];
  if (chunks.join(' ').replace(/\s+/g, ' ') !== target.replace(/\s+/g, ' ')) {
    // Deterministically split target into 4-5 clean chunks if LLM chunks drifted
    const words = target.split(/\s+/).filter(Boolean);
    const chunkSize = Math.max(1, Math.ceil(words.length / 4));
    chunks = [];
    for (let i = 0; i < words.length; i += chunkSize) {
      chunks.push(words.slice(i, i + chunkSize).join(' '));
    }
  }
  const distractors = Array.isArray(item.distractors)
    ? item.distractors.map((d) => String(d).trim()).filter(Boolean).slice(0, 2)
    : undefined;

  return {
    id,
    promptVi: String(item.promptVi || ''),
    targetSentence: target,
    chunks,
    ...(distractors && distractors.length > 0 ? { distractors } : {}),
    grammarNote: String(item.grammarNote || ''),
  };
}

function ensureValidQuiz(item, id) {
  const options = Array.isArray(item.options) ? item.options.map(String).slice(0, 4) : ['A', 'B', 'C', 'D'];
  while (options.length < 4) options.push(`Option ${options.length + 1}`);
  const idx = Number.isInteger(item.correctIndex)
    ? Math.max(0, Math.min(options.length - 1, item.correctIndex))
    : 0;
  const validCategories = ['Grammar', 'Vocabulary', 'Idiom', 'Collocation', 'Nuance'];
  const category = validCategories.includes(item.category) ? item.category : 'Vocabulary';
  return {
    id,
    question: String(item.question || ''),
    options,
    correctIndex: idx,
    explanation: String(item.explanation || ''),
    category,
  };
}

function hydrateBundle(compact, { slug, sourceName, levelOverride, existingVocabMap }) {
  const level = levelOverride || compact.level || 'B1';
  const accent = compact.accent === 'en-US' ? 'en-US' : 'en-GB';
  const journeyId = `journey-${slug}`;
  const shortPrefix = slug.slice(0, 14);

  const newVocab = [];
  const vocabIds = [];

  for (let i = 0; i < (compact.vocab || []).length; i++) {
    const v = compact.vocab[i];
    const wordKey = String(v.word || '').toLowerCase().trim();
    if (!wordKey) continue;

    if (existingVocabMap.has(wordKey)) {
      vocabIds.push(existingVocabMap.get(wordKey));
      continue;
    }

    const vid = `v-${shortPrefix}-${i + 1}-${slugify(wordKey).slice(0, 12)}`;
    existingVocabMap.set(wordKey, vid);
    vocabIds.push(vid);

    newVocab.push({
      id: vid,
      word: String(v.word).trim(),
      ipa: String(v.ipa || '/.../').trim(),
      partOfSpeech: String(v.partOfSpeech || 'phrase').trim(),
      meaningVi: String(v.meaningVi || '').trim(),
      definitionEn: String(v.definitionEn || '').trim(),
      example: String(v.example || '').trim(),
      exampleVi: String(v.exampleVi || '').trim(),
      usageTip: String(v.usageTip || '').trim(),
      level,
      topic: String(compact.topic || sourceName).trim(),
      source: sourceName,
    });
  }

  const listeningItems = (compact.listening || []).map((item, idx) =>
    ensureValidListening(item, `l-${shortPrefix}-${idx + 1}`, accent)
  );
  const sentenceItems = (compact.sentences || []).map((item, idx) =>
    ensureValidSentence(item, `s-${shortPrefix}-${idx + 1}`, accent)
  );
  const quizItems = (compact.quiz || []).map((item, idx) =>
    ensureValidQuiz(item, `q-${shortPrefix}-${idx + 1}`)
  );

  const boss = compact.boss || {};
  const bossSpeaking = (boss.speaking || []).map((sp, idx) => ({
    id: `sp-${shortPrefix}-${idx + 1}`,
    promptVi: String(sp.promptVi || ''),
    targetPhrase: String(sp.targetPhrase || ''),
    ipa: String(sp.ipa || '/.../'),
    tip: String(sp.tip || ''),
  }));

  const journey = {
    id: journeyId,
    slug,
    title: String(compact.title || sourceName),
    subtitle: String(compact.subtitle || ''),
    levelRange: level,
    primaryLevel: level,
    theme: themeForLevel(level),
    emoji: String(compact.emoji || '📘'),
    sourceInspiration: sourceName,
    description: String(compact.description || ''),
    storySetting: String(compact.storySetting || ''),
    trophyName: String(compact.trophyName || `${compact.title || 'PDF'} Master`),
    stages: [
      {
        id: `${slug}-1`,
        journeyId,
        order: 1,
        title: `${compact.title} Vocab`,
        subtitle: `Flashcard Forge • ${vocabIds.length} từ cốt lõi`,
        type: 'flashcards',
        xpReward: 40,
        estimatedMinutes: 3,
        storyIntro: `Làm chủ ${vocabIds.length} từ/cụm từ quan trọng nhất trích từ ${sourceName}.`,
        vocabIds,
      },
      {
        id: `${slug}-2`,
        journeyId,
        order: 2,
        title: `${compact.title} Listening`,
        subtitle: `Nghe & điền từ chuẩn giọng ${accent === 'en-GB' ? 'UK' : 'US'}`,
        type: 'listening',
        xpReward: 50,
        estimatedMinutes: 3,
        storyIntro: 'Lắng nghe kỹ ngữ cảnh thực tế và chọn từ còn thiếu chính xác.',
        listeningItems,
      },
      {
        id: `${slug}-3`,
        journeyId,
        order: 3,
        title: `${compact.title} Sentence Builder`,
        subtitle: 'Ghép câu đúng cấu trúc & ngữ cảnh',
        type: 'sentence',
        xpReward: 55,
        estimatedMinutes: 3,
        storyIntro: 'Sắp xếp các mảnh ghép thành câu tiếng Anh tự nhiên như trong giáo trình.',
        sentenceItems,
      },
      {
        id: `${slug}-4`,
        journeyId,
        order: 4,
        title: `${compact.title} Speed Quiz`,
        subtitle: 'Đấu trí tốc độ • Nhân điểm Combo',
        type: 'speed_quiz',
        xpReward: 65,
        estimatedMinutes: 2,
        storyIntro: 'Kiểm tra phản xạ từ vựng và ngữ pháp thật nhanh để ăn Combo XP!',
        quizItems,
      },
      {
        id: `${slug}-5`,
        journeyId,
        order: 5,
        title: `Boss: ${boss.bossName || 'Unit Challenge'}`,
        subtitle: 'Thử thách tổng hợp & Phát âm',
        type: 'boss',
        xpReward: 100,
        estimatedMinutes: 4,
        storyIntro: `Vượt qua thử thách tổng hợp để giành huy hiệu ${compact.trophyName || 'Master'}!`,
        bossName: String(boss.bossName || 'Master Reviewer'),
        bossRole: String(boss.bossRole || 'Trùm tổng kết bài học'),
        bossEmoji: String(boss.bossEmoji || '🎓'),
        bossTaunt: String(boss.bossTaunt || 'Ready to prove you mastered this unit?'),
        listeningItems: boss.listening
          ? [ensureValidListening(boss.listening, `b-${shortPrefix}-l1`, accent)]
          : [],
        sentenceItems: boss.sentence
          ? [ensureValidSentence(boss.sentence, `b-${shortPrefix}-s1`)]
          : [],
        quizItems: boss.quiz
          ? [ensureValidQuiz(boss.quiz, `b-${shortPrefix}-q1`)]
          : [],
        speakingItems: bossSpeaking,
      },
    ],
  };

  return {
    meta: {
      sourceFile: sourceName,
      generatedAt: new Date().toISOString(),
    },
    vocab: newVocab,
    journey,
  };
}

// ---------------------------------------------------------------------------
// Step 3: Regenerate src/data/generated/index.ts
// ---------------------------------------------------------------------------
function rebuildGeneratedIndex() {
  fs.mkdirSync(GENERATED_DIR, { recursive: true });
  const files = fs
    .readdirSync(GENERATED_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort();

  const imports = [];
  const vocabEntries = [];
  const journeyEntries = [];

  files.forEach((file, idx) => {
    const varName = `bundle_${idx + 1}`;
    imports.push(`import ${varName} from './${file}';`);
    vocabEntries.push(`  ...(${varName}.vocab as VocabItem[]),`);
    journeyEntries.push(`  ${varName}.journey as Journey,`);
  });

  const content = `// AUTO-GENERATED by scripts/pdf-to-lesson.mjs — do not edit manually.
// Re-run \`npm run import-pdf -- --rebuild-index\` after adding or removing JSON files here.
import type { Journey, VocabItem } from '@/types/learning';
${imports.length > 0 ? '\n' + imports.join('\n') + '\n' : ''}
export const GENERATED_VOCAB: VocabItem[] = [
${vocabEntries.join('\n')}
];

export const GENERATED_JOURNEYS: Journey[] = [
${journeyEntries.join('\n')}
];
`;

  fs.writeFileSync(path.join(GENERATED_DIR, 'index.ts'), content, 'utf8');
  console.log(`Updated src/data/generated/index.ts (${files.length} generated lesson bundle(s)).`);
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help || (!opts.rebuildIndex && opts.inputs.length === 0)) {
    printHelp();
    process.exit(opts.help ? 0 : 1);
  }

  if (opts.rebuildIndex && opts.inputs.length === 0) {
    rebuildGeneratedIndex();
    return;
  }

  // Resolve PDF file list
  const pdfFiles = [];
  for (const input of opts.inputs) {
    const abs = path.resolve(process.cwd(), input);
    if (!fs.existsSync(abs)) {
      console.error(`Error: Path not found: ${input}`);
      process.exit(1);
    }
    const stat = fs.statSync(abs);
    if (stat.isDirectory()) {
      const entries = fs
        .readdirSync(abs)
        .filter((f) => f.toLowerCase().endsWith('.pdf'))
        .sort()
        .map((f) => path.join(abs, f));
      pdfFiles.push(...entries);
    } else if (abs.toLowerCase().endsWith('.pdf')) {
      pdfFiles.push(abs);
    }
  }

  if (pdfFiles.length === 0) {
    console.error('No PDF files found.');
    process.exit(1);
  }

  const apiKey = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  if (!opts.dryRun && !apiKey) {
    console.error('Error: GEMINI_API_KEY is required when not using --dry-run.');
    console.error('Tip: Run with --dry-run first to inspect units & token estimates for 0 tokens.');
    process.exit(1);
  }

  const existingVocabMap = loadExistingVocabWordMap();
  let totalGenerated = 0;

  for (const pdfPath of pdfFiles) {
    const sourceName = cleanSourceName(pdfPath);
    const pdfSlug = slugify(sourceName);
    const pdfCacheDir = path.join(CACHE_DIR, pdfSlug);
    fs.mkdirSync(pdfCacheDir, { recursive: true });

    console.log(`\n=== ${path.basename(pdfPath)} ===`);
    const { totalPages, pages } = await extractPdfPages(pdfPath, opts.pages);
    const cleanedPages = cleanPages(pages);

    const totalChars = cleanedPages.reduce((sum, p) => sum + p.text.length, 0);
    const avgCharsPerPage = pages.length > 0 ? Math.round(totalChars / pages.length) : 0;
    console.log(
      `Pages extracted: ${pages.length}/${totalPages} | Cleaned chars: ${totalChars.toLocaleString()} (~${avgCharsPerPage} chars/page)`
    );

    if (avgCharsPerPage < 50) {
      console.warn(
        `  [WARN] Very little selectable text detected (~${avgCharsPerPage} chars/page). This PDF may be scanned/image-based.`
      );
      continue;
    }

    const units = splitIntoUnits(cleanedPages, sourceName, opts.single).filter(
      (u) => u.text.length >= opts.minChars
    );
    const selectedUnits = opts.units
      ? units.filter((u) => opts.units.includes(u.index))
      : units;

    console.log(`Detected units: ${units.length} (selected: ${selectedUnits.length})`);

    let estInputTokensTotal = 0;
    const levelHint = opts.level || inferLevelFromFilename(sourceName);

    for (const unit of selectedUnits) {
      if (!opts.dryRun && totalGenerated >= opts.limit) {
        console.log(`  Reached --limit ${opts.limit}, stopping early.`);
        break;
      }

      const budgetedText = compactTextForBudget(unit.text, opts.maxChars);
      const estIn = estimateTokens(budgetedText) + 450; // + system prompt & schema overhead
      const estOut = 1400; // typical compact Journey JSON output
      estInputTokensTotal += estIn;

      const unitFile = path.join(pdfCacheDir, `unit-${String(unit.index).padStart(2, '0')}.txt`);
      fs.writeFileSync(unitFile, budgetedText, 'utf8');

      console.log(
        `  [Unit ${unit.index}] pp.${unit.startPage}-${unit.endPage} | "${unit.title.slice(0, 60)}" | ${budgetedText.length.toLocaleString()} chars (~${estIn.toLocaleString()} in / ~${estOut.toLocaleString()} out tokens)`
      );

      if (opts.dryRun) continue;

      const cacheKey = sha256Short(`${opts.model}|${levelHint || 'auto'}|${budgetedText}`);
      const llmCachePath = path.join(pdfCacheDir, `llm-${cacheKey}.json`);

      let compact;
      let usedApi = false;
      if (!opts.force && fs.existsSync(llmCachePath)) {
        console.log(`    -> Cache hit (${path.basename(llmCachePath)}), 0 API tokens spent!`);
        compact = JSON.parse(fs.readFileSync(llmCachePath, 'utf8'));
      } else {
        console.log(`    -> Calling Gemini (${opts.model})...`);
        const { parsed, usage } = await generateWithRetry({
          apiKey,
          model: opts.model,
          sourceTitle: sourceName,
          unitTitle: unit.title,
          levelHint,
          text: budgetedText,
        });
        compact = parsed;
        usedApi = true;
        fs.writeFileSync(llmCachePath, JSON.stringify(compact, null, 2), 'utf8');
        if (usage) {
          console.log(`    -> Usage:`, JSON.stringify(usage));
        }
      }

      const unitSlug = opts.slug
        ? (selectedUnits.length === 1 ? opts.slug : `${opts.slug}-u${unit.index}`)
        : selectedUnits.length === 1 && units.length === 1
          ? pdfSlug
          : `${pdfSlug.slice(0, 28)}-u${unit.index}-${slugify(compact.title || unit.title).slice(0, 16)}`;

      const bundle = hydrateBundle(compact, {
        slug: unitSlug,
        sourceName,
        levelOverride: opts.level,
        existingVocabMap,
      });

      fs.mkdirSync(GENERATED_DIR, { recursive: true });
      const outPath = path.join(GENERATED_DIR, `${unitSlug}.json`);
      fs.writeFileSync(outPath, JSON.stringify(bundle, null, 2), 'utf8');
      console.log(`    -> Saved ${path.relative(ROOT_DIR, outPath)} (${bundle.vocab.length} new vocab, 5 stages)`);
      totalGenerated++;
      rebuildGeneratedIndex();

      if (usedApi && opts.delayMs > 0) {
        await new Promise((r) => setTimeout(r, opts.delayMs));
      }
    }

    if (opts.dryRun) {
      console.log(
        `  Dry-run complete. Cleaned text saved to ${path.relative(ROOT_DIR, pdfCacheDir)}/`
      );
      console.log(
        `  Estimated total if all ${selectedUnits.length} unit(s) generated: ~${estInputTokensTotal.toLocaleString()} input tokens.`
      );
    }
  }

  if (!opts.dryRun && totalGenerated > 0) {
    rebuildGeneratedIndex();
  }
}

main().catch((err) => {
  console.error('Fatal error:', err?.message || err);
  process.exit(1);
});
