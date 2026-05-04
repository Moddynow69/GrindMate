"use client";

import { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import {
  subscribeProgress,
  subscribeTasks,
  toggleProgress,
  saveTasks,
} from "@/lib/firestore";

// Lazy-load tab views (avoids SSR issues with Firestore)
const DSAView    = dynamic(() => import("./DSAView"),    { ssr: false });
const CSView     = dynamic(() => import("./CSView"),     { ssr: false });
const TasksView  = dynamic(() => import("./TasksView"),  { ssr: false });

// ── Firebase config check ─────────────────────────────────────────────────────
function isMissingConfig() {
  return !process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ||
         process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID === "your_project_id_here";
}

// ── Sync status indicator ─────────────────────────────────────────────────────
function SyncDot({ status }) {
  const label = { syncing: "SAVING…", synced: "SYNCED", error: "ERROR" }[status];
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
      <div className={`sync-dot ${status}`} />
      <span className="sync-label">{label}</span>
    </div>
  );
}

// ── Main app ──────────────────────────────────────────────────────────────────
export default function GrindMate() {
  const [tab,      setTab]      = useState("dsa");
  const [filter,   setFilter]   = useState("all");
  const [progress, setProgress] = useState({});
  const [tasks,    setTasks]    = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [syncStatus, setSyncStatus] = useState("synced"); // 'syncing' | 'synced' | 'error'
  const [configMissing, setConfigMissing] = useState(false);

  // Check Firebase config on mount
  useEffect(() => {
    if (isMissingConfig()) {
      setConfigMissing(true);
      setLoading(false);
      return;
    }

    // Subscribe to real-time Firestore updates
    let unsub1, unsub2;
    try {
      unsub1 = subscribeProgress((data) => {
        setProgress(data);
        setLoading(false);
      });
      unsub2 = subscribeTasks((data) => {
        setTasks(data);
      });
    } catch (err) {
      console.error("Firestore subscription error:", err);
      setLoading(false);
      setSyncStatus("error");
    }

    return () => {
      unsub1?.();
      unsub2?.();
    };
  }, []);

  // ── Toggle a problem/task checkbox ─────────────────────────────────────────
  const handleToggle = useCallback(async (id, person, currentChecked) => {
    // Optimistic update
    setProgress((prev) => ({
      ...prev,
      [id]: { ...(prev[id] || {}), [person]: !currentChecked },
    }));
    setSyncStatus("syncing");
    try {
      await toggleProgress(id, person, currentChecked);
      setSyncStatus("synced");
    } catch (err) {
      console.error("Toggle failed:", err);
      setSyncStatus("error");
      // Revert optimistic update
      setProgress((prev) => ({
        ...prev,
        [id]: { ...(prev[id] || {}), [person]: currentChecked },
      }));
    }
  }, []);

  // ── Add task ────────────────────────────────────────────────────────────────
  const handleAddTask = useCallback(async (task) => {
    const nextTasks = [...tasks, task];
    setTasks(nextTasks);          // optimistic
    setSyncStatus("syncing");
    try {
      await saveTasks(nextTasks);
      setSyncStatus("synced");
    } catch (err) {
      console.error("Add task failed:", err);
      setSyncStatus("error");
      setTasks(tasks);            // revert
    }
  }, [tasks]);

  // ── Delete task ─────────────────────────────────────────────────────────────
  const handleDeleteTask = useCallback(async (id) => {
    const nextTasks = tasks.filter((t) => t.id !== id);
    setTasks(nextTasks);          // optimistic
    setSyncStatus("syncing");
    try {
      await saveTasks(nextTasks);
      // Also clear any progress for this task
      await toggleProgress(id, "l", true);
      await toggleProgress(id, "t", true);
      setSyncStatus("synced");
    } catch (err) {
      console.error("Delete task failed:", err);
      setSyncStatus("error");
      setTasks(tasks);            // revert
    }
  }, [tasks]);

  // ── Loading screen ──────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-logo">GRINDMATE</div>
        <div className="loading-bar"><div className="loading-fill" /></div>
        <div className="loading-sub">CONNECTING TO FIRESTORE…</div>
      </div>
    );
  }

  const TABS = [
    { id: "tasks", label: "📋  TASKS" },
    { id: "dsa",   label: "⚡  DSA" },
    { id: "cs",    label: "💻  CS FUNDAMENTALS" },
  ];

  const FILTERS = [
    { id: "all",    label: "👥  BOTH",   cls: "active-all" },
    { id: "lovey",  label: "🌸  LOVEY",  cls: "active-lovey" },
    { id: "tushar", label: "⚡  TUSHAR", cls: "active-tushar" },
  ];

  return (
    <div className="app-shell">
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <header className="header">
        <div className="logo-area">
          <span className="logo">GRINDMATE</span>
          <span className="logo-tag">TRACK · GRIND · CONQUER</span>
          {!configMissing && <SyncDot status={syncStatus} />}
        </div>
        <div className="person-filters">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              className={`pfbtn ${filter === f.id ? f.cls : ""}`}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </header>

      {/* ── Tabs ───────────────────────────────────────────────────────────── */}
      <nav className="tabs">
        {TABS.map((t) => (
          <button
            key={t.id}
            className={`tabbt ${tab === t.id ? "active" : ""}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </nav>

      {/* ── Firebase config warning ─────────────────────────────────────────── */}
      {configMissing && (
        <div className="firebase-warning">
          <strong>⚠ Firebase not configured.</strong> To enable cloud sync, copy{" "}
          <code>.env.local.example</code> → <code>.env.local</code> and fill in your Firebase
          project credentials from the{" "}
          <a href="https://console.firebase.google.com" target="_blank" rel="noreferrer"
             style={{ color: "inherit" }}>
            Firebase Console
          </a>
          .{" "}
          <br />
          Steps: <strong>1)</strong> Create a Firebase project →{" "}
          <strong>2)</strong> Add a Web App →{" "}
          <strong>3)</strong> Enable Firestore Database (production mode) →{" "}
          <strong>4)</strong> Paste credentials into <code>.env.local</code> →{" "}
          <strong>5)</strong> Restart <code>next dev</code>.
        </div>
      )}

      {/* ── Tab content ────────────────────────────────────────────────────── */}
      <div className="main">
        {tab === "tasks" && (
          <TasksView
            tasks={tasks}
            progress={progress}
            filter={filter}
            onToggle={handleToggle}
            onAdd={handleAddTask}
            onDelete={handleDeleteTask}
          />
        )}
        {tab === "dsa" && (
          <DSAView
            progress={progress}
            filter={filter}
            onToggle={handleToggle}
          />
        )}
        {tab === "cs" && (
          <CSView
            progress={progress}
            filter={filter}
            onToggle={handleToggle}
          />
        )}
      </div>
    </div>
  );
}
