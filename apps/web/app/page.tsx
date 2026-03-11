import Link from "next/link";

export default function HomePage() {
  return (
    <section className="grid gap-6 md:grid-cols-2">
      <div className="card p-8">
        <p className="mb-3 text-xs uppercase tracking-wider text-cyan-700">Invite-only beta</p>
        <h1 className="font-display text-4xl font-bold leading-tight">
          Build your own AI company by hiring digital employees.
        </h1>
        <p className="mt-4 text-slate-600">
          Start with marketing growth specialists. Subscribe, hire, assign goals, and track execution traces.
        </p>
        <div className="mt-6 flex gap-3">
          <Link href="/employees" className="btn-primary">Browse employees</Link>
          <Link href="/tasks" className="btn-secondary">Run first task</Link>
        </div>
      </div>
      <div className="card p-8">
        <h2 className="font-display text-2xl font-semibold">MVP Scope</h2>
        <ul className="mt-4 space-y-2 text-sm text-slate-700">
          <li>Invite onboarding</li>
          <li>3 marketing-focused digital employees</li>
          <li>Company hire roster</li>
          <li>Task execution with approval checkpoint</li>
          <li>Trial + Pro subscription checkout</li>
        </ul>
      </div>
    </section>
  );
}
