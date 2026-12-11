import "@react-sigma/core/lib/style.css";
import { SigmaContainer, useCamera, useRegisterEvents, useSigma } from "@react-sigma/core";
import { Button } from "ues-ui";
import type Graph from "graphology";
import { useEffect, useMemo, useState } from "react";
import type { SigmaOptions } from "sigma/types";
import { useWorkspaceStore } from "@/features/workspace/store";
import { useThemeTokens } from "@/lib/use-theme-tokens";
import type { NodeAttributes } from "./build-graph";

type NodeState = { isNeighbor: boolean; isMatch: boolean };
type GraphState = { focus: string | null };
type Options = Partial<SigmaOptions<NodeAttributes, object, object, NodeState, object, GraphState>>;

const TOKENS = ["foreground", "muted-foreground", "border-strong", "card", "primary", "border"] as const;

interface KnowledgeGraphProps {
  graph: Graph<NodeAttributes>;
  /** Nodo central del grafo local: siempre con etiqueta. */
  centerId?: string;
  /** Nodos que coinciden con la búsqueda. */
  matches?: string[];
  labelDensity?: number;
  /**
   * Para paneles estrechos: etiquetas bajo el nodo y encuadre por posiciones.
   * El encuadre que incluye etiquetas de Sigma 4 colapsa en contenedores pequeños.
   */
  compact?: boolean;
}

/** Atenúa todo salvo el nodo bajo el cursor (o el buscado) y sus vecinos. */
function Interactions({ centerId, matches }: Pick<KnowledgeGraphProps, "centerId" | "matches">) {
  const sigma = useSigma<NodeAttributes, object, object, NodeState, object, GraphState>();
  const registerEvents = useRegisterEvents();
  const { gotoNode } = useCamera({ duration: 400 });

  useEffect(() => {
    const focus = (node: string | null) => {
      const graph = sigma.getGraph();
      const neighbors = node ? new Set(graph.neighbors(node)) : new Set<string>();
      graph.forEachNode((key) => sigma.setNodeState(key, { isNeighbor: neighbors.has(key) }));
      sigma.setGraphState({ focus: node });
    };
    registerEvents({
      enterNode: ({ node }) => focus(node),
      leaveNode: () => focus(null),
      clickNode: ({ node, event }) => {
        const original = event.original as MouseEvent;
        useWorkspaceStore.getState().openNote(node, { newTab: original.ctrlKey || original.metaKey });
      },
    });
  }, [registerEvents, sigma]);

  // Sigma solo escucha el resize de la ventana; los paneles cambian de tamaño sin que cambie.
  useEffect(() => {
    const observer = new ResizeObserver(() => sigma.resize().refresh());
    observer.observe(sigma.getContainer());
    return () => observer.disconnect();
  }, [sigma]);

  useEffect(() => {
    const set = new Set(matches);
    sigma.getGraph().forEachNode((key) => sigma.setNodeState(key, { isMatch: set.has(key) }));
    if (matches?.length === 1) gotoNode(matches[0]);
  }, [matches, sigma, gotoNode]);

  useEffect(() => {
    if (centerId && sigma.getGraph().hasNode(centerId)) sigma.setNodeState(centerId, { isMatch: true });
  }, [centerId, sigma]);

  return null;
}

export function KnowledgeGraph({ graph, centerId, matches, labelDensity = 0.6, compact = false }: KnowledgeGraphProps) {
  const [list, setList] = useState(false);
  const openNote = useWorkspaceStore((state) => state.openNote);
  const tokens = useThemeTokens(TOKENS);
  const options = useMemo<Options>(() => {
    const dimmed = (state: NodeState & { isHovered: boolean }, graphState: GraphState) =>
      graphState.focus !== null && !state.isHovered && !state.isNeighbor;
    return {
      customNodeState: { isNeighbor: false, isMatch: false },
      customGraphState: { focus: null },
      // Sigma 4 mide los tamaños en unidades del grafo por defecto; aquí, en píxeles.
      settings: {
        itemSizesReference: "screen",
        autoRescaleContent: compact ? "positions" : "labels",
        stagePadding: compact ? 56 : 48,
        labelDensity,
        labelRenderedSizeThreshold: 6,
        zIndex: true,
        minCameraRatio: 0.1,
        maxCameraRatio: 4,
      } as Options["settings"],
      styles: {
        nodes: {
          x: { attribute: "x" },
          y: { attribute: "y" },
          label: { attribute: "label" },
          size: (attributes, state) => attributes.size * (state.isHovered || state.isMatch ? 1.35 : 1),
          color: (attributes, state, graphState) => (dimmed(state, graphState) ? tokens.border : attributes.color),
          labelColor: (_, state, graphState) => (dimmed(state, graphState) ? tokens.border : tokens.foreground),
          labelVisibility: (_, state) => (state.isHovered || state.isNeighbor || state.isMatch ? "visible" : "auto"),
          labelFont: "Geist Variable, sans-serif",
          labelSize: compact ? 11 : 12,
          labelPosition: compact ? "below" : "right",
          backdropVisibility: (_, state) => (state.isHovered ? "visible" : "hidden"),
          backdropColor: tokens.card,
          backdropShadowColor: "rgba(0, 0, 0, 0.25)",
          backdropPadding: 6,
          zIndex: (_, state) => (state.isHovered ? 2 : state.isNeighbor || state.isMatch ? 1 : 0),
          cursor: "pointer",
        },
        edges: {
          size: (_, state, graphState) => (graphState.focus !== null && !state.isHighlighted ? 0.5 : 1),
          color: (_, state, graphState) => (graphState.focus !== null && !state.isHighlighted ? tokens.border : tokens["border-strong"]),
        },
      },
    } as Options;
  }, [tokens, labelDensity, compact]);

  return (
    <div className="relative h-full">
      <Button variant="outline" size="sm" className="absolute top-2 right-2 z-10" aria-pressed={list} onClick={() => setList(!list)}>Lista de conexiones</Button>
      {list ? (
        <ul className="h-full overflow-y-auto px-4 pt-12 text-sm">
          {graph.nodes().map((id) => (
            <li key={id} className="border-b py-2">
              <button className="font-medium underline" onClick={() => openNote(id)}>{graph.getNodeAttribute(id, "label")}</button>
              <p>{graph.neighbors(id).map((peer) => graph.getNodeAttribute(peer, "label")).join(", ") || "Sin conexiones"}</p>
            </li>
          ))}
        </ul>
      ) : <SigmaContainer graph={graph} options={options} className="h-full w-full bg-transparent!" style={{ background: "transparent" }}>
      <Interactions centerId={centerId} matches={matches} />
    </SigmaContainer>}
    </div>
  );
}
