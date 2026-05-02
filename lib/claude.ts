import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { ENTRY_ANALYSIS_SYSTEM, WEEKLY_REFLECTION_SYSTEM } from "./prompts";
import { detectCrisisSignal } from "./crisis";

const MODEL = "claude-haiku-4-5";

const EntryAnalysisSchema = z.object({
  moodScore: z.number().int().min(-5).max(5),
  dominantEmotion: z.enum(["joy", "calm", "surprise", "sadness", "fear", "anger"]),
  emotions: z.object({
    joy: z.number().min(0).max(1),
    calm: z.number().min(0).max(1),
    surprise: z.number().min(0).max(1),
    sadness: z.number().min(0).max(1),
    fear: z.number().min(0).max(1),
    anger: z.number().min(0).max(1),
  }),
  aiNote: z.string().min(1).max(120),
  reflection: z.string().min(1),
  alertLevel: z.enum(["none", "high"]),
});
export type EntryAnalysis = z.infer<typeof EntryAnalysisSchema>;

const WeeklyReflectionSchema = z.object({
  summary: z.string().min(1),
  themes: z.array(z.string()).min(1).max(6),
  question: z.string().min(1),
});
export type WeeklyReflectionResult = z.infer<typeof WeeklyReflectionSchema>;

function getClient(): Anthropic | null {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return null;
  return new Anthropic({ apiKey: key });
}

function extractJson(text: string): string {
  const trimmed = text.trim();
  if (trimmed.startsWith("{")) return trimmed;
  const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fence) return fence[1].trim();
  const first = trimmed.indexOf("{");
  const last = trimmed.lastIndexOf("}");
  if (first >= 0 && last > first) return trimmed.slice(first, last + 1);
  return trimmed;
}

export function isUsingMock(): boolean {
  return !process.env.ANTHROPIC_API_KEY;
}

/**
 * Analyze a journal entry. Falls back to a deterministic mock when no API key is set,
 * so the app stays demoable without credentials.
 */
export async function analyzeEntry(content: string): Promise<EntryAnalysis> {
  const crisis = detectCrisisSignal(content);
  const client = getClient();

  if (!client) {
    return mockAnalyze(content, crisis);
  }

  const attempts: string[] = [];
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await client.messages.create({
        model: MODEL,
        max_tokens: 800,
        system: ENTRY_ANALYSIS_SYSTEM,
        messages: [{ role: "user", content }],
      });
      const text = response.content
        .filter((block): block is Anthropic.TextBlock => block.type === "text")
        .map((b) => b.text)
        .join("");
      attempts.push(text);
      const parsed = EntryAnalysisSchema.safeParse(JSON.parse(extractJson(text)));
      if (parsed.success) {
        const data = parsed.data;
        if (crisis && data.alertLevel !== "high") data.alertLevel = "high";
        return data;
      }
    } catch (err) {
      attempts.push(`error: ${(err as Error).message}`);
    }
  }
  console.warn("[claude] analyzeEntry failed after 2 attempts, falling back to mock", attempts);
  return mockAnalyze(content, crisis);
}

export async function weeklyReflection(
  entries: { date: Date; content: string; moodScore: number | null }[]
): Promise<WeeklyReflectionResult> {
  const client = getClient();
  const userMessage = entries
    .map(
      (e) =>
        `[${e.date.toISOString().slice(0, 10)} | mood=${e.moodScore ?? "?"}]\n${e.content.slice(0, 400)}`
    )
    .join("\n\n---\n\n");

  if (!client) return mockWeekly(entries);

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await client.messages.create({
        model: MODEL,
        max_tokens: 800,
        system: WEEKLY_REFLECTION_SYSTEM,
        messages: [{ role: "user", content: userMessage }],
      });
      const text = response.content
        .filter((block): block is Anthropic.TextBlock => block.type === "text")
        .map((b) => b.text)
        .join("");
      const parsed = WeeklyReflectionSchema.safeParse(JSON.parse(extractJson(text)));
      if (parsed.success) return parsed.data;
    } catch (err) {
      console.warn("[claude] weeklyReflection attempt failed", err);
    }
  }
  return mockWeekly(entries);
}

// ---------- mock fallbacks (deterministic-ish) ----------

const KEYWORD_WEIGHTS: { kw: RegExp; score: number; e: keyof EntryAnalysis["emotions"] }[] = [
  { kw: /\b(happy|joy|grateful|excited|love|wonderful|amazing|great|smile)\b/gi, score: 2, e: "joy" },
  { kw: /\b(calm|peace(ful)?|relaxed|content|steady|grounded)\b/gi, score: 1, e: "calm" },
  { kw: /\b(surpris(e|ed|ing)|unexpected|wow)\b/gi, score: 0, e: "surprise" },
  { kw: /\b(sad|down|blue|cry(ing)?|lonely|empty|hopeless|tired|exhausted)\b/gi, score: -2, e: "sadness" },
  { kw: /\b(anxious|anxiety|nervous|worried|afraid|scared|panic|stress(ed|ful)?)\b/gi, score: -2, e: "fear" },
  { kw: /\b(angry|mad|furious|annoyed|frustrated|hate|resent)\b/gi, score: -2, e: "anger" },
];

function mockAnalyze(content: string, crisis: boolean): EntryAnalysis {
  const counts = { joy: 0, calm: 0, surprise: 0, sadness: 0, fear: 0, anger: 0 };
  let score = 0;
  for (const w of KEYWORD_WEIGHTS) {
    const matches = content.match(w.kw);
    if (matches) {
      counts[w.e] += matches.length;
      score += matches.length * w.score;
    }
  }
  const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
  const emotions = {
    joy: +(counts.joy / total).toFixed(2),
    calm: +((counts.calm + Math.max(0, total - counts.joy - counts.sadness - counts.fear - counts.anger - counts.surprise)) / (total * 1.5)).toFixed(2),
    surprise: +(counts.surprise / total).toFixed(2),
    sadness: +(counts.sadness / total).toFixed(2),
    fear: +(counts.fear / total).toFixed(2),
    anger: +(counts.anger / total).toFixed(2),
  };
  const dominant = (Object.entries(emotions) as [keyof typeof emotions, number][])
    .sort((a, b) => b[1] - a[1])[0][0];

  const moodScore = Math.max(-5, Math.min(5, Math.round(score / 2)));
  const note = crisis
    ? "I hear how heavy this feels. You aren't alone."
    : moodScore >= 3
      ? "Beautiful day. Hold onto this."
      : moodScore >= 0
        ? "A steady moment. Worth noting."
        : moodScore >= -2
          ? "Tender day. Be kind to yourself."
          : "Heavy day. You showed up — that matters.";

  const reflection = crisis
    ? "What you wrote carries real weight. Whatever brought you here today, please know that reaching out to a trusted person or a crisis line can help you carry it. You don't have to figure this out alone tonight. Is there one small kindness you could offer yourself in the next hour?"
    : moodScore >= 2
      ? `There's a brightness in today's entry. You named what felt good, which is itself a practice. Small wins compound when we notice them. What part of today would you want to rebuild tomorrow?`
      : moodScore >= 0
        ? `Today reads as a steady page — neither triumphant nor heavy. Steady days are underrated; they're often where roots grow. What were you tending to today, even quietly?`
        : `There's a tiredness here, and you let yourself say it. That honesty matters. Tomorrow you don't have to fix everything; you just have to show up. What's one gentle thing you could do for yourself in the morning?`;

  return {
    moodScore,
    dominantEmotion: dominant,
    emotions,
    aiNote: note,
    reflection,
    alertLevel: crisis ? "high" : "none",
  };
}

function mockWeekly(entries: { date: Date; moodScore: number | null }[]): WeeklyReflectionResult {
  if (entries.length === 0) {
    return {
      summary: "No entries yet this week. When you're ready, even one short entry is enough to begin. This is reflection, not diagnosis.",
      themes: ["beginnings"],
      question: "What is one small thing you'd want to remember from this week?",
    };
  }
  const avg = entries.reduce((a, e) => a + (e.moodScore ?? 0), 0) / entries.length;
  const trend =
    avg > 1.5 ? "an upward shift" : avg < -1.5 ? "a heavier stretch" : "a steady rhythm";
  return {
    summary: `Looking across ${entries.length} entries this week, there's ${trend}. You showed up consistently, even on the harder days, and that's worth naming. Patterns rarely change in a week — but the act of noticing is itself the work. This is reflection, not diagnosis.`,
    themes: avg < 0 ? ["fatigue", "self-compassion"] : ["consistency", "small-wins"],
    question: avg < 0 ? "What is one form of rest you'd be willing to try this week?" : "What conditions made the brighter moments possible?",
  };
}
