import { prisma } from "@/lib/prisma";
import { fmtDate } from "@/lib/utils";
import { WeeklyReflectButton } from "@/components/WeeklyReflectButton";

export const dynamic = "force-dynamic";

export default async function ReflectPage() {
  const reflections = await prisma.weeklyReflection.findMany({
    orderBy: { weekStart: "desc" },
    take: 12,
  });

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Weekly Reflection</h1>
        <p className="text-muted mt-2">
          A gentle look across the past 7 days — patterns you can carry forward, not labels to wear.
        </p>
      </header>

      <section className="rounded-2xl border border-border bg-panel/40 p-6">
        <p className="text-text/80 mb-4">
          Press the button to generate a fresh reflection from your last 7 entries.
        </p>
        <WeeklyReflectButton />
      </section>

      {reflections.length === 0 ? (
        <div className="text-muted text-sm py-12 text-center border border-dashed border-border rounded-lg">
          No reflections yet. Generate your first one above.
        </div>
      ) : (
        <div className="space-y-6">
          {reflections.map((r) => {
            let themes: string[] = [];
            try { themes = JSON.parse(r.themes); } catch { /* ignore */ }
            return (
              <article
                key={r.id}
                className="rounded-2xl border border-border bg-panel/40 p-6 space-y-4"
              >
                <header className="flex items-baseline justify-between">
                  <h2 className="text-lg font-medium">Week of {fmtDate(r.weekStart)}</h2>
                  <time className="text-xs text-muted">{fmtDate(r.createdAt)}</time>
                </header>
                <p className="text-text/90 leading-relaxed">{r.summary}</p>
                {themes.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {themes.map((t) => (
                      <span
                        key={t}
                        className="text-xs px-2 py-1 rounded-full border border-accent/30 bg-accent/10 text-accent"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}
                {r.question && (
                  <p className="italic text-muted border-l-2 border-accent/40 pl-3">
                    {r.question}
                  </p>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
