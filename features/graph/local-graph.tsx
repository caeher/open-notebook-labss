import Graph from "graphology";
import forceAtlas2 from "graphology-layout-forceatlas2";
import { Network } from "lucide-react";
import { useMemo } from "react";
import { EmptyState } from "@/components/common/empty-state";
import type { NodeAttributes } from "./build-graph";
import { KnowledgeGraph } from "./knowledge-graph";
import { useGraphData } from "./use-graph-data";

/** Nota activa y sus vecinos directos, con los enlaces entre ellos. */
export function LocalGraph({ noteId }: { noteId: string }) {
  const { graph: full } = useGraphData("folder");
  const local = useMemo(() => {
    if (!full.hasNode(noteId)) return null;
    const keep = new Set([noteId, ...full.neighbors(noteId)]);
    const graph = new Graph<NodeAttributes>({ type: "undirected" });
    keep.forEach((node) => graph.addNode(node, full.getNodeAttributes(node)));
    full.forEachEdge((_, __, source, target) => {
      if (keep.has(source) && keep.has(target)) graph.mergeEdge(source, target);
    });
    // Diseño propio: las posiciones del grafo global dejan el vecindario estrecho.
    forceAtlas2.assign(graph, { iterations: 150, settings: { ...forceAtlas2.inferSettings(graph), gravity: 2, scalingRatio: 4 } });
    return graph;
  }, [full, noteId]);

  if (!local || local.order < 2) {
    return <EmptyState compact icon={Network} title="Nota aislada" description="Enlaza esta nota con [[ ]] para verla en el grafo." />;
  }
  return (
    <div className="h-80 border-y bg-background">
      <KnowledgeGraph key={noteId} graph={local} centerId={noteId} labelDensity={2} compact />
    </div>
  );
}
