/**
 * DependencyArrows renders SVG lines between systems to visualize
 * system_dependencies relationships.
 *
 * It uses a ResizeObserver + mutation observer to recalculate positions
 * whenever the layout changes (filters, grouping mode, drawer expansion).
 *
 * Lines are drawn from the center-bottom of a source card to the
 * center-top of each dependency card, using curved bezier paths.
 */
import { useEffect, useState, useCallback } from "react";
import type { ProcessedSystem } from "../data/types";

interface Arrow {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

interface Props {
  systems: ProcessedSystem[];
  containerRef: React.RefObject<HTMLDivElement | null>;
}

export default function DependencyArrows({ systems, containerRef }: Props) {
  const [arrows, setArrows] = useState<Arrow[]>([]);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });

  const calculateArrows = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const containerRect = container.getBoundingClientRect();
    setDimensions({
      width: containerRect.width,
      height: containerRect.height,
    });

    const newArrows: Arrow[] = [];

    for (const sys of systems) {
      const sourceEl = container.querySelector(
        `[data-fides-key="${sys.fides_key}"]`
      );
      if (!sourceEl) continue;

      for (const depKey of sys.system_dependencies) {
        const targetEl = container.querySelector(
          `[data-fides-key="${depKey}"]`
        );
        if (!targetEl) continue;

        const sourceRect = sourceEl.getBoundingClientRect();
        const targetRect = targetEl.getBoundingClientRect();

        newArrows.push({
          id: `${sys.fides_key}->${depKey}`,
          x1: sourceRect.left + sourceRect.width / 2 - containerRect.left,
          y1: sourceRect.bottom - containerRect.top,
          x2: targetRect.left + targetRect.width / 2 - containerRect.left,
          y2: targetRect.top - containerRect.top,
        });
      }
    }

    setArrows(newArrows);
  }, [systems, containerRef]);

  useEffect(() => {
    // Recalculate on mount and when systems change
    const timer = setTimeout(calculateArrows, 100);

    // Watch for layout changes
    const container = containerRef.current;
    if (!container) return;

    const resizeObserver = new ResizeObserver(() => {
      requestAnimationFrame(calculateArrows);
    });
    resizeObserver.observe(container);

    // Also watch for child mutations (drawer expand/collapse)
    const mutationObserver = new MutationObserver(() => {
      requestAnimationFrame(calculateArrows);
    });
    mutationObserver.observe(container, {
      subtree: true,
      attributes: true,
      attributeFilter: ["style"],
    });

    return () => {
      clearTimeout(timer);
      resizeObserver.disconnect();
      mutationObserver.disconnect();
    };
  }, [calculateArrows, containerRef]);

  if (arrows.length === 0) return null;

  return (
    <svg
      className="dependency-arrows"
      width={dimensions.width}
      height={dimensions.height}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        pointerEvents: "none",
        zIndex: 0,
      }}
    >
      <defs>
        <marker
          id="arrowhead"
          markerWidth="8"
          markerHeight="6"
          refX="8"
          refY="3"
          orient="auto"
        >
          <polygon
            points="0 0, 8 3, 0 6"
            fill="rgba(99, 102, 241, 0.5)"
          />
        </marker>
      </defs>
      {arrows.map((arrow) => {
        const midY = (arrow.y1 + arrow.y2) / 2;
        return (
          <path
            key={arrow.id}
            d={`M ${arrow.x1} ${arrow.y1} C ${arrow.x1} ${midY}, ${arrow.x2} ${midY}, ${arrow.x2} ${arrow.y2}`}
            fill="none"
            stroke="rgba(99, 102, 241, 0.35)"
            strokeWidth="1.5"
            strokeDasharray="6 3"
            markerEnd="url(#arrowhead)"
            className="dependency-arrow-path"
          />
        );
      })}
    </svg>
  );
}
