"use client";

import { useState } from "react";
import { Checkbox } from "./shared";

function uid() {
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function TasksView({ tasks, progress, filter, onToggle, onAdd, onDelete }) {
  const [input, setInput] = useState("");
  const [type, setType] = useState("daily");
  const [assign, setAssign] = useState("both");

  const handleAdd = () => {
    if (!input.trim()) return;
    onAdd({ id: uid(), title: input.trim(), type, assign, createdAt: Date.now() });
    setInput("");
  };

  const handleKey = (e) => {
    if (e.key === "Enter") handleAdd();
  };

  const visibleTasks = tasks.filter((task) => {
    if (filter === "lovey")  return task.assign === "lovey"  || task.assign === "both";
    if (filter === "tushar") return task.assign === "tushar" || task.assign === "both";
    return true;
  });

  const daily    = visibleTasks.filter((t) => t.type === "daily");
  const longterm = visibleTasks.filter((t) => t.type === "longterm");

  const TypeBtn = ({ val, label }) => (
    <button
      className={`sel-btn ${type === val ? `sel-active-${val}` : ""}`}
      onClick={() => setType(val)}
    >
      {label}
    </button>
  );

  const AssignBtn = ({ val, label }) => (
    <button
      className={`sel-btn ${assign === val ? `sel-active-${val}` : ""}`}
      onClick={() => setAssign(val)}
    >
      {label}
    </button>
  );

  function TaskCard({ task }) {
    const doneL = !!progress[task.id]?.l;
    const doneT = !!progress[task.id]?.t;
    const allDone =
      (task.assign === "both"   && doneL && doneT) ||
      (task.assign === "lovey"  && doneL) ||
      (task.assign === "tushar" && doneT);

    return (
      <div className={`task-card ${allDone ? "done-both" : ""}`}>
        <span className={`task-txt ${allDone ? "crossed" : ""}`}>{task.title}</span>
        <span className={`task-assign-badge badge-${task.assign}`}>
          {task.assign === "both"   ? "👥 Both"      :
           task.assign === "lovey"  ? "🌸 Lovey"     :
                                      "⚡ Tushar"}
        </span>
        <div className="cb-pair">
          {(task.assign === "both" || task.assign === "lovey") && (
            <Checkbox id={task.id} person="l" checked={doneL} onToggle={onToggle} filter={filter} />
          )}
          {(task.assign === "both" || task.assign === "tushar") && (
            <Checkbox id={task.id} person="t" checked={doneT} onToggle={onToggle} filter={filter} />
          )}
        </div>
        <button className="del-btn" onClick={() => onDelete(task.id)} title="Delete">
          ✕
        </button>
      </div>
    );
  }

  return (
    <div className="tasks-wrap fade-in">
      {/* Add form */}
      <div className="task-add-box">
        <div className="add-title">+ NEW TASK</div>
        <div className="add-row">
          <input
            className="task-input"
            placeholder="What needs to be done?"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKey}
          />
          <button className="add-btn" onClick={handleAdd}>ADD</button>
        </div>
        <div className="add-opts">
          <TypeBtn val="daily"    label="📅 Daily" />
          <TypeBtn val="longterm" label="🎯 Long-term" />
          <span style={{ width: 1, background: "#1a2a45", alignSelf: "stretch" }} />
          <AssignBtn val="both"   label="👥 Both" />
          <AssignBtn val="lovey"  label="🌸 Lovey" />
          <AssignBtn val="tushar" label="⚡ Tushar" />
        </div>
      </div>

      {/* Daily */}
      {daily.length > 0 && (
        <div className="task-section">
          <div className="task-sec-label daily">📅 DAILY TASKS</div>
          <div className="task-list">
            {daily.map((t) => <TaskCard key={t.id} task={t} />)}
          </div>
        </div>
      )}

      {/* Long-term */}
      {longterm.length > 0 && (
        <div className="task-section">
          <div className="task-sec-label longterm">🎯 LONG-TERM GOALS</div>
          <div className="task-list">
            {longterm.map((t) => <TaskCard key={t.id} task={t} />)}
          </div>
        </div>
      )}

      {visibleTasks.length === 0 && (
        <div className="empty">
          <div style={{ fontSize: 32, marginBottom: 8 }}>📋</div>
          <div>No tasks yet. Add one above!</div>
        </div>
      )}
    </div>
  );
}
