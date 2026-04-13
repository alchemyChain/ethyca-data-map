/**
 * Data transformation utilities for the Ethyca Data Map.
 *
 * Handles deduplication of systems, extraction of short category names,
 * and grouping logic for the visual layout.
 */
import type {
  SystemDefinition,
  ProcessedSystem,
  GroupingMode,
} from "../data/types";

/**
 * Extract the most nested subcategory from a full dotted path.
 * e.g. "user.derived.identifiable.device.cookie_id" → "cookie_id"
 *      "user.derived.identifiable.location"          → "location"
 */
export function getShortCategory(fullPath: string): string {
  const parts = fullPath.split(".");
  return parts[parts.length - 1];
}

/**
 * Human-readable labels for data use identifiers.
 * Makes the UI more approachable than raw fides_key values.
 */
export const DATA_USE_LABELS: Record<string, string> = {
  "advertising.third_party": "Third-Party Advertising",
  "advertising.first_party": "First-Party Advertising",
  "improve.system": "System Improvement",
  "provide.system": "Provide System",
  "provide.system.operations.support": "Operations Support",
};

/**
 * Get a human-readable label for a data use, falling back to
 * a title-cased version of the raw key if no label is defined.
 */
export function getDataUseLabel(dataUse: string): string {
  return (
    DATA_USE_LABELS[dataUse] ??
    dataUse
      .split(".")
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
      .join(" › ")
  );
}

/**
 * Process raw system definitions into a deduplicated, enriched form.
 *
 * The sample data contains duplicate entries (e.g. orders_service appears twice).
 * We deduplicate by fides_key and pre-compute unique categories and data uses
 * so rendering logic stays clean.
 */
export function processSystems(
  raw: SystemDefinition[]
): ProcessedSystem[] {
  // Deduplicate by fides_key — keep first occurrence
  const seen = new Set<string>();
  const unique = raw.filter((sys) => {
    if (seen.has(sys.fides_key)) return false;
    seen.add(sys.fides_key);
    return true;
  });

  return unique.map((sys) => {
    // Collect all categories across all declarations, deduplicate short forms
    const allCategories = sys.privacy_declarations.flatMap(
      (d) => d.data_categories
    );
    const shortCategorySet = new Set(allCategories.map(getShortCategory));

    // Collect all data uses
    const dataUseSet = new Set(
      sys.privacy_declarations.map((d) => d.data_use)
    );

    return {
      ...sys,
      uniqueCategories: Array.from(shortCategorySet).sort(),
      uniqueDataUses: Array.from(dataUseSet).sort(),
    };
  });
}

/**
 * Group an array of processed systems by a given mode.
 * Returns a Map where keys are group names and values are system arrays.
 */
export function groupSystems(
  systems: ProcessedSystem[],
  mode: GroupingMode
): Map<string, ProcessedSystem[]> {
  const groups = new Map<string, ProcessedSystem[]>();

  for (const sys of systems) {
    if (mode === "system_type") {
      // Group by the single system_type field
      const key = sys.system_type;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(sys);
    } else {
      // Group by data_use — a system can appear in multiple groups
      if (sys.uniqueDataUses.length === 0) {
        const key = "No Data Use";
        if (!groups.has(key)) groups.set(key, []);
        groups.get(key)!.push(sys);
      } else {
        for (const use of sys.uniqueDataUses) {
          const key = getDataUseLabel(use);
          if (!groups.has(key)) groups.set(key, []);
          groups.get(key)!.push(sys);
        }
      }
    }
  }

  return groups;
}

/**
 * Extract all unique data uses from the full system list.
 * Used to populate the data use filter dropdown.
 */
export function getAllDataUses(systems: ProcessedSystem[]): string[] {
  const uses = new Set<string>();
  for (const sys of systems) {
    for (const use of sys.uniqueDataUses) {
      uses.add(use);
    }
  }
  return Array.from(uses).sort();
}

/**
 * Extract all unique short-form data categories from the full system list.
 * Used to populate the category filter checkboxes.
 */
export function getAllCategories(systems: ProcessedSystem[]): string[] {
  const cats = new Set<string>();
  for (const sys of systems) {
    for (const cat of sys.uniqueCategories) {
      cats.add(cat);
    }
  }
  return Array.from(cats).sort();
}

/**
 * Apply the current filter state to a list of systems.
 * Returns only systems that match ALL active filters.
 */
export function filterSystems(
  systems: ProcessedSystem[],
  selectedDataUse: string,
  selectedCategories: string[]
): ProcessedSystem[] {
  return systems.filter((sys) => {
    // Filter by data use (if one is selected)
    if (selectedDataUse) {
      const hasUse = sys.uniqueDataUses.includes(selectedDataUse);
      if (!hasUse) return false;
    }

    // Filter by categories (system must have ALL selected categories)
    if (selectedCategories.length > 0) {
      const hasAllCats = selectedCategories.every((cat) =>
        sys.uniqueCategories.includes(cat)
      );
      if (!hasAllCats) return false;
    }

    return true;
  });
}
