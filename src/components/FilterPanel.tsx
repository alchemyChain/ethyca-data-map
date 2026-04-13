/**
 * FilterPanel provides interactive controls for the data map:
 * - Data use dropdown filter
 * - Data category multi-select filter
 * - Grouping mode toggle (system type vs. data use)
 *
 * All state is lifted to the parent App via callback props.
 */
import type { FilterState, GroupingMode } from "../data/types";
import { getDataUseLabel } from "../utils/dataTransform";

interface Props {
  allDataUses: string[];
  allCategories: string[];
  filterState: FilterState;
  onFilterChange: (updates: Partial<FilterState>) => void;
  systemCount: number;
  visibleCount: number;
}

export default function FilterPanel({
  allDataUses,
  allCategories,
  filterState,
  onFilterChange,
  systemCount,
  visibleCount,
}: Props) {
  const handleDataUseChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onFilterChange({ selectedDataUse: e.target.value });
  };

  const handleCategoryToggle = (cat: string) => {
    const current = filterState.selectedCategories;
    const next = current.includes(cat)
      ? current.filter((c) => c !== cat)
      : [...current, cat];
    onFilterChange({ selectedCategories: next });
  };

  const handleGroupingChange = (mode: GroupingMode) => {
    onFilterChange({ groupingMode: mode });
  };

  const handleClearFilters = () => {
    onFilterChange({ selectedDataUse: "", selectedCategories: [] });
  };

  const hasActiveFilters =
    filterState.selectedDataUse !== "" ||
    filterState.selectedCategories.length > 0;

  return (
    <aside className="filter-panel">
      <div className="filter-panel__header">
        <h2>Filters</h2>
        <span className="filter-panel__count">
          {visibleCount} / {systemCount} systems
        </span>
      </div>

      {/* Grouping toggle */}
      <fieldset className="filter-panel__section">
        <legend>Group By</legend>
        <div className="filter-panel__toggle-group">
          <button
            className={`filter-panel__toggle-btn ${
              filterState.groupingMode === "system_type" ? "active" : ""
            }`}
            onClick={() => handleGroupingChange("system_type")}
          >
            System Type
          </button>
          <button
            className={`filter-panel__toggle-btn ${
              filterState.groupingMode === "data_use" ? "active" : ""
            }`}
            onClick={() => handleGroupingChange("data_use")}
          >
            Data Use
          </button>
        </div>
      </fieldset>

      {/* Data use filter */}
      <fieldset className="filter-panel__section">
        <legend>Filter by Data Use</legend>
        <select
          className="filter-panel__select"
          value={filterState.selectedDataUse}
          onChange={handleDataUseChange}
        >
          <option value="">All Data Uses</option>
          {allDataUses.map((use) => (
            <option key={use} value={use}>
              {getDataUseLabel(use)}
            </option>
          ))}
        </select>
      </fieldset>

      {/* Category multi-select */}
      <fieldset className="filter-panel__section">
        <legend>Filter by Data Categories</legend>
        <div className="filter-panel__category-list">
          {allCategories.map((cat) => (
            <label key={cat} className="filter-panel__checkbox-label">
              <input
                type="checkbox"
                checked={filterState.selectedCategories.includes(cat)}
                onChange={() => handleCategoryToggle(cat)}
              />
              <span>{cat}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {/* Clear filters button */}
      {hasActiveFilters && (
        <button
          className="filter-panel__clear-btn"
          onClick={handleClearFilters}
        >
          ✕ Clear All Filters
        </button>
      )}
    </aside>
  );
}
