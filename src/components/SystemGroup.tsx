/**
 * SystemGroup renders a named group of systems in a responsive grid.
 * Groups are visually separated with a header and subtle container styling.
 */
import type { ProcessedSystem } from "../data/types";
import SystemCard from "./SystemCard";

interface Props {
  groupName: string;
  systems: ProcessedSystem[];
}

export default function SystemGroup({ groupName, systems }: Props) {
  return (
    <section className="system-group">
      <h2 className="system-group__title">{groupName}</h2>
      <div className="system-group__grid">
        {systems.map((sys) => (
          <SystemCard key={sys.fides_key} system={sys} />
        ))}
      </div>
    </section>
  );
}
