import { Search, Sparkles, X } from "lucide-react";
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { Badge, Input, Skeleton, Tabs, TabsContent, TabsList, TabsTrigger } from "ues-ui";
import { EmptyState } from "@/components/common/empty-state";
import { HighlightText } from "@/components/common/highlight-text";
import { IconButton } from "@/components/common/icon-button";
import { NoteLinkCard } from "@/components/common/note-link-card";
import { PanelHeader } from "@/components/common/panel-header";
import { useVaultStore } from "@/features/vault/store";
import { useWorkspaceStore } from "@/features/workspace/store";
import { services } from "@/lib/services";
import type { SearchHit } from "@/lib/types";
import { searchNotes } from "./full-text";

function TextResults({ query }: { query: string }) {
  const notes = useVaultStore((state) => state.notes);
  const results = useMemo(() => searchNotes(notes, query), [notes, query]);
  const term = query.split(/\s+/).find((word) => word && !word.startsWith("#")) ?? "";
  if (!query.trim()) return <EmptyState compact icon={Search} title="Busca en todas las notas" description="Usa #etiqueta para filtrar." />;
  return (
    <>
      <p className="px-1 text-xs text-muted-foreground" role="status">
        {results.length} {results.length === 1 ? "nota" : "notas"}
      </p>
      {results.map(({ note, snippet, count }) => (
        <NoteLinkCard
          key={note.id}
          noteId={note.id}
          title={note.title}
          meta={<Badge variant="mono" size="sm">{count}</Badge>}
          snippet={<HighlightText text={snippet} query={term} />}
        />
      ))}
    </>
  );
}

type SemanticState = { query: string; hits?: SearchHit[]; error?: boolean };

function SemanticResults({ query }: { query: string }) {
  const [state, setState] = useState<SemanticState>({ query: "" });
  const trimmed = query.trim();

  useEffect(() => {
    if (!trimmed) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      services.semanticSearch
        .search(trimmed, { signal: controller.signal })
        .then((hits) => setState({ query: trimmed, hits }))
        .catch(() => !controller.signal.aborted && setState({ query: trimmed, error: true }));
    }, 250);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [trimmed]);

  if (!trimmed) {
    return <EmptyState compact icon={Sparkles} title="Búsqueda por significado" description="Encuentra notas afines aunque no compartan palabras exactas." />;
  }
  if (state.query !== trimmed) return Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-20" />);
  if (state.error) return <p className="text-sm text-destructive">No se pudo completar la búsqueda.</p>;
  return (
    <>
      <p className="px-1 text-xs text-muted-foreground" role="status">
        {state.hits?.length ?? 0} fragmentos · índice vectorial simulado
      </p>
      {state.hits?.map((hit) => {
        const percent = Math.round(hit.score * 100);
        return (
          <NoteLinkCard
            key={hit.noteId}
            noteId={hit.noteId}
            title={hit.title}
            snippet={hit.snippet}
            footer={
              <span className="mt-1 flex w-full items-center gap-2 text-[11px] text-subtle-foreground" title="Similitud del coseno">
                Similitud
                <span aria-hidden className="h-1 flex-1 overflow-hidden rounded-full bg-muted">
                  <span className="block h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
                </span>
                <span className="tabular text-muted-foreground">{hit.score.toFixed(2)}</span>
              </span>
            }
          />
        );
      })}
    </>
  );
}

export function SearchPanel() {
  const query = useWorkspaceStore((state) => state.searchQuery);
  const searchFor = useWorkspaceStore((state) => state.searchFor);
  const deferred = useDeferredValue(query);
  return (
    <>
      <PanelHeader title="Búsqueda" />
      <div className="p-2">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-subtle-foreground" />
          <Input
            type="search"
            autoFocus
            aria-label="Buscar en la bóveda"
            placeholder="Buscar…"
            className="pr-8 pl-8"
            value={query}
            onChange={(event) => searchFor(event.target.value)}
          />
          {query && (
            <IconButton label="Limpiar" size="icon-xs" className="absolute top-1/2 right-1 -translate-y-1/2" onClick={() => searchFor("")}>
              <X />
            </IconButton>
          )}
        </div>
      </div>
      <Tabs defaultValue="text" className="min-h-0 flex-1 gap-0">
        <TabsList variant="line" className="w-full justify-start border-b px-2">
          <TabsTrigger value="text" className="flex-none">Texto</TabsTrigger>
          <TabsTrigger value="semantic" className="flex-none">
            <Sparkles /> Semántica
          </TabsTrigger>
        </TabsList>
        <TabsContent value="text" className="scrollbar-thin flex min-h-0 flex-col gap-2 overflow-y-auto p-2">
          <TextResults query={deferred} />
        </TabsContent>
        <TabsContent value="semantic" className="scrollbar-thin flex min-h-0 flex-col gap-2 overflow-y-auto p-2">
          <SemanticResults query={deferred} />
        </TabsContent>
      </Tabs>
    </>
  );
}
