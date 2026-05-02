# Prompt Engineering Notes

This document is the human-readable companion to [`lib/prompts.ts`](../lib/prompts.ts). The prompts are intentionally short, schema-strict, and ethically scoped. They are the load-bearing artifacts that decide whether the app is a thoughtful reflective companion or a vague chatbot.

## Design principles

1. **Strict JSON output.** Every prompt enforces a Zod-validated schema. Free-form prose from an LLM is the enemy of a stable UI.
2. **Refusal of clinical authority.** "Not a doctor or therapist. Does not diagnose, prescribe, or interpret medical conditions." This appears in every system prompt. Prompts also forbid pathologizing language ("depression", "anxiety disorder" as labels).
3. **Crisis escalation built in.** Prompts include an explicit branch: if self-harm or acute crisis signals are detected, set `alertLevel: "high"` and surface support language. We OR this with a regex pre-filter ([`lib/crisis.ts`](../lib/crisis.ts)) so neither layer is a single point of failure.
4. **Tone over content.** "Warm, observational rather than prescriptive. Second person. End with an open-ended question." We constrain *how* the model speaks more than *what* it says.

## `ENTRY_ANALYSIS_SYSTEM`

Per-entry analysis. Returns the structured object stored on the `Entry` row.

**Schema enforced:**

```ts
{
  moodScore: integer in [-5, 5],
  dominantEmotion: "joy" | "calm" | "surprise" | "sadness" | "fear" | "anger",
  emotions: { joy, calm, surprise, sadness, fear, anger },   // each in [0,1]
  aiNote: string ≤ 60 chars,
  reflection: string, 50-100 words, ends with an open question,
  alertLevel: "none" | "high"
}
```

**Why these axes?** A six-axis basic-emotion vector (a flattened, journal-appropriate version of Plutchik / Ekman) is small enough to render as a radar chart and big enough to capture emotional texture without over-claiming. The integer `moodScore` is a deliberately coarse summary the user can scan quickly.

**Why the open-ended question?** It tilts the experience away from "AI tells you what you feel" toward "AI helps you keep noticing." Closed answers feel like verdicts.

## `WEEKLY_REFLECTION_SYSTEM`

Aggregates the last 7 entries into:

```ts
{
  summary: string, 120-180 words, ending with "This is reflection, not diagnosis.",
  themes: array of 2-4 short tags,
  question: one open-ended question for next week
}
```

The verbatim closing sentence is enforced in the prompt because models tend to drift toward conclusive-sounding endings. Forcing a literal disclaimer is the cheapest way to prevent that drift.

**Themes as tags** — short kebab-case strings render cleanly as chips and also serve as a future indexing dimension (you could surface "weeks where 'sleep' appeared" later).

## Validation pipeline

Every LLM response goes through:

1. `extractJson()` — strips code fences, finds the first `{...}` block. LLMs love wrapping JSON in prose despite instructions.
2. `JSON.parse()` — first failure point.
3. Zod schema parse — second failure point. Catches valid JSON with wrong shape.
4. **One retry** on either failure.
5. **Mock fallback** if both attempts fail. The user sees a slightly less personalized analysis but the app keeps working.

## Things considered and rejected

- **Streaming reflections.** Tempting for UX, but the schema-strict JSON contract makes streaming awkward. Deferred to v2 along with the per-character emotion ramp animation.
- **Few-shot examples in prompts.** Not used — Claude follows JSON schemas reliably without them, and few-shot would inflate token cost on every call. If schema violations become common in production, this is the first lever to add.
- **Long-form "AI therapist" mode.** Considered and explicitly rejected. The product is a journal that *gently* surfaces patterns, not a chatbot.

## Cost notes

Using `claude-haiku-4-5` at current pricing, a per-entry analysis is well under $0.001. A 7-entry weekly reflection is similar. For a single user journaling daily, monthly LLM cost is on the order of a few cents.
