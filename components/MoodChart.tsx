"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

type Point = { date: string; moodScore: number | null; snippet?: string };

export function MoodChart({ data }: { data: Point[] }) {
  if (data.length === 0) {
    return (
      <div className="text-muted text-sm py-12 text-center border border-dashed border-border rounded-lg">
        No data yet. Write your first entry to see the trend take shape.
      </div>
    );
  }
  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 12, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1f2a4a" />
          <XAxis dataKey="date" stroke="#7c89b8" fontSize={11} tickFormatter={(v) => v.slice(5)} />
          <YAxis domain={[-5, 5]} stroke="#7c89b8" fontSize={11} />
          <ReferenceLine y={0} stroke="#3b4670" strokeDasharray="2 2" />
          <Tooltip
            contentStyle={{ background: "#121a33", border: "1px solid #1f2a4a", borderRadius: 8 }}
            labelStyle={{ color: "#7dd3fc" }}
            formatter={(value: number) => [value, "mood"]}
          />
          <Line
            type="monotone"
            dataKey="moodScore"
            stroke="#7dd3fc"
            strokeWidth={2}
            dot={{ r: 3, fill: "#7dd3fc" }}
            activeDot={{ r: 5 }}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
