"use client";

import { useState, useMemo } from "react";
import { DSA_DATA } from "@/data/dsa";
import { Checkbox, DiffBadge, MiniProgressBars, OverviewCard, calcStats } from "./shared";

export default function DSAView({ progress, filter, onToggle }) {
  const [expanded, setExpanded] = useState({});
  const toggle = (id) => setExpanded((p) => ({ ...p, [id]: !p[id] }));

  const allProblems = useMemo(() => DSA_DATA.flatMap((t) => t.problems), []);
  const overall = calcStats(allProblems, progress);

  return (
    <div className="fade-in">
      {/* Overview */}
      <div className="overview">
        <OverviewCard label="TOTAL" value={allProblems.length} />
        {(filter === "all" || filter === "lovey") && (
          <OverviewCard
            label="🌸 LOVEY"
            value={`${overall.l}/${allProblems.length}`}
            pct={overall.lPct}
            color="var(--lovey)"
          />
        )}
        {(filter === "all" || filter === "tushar") && (
          <OverviewCard
            label="⚡ TUSHAR"
            value={`${overall.t}/${allProblems.length}`}
            pct={overall.tPct}
            color="var(--tushar)"
          />
        )}
      </div>

      {/* Topic sections */}
      <div className="topics-grid">
        {DSA_DATA.map((topic) => {
          const stats = calcStats(topic.problems, progress);
          const isOpen = expanded[topic.id];
          return (
            <div className="topic-block" key={topic.id}>
              <div className="topic-header" onClick={() => toggle(topic.id)}>
                <span className="topic-icon">{topic.icon}</span>
                <span className="topic-name">{topic.topic}</span>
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
                  {topic.problems.map((prob, idx) => {
                    const doneL = !!progress[prob.id]?.l;
                    const doneT = !!progress[prob.id]?.t;
                    const doneCls = doneL && doneT ? "done-both" : doneL ? "done-l" : doneT ? "done-t" : "";
                    return (
                      <div className="problem-row" key={prob.id}>
                        <span className="prob-idx">{String(idx + 1).padStart(2, "0")}</span>
                        <span className={`prob-title ${doneCls}`}>{prob.title}</span>
                        <DiffBadge diff={prob.diff} />
                        <a
                          className="lc-link"
                          href={`https://leetcode.com/problems/`}
                          target="_blank"
                          rel="noreferrer"
                          title="LeetCode"
                        >
                          LC#{prob.lc}
                        </a>
                        <div className="cb-pair">
                          <Checkbox id={prob.id} person="l" checked={doneL} onToggle={onToggle} filter={filter} />
                          <Checkbox id={prob.id} person="t" checked={doneT} onToggle={onToggle} filter={filter} />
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
