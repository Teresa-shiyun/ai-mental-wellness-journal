import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { fmtDate, moodColor, moodLabel, safeParseEmotions } from "@/lib/utils";
import { CrisisAlert } from "@/components/CrisisAlert";
import { EmotionBars } from "@/components/EmotionBars";

export const dynamic = "force-dynamic";

export default async function EntryPage({ params }: { params: { id: string } }) {
  const entry = await prisma.entry.findUnique({ where: { id: params.id } });
  if (!entry) return notFound();

  const emotions = safeParseEmotions(entry.emotions);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <header className="flex items-baseline justify-between flex-wrap gap-2">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">{fmtDate(entry.date)}</h1>
          {entry.dominantEmotion && (
            <div className="text-sm text-accent/80 uppercase tracking-wide mt-1">
              {entry.dominantEmotion}
            </div>
          )}
        </div>
        <div className={`text-2xl font-semibold ${moodColor(entry.moodScore)}`}>
          {moodLabel(entry.moodScore)}
          {entry.moodScore != null && (
            <span className="text-muted text-base ml-2">({entry.moodScore})</span>
          )}
        </div>
      </header>

      {entry.alertLevel === "high" && <CrisisAlert />}

      <section className="rounded-2xl border border-border bg-panel/40 p-6">
        <div className="text-xs uppercase tracking-wide text-muted mb-3">Your entry</div>
        <pre className="whitespace-pre-wrap font-sans text-text/90 leading-relaxed">
{entry.content}
        </pre>
      </section>

      {entry.aiNote && (
        <section className="rounded-2xl border border-accent/30 bg-accent/5 p-6">
          <div className="text-xs uppercase tracking-wide text-accent/80 mb-2">AI note</div>
          <p className="italic text-text">{entry.aiNote}</p>
        </section>
      )}

      <section className="rounded-2xl border border-border bg-panel/40 p-6">
        <div className="text-xs uppercase tracking-wide text-muted mb-4">Emotion mix</div>
        <EmotionBars emotions={emotions} />
      </section>

      {entry.reflection && (
        <section className="rounded-2xl border border-border bg-panel/40 p-6">
          <div className="text-xs uppercase tracking-wide text-muted mb-3">Reflection</div>
          <p className="text-text/90 leading-relaxed">{entry.reflection}</p>
          <p className="text-xs text-muted mt-3 italic">AI reflection — not medical advice.</p>
        </section>
      )}

      <div className="flex justify-between text-sm">
        <Link href="/dashboard" className="text-accent hover:underline">← Back to dashboard</Link>
        <Link href="/journal/new" className="text-accent hover:underline">+ New entry</Link>
      </div>
    </div>
  );
}
