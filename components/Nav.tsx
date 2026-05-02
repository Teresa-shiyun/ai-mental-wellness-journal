import Link from "next/link";

export function Nav() {
  return (
    <nav className="border-b border-border bg-panel/40 backdrop-blur sticky top-0 z-10">
      <div className="max-w-5xl mx-auto px-6 py-3 flex items-center justify-between">
        <Link href="/dashboard" className="font-semibold tracking-tight text-text">
          <span className="text-accent">◐</span> Wellness Journal
        </Link>
        <div className="flex gap-1 text-sm">
          <NavLink href="/dashboard" label="Dashboard" />
          <NavLink href="/journal/new" label="New Entry" />
          <NavLink href="/reflect" label="Reflect" />
        </div>
      </div>
    </nav>
  );
}

function NavLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      className="px-3 py-1.5 rounded-lg text-muted hover:text-text hover:bg-border/30 transition"
    >
      {label}
    </Link>
  );
}
