"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function WeeklyReflectButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function generate() {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/reflect", { method: "POST" });
      if (!res.ok) throw new Error("Failed to generate reflection");
      router.refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <button
        onClick={generate}
        disabled={loading}
        className="px-5 py-2.5 rounded-lg bg-accent text-bg font-medium disabled:opacity-50 hover:opacity-90 transition"
      >
        {loading ? "Reflecting…" : "Generate Weekly Reflection"}
      </button>
      {error && <div className="text-bad text-sm mt-2">{error}</div>}
    </div>
  );
}
