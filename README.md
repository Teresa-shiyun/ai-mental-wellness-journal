# AI Mental Wellness Journal

> A private daily journal that turns free-text entries into mood scores, emotion vectors, and gentle weekly reflections — using the **Anthropic Claude API**. Built with Next.js 14 + Prisma + SQLite.

![Next.js](https://img.shields.io/badge/Next.js-14-black) ![TypeScript](https://img.shields.io/badge/TypeScript-5-blue) ![Claude](https://img.shields.io/badge/Claude-claude--haiku--4--5-orange) ![License](https://img.shields.io/badge/license-MIT-green)

⚠️ **Not a medical product.** This is a reflective companion, not a therapist or diagnostic tool. If you are in crisis, please reach out to a trusted person or a local helpline (resources at the bottom of this README and inside the app).

---

## Features

- **Daily journal** — Markdown editor, quick mood emoji selector, one entry per day
- **AI emotion analysis** — every entry is scored for `mood (-5..5)`, broken down across 6 emotions (joy, calm, surprise, sadness, fear, anger), and given a 50-100 word gentle reflection
- **30-day mood trend chart** — Recharts line chart with reference line at 0
- **7-day emotion radar** — running average of the 6-axis emotion vector
- **On-demand weekly reflection** — pulls the last 7 entries and generates a 120-180 word summary plus an open-ended question for the next week
- **Crisis-signal detection** — defense-in-depth: a regex pre-filter and an LLM-side instruction. If signals are detected, the entry view shows a banner with helpline numbers
- **Mock fallback** — if `ANTHROPIC_API_KEY` is not set, a deterministic mock keeps the demo working so anyone can clone and explore
- **30-entry seed dataset** — populated dashboard on first run

### Coming soon (planned v2)

- Private mode (client-side AES-256 encryption with PBKDF2)
- PDF monthly report export
- Habit tracking + AI-suggested positive habits
- Voice-to-text entry input
- Multi-user auth via NextAuth

---

## Architecture

```
┌─────────────────────────────────────────────────┐
│                  Browser (UI)                    │
│  /dashboard  /journal/new  /journal/[id]  /reflect│
└────────────────┬────────────────────────────────┘
                 │ fetch
                 ▼
┌─────────────────────────────────────────────────┐
│        Next.js Route Handlers (App Router)       │
│  /api/entries   /api/trends   /api/reflect       │
└────────┬────────────────────────────┬───────────┘
         │                            │
         ▼                            ▼
   ┌───────────┐              ┌──────────────┐
   │  Prisma   │              │  lib/claude  │
   │  + SQLite │              │  (with mock) │
   └───────────┘              └──────┬───────┘
                                     │
                                     ▼
                              ┌──────────────┐
                              │ Anthropic    │
                              │ Claude API   │
                              │ (haiku-4-5)  │
                              └──────────────┘
```

Plaintext journal content lives in: browser memory → in-flight HTTPS → SQLite (server). When `ANTHROPIC_API_KEY` is set, the entry text is also sent to Anthropic at analysis time and not retained server-side beyond the model's context window. Prompts in [docs/PROMPTS.md](./docs/PROMPTS.md). System architecture in [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md).

---

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 14 (App Router) + TypeScript |
| Styling | Tailwind CSS (custom dark theme) |
| Database | SQLite via Prisma |
| AI | `@anthropic-ai/sdk` → `claude-haiku-4-5` |
| Charts | Recharts |
| Markdown | `@uiw/react-md-editor` |
| Validation | Zod |

---

## Quickstart

```bash
# 1. Clone & install
npm install

# 2. Set up the database (creates dev.db, seeds 30 entries)
npm run db:setup

# 3. Run dev server
npm run dev
```

Open <http://localhost:3000> — you'll land on a populated dashboard.

### Using real Claude AI

Without an API key the app runs against a deterministic mock so the demo still works. To use the real Claude API:

1. Get an API key at <https://console.anthropic.com>
2. Create `.env.local`:
   ```
   ANTHROPIC_API_KEY=sk-ant-...
   DATABASE_URL="file:./dev.db"
   ```
3. Restart `npm run dev`. The yellow "Mock mode" pill on the dashboard will disappear.

The mock vs. real path is centralized in [lib/claude.ts](./lib/claude.ts) — `isUsingMock()` decides at request time.

---

## Prompt engineering

System prompts are first-class artifacts in this repo, kept in [lib/prompts.ts](./lib/prompts.ts) and explained in [docs/PROMPTS.md](./docs/PROMPTS.md). Two key prompts:

- `ENTRY_ANALYSIS_SYSTEM` — strict-JSON output enforcing a Zod schema, with built-in self-harm escalation and an explicit "no medical advice" guardrail
- `WEEKLY_REFLECTION_SYSTEM` — themed summary across 1-7 entries, ending with `"This is reflection, not diagnosis."` enforced verbatim

Both prompts are validated client-side against Zod schemas, with one retry on schema violation before falling back to the mock.

---

## Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/Teresa-shiyun/ai-mental-wellness-journal&env=ANTHROPIC_API_KEY,DATABASE_URL)

For multi-user production deployments, swap SQLite for Turso, Postgres, or Vercel Postgres — the only change is `DATABASE_URL` and `provider` in `prisma/schema.prisma`.

---

## Ethics & safety

- **Not medical advice.** Every AI output ships with a "reflection, not diagnosis" footer. Prompts forbid pathologizing language.
- **Crisis detection.** A regex pre-filter (see [lib/crisis.ts](./lib/crisis.ts)) and the LLM both watch for self-harm signals; either one trips the alert banner.
- **Resources** — also linked inside the app:
  - 🇨🇳 北京心理危机研究中心 — `010-82951332`
  - 🇺🇸 988 Suicide & Crisis Lifeline — `988`
  - 🌍 IASP Crisis Centres — <https://www.iasp.info/resources/Crisis_Centres/>

---

## License

MIT — see [LICENSE](./LICENSE).
