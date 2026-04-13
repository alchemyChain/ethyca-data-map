# Ethyca Data Map

An interactive data map visualization that transforms static Fides system definitions into a filterable, grouped, animated browser-based interface.

![React](https://img.shields.io/badge/React-19-blue) ![TypeScript](https://img.shields.io/badge/TypeScript-5.8-blue) ![Vite](https://img.shields.io/badge/Vite-8-purple)

## How to Run

```bash
# Install dependencies
npm install

# Start dev server (opens at http://localhost:5173)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

No additional configuration or environment variables are needed.

## Time Spent

Approximately  3.5 hours , broken down as:

-  ~30 min  — Analyzing the challenge requirements, studying the sample data structure, and planning the architecture
-  ~1.5 hr  — Building core components (SystemCard, FilterPanel, SystemGroup), data transformation utilities, and type definitions
-  ~45 min  — Implementing the SVG dependency arrows overlay with dynamic position calculation
-  ~45 min  — Styling, animations, responsive layout, and polish

## Assumptions

1.  Duplicate data : The sample data contains a duplicate entry for `orders_service`. I deduplicate by `fides_key`, keeping the first occurrence.
2.  Category display : Per the spec, only the most nested subcategory is shown (e.g., `cookie_id` instead of `user.derived.identifiable.device.cookie_id`).
3.  Category filter semantics : When multiple categories are selected, a system must contain  all  selected categories to be shown (AND logic), which felt more useful for narrowing results than OR logic.
4.  Grouping by data use : When grouping by data use, a system with multiple data uses appears in each relevant group. This accurately represents the multi-purpose nature of real systems.
5.  No external data loading : As permitted by the spec, sample data is embedded as a TypeScript constant.

## Trade-offs

| Decision | Trade-off |
|  Plain CSS over CSS-in-JS  | Faster to write, easier to review in a take-home context. In a real project I'd likely use CSS Modules or styled-components for scoping. |
|  SVG arrows via DOM measurement  | Uses `getBoundingClientRect()` + ResizeObserver which is simple and works well, but could get expensive with hundreds of systems. A production version might use a proper graph layout library like dagre. |
|  No routing  | Single-page app with no client-side routing. For a prototype this is fine; a real product would need deep-linkable filter states. |
|  No unit tests  | Given the 4-hour constraint, I prioritized feature completeness and code quality over test coverage. In production I'd add tests for `dataTransform.ts` utilities and component rendering. |
|  Vite 8 + React 19  | Latest toolchain for the best DX, but Vite 8 uses rolldown which required `import type` syntax throughout. |

## Special Features

-  Dependency arrows : SVG bezier curves drawn between systems based on `system_dependencies`, with animated dash drawing on load. Toggle-able via header checkbox.
-  Expandable detail drawers : Each system card has a "Show Details" button that smoothly reveals the description and dependency list with CSS transitions.
-  Animated layout transitions : Cards fade-in with scale animation, groups slide in from below. Filter changes trigger re-renders with fresh animations.
-  Responsive design : Sidebar collapses to a horizontal panel on narrow screens; grid drops to single-column on mobile.
-  Live filter counter : The sidebar shows "N / M systems" so users always know how many systems match their current filters.
-  Human-readable labels : Data use identifiers like `advertising.third_party` are mapped to "Third-Party Advertising" for better readability.
-  Colored category chips : Each data category gets a consistent color from a curated palette, making it easy to visually scan for specific categories across cards.

## Architecture

```
src/
├── data/
│   ├── types.ts          # TypeScript interfaces and type aliases
│   └── sampleData.ts     # Embedded sample data constant
├── utils/
│   └── dataTransform.ts  # Pure functions: process, filter, group, extract
├── components/
│   ├── SystemCard.tsx     # Individual system card with drawer
│   ├── SystemGroup.tsx    # Named group container with responsive grid
│   ├── FilterPanel.tsx    # Sidebar with all filter/grouping controls
│   └── DependencyArrows.tsx # SVG overlay for system relationships
├── App.tsx               # Root: state management, data orchestration
├── App.css               # All styles (BEM naming convention)
├── index.css             # Minimal global reset
└── main.tsx              # React DOM entry point
```

Key design decisions:

-  Separation of concerns : Data transformation is pure functions in `utils/`, completely decoupled from React components. This makes the logic testable and reusable.
-  Lifted state : All filter state lives in `App.tsx` and flows down as props. No global state library needed for this scale.
-  BEM CSS naming : Consistent `.block__element--modifier` pattern for maintainable, collision-free class names.
-  Derived state via `useMemo` : Filtered/grouped system lists are recomputed only when their dependencies change, avoiding unnecessary re-renders.

## Feedback
This is a well-designed challenge that hits the right balance of scope and ambiguity. The data model is realistic (actual Fides structures), the requirements are clear enough to get started but open enough to allow creative expression, and the 4-hour time box is respectful of candidates' time. The mockup was helpful for understanding the expected grouping layout without being overly prescriptive.

One suggestion: it might be helpful to note that the sample data contains a duplicate entry (orders_service appears twice). Candidates who don't notice this may end up with subtle rendering bugs, which could be a deliberate test of attention to detail — but if it's unintentional, worth fixing.
