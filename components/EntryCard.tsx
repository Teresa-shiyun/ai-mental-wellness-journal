import Link from "next/link";
import { fmtShort, moodColor, moodLabel } from "@/lib/utils";

type Entry = {
  id: string;
  date: Date | string;
  content: string;
  moodScore: number | null;
  dominantEmotion: string | null;
  aiNote: string | null;
};

export function EntryCard({ entry }: { entry: Entry }) {
  return (
    <Link
      href={`/journal/${entry.id}`}
      className="block rounded-xl border border-border bg-panel/50 hover:bg-panel hover:border-muted/60 p-4 transition"
    >
      <div className="flex justify-between items-baseline mb-2">
        <div className="text-sm text-muted">{fmtShort(entry.date)}</div>
        <div className={`text-sm font-medium ${moodColor(entry.moodScore)}`}>
          {moodLabel(entry.moodScore)}
          {entry.moodScore != null && <span className="text-muted ml-1">({entry.moodScore})</span>}
        </div>
      </div>
      {entry.dominantEmotion && (
        <div className="text-xs uppercase tracking-wide text-accent/80 mb-2">
          {entry.dominantEmotion}
        </div>
      )}
      <div className="text-sm text-text/80 line-clamp-3">
        {entry.content.replace(/[#*_>`]/g, "").slice(0, 160)}
      </div>
      {entry.aiNote && (
        <div className="text-xs text-muted italic mt-3 border-t border-border pt-2">{entry.aiNote}</div>
      )}
    </Link>
  );
}
