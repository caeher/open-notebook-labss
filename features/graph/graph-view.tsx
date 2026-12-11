import { Maximize2, Minimize2, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  cn,
  Field,
  FieldLabel,
  Input,
  MultiSelectField,
  SelectField,
  Switch,
} from "ues-ui";
import { IconButton } from "@/components/common/icon-button";
import { useTags, useVaultStore } from "@/features/vault/store";
import { useWorkspaceStore } from "@/features/workspace/store";
import { OTHER, type ColorBy, type GraphFilters } from "./build-graph";
import { GraphLegend } from "./graph-legend";
import { KnowledgeGraph } from "./knowledge-graph";
import { useGraphData } from "./use-graph-data";

const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

export function GraphView() {
  const folders = useVaultStore((state) => state.folders);
  const tags = useTags();
  const openNote = useWorkspaceStore((state) => state.openNote);
  const [colorBy, setColorBy] = useState<ColorBy>("folder");
  const [filters, setFilters] = useState<GraphFilters>({ tags: [], folders: [], showOrphans: true });
  const [query, setQuery] = useState("");
  const [fullscreen, setFullscreen] = useState(false);
  const { graph, groups } = useGraphData(colorBy, filters);

  const matches = useMemo(() => {
    const wanted = fold(query.trim());
    return wanted ? graph.filterNodes((_, attributes) => fold(attributes.label).includes(wanted)) : [];
  }, [graph, query]);
  const hasOther = graph.someNode((_, attributes) => attributes.group === OTHER);

  useEffect(() => {
    if (!fullscreen) return;
    const exit = (event: KeyboardEvent) => event.key === "Escape" && setFullscreen(false);
    window.addEventListener("keydown", exit);
    return () => window.removeEventListener("keydown", exit);
  }, [fullscreen]);

  return (
    <div className={cn("flex h-full flex-col bg-background", fullscreen && "fixed inset-0 z-40")}>
      <div role="toolbar" aria-label="Filtros del grafo" className="flex shrink-0 flex-wrap items-end gap-3 border-b px-4 py-3">
        <form
          className="relative w-56"
          onSubmit={(event) => {
            event.preventDefault();
            if (matches[0]) openNote(matches[0]);
          }}
        >
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-subtle-foreground" />
          <Input
            type="search"
            aria-label="Buscar nodo"
            placeholder={`Buscar entre ${graph.order} notas…`}
            className="pl-8"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </form>
        <MultiSelectField
          label="Etiquetas"
          className="w-44"
          placeholder="Todas"
          options={tags.map(({ tag, count }) => ({ value: tag, label: `${tag} (${count})` }))}
          value={filters.tags}
          onValueChange={(value) => setFilters({ ...filters, tags: value })}
        />
        <MultiSelectField
          label="Carpetas"
          className="w-44"
          placeholder="Todas"
          options={folders.filter((folder) => !folder.parentId).map((folder) => ({ value: folder.id, label: folder.name }))}
          value={filters.folders}
          onValueChange={(value) => setFilters({ ...filters, folders: value })}
        />
        <SelectField
          label="Color por"
          className="w-32"
          options={[
            { value: "folder", label: "Carpeta" },
            { value: "tag", label: "Etiqueta" },
          ]}
          value={colorBy}
          onValueChange={(value) => setColorBy(value as ColorBy)}
        />
        <Field orientation="horizontal" className="h-9 w-auto items-center">
          <Switch
            id="graph-orphans"
            checked={filters.showOrphans}
            onCheckedChange={(showOrphans) => setFilters({ ...filters, showOrphans })}
          />
          <FieldLabel htmlFor="graph-orphans" className="font-normal whitespace-nowrap">
            Notas huérfanas
          </FieldLabel>
        </Field>
        <IconButton
          label={fullscreen ? "Salir de pantalla completa" : "Pantalla completa"}
          className="ml-auto"
          variant="outline"
          onClick={() => setFullscreen(!fullscreen)}
        >
          {fullscreen ? <Minimize2 /> : <Maximize2 />}
        </IconButton>
      </div>
      <div className="relative min-h-0 flex-1">
        {graph.order === 0 ? (
          <p className="grid h-full place-items-center text-sm text-muted-foreground">Ninguna nota coincide con los filtros.</p>
        ) : (
          <KnowledgeGraph graph={graph} matches={matches} />
        )}
      </div>
      {/* Leyenda fuera del lienzo para no tapar nodos. */}
      <footer className="flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t px-4 py-2">
        <GraphLegend groups={groups} hasOther={hasOther} />
        <p className="text-xs text-muted-foreground tabular-nums" role="status">
          {graph.order} notas · {graph.size} conexiones
          {query && ` · ${matches.length} ${matches.length === 1 ? "coincidencia" : "coincidencias"}`}
        </p>
      </footer>
    </div>
  );
}
