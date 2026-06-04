# Prompt Engineering Notes

This document explains the prompts in [`lib/prompts.ts`](../lib/prompts.ts). The prompts are short, schema-strict and scoped to personal reflection rather than advice or diagnosis.

## Design principles

1. **Strict JSON output.** Every prompt targets a Zod-validated schema so the UI can handle responses predictably.
2. **Refusal of clinical authority.** "Not a doctor or therapist. Does not diagnose, prescribe, or interpret medical conditions." This appears in every system prompt. Prompts also forbid pathologizing language ("depression", "anxiety disorder" as labels).
3. **Crisis escalation built in.** Prompts include an explicit branch: if self-harm or acute crisis signals are detected, set `alertLevel: "high"` and surface support language. We OR this with a regex pre-filter ([`lib/crisis.ts`](../lib/crisis.ts)) so neither layer is a single point of failure.
4. **Tone over content.** "Warm, observational rather than prescriptive. Second person. End with an open-ended question." The model should notice patterns, not tell the user what to do.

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

**Why the open-ended question?** It keeps the output closer to reflection than judgement. Closed answers can feel too final for this use case.

## `WEEKLY_REFLECTION_SYSTEM`

Aggregates the last 7 entries into:

```ts
{
  summary: string, 120-180 words, ending with "This is reflection, not diagnosis.",
  themes: array of 2-4 short tags,
  question: one open-ended question for next week
}
```

The verbatim closing sentence is enforced in the prompt because model outputs can drift toward conclusive-sounding endings.

**Themes as tags** — short kebab-case strings render cleanly as chips and also serve as a future indexing dimension (you could surface "weeks where 'sleep' appeared" later).

## Validation pipeline

Every LLM response goes through:

1. `extractJson()` — strips code fences and finds the first `{...}` block.
2. `JSON.parse()` — first failure point.
3. Zod schema parse — second failure point. Catches valid JSON with wrong shape.
4. **One retry** on either failure.
5. **Mock fallback** if both attempts fail. The user sees a slightly less personalized analysis but the app keeps working.

## Things considered and rejected

- **Streaming reflections.** Useful for UX, but awkward with the strict JSON contract.
- **Few-shot examples in prompts.** Not used in the current version. If schema errors become common, this would be one option to test.
- **Long-form "AI therapist" mode.** Considered and explicitly rejected. The product is a journal that *gently* surfaces patterns, not a chatbot.

## Cost notes

No fixed cost estimate is included here because model pricing can change. The app keeps mock mode available so the UI can be tested without making paid API calls.
