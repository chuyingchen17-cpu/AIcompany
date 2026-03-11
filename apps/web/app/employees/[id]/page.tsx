import Link from "next/link";
import { apiFetch } from "../../lib";

type EmployeeDetail = {
  id: string;
  name: string;
  specialty: string;
  personality: string;
  sop: string[];
  kpis: string[];
  skillTree: Array<{ id: string; name: string; level: number; unlocked: boolean }>;
};

export default async function EmployeeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const employee = await apiFetch<EmployeeDetail>(`/employees/${id}`);

  return (
    <section className="grid gap-6 md:grid-cols-[2fr_1fr]">
      <div className="card p-6">
        <h1 className="font-display text-3xl font-bold">{employee.name}</h1>
        <p className="mt-2 text-slate-600">{employee.specialty}</p>
        <p className="mt-1 text-sm text-slate-500">{employee.personality}</p>

        <h2 className="mt-6 font-display text-xl font-semibold">Standard SOP</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
          {employee.sop.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ul>

        <h2 className="mt-6 font-display text-xl font-semibold">KPI Targets</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700">
          {employee.kpis.map((kpi) => (
            <li key={kpi}>{kpi}</li>
          ))}
        </ul>
      </div>

      <aside className="card p-6">
        <h3 className="font-display text-lg font-semibold">Skill Tree</h3>
        <div className="mt-3 space-y-2">
          {employee.skillTree.map((skill) => (
            <div key={skill.id} className="rounded-lg border border-slate-200 p-3 text-sm">
              <p className="font-semibold">{skill.name}</p>
              <p className="text-slate-600">Level {skill.level}</p>
              <p className={skill.unlocked ? "text-emerald-600" : "text-amber-600"}>
                {skill.unlocked ? "Unlocked" : "Upgrade required"}
              </p>
            </div>
          ))}
        </div>
        <Link href="/company" className="btn-primary mt-5 w-full">Hire this employee</Link>
      </aside>
    </section>
  );
}
