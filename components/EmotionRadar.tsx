"use client";

import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from "recharts";
import { EMOTIONS, type Emotion } from "@/lib/utils";

export function EmotionRadar({ averages }: { averages: Record<Emotion, number> }) {
  const data = EMOTIONS.map((e) => ({
    emotion: e.charAt(0).toUpperCase() + e.slice(1),
    value: +(averages[e] ?? 0).toFixed(2),
  }));
  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={data}>
          <PolarGrid stroke="#1f2a4a" />
          <PolarAngleAxis dataKey="emotion" stroke="#7c89b8" fontSize={11} />
          <PolarRadiusAxis domain={[0, 1]} stroke="#3b4670" tick={false} />
          <Radar dataKey="value" stroke="#7dd3fc" fill="#7dd3fc" fillOpacity={0.35} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}
