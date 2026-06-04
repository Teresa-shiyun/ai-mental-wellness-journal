# AI Mental Wellness Journal

AI Mental Wellness Journal is a private journaling prototype built with Next.js, Prisma and SQLite. Users write daily entries, then the app shows mood trends, emotion breakdowns and short reflective notes.

This is not a medical or therapy product. The generated reflections are only for personal review.

## Why I Built It

I built this as a full-stack practice project. I wanted to combine a CRUD workflow, database modelling, charts and careful AI safety wording in one app, especially because journal content can be sensitive.

## What It Does

- Creates, lists and opens Markdown journal entries.
- Stores entries in SQLite through Prisma.
- Shows mood score trends and emotion summaries.
- Provides deterministic mock analysis when no API key is set.
- Calls the Anthropic API for live reflections when configured.
- Includes basic crisis-signal checks and non-medical disclaimers.
- Documents prompt and architecture notes in `docs/`.

## Tech Stack

- Next.js 14
- React 18
- TypeScript
- Prisma
- SQLite
- Tailwind CSS
- Recharts
- Zod
- Anthropic SDK

## Current Status

Working full-stack prototype. It can run locally with seed data and mock analysis. It has not been designed as a hosted, multi-user or clinical product.

## How to Run

```bash
npm install
npm run db:setup
npm run dev
```

Open <http://localhost:3000>.

Optional `.env.local`:

```bash
DATABASE_URL="file:./dev.db"
ANTHROPIC_API_KEY=
```

Without `ANTHROPIC_API_KEY`, the app uses deterministic mock analysis.

## Screenshot

![AI Mental Wellness Journal dashboard](docs/assets/mental-wellness-home.png)

## Limitations

- Journal data is stored locally in SQLite.
- No authentication, sync or hosted privacy model.
- No client-side encryption yet.
- AI reflections should not be treated as diagnosis, therapy or crisis support.

## Future Improvements

- Add tests for API routes, Prisma queries and prompt output parsing.
- Add optional client-side encryption before storing journal text.
- Add export for monthly personal review reports.
- Improve privacy notes before any hosted deployment.
- Add authentication only if the app becomes multi-user.

## What I Learned

This project made me think more carefully about sensitive user data. Even for a portfolio app, wording, storage choices and fallback behaviour matter when the content is personal.

## 中文简介

AI Mental Wellness Journal 是一个情绪日记和自我反思工具。用户可以记录日记，查看心情趋势和情绪分布；没有 API key 时会使用 mock 分析，配置 Anthropic API 后可以生成实时反思内容。这个项目不是医疗或心理治疗产品。

作者：Shiyun Ni

## License

MIT. See [LICENSE](LICENSE).
