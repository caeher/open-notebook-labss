import type { FolderId, NoteId } from "@/lib/types";

export type TabView =
  | { kind: "note"; noteId: NoteId }
  /** Todas las notas compiladas en orden del árbol; `folderId` limita a una carpeta. */
  | { kind: "document"; folderId?: FolderId | null }
  | { kind: "home" }
  | { kind: "graph" }
  | { kind: "references" }
  | { kind: "assistant" };

export type NoteMode = "edit" | "read";
export type SplitDirection = "horizontal" | "vertical";

export interface Tab {
  id: string;
  view: TabView;
  mode: NoteMode;
  /** Vistas anteriores y siguientes de la pestaña, como en un navegador. */
  back?: TabView[];
  forward?: TabView[];
  /** Una pestaña fijada no se reemplaza al seguir un enlace: se abre otra al lado. */
  pinned?: boolean;
}

/** Límite del historial de cada pestaña. */
export const HISTORY_LIMIT = 50;

/** Cambia la vista de una pestaña guardando la actual en su historial. */
export function navigateTab(tab: Tab, view: TabView): Tab {
  if (sameView(tab.view, view)) return tab;
  return { ...tab, view, back: [...(tab.back ?? []), tab.view].slice(-HISTORY_LIMIT), forward: [] };
}

/** Avanza (`steps` > 0) o retrocede (`steps` < 0) en el historial de la pestaña. */
export function stepTab(tab: Tab, steps: number): Tab {
  const back = [...(tab.back ?? [])];
  const forward = [...(tab.forward ?? [])];
  let view = tab.view;
  for (let i = 0; i < Math.abs(steps); i += 1) {
    const next = steps < 0 ? back.pop() : forward.shift();
    if (!next) break;
    if (steps < 0) forward.unshift(view);
    else back.push(view);
    view = next;
  }
  return view === tab.view ? tab : { ...tab, view, back, forward };
}

export interface Pane {
  id: string;
  tabs: Tab[];
  activeTabId: string | null;
}

/** Árbol de divisiones: las hojas apuntan a un panel por su id. */
export type LayoutNode =
  | { type: "pane"; id: string }
  | { type: "split"; id: string; direction: SplitDirection; children: LayoutNode[] };

export const newId = () => crypto.randomUUID();

export const createTab = (view: TabView, mode: NoteMode = "edit"): Tab => ({ id: newId(), view, mode });

export const createPane = (tabs: Tab[] = []): Pane => ({
  id: newId(),
  tabs,
  activeTabId: tabs[0]?.id ?? null,
});

export function sameView(a: TabView, b: TabView): boolean {
  if (a.kind === "note" && b.kind === "note") return a.noteId === b.noteId;
  if (a.kind === "document" && b.kind === "document") return (a.folderId ?? null) === (b.folderId ?? null);
  return a.kind === b.kind;
}

/** Vistas de lectura de notas: navegar entre ellas reutiliza la pestaña. */
export const isDocumentView = (view: TabView) => view.kind === "note" || view.kind === "document";

/** Añade un panel junto a otro; anida una división si cambia la dirección. */
export function splitLayout(
  node: LayoutNode,
  paneId: string,
  addedId: string,
  direction: SplitDirection,
): LayoutNode {
  const added: LayoutNode = { type: "pane", id: addedId };
  if (node.type === "pane") {
    return node.id === paneId ? { type: "split", id: newId(), direction, children: [node, added] } : node;
  }
  const at = node.children.findIndex((child) => child.type === "pane" && child.id === paneId);
  if (at >= 0 && node.direction === direction) {
    return { ...node, children: node.children.toSpliced(at + 1, 0, added) };
  }
  return {
    ...node,
    children: node.children.map((child) => splitLayout(child, paneId, addedId, direction)),
  };
}

/** Quita un panel y simplifica las divisiones que quedan con un solo hijo. */
export function removeFromLayout(node: LayoutNode, paneId: string): LayoutNode | null {
  if (node.type === "pane") return node.id === paneId ? null : node;
  const children = node.children.flatMap((child) => removeFromLayout(child, paneId) ?? []);
  if (children.length === 0) return null;
  return children.length === 1 ? children[0] : { ...node, children };
}
