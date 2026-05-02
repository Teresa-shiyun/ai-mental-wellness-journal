"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";

const MDEditor = dynamic(() => import("@uiw/react-md-editor"), { ssr: false });

const MOODS = [
  { value: 1, emoji: "😢", label: "Difficult" },
  { value: 2, emoji: "😕", label: "Low" },
  { value: 3, emoji: "😐", label: "Okay" },
  { value: 4, emoji: "🙂", label: "Good" },
  { value: 5, emoji: "😄", label: "Great" },
];

export function JournalEditor() {
  const router = useRouter();
  const [content, setContent] = useState<string>("");
  const [mood, setMood] = useState<number>(3);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setError(null);
    if (content.trim().length < 20) {
      setError("Please write at least 20 characters so the analysis is meaningful.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content, quickMood: mood }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error?.message ?? "Save failed");
      router.push(`/journal/${data.entry.id}`);
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <div className="text-sm text-muted mb-2">Quick mood</div>
        <div className="flex gap-2 flex-wrap">
          {MOODS.map((m) => (
            <button
              key={m.value}
              type="button"
              onClick={() => setMood(m.value)}
              className={`px-3 py-2 rounded-lg border text-sm transition ${
                mood === m.value
                  ? "border-accent bg-accent/10 text-accent"
                  : "border-border bg-panel hover:border-muted"
              }`}
            >
              <span className="mr-1">{m.emoji}</span>
              {m.label}
            </button>
          ))}
        </div>
      </div>

      <div data-color-mode="dark">
        <MDEditor
          value={content}
          onChange={(v) => setContent(v ?? "")}
          height={360}
          preview="edit"
          textareaProps={{ placeholder: "What's on your mind today? No rules — write whatever wants to be written." }}
        />
      </div>

      {error && <div className="text-bad text-sm">{error}</div>}

      <div className="flex justify-between items-center">
        <div className="text-xs text-muted">{content.trim().length} chars</div>
        <button
          onClick={submit}
          disabled={submitting}
          className="px-5 py-2.5 rounded-lg bg-accent text-bg font-medium disabled:opacity-50 hover:opacity-90 transition"
        >
          {submitting ? "Analyzing…" : "Save & Analyze"}
        </button>
      </div>
    </div>
  );
}
