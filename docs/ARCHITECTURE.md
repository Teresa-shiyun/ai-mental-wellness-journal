# Architecture

## Goals

1. **Run locally without credentials** — after `npm run db:setup && npm run dev`, the seed data and mock analysis make the dashboard usable.
2. **Optional live model path** — adding `ANTHROPIC_API_KEY` to `.env.local` switches analysis from mock output to the Anthropic API.
3. **Clear safety boundary** — prompt rules, regex checks, UI copy and README notes all avoid presenting the app as therapy or diagnosis.

## Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 14 (App Router) | One repo for UI + API; server components keep DB queries off the client |
| DB | SQLite via Prisma | Zero-config for portfolio demo; trivial swap to Postgres for prod |
| AI | Anthropic Claude (`claude-haiku-4-5`) | Used for optional per-entry analysis |
| Charts | Recharts | Good defaults, declarative |

## Data flow — writing an entry

```
User types in editor (client)
        │
        ▼
POST /api/entries  { content, quickMood }
        │
        ▼
detectCrisisSignal(content)  ← cheap regex
        │
        ▼
analyzeEntry(content)
   ├── if no API key → mockAnalyze()  (deterministic from keywords)
   └── else → Anthropic Messages API
                ├── parse JSON
                ├── Zod-validate schema
                └── one retry on validation failure
        │
        ▼
prisma.entry.upsert (keyed on date)
        │
        ▼
return { entry } → client redirects to /journal/[id]
```

## Data model

Two models, single-user, no auth.

- `Entry` — one row per calendar day. Holds raw `content` plus AI-derived fields (`moodScore`, `dominantEmotion`, `emotions` JSON, `aiNote`, `reflection`, `alertLevel`).
- `WeeklyReflection` — one row per ISO week start. Generated on-demand from the last 7 entries.

Storing the AI fields denormalized (rather than recomputing on each render) means the dashboard is fast and the AI cost is bounded by the number of submissions.

## Crisis pipeline (defense-in-depth)

```
content ──► regex pre-filter (lib/crisis.ts) ─┐
                                              ├── alertLevel = "high" if either trips
content ──► LLM with crisis instruction ──────┘
```

The regex is a safety net. The LLM is the primary signal. We OR them together so a missed pattern in either layer is caught by the other.

## Mock vs. real LLM

Single decision point in [`lib/claude.ts`](../lib/claude.ts):

```ts
function getClient() {
  return process.env.ANTHROPIC_API_KEY
    ? new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
    : null;
}
```

The mock is deterministic: keyword counts drive the mood score, and a phase-aware reflection template is selected. It is mainly for demos and UI development without an API key.

## Privacy boundary

For the MVP:

- Plaintext entries live in: browser memory → HTTPS in transit → SQLite at rest.
- When the API key is set, plaintext is also sent to Anthropic for analysis (per their data usage terms).
- We do **not** log entry content server-side beyond Prisma's normal storage.

A possible "Private Mode" would encrypt entries on the client before storage. Live model analysis would still need plaintext at request time, so this would need careful UX and privacy wording.

## Out of scope (deliberately) for the MVP

- Auth / multi-user
- Production database
- PDF monthly report export
- Habit tracking
- Voice input

These are future ideas rather than completed features.
