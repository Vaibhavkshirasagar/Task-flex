import React, { useMemo } from "react";
import { Layers, Users } from "lucide-react";
import { DonutChart } from "./DonutChart";

export function AnalyticsDashboard({ projects, tasks, directory, onNavigate }) {
  const employees = directory.filter((m) => m.role === "employee");

  const stageMetrics = useMemo(() => {
    const groups = {};
    tasks.forEach((t) => {
      const st = t.stage || "Engineering";
      if (!groups[st]) groups[st] = { stage: st, total: 0, sumProgress: 0, done: 0, blocked: 0 };
      groups[st].total += 1;
      groups[st].sumProgress += Number(t.progress || 0);
      if (t.status === "done") groups[st].done += 1;
      if (t.status === "blocked") groups[st].blocked += 1;
    });
    return Object.values(groups).map((g) => ({
      ...g,
      pct: g.total ? Math.round(g.sumProgress / g.total) : 0,
    }));
  }, [tasks]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.3rem" }}>
      {/* Stage-by-Stage Round Completion Rings */}
      <div className="glass-card">
        <div style={{ display: "flex", alignItems: "center", gap: "0.55rem", marginBottom: "1rem" }}>
          <Layers size={18} color="var(--accent-secondary)" />
          <h2 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "1.12rem" }}>
            Technical Stage Completion Rings
          </h2>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))", gap: "1rem" }}>
          {stageMetrics.map((st) => (
            <div
              key={st.stage}
              style={{
                padding: "1rem",
                borderRadius: 12,
                background: "var(--bg-elevated)",
                border: "1px solid var(--border-subtle)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: "0.6rem",
                textAlign: "center",
              }}
            >
              <DonutChart
                percentage={st.pct}
                size={96}
                strokeWidth={9}
                label="Done"
                accentStart="#1d4ed8"
                accentEnd="#0f766e"
              />
              <div>
                <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>{st.stage}</div>
                <div style={{ fontSize: "0.74rem", color: "var(--text-secondary)" }}>
                  {st.done}/{st.total} tasks completed
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Project Timeline Roadmap */}
      <div className="glass-card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
          <div>
            <h2 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "1.12rem" }}>
              Project Delivery Roadmap &amp; Deadline Bars
            </h2>
            <span style={{ fontSize: "0.8rem", color: "var(--text-secondary)" }}>
              Start-to-deadline progress across active company projects
            </span>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => onNavigate("calendar")}>
            Open Calendar View
          </button>
        </div>

        <div style={{ display: "grid", gap: "0.85rem" }}>
          {projects.map((p) => (
            <div
              key={p.id}
              style={{
                padding: "0.85rem 1rem",
                borderRadius: 12,
                background: "var(--bg-elevated)",
                border: "1px solid var(--border-subtle)",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.45rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <span className={`pill pill-${p.priority}`}>{p.priority}</span>
                  <strong>{p.title}</strong>
                </div>
                <div className="mono" style={{ fontSize: "0.76rem", color: "var(--text-secondary)" }}>
                  {p.startDate?.slice(0, 10)} → {p.deadline?.slice(0, 10)} ({p.completionPct}%)
                </div>
              </div>
              <div className="progress-track" style={{ height: 10 }}>
                <div className="progress-fill" style={{ width: `${p.completionPct}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Team Capacity Matrix */}
      <div className="glass-card">
        <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.8rem" }}>
          <Users size={18} color="var(--accent-secondary)" />
          <h3 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "1.05rem" }}>
            Team Capacity Matrix
          </h3>
        </div>
        <div style={{ display: "grid", gap: "0.65rem" }}>
          {employees.map((emp) => (
            <div
              key={emp.uid}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "0.75rem",
                padding: "0.65rem 0.8rem",
                borderRadius: 10,
                background: "var(--bg-elevated)",
                border: "1px solid var(--border-subtle)",
              }}
            >
              <div>
                <strong style={{ fontSize: "0.86rem" }}>{emp.displayName}</strong>
                <div style={{ fontSize: "0.74rem", color: "var(--text-secondary)" }}>
                  {emp.team} · {emp.jobTitle}
                </div>
              </div>
              <div style={{ textAlign: "right" }}>
                <div className="mono" style={{ fontSize: "0.78rem", color: "var(--accent-primary)", fontWeight: 600 }}>
                  {emp.stats?.workloadPct ?? 0}% load
                </div>
                <div style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>
                  {emp.stats?.activeTasks || 0} active
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
