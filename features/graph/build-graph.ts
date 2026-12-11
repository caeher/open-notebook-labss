import Graph from "graphology";
import forceAtlas2 from "graphology-layout-forceatlas2";
import type { Folder, Note, NoteLink } from "@/lib/types";

export type ColorBy = "folder" | "tag";

export interface NodeAttributes {
  label: string;
  x: number;
  y: number;
  size: number;
  color: string;
  group: string;
}

export interface GraphFilters {
  tags: string[];
  folders: string[];
  showOrphans: boolean;
}

/** Cinco series validadas para daltonismo; el resto se agrupa como «Otras». */
export const SERIES = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];
export const OTHER = "Otras";

export const topFolderOf = (folders: Folder[], id: string | null): Folder | undefined => {
  let folder = folders.find((item) => item.id === id);
  while (folder?.parentId) folder = folders.find((item) => item.id === folder?.parentId);
  return folder;
};

/** Grupos con color, en orden fijo: el color sigue a la entidad, no al filtro. */
export function groupsFor(notes: Note[], folders: Folder[], colorBy: ColorBy): string[] {
  if (colorBy === "folder") {
    return folders.filter((folder) => folder.parentId === null).map((folder) => folder.name).sort((a, b) => a.localeCompare(b, "es")).slice(0, SERIES.length);
  }
  const counts = new Map<string, number>();
  for (const tag of notes.flatMap((note) => note.tags)) counts.set(tag, (counts.get(tag) ?? 0) + 1);
  return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "es")).slice(0, SERIES.length).map(([tag]) => tag);
}

export function groupOf(note: Note, folders: Folder[], colorBy: ColorBy, groups: string[]): string {
  const name = colorBy === "folder" ? topFolderOf(folders, note.folderId)?.name : note.tags.find((tag) => groups.includes(tag));
  return name && groups.includes(name) ? name : OTHER;
}

/** Posición inicial determinista para que el diseño no cambie entre visitas. */
const seed = (id: string, i: number, total: number) => {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  const angle = (i / total) * Math.PI * 2;
  const radius = 10 + (Math.abs(hash) % 10);
  return { x: Math.cos(angle) * radius, y: Math.sin(angle) * radius };
};

interface BuildOptions {
  notes: Note[];
  folders: Folder[];
  links: NoteLink[];
  colorBy: ColorBy;
  /** Resuelve `var(--token)` a un color real; Sigma dibuja en WebGL. */
  resolveColor: (cssColor: string) => string;
  filters?: GraphFilters;
}

export function buildGraph({ notes, folders, links, colorBy, resolveColor, filters }: BuildOptions) {
  const groups = groupsFor(notes, folders, colorBy);
  const linked = new Set(links.flatMap((link) => [link.source, link.target]));
  const visible = notes.filter((note) => {
    if (!filters) return true;
    if (!filters.showOrphans && !linked.has(note.id)) return false;
    if (filters.tags.length > 0 && !note.tags.some((tag) => filters.tags.includes(tag))) return false;
    const top = topFolderOf(folders, note.folderId)?.id ?? "";
    return filters.folders.length === 0 || filters.folders.includes(top);
  });

  const graph = new Graph<NodeAttributes>({ type: "undirected", multi: false });
  visible.forEach((note, i) => {
    const group = groupOf(note, folders, colorBy, groups);
    const index = groups.indexOf(group);
    graph.addNode(note.id, {
      label: note.title,
      ...seed(note.id, i, visible.length),
      size: 4,
      group,
      color: resolveColor(index >= 0 ? SERIES[index] : "var(--subtle-foreground)"),
    });
  });
  for (const { source, target } of links) {
    if (graph.hasNode(source) && graph.hasNode(target) && !graph.hasEdge(source, target)) graph.addEdge(source, target);
  }
  graph.forEachNode((node) => graph.setNodeAttribute(node, "size", 4 + Math.sqrt(graph.degree(node)) * 3));
  if (graph.order > 1) {
    forceAtlas2.assign(graph, { iterations: 250, settings: { ...forceAtlas2.inferSettings(graph), gravity: 1.2, scalingRatio: 8 } });
  }
  return { graph, groups };
}
