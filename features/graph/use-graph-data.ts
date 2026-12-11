import { useMemo } from "react";
import { useLinks, useVaultStore } from "@/features/vault/store";
import { useThemeTokens } from "@/lib/use-theme-tokens";
import { buildGraph, type ColorBy, type GraphFilters } from "./build-graph";

const TOKENS = ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5", "subtle-foreground"] as const;

export function useGraphData(colorBy: ColorBy, filters?: GraphFilters) {
  const notes = useVaultStore((state) => state.notes);
  const folders = useVaultStore((state) => state.folders);
  const links = useLinks();
  const tokens = useThemeTokens(TOKENS);
  return useMemo(() => {
    const resolveColor = (css: string) => tokens[css.slice(6, -1) as (typeof TOKENS)[number]] ?? css;
    return buildGraph({ notes, folders, links, colorBy, resolveColor, filters });
  }, [notes, folders, links, colorBy, tokens, filters]);
}
