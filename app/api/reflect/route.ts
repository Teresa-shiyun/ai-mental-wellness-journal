import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { weeklyReflection } from "@/lib/claude";
import { startOfWeek } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET() {
  const reflections = await prisma.weeklyReflection.findMany({
    orderBy: { weekStart: "desc" },
  });
  return NextResponse.json({ reflections });
}

export async function POST(_req: NextRequest) {
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const entries = await prisma.entry.findMany({
    where: { date: { gte: since } },
    orderBy: { date: "asc" },
  });
  const result = await weeklyReflection(
    entries.map((e) => ({ date: e.date, content: e.content, moodScore: e.moodScore }))
  );
  const weekStart = startOfWeek(new Date());
  const reflection = await prisma.weeklyReflection.upsert({
    where: { weekStart },
    create: {
      weekStart,
      summary: result.summary,
      themes: JSON.stringify(result.themes),
      question: result.question,
    },
    update: {
      summary: result.summary,
      themes: JSON.stringify(result.themes),
      question: result.question,
    },
  });
  return NextResponse.json({ reflection });
}
