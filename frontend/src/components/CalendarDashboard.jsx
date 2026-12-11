import React, { useMemo, useState } from "react";
import { Calendar as CalIcon, ChevronLeft, ChevronRight } from "lucide-react";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function toDateKey(iso) {
  if (!iso) return "";
  return iso.slice(0, 10);
}

export function CalendarDashboard({ projects, tasks, meetings }) {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedKey, setSelectedKey] = useState(today.toISOString().slice(0, 10));

  const eventsByDay = useMemo(() => {
    const map = {};
    const push = (key, ev) => {
      if (!key) return;
      if (!map[key]) map[key] = [];
      map[key].push(ev);
    };

    projects.forEach((p) => {
      push(toDateKey(p.deadline), {
        id: `p_${p.id}`,
        kind: "project",
        title: `Project Due: ${p.title}`,
        meta: `${p.completionPct}% complete`,
        priority: p.priority,
        projectId: p.id,
      });
    });

    tasks.forEach((t) => {
      push(toDateKey(t.dueDate), {
        id: `t_${t.id}`,
        kind: "task",
        title: t.title,
        meta: `${t.assigneeName} · ${t.progress}%`,
        status: t.status,
        alert: t.isDeadlineAlert,
        projectId: t.projectId,
      });
    });

    meetings.forEach((m) => {
      push(toDateKey(m.scheduledAt), {
        id: `m_${m.id}`,
        kind: m.isUrgentHallCall ? "urgent_meeting" : "meeting",
        title: m.title,
        meta: `${m.location} · ${m.scheduledAt?.slice(11, 16) || ""}`,
      });
    });

    return map;
  }, [projects, tasks, meetings]);

  const calendarDays = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1);
    const startOffset = firstDay.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells = [];

    for (let i = 0; i < startOffset; i++) {
      cells.push(null);
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const mm = String(viewMonth + 1).padStart(2, "0");
      const dd = String(d).padStart(2, "0");
      cells.push(`${viewYear}-${mm}-${dd}`);
    }
    return cells;
  }, [viewYear, viewMonth]);

  const monthLabel = new Intl.DateTimeFormat("en-US", { month: "long", year: "numeric" }).format(
    new Date(viewYear, viewMonth, 1)
  );

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const goToday = () => {
    const now = new Date();
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedKey(now.toISOString().slice(0, 10));
  };

  const todayKey = today.toISOString().slice(0, 10);

  return (
    <div className="glass-card glow-border">
      {/* Monthly Calendar Grid */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem", flexWrap: "wrap", gap: "0.75rem" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
            <CalIcon size={20} color="var(--accent-primary)" />
            <h2 style={{ margin: 0, fontFamily: "var(--font-display)", fontSize: "1.2rem" }}>
              {monthLabel}
            </h2>
          </div>

          <div style={{ display: "flex", gap: "0.45rem" }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={prevMonth} aria-label="Previous month">
              <ChevronLeft size={15} />
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={goToday}>
              Today
            </button>
            <button type="button" className="btn btn-ghost btn-sm" onClick={nextMonth} aria-label="Next month">
              <ChevronRight size={15} />
            </button>
          </div>
        </div>

        <div className="calendar-weekdays">
          {WEEKDAYS.map((w) => (
            <div key={w} className="calendar-weekday">{w}</div>
          ))}
        </div>

        <div className="calendar-grid">
          {calendarDays.map((dateKey, idx) => {
            if (!dateKey) {
              return <div key={`empty-${idx}`} className="calendar-cell empty" />;
            }
            const dayNum = Number(dateKey.slice(8, 10));
            const dayEvents = eventsByDay[dateKey] || [];
            const isSelected = dateKey === selectedKey;
            const isToday = dateKey === todayKey;

            return (
              <button
                key={dateKey}
                type="button"
                className={`calendar-cell ${isSelected ? "selected" : ""} ${isToday ? "today" : ""}`}
                onClick={() => setSelectedKey(dateKey)}
              >
                <div className="calendar-day-num">{dayNum}</div>
                <div className="calendar-events-mini">
                  {dayEvents.slice(0, 3).map((ev) => (
                    <span
                      key={ev.id}
                      className={`cal-pill cal-${ev.kind}${ev.alert ? " cal-alert" : ""}`}
                      title={ev.title}
                    >
                      {ev.title}
                    </span>
                  ))}
                  {dayEvents.length > 3 && (
                    <span className="cal-more">+{dayEvents.length - 3} more</span>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", marginTop: "0.9rem", fontSize: "0.75rem", color: "var(--text-secondary)" }}>
          <span><span className="cal-dot" style={{ background: "var(--accent-secondary)" }} /> Project Deadline</span>
          <span><span className="cal-dot" style={{ background: "var(--accent-primary)" }} /> Task Due</span>
          <span><span className="cal-dot" style={{ background: "var(--accent-amber)" }} /> 2-Day Urgent Alert</span>
          <span><span className="cal-dot" style={{ background: "var(--accent-emerald)" }} /> Meeting</span>
          <span><span className="cal-dot" style={{ background: "var(--accent-rose)" }} /> 10-Min Hall Call</span>
        </div>
    </div>
  );
}
