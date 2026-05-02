import { EMOTIONS, type Emotion } from "@/lib/utils";

const COLORS: Record<Emotion, string> = {
  joy: "bg-good",
  calm: "bg-accent",
  surprise: "bg-warn",
  sadness: "bg-blue-400",
  fear: "bg-purple-400",
  anger: "bg-bad",
};

export function EmotionBars({ emotions }: { emotions: Record<Emotion, number> }) {
  return (
    <div className="space-y-2">
      {EMOTIONS.map((e) => {
        const v = Math.max(0, Math.min(1, emotions[e] ?? 0));
        return (
          <div key={e} className="flex items-center gap-3">
            <div className="w-20 text-xs text-muted capitalize">{e}</div>
            <div className="flex-1 h-2 rounded-full bg-border/50 overflow-hidden">
              <div className={`h-full ${COLORS[e]}`} style={{ width: `${v * 100}%` }} />
            </div>
            <div className="w-10 text-right text-xs tabular-nums text-muted">
              {(v * 100).toFixed(0)}%
            </div>
          </div>
        );
      })}
    </div>
  );
}
