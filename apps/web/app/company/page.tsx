"use client";

import { useState } from "react";
import { API_BASE_URL } from "../lib";

type Employee = { id: string; name: string; specialty: string };

export default function CompanyPage() {
  const [ownerUserId, setOwnerUserId] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [companyId, setCompanyId] = useState("");
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");
  const [result, setResult] = useState<string>("");

  async function loadEmployees() {
    const res = await fetch(`${API_BASE_URL}/employees`);
    const data = (await res.json()) as Employee[];
    setEmployees(data);
    if (data.length > 0) {
      setSelectedEmployeeId(data[0].id);
    }
  }

  async function createCompany() {
    setResult("");
    const res = await fetch(`${API_BASE_URL}/companies`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: companyName, ownerUserId })
    });
    const data = await res.json();
    if (res.ok) {
      setCompanyId(data.id);
      setResult(`Company created: ${data.id}`);
      await loadEmployees();
      return;
    }
    setResult(`Create failed: ${JSON.stringify(data)}`);
  }

  async function hire() {
    if (!companyId || !selectedEmployeeId) return;
    const res = await fetch(`${API_BASE_URL}/companies/${companyId}/hire`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ employeeId: selectedEmployeeId })
    });
    const data = await res.json();
    if (res.ok) {
      setResult(`Hire success: ${data.employeeId}`);
      return;
    }
    setResult(`Hire failed: ${JSON.stringify(data)}`);
  }

  return (
    <section className="grid gap-6 md:grid-cols-2">
      <div className="card p-6">
        <h1 className="font-display text-2xl font-bold">Create Company</h1>
        <p className="mt-2 text-sm text-slate-600">For demo, create a user via invite API first and paste user ID here.</p>

        <div className="mt-4 space-y-3">
          <input
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
            placeholder="Owner user ID"
            value={ownerUserId}
            onChange={(e) => setOwnerUserId(e.target.value)}
          />
          <input
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
            placeholder="Company name"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
          />
          <button className="btn-primary w-full" onClick={createCompany}>Create company</button>
        </div>

        <p className="mt-3 text-xs text-slate-500">Current company ID: {companyId || "-"}</p>
      </div>

      <div className="card p-6">
        <h2 className="font-display text-2xl font-bold">Hire Employee</h2>
        <p className="mt-2 text-sm text-slate-600">Company must be created first.</p>

        <div className="mt-4 space-y-3">
          <button className="btn-secondary w-full" onClick={loadEmployees}>Load employee market</button>
          <select
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
            value={selectedEmployeeId}
            onChange={(e) => setSelectedEmployeeId(e.target.value)}
          >
            {employees.map((emp) => (
              <option key={emp.id} value={emp.id}>{emp.name} - {emp.specialty}</option>
            ))}
          </select>
          <button className="btn-primary w-full" onClick={hire}>Hire selected employee</button>
        </div>

        <p className="mt-4 text-sm text-slate-700">{result}</p>
      </div>
    </section>
  );
}
