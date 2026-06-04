# AI Mental Wellness Journal / 情绪日记分析工具

## Overview / 项目简介

AI Mental Wellness Journal is a private journaling app built with Next.js, Prisma and SQLite. Users write daily entries, then the app shows mood trends, emotion breakdowns and short reflective notes. It can run with deterministic mock analysis, or call the Anthropic API when a key is configured.

AI Mental Wellness Journal 是一个情绪日记分析项目，使用 Next.js、Prisma 和 SQLite 构建。用户可以记录每日内容，页面会展示心情趋势、情绪维度和简短反思。项目支持无 API key 的 mock 模式，也可以在配置 Anthropic API 后调用真实模型。

This is not a medical or therapy product. The reflections are only for personal review.

这个项目不是医疗或心理治疗产品，生成内容只适合个人复盘参考。

## Why I Built This / 项目背景

I built this as a personal full-stack practice project. I wanted to combine a CRUD workflow, charts, database modelling and careful AI safety wording in one app.

这个项目是我的个人全栈练习。我希望在一个项目里同时练习 CRUD、图表展示、数据库建模，以及更谨慎的 AI 安全文案设计。

## My Contributions / 我的工作

- Built journal creation, listing, detail and dashboard pages with the Next.js App Router.
- Modelled journal entries with Prisma and SQLite.
- Implemented mood trend and emotion visualisations with Recharts.
- Added mock analysis so the project can be tested without an API key.
- Added Anthropic API integration behind a single `lib/claude.ts` wrapper.
- Added crisis-signal checks and clear non-medical disclaimers in the UI and prompts.
- Documented prompt and architecture notes in `docs/`.

- 使用 Next.js App Router 完成日记创建、列表、详情和仪表盘页面。
- 使用 Prisma 和 SQLite 设计并保存日记数据。
- 使用 Recharts 展示心情趋势和情绪维度图表。
- 实现 mock 分析模式，让项目无需 API key 也能体验主要流程。
- 将 Anthropic API 调用集中封装在 `lib/claude.ts`。
- 加入危机信号检测和非医疗用途提示，避免把项目包装成诊断工具。
- 在 `docs/` 中整理 prompt 和架构说明。

## Tech Stack / 技术栈

- Next.js 14
- React 18
- TypeScript
- Prisma
- SQLite
- Tailwind CSS
- Recharts
- Zod
- Anthropic SDK

## Features / 主要功能

- Daily Markdown journal entries.
- Mood score and six-emotion breakdown.
- 30-day mood trend chart.
- 7-day emotion radar / summary views.
- Weekly reflection based on recent entries.
- Seed data for a populated local dashboard.
- Mock mode when `ANTHROPIC_API_KEY` is not set.
- Basic crisis-signal detection with safety resources.

## Results / 项目成果

The app can be run locally with seeded data and mock analysis. With a valid API key, the same UI can request live AI reflections. The main outcome is a working full-stack prototype that connects journaling, persistence, charts and guarded AI output.

项目可以在本地用 seed 数据和 mock 分析运行。配置有效 API key 后，同一套界面可以请求真实模型生成反思内容。当前成果是一个完整的全栈原型，把日记记录、数据持久化、图表和带约束的 AI 输出串在一起。

## How to Run / 如何运行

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

如果不配置 `ANTHROPIC_API_KEY`，项目会使用 mock 分析，方便本地演示和测试。

## Screenshots / Results Preview

TODO: add screenshots for the dashboard, journal editor and weekly reflection page.

## Future Improvements / 后续改进

- Add tests for API routes, Prisma queries and prompt output parsing.
- Add optional client-side encryption before storing journal text.
- Add export for monthly personal review reports.
- Improve privacy notes before any hosted deployment.
- Add authentication only if the app becomes multi-user.

## What I Learned / 我的收获

This project made me think more carefully about sensitive user data. Even for a portfolio app, wording, storage choices and fallback behaviour matter when the content is personal.

这个项目让我更认真地思考敏感数据处理。即使只是作品集项目，只要涉及个人日记，文案边界、存储方式和降级逻辑都需要谨慎设计。

## License / 许可证

MIT. See [LICENSE](LICENSE).
