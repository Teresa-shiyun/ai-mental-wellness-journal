import { JournalEditor } from "@/components/JournalEditor";
import { fmtDate } from "@/lib/utils";

export default function NewEntryPage() {
  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">New Entry</h1>
        <p className="text-muted mt-1">{fmtDate(new Date())}</p>
      </header>
      <JournalEditor />
      <p className="text-xs text-muted">
        Your text is sent to the AI provider only when you press Save. The AI returns a mood score, an
        emotion breakdown, and a short reflection. It does not diagnose or prescribe.
      </p>
    </div>
  );
}
