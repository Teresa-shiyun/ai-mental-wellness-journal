import { CRISIS_RESOURCES } from "@/lib/crisis";

export function CrisisAlert() {
  return (
    <div className="rounded-lg border border-bad/40 bg-bad/10 p-4 my-4">
      <div className="font-semibold text-bad mb-2">You don't have to carry this alone.</div>
      <p className="text-sm text-text/90 mb-3">
        What you wrote suggests you may be going through something heavy. Please consider reaching out to someone you trust or one of these resources right now.
      </p>
      <ul className="text-sm space-y-1">
        {CRISIS_RESOURCES.map((r) => (
          <li key={r.region} className="text-text/90">
            <span className="text-muted">[{r.region}]</span> {r.name} — <span className="font-mono">{r.contact}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
