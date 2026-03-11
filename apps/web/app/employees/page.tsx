import Link from "next/link";
import { apiFetch } from "../lib";

type Employee = {
  id: string;
  name: string;
  specialty: string;
  personality: string;
  type: string;
};

export default async function EmployeesPage() {
  const employees = await apiFetch<Employee[]>("/employees").catch(() => []);

  return (
    <section>
      <h1 className="font-display text-3xl font-bold">Employee Market</h1>
      <p className="mt-2 text-slate-600">Hire role-specialized AI employees with transparent skills and SOPs.</p>

      <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {employees.map((emp) => (
          <article key={emp.id} className="card p-5">
            <p className="text-xs uppercase tracking-wide text-cyan-700">{emp.type}</p>
            <h2 className="mt-2 font-display text-xl font-semibold">{emp.name}</h2>
            <p className="mt-2 text-sm text-slate-600">{emp.specialty}</p>
            <p className="mt-2 text-xs text-slate-500">{emp.personality}</p>
            <Link href={`/employees/${emp.id}`} className="btn-primary mt-4 w-full">View details</Link>
          </article>
        ))}
      </div>
    </section>
  );
}
