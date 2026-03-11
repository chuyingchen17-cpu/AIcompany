"use client";

import { useState } from "react";
import { API_BASE_URL } from "../lib";

export default function TasksPage() {
  const [companyId, setCompanyId] = useState("");
  const [employeeId, setEmployeeId] = useState("");
  const [goal, setGoal] = useState("Plan and publish 5 posts for next week");
  const [taskId, setTaskId] = useState("");
  const [output, setOutput] = useState<string>("");

  async function createTask() {
    setOutput("");
    const res = await fetch(`${API_BASE_URL}/tasks`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        companyId,
        employeeId,
        goal,
        input: {
          channels: ["X", "LinkedIn"],
          targetAudience: "B2B SaaS founders"
        }
      })
    });

    const data = await res.json();
    if (!res.ok) {
      setOutput(`Create failed: ${JSON.stringify(data)}`);
      return;
    }

    setTaskId(data.id);
    setOutput(JSON.stringify(data, null, 2));
  }

  async function refreshTask() {
    if (!taskId) return;
    const res = await fetch(`${API_BASE_URL}/tasks/${taskId}`);
    const data = await res.json();
    setOutput(JSON.stringify(data, null, 2));
  }

  async function approveTask() {
    if (!taskId) return;
    const res = await fetch(`${API_BASE_URL}/tasks/${taskId}/approve`, { method: "POST" });
    const data = await res.json();
    setOutput(JSON.stringify(data, null, 2));
  }

  return (
    <section className="grid gap-6 md:grid-cols-2">
      <div className="card p-6">
        <h1 className="font-display text-2xl font-bold">Task Runner</h1>
        <p className="mt-2 text-sm text-slate-600">Submit a task to hired employee and inspect execution traces.</p>

        <div className="mt-4 space-y-3">
          <input
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
            placeholder="Company ID"
            value={companyId}
            onChange={(e) => setCompanyId(e.target.value)}
          />
          <input
            className="w-full rounded-lg border border-slate-300 px-3 py-2"
            placeholder="Employee ID"
            value={employeeId}
            onChange={(e) => setEmployeeId(e.target.value)}
          />
          <textarea
            className="h-28 w-full rounded-lg border border-slate-300 px-3 py-2"
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
          />
          <button className="btn-primary w-full" onClick={createTask}>Create task</button>
          <div className="grid grid-cols-2 gap-3">
            <button className="btn-secondary" onClick={refreshTask}>Refresh task</button>
            <button className="btn-secondary" onClick={approveTask}>Approve task</button>
          </div>
        </div>

        <p className="mt-3 text-xs text-slate-500">Current task ID: {taskId || "-"}</p>
      </div>

      <pre className="card overflow-auto p-6 text-xs text-slate-800">{output || "Task output will appear here."}</pre>
    </section>
  );
}
