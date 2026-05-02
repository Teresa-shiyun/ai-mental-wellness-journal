import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { safeParseEmotions } from "@/lib/utils";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const days = Math.min(365, Math.max(1, Number(searchParams.get("days") ?? 30)));
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const entries = await prisma.entry.findMany({
    where: { date: { gte: since } },
    orderBy: { date: "asc" },
  });
  const points = entries.map((e) => ({
    id: e.id,
    date: e.date.toISOString().slice(0, 10),
    moodScore: e.moodScore,
    dominantEmotion: e.dominantEmotion,
    emotions: safeParseEmotions(e.emotions),
    snippet: e.content.slice(0, 120),
  }));
  return NextResponse.json({ points });
}
