import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function startOfDay(d: Date | string) {
  const date = typeof d === "string" ? new Date(d) : new Date(d.getTime());
  date.setHours(0, 0, 0, 0);
  return date;
}

export function startOfWeek(d: Date) {
  const date = startOfDay(d);
  const day = date.getDay();
  const diff = (day + 6) % 7;
  date.setDate(date.getDate() - diff);
  return date;
}

export function fmtDate(d: Date | string) {
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function fmtShort(d: Date | string) {
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

export function moodColor(score: number | null | undefined): string {
  if (score == null) return "text-muted";
  if (score >= 3) return "text-good";
  if (score >= 0) return "text-accent";
  if (score >= -2) return "text-warn";
  return "text-bad";
}

export function moodLabel(score: number | null | undefined): string {
  if (score == null) return "—";
  if (score >= 4) return "Excellent";
  if (score >= 2) return "Good";
  if (score >= 0) return "Neutral";
  if (score >= -2) return "Low";
  return "Difficult";
}

export const EMOTIONS = ["joy", "calm", "surprise", "sadness", "fear", "anger"] as const;
export type Emotion = (typeof EMOTIONS)[number];

export function safeParseEmotions(json: string | null | undefined): Record<Emotion, number> {
  const fallback: Record<Emotion, number> = {
    joy: 0,
    calm: 0,
    surprise: 0,
    sadness: 0,
    fear: 0,
    anger: 0,
  };
  if (!json) return fallback;
  try {
    const parsed = JSON.parse(json) as Partial<Record<Emotion, number>>;
    return { ...fallback, ...parsed };
  } catch {
    return fallback;
  }
}
