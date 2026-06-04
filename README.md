# AI Mental Wellness Journal / 情绪日记分析工具

## Overview / 项目简介

AI Mental Wellness Journal is a private journaling prototype built with Next.js, Prisma and SQLite. Users write daily entries, then the app shows mood trends, emotion breakdowns and short reflective notes.

AI Mental Wellness Journal 是一个情绪日记和自我反思工具。用户可以写每日记录，应用会展示心情趋势、情绪分布和简短反思内容。它使用 Next.js、Prisma 和 SQLite 构建。

This is not a medical or therapy product. The generated reflections are only for personal review.

这个项目不是医疗或心理治疗产品，生成内容只适合个人复盘参考。

## Why I Built It / 项目背景

I built this as a full-stack practice project. I wanted to combine a CRUD workflow, database modelling, charts and careful AI safety wording in one app, especially because journal content can be sensitive.

我做这个项目是为了练习一个相对完整的全栈流程，包括 CRUD、数据库建模、图表展示，以及更谨慎的 AI 安全文案。日记内容比较敏感，所以项目里也特别强调隐私和边界说明。

## Features / 功能

- Create, list and open Markdown journal entries.
- Store entries in SQLite through Prisma.
- Show mood score trends and emotion summaries.
- Use deterministic mock analysis when no API key is set.
- Call the Anthropic API for live reflections when configured.
- Include basic crisis-signal checks and non-medical disclaimers.
- Keep prompt and architecture notes in `docs/`.

- 创建、查看和管理 Markdown 日记。
- 通过 Prisma 把日记保存到 SQLite。
- 展示心情分数趋势和情绪维度概览。
- 没有 API key 时使用确定性的 mock 分析。
- 配置 Anthropic API 后可以生成实时反思内容。
- 包含基础危机信号检查和非医疗用途提示。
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

## Current Status / 当前状态

Working full-stack prototype. It can run locally with seed data and mock analysis. It has not been designed as a hosted, multi-user or clinical product.

当前是可运行的全栈原型，可以使用 seed 数据和 mock 分析在本地运行。它不是线上多用户产品，也不是临床、诊断或治疗工具。

## How to Run / 本地运行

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

如果没有配置 `ANTHROPIC_API_KEY`，项目仍然可以运行，并会使用 mock 分析结果，方便本地演示和测试。

## Screenshots / 项目截图

![AI Mental Wellness Journal dashboard](docs/assets/mental-wellness-home.png)

## Privacy Notes / 隐私说明

- Journal content is personal and should be handled carefully.
- The current prototype stores data locally in SQLite.
- Public README screenshots should use demo or seed data only.
- AI output should not be treated as diagnosis, therapy or crisis support.

- 日记内容属于敏感个人信息，使用和展示时需要谨慎。
- 当前原型使用本地 SQLite 保存数据。
- README 和公开截图只应使用 demo 或 seed 数据。
- AI 输出不能当作诊断、治疗或危机干预建议。

## Limitations / 当前限制

- No authentication, sync or hosted privacy model.
- No client-side encryption yet.
- No formal clinical validation.
- Tests for API routes and Prisma queries are still missing.

- 暂时没有登录、同步或线上隐私模型。
- 还没有客户端加密。
- 没有医学或心理健康领域的正式验证。
- API 路由和 Prisma 查询还需要补充测试。

## Roadmap / 后续计划

- Add tests for API routes, Prisma queries and prompt output parsing.
- Add optional client-side encryption before storing journal text.
- Add export for monthly personal review reports.
- Improve privacy notes before any hosted deployment.
- Add authentication only if the app becomes multi-user.

- 为 API 路由、Prisma 查询和 prompt 输出解析补充测试。
- 在保存日记文本前增加可选客户端加密。
- 增加月度个人复盘报告导出。
- 如果未来部署，需要先完善隐私说明。
- 只有在变成多用户应用时再考虑登录功能。

## What I Learned / 我的收获

This project made me think more carefully about sensitive user data. Even for a portfolio app, wording, storage choices and fallback behaviour matter when the content is personal.

这个项目让我更认真地思考敏感数据处理。即使只是作品集项目，只要涉及个人日记，文案边界、存储方式和降级逻辑都需要谨慎设计。

## License / 许可证

MIT. See [LICENSE](LICENSE).
