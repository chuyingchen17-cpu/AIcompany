import Link from "next/link";

export function Navbar() {
  return (
    <header className="border-b border-slate-200 bg-white/70 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <div>
          <p className="font-display text-xl font-bold text-brand-ink">AI Workforce Studio</p>
          <p className="text-xs text-slate-500">Hire digital employees for your one-person company</p>
        </div>
        <nav className="flex items-center gap-4 text-sm text-slate-600">
          <Link href="/employees" className="hover:text-brand-ink">Employees</Link>
          <Link href="/company" className="hover:text-brand-ink">Company</Link>
          <Link href="/tasks" className="hover:text-brand-ink">Tasks</Link>
        </nav>
      </div>
    </header>
  );
}
