"use client";

import { useState, useMemo } from "react";
import { CS_DATA } from "@/data/cs";
import { Checkbox, MiniProgressBars, OverviewCard, calcStats } from "./shared";

export default function CSView({ progress, filter, onToggle }) {
  const [expanded, setExpanded] = useState({});
  const toggle = (id) => setExpanded((p) => ({ ...p, [id]: !p[id] }));

  const allTopics = useMemo(() => CS_DATA.flatMap((c) => c.topics), []);
  const overall = calcStats(allTopics, progress);

  return (
    <div className="fade-in">
      {/* Overview */}
      <div className="overview">
        <OverviewCard label="TOTAL TOPICS" value={allTopics.length} />
        {(filter === "all" || filter === "lovey") && (
          <OverviewCard
            label="🌸 LOVEY"
            value={`${overall.l}/${allTopics.length}`}
            pct={overall.lPct}
            color="var(--lovey)"
          />
        )}
        {(filter === "all" || filter === "tushar") && (
          <OverviewCard
            label="⚡ TUSHAR"
            value={`${overall.t}/${allTopics.length}`}
            pct={overall.tPct}
            color="var(--tushar)"
          />
        )}
      </div>

      {/* Category sections */}
      <div className="topics-grid">
        {CS_DATA.map((cat) => {
          const stats = calcStats(cat.topics, progress);
          const isOpen = expanded[cat.id];
          return (
            <div className="topic-block" key={cat.id}>
              <div className="topic-header" onClick={() => toggle(cat.id)}>
                <span style={{ fontSize: 14 }}>{cat.icon}</span>
                <span className="topic-name">{cat.category}</span>
                <div className="topic-stats">
                  {(filter === "all" || filter === "lovey") && (
                    <span className="stat-pill stat-lovey">{stats.l}/{stats.all}</span>
                  )}
                  {(filter === "all" || filter === "tushar") && (
                    <span className="stat-pill stat-tushar">{stats.t}/{stats.all}</span>
                  )}
                  <MiniProgressBars lPct={stats.lPct} tPct={stats.tPct} />
                </div>
                <span className={`chevron ${isOpen ? "open" : ""}`}>▼</span>
              </div>

              {isOpen && (
                <div className="problems-list">
                  {cat.topics.map((topic, idx) => {
                    const doneL = !!progress[topic.id]?.l;
                    const doneT = !!progress[topic.id]?.t;
                    const doneCls = doneL && doneT ? "done-both" : doneL ? "done-l" : doneT ? "done-t" : "";
                    return (
                      <div className="problem-row" key={topic.id}>
                        <span className="prob-idx">{String(idx + 1).padStart(2, "0")}</span>
                        <span className={`prob-title ${doneCls}`}>{topic.title}</span>
                        <div className="cb-pair" style={{ marginLeft: "auto" }}>
                          <Checkbox id={topic.id} person="l" checked={doneL} onToggle={onToggle} filter={filter} />
                          <Checkbox id={topic.id} person="t" checked={doneT} onToggle={onToggle} filter={filter} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
