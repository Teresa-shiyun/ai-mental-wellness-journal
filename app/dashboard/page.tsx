import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  EMOTIONS,
  fmtDate,
  moodColor,
  moodLabel,
  safeParseEmotions,
  startOfDay,
  type Emotion,
} from "@/lib/utils";
import { isUsingMock } from "@/lib/claude";
import { MoodChart } from "@/components/MoodChart";
import { EmotionRadar } from "@/components/EmotionRadar";
import { EntryCard } from "@/components/EntryCard";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const today = startOfDay(new Date());
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [todayEntry, recent30, recent6] = await Promise.all([
    prisma.entry.findUnique({ where: { date: today } }),
    prisma.entry.findMany({ where: { date: { gte: since } }, orderBy: { date: "asc" } }),
    prisma.entry.findMany({ orderBy: { date: "desc" }, take: 6 }),
  ]);

  const chartData = recent30.map((e) => ({
    date: e.date.toISOString().slice(0, 10),
    moodScore: e.moodScore,
    snippet: e.content.slice(0, 80),
  }));

  const last7 = recent30.slice(-7);
  const radarAvg = EMOTIONS.reduce<Record<Emotion, number>>((acc, e) => {
    const sum = last7.reduce((a, entry) => a + (safeParseEmotions(entry.emotions)[e] ?? 0), 0);
    acc[e] = last7.length ? sum / last7.length : 0;
    return acc;
  }, { joy: 0, calm: 0, surprise: 0, sadness: 0, fear: 0, anger: 0 });

  const avgMood = recent30.length
    ? +(recent30.reduce((a, e) => a + (e.moodScore ?? 0), 0) / recent30.length).toFixed(1)
    : null;

  return (
    <div className="space-y-8">
      <header className="flex items-end justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-muted mt-1">{fmtDate(new Date())}</p>
        </div>
        {isUsingMock() && (
          <div className="text-xs px-3 py-1.5 rounded-full border border-warn/40 bg-warn/10 text-warn">
            Mock mode — set <span className="font-mono">ANTHROPIC_API_KEY</span> for real AI
          </div>
        )}
      </header>

      <section className="rounded-2xl border border-border bg-panel/40 p-6">
        <div className="text-xs uppercase tracking-wide text-muted mb-2">Today</div>
        {todayEntry ? (
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <div className={`text-3xl font-semibold ${moodColor(todayEntry.moodScore)}`}>
                {moodLabel(todayEntry.moodScore)}
                {todayEntry.moodScore != null && (
                  <span className="text-muted text-xl ml-2">({todayEntry.moodScore})</span>
                )}
              </div>
              {todayEntry.dominantEmotion && (
                <div className="text-sm text-accent/80 uppercase tracking-wide mt-1">
                  {todayEntry.dominantEmotion}
                </div>
              )}
              {todayEntry.aiNote && (
                <p className="italic text-text/80 mt-3 max-w-xl">{todayEntry.aiNote}</p>
              )}
            </div>
            <Link
              href={`/journal/${todayEntry.id}`}
              className="text-sm text-accent hover:underline"
            >
              View today's entry →
            </Link>
          </div>
        ) : (
          <div className="flex justify-between items-center flex-wrap gap-4">
            <p className="text-text/80">You haven't journaled today yet.</p>
            <Link
              href="/journal/new"
              className="px-5 py-2.5 rounded-lg bg-accent text-bg font-medium hover:opacity-90 transition"
            >
              Write today's entry
            </Link>
          </div>
        )}
      </section>

      <section className="grid md:grid-cols-3 gap-4">
        <Stat label="Entries (30d)" value={String(recent30.length)} />
        <Stat label="Avg mood" value={avgMood == null ? "—" : String(avgMood)} />
        <Stat label="Streak" value={`${calcStreak(recent30.map((e) => e.date))} days`} />
      </section>

      <section className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-2xl border border-border bg-panel/40 p-6">
          <div className="flex items-baseline justify-between mb-4">
            <h2 className="text-lg font-medium">30-day mood trend</h2>
            <span className="text-xs text-muted">−5 to +5</span>
          </div>
          <MoodChart data={chartData} />
        </div>
        <div className="rounded-2xl border border-border bg-panel/40 p-6">
          <h2 className="text-lg font-medium mb-4">Last 7 days · emotion mix</h2>
          <EmotionRadar averages={radarAvg} />
        </div>
      </section>

      <section>
        <div className="flex items-baseline justify-between mb-4">
          <h2 className="text-lg font-medium">Recent entries</h2>
          <Link href="/journal/new" className="text-sm text-accent hover:underline">
            + New entry
          </Link>
        </div>
        {recent6.length === 0 ? (
          <div className="text-muted text-sm py-12 text-center border border-dashed border-border rounded-lg">
            No entries yet. Start your first one.
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {recent6.map((e) => (
              <EntryCard key={e.id} entry={e} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-panel/40 p-5">
      <div className="text-xs uppercase tracking-wide text-muted mb-1">{label}</div>
      <div className="text-2xl font-semibold">{value}</div>
    </div>
  );
}

function calcStreak(dates: Date[]): number {
  if (dates.length === 0) return 0;
  const days = new Set(dates.map((d) => d.toISOString().slice(0, 10)));
  let streak = 0;
  const cursor = new Date();
  cursor.setHours(0, 0, 0, 0);
  while (days.has(cursor.toISOString().slice(0, 10))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}
