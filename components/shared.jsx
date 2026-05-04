"use client";

// ─────────────────────────────────────────────
// Checkbox — individual L / T toggle
// ─────────────────────────────────────────────
export function Checkbox({ id, person, checked, onToggle, filter }) {
  if (filter !== "all" && filter !== person) return null;
  const isL = person === "l";
  return (
    <div
      className={`cb-wrap ${isL ? "cb-l" : "cb-t"}`}
      onClick={() => onToggle(id, person, checked)}
      title={isL ? "Lovey" : "Tushar"}
    >
      <div className={`cb-box ${isL ? "cb-box-l" : "cb-box-t"} ${checked ? "checked" : ""}`}>
        {checked && "✓"}
      </div>
      <span className="cb-lbl">{isL ? "L" : "T"}</span>
    </div>
  );
}

// ─────────────────────────────────────────────
// Difficulty badge
// ─────────────────────────────────────────────
export function DiffBadge({ diff }) {
  const map = { E: "Easy", M: "Med", H: "Hard" };
  return <span className={`diff-badge diff-${diff}`}>{map[diff] ?? diff}</span>;
}

// ─────────────────────────────────────────────
// Mini progress bars (per-topic header)
// ─────────────────────────────────────────────
export function MiniProgressBars({ lPct, tPct }) {
  return (
    <div className="mini-bars">
      <div className="mini-bar" title={`Lovey: ${lPct}%`}>
        <div className="mini-fill-l" style={{ width: lPct + "%" }} />
      </div>
      <div className="mini-bar" title={`Tushar: ${tPct}%`}>
        <div className="mini-fill-t" style={{ width: tPct + "%" }} />
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Overview stat card
// ─────────────────────────────────────────────
export function OverviewCard({ label, value, pct, color }) {
  return (
    <div className="ov-card">
      <div>
        <div className="ov-label" style={color ? { color } : undefined}>{label}</div>
        <div className="ov-val" style={color ? { color } : undefined}>{value}</div>
      </div>
      {pct !== undefined && (
        <div>
          <div className="ov-pbar">
            <div className="ov-pfill" style={{ width: pct + "%", background: color }} />
          </div>
          <div className="ov-label" style={{ marginTop: 3 }}>{pct}%</div>
        </div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// Calc stats helper
// ─────────────────────────────────────────────
export function calcStats(items, prog) {
  const all = items.length;
  const l = items.filter((i) => prog[i.id]?.l).length;
  const t = items.filter((i) => prog[i.id]?.t).length;
  return {
    all,
    l,
    t,
    lPct: all ? Math.round((l / all) * 100) : 0,
    tPct: all ? Math.round((t / all) * 100) : 0,
  };
}
