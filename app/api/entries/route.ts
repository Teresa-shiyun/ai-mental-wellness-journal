import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { analyzeEntry } from "@/lib/claude";
import { detectCrisisSignal } from "@/lib/crisis";
import { startOfDay } from "@/lib/utils";

export const dynamic = "force-dynamic";

const CreateSchema = z.object({
  date: z.string().optional(),
  content: z.string().min(20, "Entry must be at least 20 characters"),
  quickMood: z.number().int().min(1).max(5),
});

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const range = searchParams.get("range");
  const where = range === "30d"
    ? { date: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } }
    : {};
  const entries = await prisma.entry.findMany({
    where,
    orderBy: { date: "desc" },
  });
  return NextResponse.json({ entries });
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const parsed = CreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }
  const { content, quickMood } = parsed.data;
  const date = startOfDay(parsed.data.date ?? new Date());

  const crisisHit = detectCrisisSignal(content);
  const analysis = await analyzeEntry(content);
  const alertLevel = crisisHit || analysis.alertLevel === "high" ? "high" : "none";

  const entry = await prisma.entry.upsert({
    where: { date },
    create: {
      date,
      content,
      quickMood,
      moodScore: analysis.moodScore,
      dominantEmotion: analysis.dominantEmotion,
      emotions: JSON.stringify(analysis.emotions),
      aiNote: analysis.aiNote,
      reflection: analysis.reflection,
      alertLevel,
    },
    update: {
      content,
      quickMood,
      moodScore: analysis.moodScore,
      dominantEmotion: analysis.dominantEmotion,
      emotions: JSON.stringify(analysis.emotions),
      aiNote: analysis.aiNote,
      reflection: analysis.reflection,
      alertLevel,
    },
  });
  return NextResponse.json({ entry });
}
