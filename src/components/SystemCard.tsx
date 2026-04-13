/**
 * SystemCard renders a single system as a card in the data map grid.
 *
 * Features:
 * - Displays system name and type badge
 * - Shows deduplicated short-form data categories as colored chips
 * - Expandable drawer to reveal the system description
 * - Smooth enter/exit animations via CSS transitions
 */
import { useState, useRef } from "react";
import type { ProcessedSystem } from "../data/types";
import { getDataUseLabel } from "../utils/dataTransform";

/** Color palette for category chips — cycles for variety */
const CATEGORY_COLORS = [
  "#e0f2fe", // sky-100
  "#fce7f3", // pink-100
  "#f0fdf4", // green-50
  "#fef9c3", // yellow-100
  "#ede9fe", // violet-100
  "#ffedd5", // orange-100
  "#e0e7ff", // indigo-100
  "#ccfbf1", // teal-100
];

const CATEGORY_TEXT_COLORS = [
  "#0369a1", // sky-700
  "#be185d", // pink-700
  "#15803d", // green-700
  "#a16207", // yellow-700
  "#6d28d9", // violet-700
  "#c2410c", // orange-700
  "#4338ca", // indigo-700
  "#0f766e", // teal-700
];

/** Icon for the system type badge */
const TYPE_ICONS: Record<string, string> = {
  Application: "🖥️",
  Service: "⚙️",
  Database: "🗄️",
  Integration: "🔌",
};

interface Props {
  system: ProcessedSystem;
}

export default function SystemCard({ system }: Props) {
  const [expanded, setExpanded] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  return (
    <div
      className="system-card"
      data-fides-key={system.fides_key}
    >
      {/* Header */}
      <div className="system-card__header">
        <span className="system-card__type-badge">
          {TYPE_ICONS[system.system_type] ?? "📦"} {system.system_type}
        </span>
      </div>

      {/* System name */}
      <h3 className="system-card__name">{system.name}</h3>

      {/* Data uses */}
      {system.uniqueDataUses.length > 0 && (
        <div className="system-card__uses">
          {system.uniqueDataUses.map((use) => (
            <span key={use} className="system-card__use-tag">
              {getDataUseLabel(use)}
            </span>
          ))}
        </div>
      )}

      {/* Data categories as colored chips */}
      {system.uniqueCategories.length > 0 && (
        <div className="system-card__categories">
          {system.uniqueCategories.map((cat, i) => (
            <span
              key={cat}
              className="system-card__category-chip"
              style={{
                backgroundColor:
                  CATEGORY_COLORS[i % CATEGORY_COLORS.length],
                color:
                  CATEGORY_TEXT_COLORS[i % CATEGORY_TEXT_COLORS.length],
              }}
            >
              {cat}
            </span>
          ))}
        </div>
      )}

      {system.uniqueCategories.length === 0 && (
        <p className="system-card__no-data">No data categories</p>
      )}

      {/* Expandable description drawer */}
      <button
        className="system-card__expand-btn"
        onClick={() => setExpanded(!expanded)}
        aria-expanded={expanded}
        aria-controls={`desc-${system.fides_key}`}
      >
        {expanded ? "Hide Details ▲" : "Show Details ▼"}
      </button>

      <div
        id={`desc-${system.fides_key}`}
        className="system-card__drawer"
        style={{
          maxHeight: expanded
            ? `${contentRef.current?.scrollHeight ?? 200}px`
            : "0px",
        }}
      >
        <div ref={contentRef} className="system-card__drawer-content">
          <p>{system.description}</p>
          {system.system_dependencies.length > 0 && (
            <>
              <strong>Dependencies:</strong>
              <ul>
                {system.system_dependencies.map((dep) => (
                  <li key={dep}>{dep}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
