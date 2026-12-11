import { OTHER, SERIES } from "./build-graph";

/** Leyenda: la identidad nunca depende solo del color, cada grupo lleva su nombre. */
export function GraphLegend({ groups, hasOther }: { groups: string[]; hasOther: boolean }) {
  if (groups.length < 2) return null;
  const items = [...groups.map((name, i) => ({ name, color: SERIES[i] })), ...(hasOther ? [{ name: OTHER, color: "var(--subtle-foreground)" }] : [])];
  return (
    <ul aria-label="Leyenda" className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
      {items.map((item) => (
        <li key={item.name} className="flex items-center gap-1.5">
          <span aria-hidden className="size-2.5 rounded-full" style={{ background: item.color }} />
          {item.name}
        </li>
      ))}
    </ul>
  );
}
