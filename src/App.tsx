/**
 * App.tsx — Root component for the Ethyca Data Map application.
 *
 * Manages global filter/grouping state and orchestrates the data flow:
 * 1. Process raw sample data into enriched system definitions
 * 2. Apply active filters to produce the visible system list
 * 3. Group visible systems by the selected grouping mode
 * 4. Render the filter panel, grouped grid, and dependency arrows
 */
import { useState, useMemo, useRef } from "react";
import type { FilterState } from "./data/types";
import { sampleData } from "./data/sampleData";
import {
  processSystems,
  getAllDataUses,
  getAllCategories,
  filterSystems,
  groupSystems,
} from "./utils/dataTransform";
import FilterPanel from "./components/FilterPanel";
import SystemGroup from "./components/SystemGroup";
import DependencyArrows from "./components/DependencyArrows";
import "./App.css";

/** One-time processing of raw sample data */
const allSystems = processSystems(sampleData);
const allDataUses = getAllDataUses(allSystems);
const allCategories = getAllCategories(allSystems);

export default function App() {
  const [filterState, setFilterState] = useState<FilterState>({
    selectedDataUse: "",
    selectedCategories: [],
    groupingMode: "system_type",
  });

  const [showArrows, setShowArrows] = useState(true);
  const mapRef = useRef<HTMLDivElement>(null);

  /** Derive visible systems and groups from current filter state */
  const visibleSystems = useMemo(
    () =>
      filterSystems(
        allSystems,
        filterState.selectedDataUse,
        filterState.selectedCategories
      ),
    [filterState.selectedDataUse, filterState.selectedCategories]
  );

  const groupedSystems = useMemo(
    () => groupSystems(visibleSystems, filterState.groupingMode),
    [visibleSystems, filterState.groupingMode]
  );

  const handleFilterChange = (updates: Partial<FilterState>) => {
    setFilterState((prev) => ({ ...prev, ...updates }));
  };

  return (
    <div className="app">
      {/* Top navigation bar */}
      <header className="app__header">
        <div className="app__logo">
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <rect width="28" height="28" rx="6" fill="#6366f1" />
            <path
              d="M7 14h14M14 7v14M9 9l10 10M19 9L9 19"
              stroke="white"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <h1>Ethyca Data Map</h1>
        </div>
        <div className="app__toolbar">
          <label className="app__arrow-toggle">
            <input
              type="checkbox"
              checked={showArrows}
              onChange={(e) => setShowArrows(e.target.checked)}
            />
            <span>Show Dependencies</span>
          </label>
        </div>
      </header>

      <div className="app__layout">
        {/* Left sidebar with filter controls */}
        <FilterPanel
          allDataUses={allDataUses}
          allCategories={allCategories}
          filterState={filterState}
          onFilterChange={handleFilterChange}
          systemCount={allSystems.length}
          visibleCount={visibleSystems.length}
        />

        {/* Main map area */}
        <main className="app__map" ref={mapRef}>
          {/* SVG dependency arrows overlay */}
          {showArrows && (
            <DependencyArrows
              systems={visibleSystems}
              containerRef={mapRef}
            />
          )}

          {/* Grouped system cards */}
          {groupedSystems.size === 0 ? (
            <div className="app__empty-state">
              <p>No systems match the current filters.</p>
              <p>Try adjusting your filter criteria.</p>
            </div>
          ) : (
            Array.from(groupedSystems.entries()).map(([group, systems]) => (
              <SystemGroup
                key={group}
                groupName={group}
                systems={systems}
              />
            ))
          )}
        </main>
      </div>
    </div>
  );
}
