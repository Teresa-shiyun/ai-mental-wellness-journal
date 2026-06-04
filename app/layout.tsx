import type { Metadata } from "next";
import "./globals.css";
import { DisclaimerBanner } from "@/components/DisclaimerBanner";
import { Nav } from "@/components/Nav";

export const metadata: Metadata = {
  title: "AI Mental Wellness Journal",
  description: "A private daily journal with AI-powered emotion analysis and reflective summaries. Not medical advice.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-bg text-text">
        <DisclaimerBanner />
        <Nav />
        <main className="max-w-5xl mx-auto px-6 py-8">{children}</main>
        <footer className="max-w-5xl mx-auto px-6 py-8 text-xs text-muted text-center">
          Built by Shiyun Ni with Next.js, Prisma and Recharts. Reflections are not medical diagnosis.
        </footer>
      </body>
    </html>
  );
}
