# Architecture

## Goals

1. **Demo-able with zero credentials** — anyone can `git clone` the repo, run `npm run db:setup && npm run dev`, and see a populated dashboard with realistic data and working AI analysis.
2. **Real AI as a one-line upgrade** — adding `ANTHROPIC_API_KEY` to `.env.local` flips the entire app from mock to live Claude with no code changes.
3. **Honest about what it is.** The system is built to refuse the role of "AI therapist" at every layer: prompt rules, regex pre-filter, UI footer, README disclaimer.

## Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 14 (App Router) | One repo for UI + API; server components keep DB queries off the client |
| DB | SQLite via Prisma | Zero-config for portfolio demo; trivial swap to Postgres for prod |
| AI | Anthropic Claude (`claude-haiku-4-5`) | Cheap and fast for per-entry analysis |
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

The mock is deterministic-ish: keyword counts drive the mood score, and a phase-aware reflection template is selected. It produces plausible-looking output suitable for demos and UI development without an API key.

## Privacy boundary

For the MVP:

- Plaintext entries live in: browser memory → HTTPS in transit → SQLite at rest.
- When the API key is set, plaintext is also sent to Anthropic for analysis (per their data usage terms).
- We do **not** log entry content server-side beyond Prisma's normal storage.

A v2 "Private Mode" (client-side AES-256-GCM with a PBKDF2-derived key) is planned. In that mode, the server stores ciphertext only; analysis still requires plaintext to leave the browser, but no plaintext is persisted server-side.

## Out of scope (deliberately) for the MVP

- Auth / multi-user
- Production database
- PDF monthly report export
- Habit tracking
- Voice input

These are tracked as "Coming soon" in the README.
