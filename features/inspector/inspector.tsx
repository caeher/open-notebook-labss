import { FileQuestion, Hash, Link2, ListTree, Network, SlidersHorizontal, Sparkles, Unlink, type LucideIcon } from "lucide-react";
import dynamic from "next/dynamic";
import { Skeleton, Tabs, TabsContent, TabsList, TabsTrigger, Tooltip, TooltipContent, TooltipTrigger } from "ues-ui";
import { EmptyState } from "@/components/common/empty-state";
import { useNote } from "@/features/vault/store";
import { useActiveNoteId, useWorkspaceStore, type InspectorTab } from "@/features/workspace/store";
import { BacklinksPanel, UnlinkedMentionsPanel } from "./links-panels";
import { OutlinePanel } from "./outline-panel";
import { PropertiesPanel } from "./properties-panel";
import { NoteTagsPanel } from "./note-tags-panel";

const LocalGraph = dynamic(() => import("@/features/graph/local-graph").then((m) => m.LocalGraph), {
  ssr: false,
  loading: () => <Skeleton className="m-3 h-64" />,
});

const AgentPanel = dynamic(() => import("@/features/agent/agent-panel").then((m) => m.AgentPanel), {
  ssr: false,
  loading: () => <Skeleton className="m-3 h-40" />,
});

const TABS: { id: InspectorTab; label: string; icon: LucideIcon }[] = [
  { id: "agent", label: "Agente de edición", icon: Sparkles },
  { id: "backlinks", label: "Backlinks", icon: Link2 },
  { id: "mentions", label: "Menciones sin enlazar", icon: Unlink },
  { id: "outline", label: "Esquema", icon: ListTree },
  { id: "graph", label: "Grafo local", icon: Network },
  { id: "tags", label: "Etiquetas", icon: Hash },
  { id: "properties", label: "Propiedades", icon: SlidersHorizontal },
];

/** Panel derecho: agente de edición e información sobre la nota activa. */
export function Inspector() {
  const note = useNote(useActiveNoteId());
  const tab = useWorkspaceStore((state) => state.inspectorTab);
  const setTab = useWorkspaceStore((state) => state.setInspectorTab);
  const label = TABS.find((item) => item.id === tab)?.label;

  return (
    <aside aria-label="Detalles de la nota" className="flex h-full flex-col bg-panel">
      <Tabs value={tab} onValueChange={(value) => setTab(value as InspectorTab)} className="min-h-0 flex-1 gap-0">
        <TabsList variant="line" className="h-10! w-full shrink-0 justify-between rounded-none border-b px-1.5">
          {TABS.map(({ id, label, icon: Icon }) => (
            <Tooltip key={id}>
              <TooltipTrigger asChild>
                <TabsTrigger value={id} aria-label={label} className="h-8 flex-none px-2">
                  <Icon />
                </TabsTrigger>
              </TooltipTrigger>
              <TooltipContent>{label}</TooltipContent>
            </Tooltip>
          ))}
        </TabsList>
        {tab === "agent" ? (
          <TabsContent value="agent" className="flex min-h-0 flex-1 flex-col">
            <AgentPanel />
          </TabsContent>
        ) : (
          <h2 className="text-eyebrow shrink-0 px-3 pt-3 pb-1">{label}</h2>
        )}
        {tab === "agent" ? null : !note ? (
          <TabsContent value={tab}><EmptyState compact icon={FileQuestion} title="Ninguna nota activa" description="Abre una nota para ver sus detalles." /></TabsContent>
        ) : (
          <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto">
            <TabsContent value="backlinks" className="p-3"><BacklinksPanel note={note} /></TabsContent>
            <TabsContent value="mentions" className="p-3"><UnlinkedMentionsPanel note={note} /></TabsContent>
            <TabsContent value="outline" className="p-2"><OutlinePanel note={note} /></TabsContent>
            <TabsContent value="graph" className="h-full p-0"><LocalGraph noteId={note.id} /></TabsContent>
            <TabsContent value="tags" className="p-3"><NoteTagsPanel note={note} /></TabsContent>
            <TabsContent value="properties" className="p-3"><PropertiesPanel note={note} /></TabsContent>
          </div>
        )}
      </Tabs>
    </aside>
  );
}
