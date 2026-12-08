import { JourneyTheme } from '@/types/learning';

export interface ThemeClasses {
  bannerBg: string;
  bannerBorder: string;
  badgeBg: string;
  nodeBg: string;
  nodeBorder: string;
  nodeRing: string;
  progressBar: string;
  softBg: string;
  textAccent: string;
}

export const JOURNEY_THEMES: Record<JourneyTheme, ThemeClasses> = {
  emerald: {
    bannerBg: 'bg-gradient-to-r from-emerald-500 to-teal-600',
    bannerBorder: 'border-emerald-700',
    badgeBg: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
    nodeBg: 'bg-emerald-500 hover:bg-emerald-400',
    nodeBorder: 'border-emerald-700',
    nodeRing: 'ring-emerald-300 dark:ring-emerald-700',
    progressBar: 'bg-emerald-400',
    softBg: 'bg-emerald-50 dark:bg-emerald-950/40',
    textAccent: 'text-emerald-600 dark:text-emerald-400',
  },
  indigo: {
    bannerBg: 'bg-gradient-to-r from-indigo-500 to-blue-600',
    bannerBorder: 'border-indigo-700',
    badgeBg: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300',
    nodeBg: 'bg-indigo-500 hover:bg-indigo-400',
    nodeBorder: 'border-indigo-700',
    nodeRing: 'ring-indigo-300 dark:ring-indigo-700',
    progressBar: 'bg-indigo-400',
    softBg: 'bg-indigo-50 dark:bg-indigo-950/40',
    textAccent: 'text-indigo-600 dark:text-indigo-400',
  },
  sky: {
    bannerBg: 'bg-gradient-to-r from-sky-500 to-cyan-600',
    bannerBorder: 'border-sky-700',
    badgeBg: 'bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300',
    nodeBg: 'bg-sky-500 hover:bg-sky-400',
    nodeBorder: 'border-sky-700',
    nodeRing: 'ring-sky-300 dark:ring-sky-700',
    progressBar: 'bg-sky-400',
    softBg: 'bg-sky-50 dark:bg-sky-950/40',
    textAccent: 'text-sky-600 dark:text-sky-400',
  },
  amber: {
    bannerBg: 'bg-gradient-to-r from-amber-500 to-orange-500',
    bannerBorder: 'border-amber-700',
    badgeBg: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
    nodeBg: 'bg-amber-500 hover:bg-amber-400',
    nodeBorder: 'border-amber-700',
    nodeRing: 'ring-amber-300 dark:ring-amber-700',
    progressBar: 'bg-amber-400',
    softBg: 'bg-amber-50 dark:bg-amber-950/40',
    textAccent: 'text-amber-600 dark:text-amber-400',
  },
  rose: {
    bannerBg: 'bg-gradient-to-r from-rose-500 to-pink-600',
    bannerBorder: 'border-rose-700',
    badgeBg: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300',
    nodeBg: 'bg-rose-500 hover:bg-rose-400',
    nodeBorder: 'border-rose-700',
    nodeRing: 'ring-rose-300 dark:ring-rose-700',
    progressBar: 'bg-rose-400',
    softBg: 'bg-rose-50 dark:bg-rose-950/40',
    textAccent: 'text-rose-600 dark:text-rose-400',
  },
  violet: {
    bannerBg: 'bg-gradient-to-r from-violet-600 to-purple-600',
    bannerBorder: 'border-violet-800',
    badgeBg: 'bg-violet-100 text-violet-800 dark:bg-violet-950 dark:text-violet-300',
    nodeBg: 'bg-violet-600 hover:bg-violet-500',
    nodeBorder: 'border-violet-800',
    nodeRing: 'ring-violet-300 dark:ring-violet-700',
    progressBar: 'bg-violet-400',
    softBg: 'bg-violet-50 dark:bg-violet-950/40',
    textAccent: 'text-violet-600 dark:text-violet-400',
  },
};
