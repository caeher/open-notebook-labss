"use client";

import { Badge } from "ues-ui";
import { useWorkspaceStore } from "@/features/workspace/store";

/** Etiqueta que abre la búsqueda filtrada por ella. */
export function TagBadge({ tag, count }: { tag: string; count?: number }) {
  const searchFor = useWorkspaceStore((state) => state.searchFor);
  return (
    <Badge asChild size="sm" className="cursor-pointer hover:bg-accent hover:text-foreground">
      <button type="button" onClick={() => searchFor(`#${tag}`)}>
        #{tag}
        {count !== undefined && <span className="tabular text-subtle-foreground">{count}</span>}
      </button>
    </Badge>
  );
}
