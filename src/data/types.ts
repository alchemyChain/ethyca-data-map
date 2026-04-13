/**
 * Type definitions for the Ethyca Data Map application.
 *
 * These types model the privacy system definitions provided by the
 * Ethyca/Fides ecosystem, including systems, their privacy declarations,
 * data categories, and data uses.
 */

/** A single privacy declaration describes one processing purpose for a system */
export interface PrivacyDeclaration {
  name: string;
  data_categories: string[];
  data_subjects: string[];
  data_use: string;
}

/** A system definition as provided in sample_data.json */
export interface SystemDefinition {
  fides_key: string;
  name: string;
  description: string;
  system_type: string;
  privacy_declarations: PrivacyDeclaration[];
  system_dependencies: string[];
}

/** Processed system with derived fields for rendering */
export interface ProcessedSystem extends SystemDefinition {
  /** All unique data categories across all declarations (short form) */
  uniqueCategories: string[];
  /** All unique data uses across all declarations */
  uniqueDataUses: string[];
}

/** Grouping mode for the data map layout */
export type GroupingMode = "system_type" | "data_use";

/** Filter state managed by the application */
export interface FilterState {
  /** Currently selected data use to filter by (empty = show all) */
  selectedDataUse: string;
  /** Currently selected data categories to filter by (empty = show all) */
  selectedCategories: string[];
  /** How to group systems in the layout */
  groupingMode: GroupingMode;
}
