import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { NoteId, VaultId } from "@/lib/types";
import {
  createPane,
  createTab,
  isDocumentView,
  navigateTab,
  removeFromLayout,
  sameView,
  stepTab,
  splitLayout,
  type LayoutNode,
  type Pane,
  type SplitDirection,
  type Tab,
  type TabView,
} from "./layout";

export type LeftPanel = "files" | "search" | "tags";
/** Pestañas del panel derecho. */
export type InspectorTab = "agent" | "backlinks" | "mentions" | "outline" | "graph" | "tags" | "properties";
export type Overlay = "commands" | "switcher" | "settings" | null;
/** En móvil los paneles laterales son cajones y solo se abre uno. */
export type MobileDrawer = "left" | "right" | null;

/** Pestañas y divisiones de una investigación; se guardan al cambiar de investigación. */
interface Session {
  panes: Record<string, Pane>;
  layout: LayoutNode;
  activePaneId: string;
}

interface WorkspaceState extends Session {
  /** Investigación a la que pertenecen las pestañas abiertas. */
  vaultId: VaultId | null;
  sessions: Record<VaultId, Session>;
  leftPanel: LeftPanel;
  leftOpen: boolean;
  rightOpen: boolean;
  inspectorTab: InspectorTab;
  mobileDrawer: MobileDrawer;
  overlay: Overlay;
  searchQuery: string;

  open: (view: TabView, options?: { paneId?: string; newTab?: boolean }) => void;
  openNote: (noteId: NoteId, options?: { paneId?: string; newTab?: boolean }) => void;
  activateTab: (paneId: string, tabId: string) => void;
  activatePane: (paneId: string) => void;
  closeTab: (paneId: string, tabId: string) => void;
  closeOtherTabs: (paneId: string, tabId: string) => void;
  moveTab: (from: string, tabId: string, to: string, index: number) => void;
  cycleTab: (step: 1 | -1) => void;
  toggleMode: (paneId?: string) => void;
  split: (direction: SplitDirection, paneId?: string) => void;
  closeMissingNotes: (existing: Set<NoteId>) => void;
  goBack: (paneId?: string, steps?: number) => void;
  goForward: (paneId?: string, steps?: number) => void;
  togglePin: (paneId: string, tabId: string) => void;
  /** Guarda las pestañas de la investigación actual y recupera las de `vaultId`. */
  restoreSession: (vaultId: VaultId) => void;
  forgetSession: (vaultId: VaultId) => void;

  showLeftPanel: (panel: LeftPanel) => void;
  toggleLeft: () => void;
  toggleRight: () => void;
  setInspectorTab: (tab: InspectorTab) => void;
  /** Abre el panel derecho (o su cajón en móvil) en una pestaña concreta. */
  showInspector: (tab: InspectorTab) => void;
  setMobileDrawer: (drawer: MobileDrawer) => void;
  setOverlay: (overlay: Overlay) => void;
  searchFor: (query: string) => void;
}

const initialPane = (): Pane => {
  const tabs = [
    createTab({ kind: "note", noteId: "cafe-bajo-sombra" }),
    createTab({ kind: "home" }),
  ];
  return createPane(tabs);
};

const freshSession = (): Session => {
  const pane = createPane([createTab({ kind: "home" })]);
  return { panes: { [pane.id]: pane }, layout: { type: "pane", id: pane.id }, activePaneId: pane.id };
};

const withoutMissing = (views: TabView[] | undefined, existing: Set<NoteId>) =>
  views?.filter((view) => view.kind !== "note" || existing.has(view.noteId));

const withTabs = (pane: Pane, tabs: Tab[], preferred = pane.activeTabId): Pane => {
  if (tabs.some((tab) => tab.id === preferred)) return { ...pane, tabs, activeTabId: preferred };
  const closedAt = pane.tabs.findIndex((tab) => tab.id === pane.activeTabId);
  return { ...pane, tabs, activeTabId: tabs[Math.min(Math.max(closedAt, 0), tabs.length - 1)]?.id ?? null };
};

/** Guarda el panel o, si quedó vacío y hay otros, lo elimina del diseño. */
function commitPane(state: WorkspaceState, pane: Pane): Partial<WorkspaceState> {
  const panes = { ...state.panes, [pane.id]: pane };
  if (pane.tabs.length > 0 || Object.keys(panes).length === 1) return { panes };
  delete panes[pane.id];
  const layout = removeFromLayout(state.layout, pane.id) ?? state.layout;
  const activePaneId = state.activePaneId === pane.id ? Object.keys(panes)[0] : state.activePaneId;
  return { panes, layout, activePaneId };
}

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set, get) => {
      const first = initialPane();
      return {
        panes: { [first.id]: first },
        layout: { type: "pane", id: first.id },
        activePaneId: first.id,
        vaultId: null,
        sessions: {},
        leftPanel: "files",
        leftOpen: true,
        rightOpen: true,
        inspectorTab: "backlinks",
        mobileDrawer: null,
        overlay: null,
        searchQuery: "",

        open(view, { paneId, newTab = false } = {}) {
          set((state) => {
            const pane = state.panes[paneId ?? state.activePaneId];
            const existing = pane.tabs.find((tab) => sameView(tab.view, view));
            const current = pane.tabs.find((tab) => tab.id === pane.activeTabId);
            let next: Pane;
            if (existing) {
              next = { ...pane, activeTabId: existing.id };
            } else if (!newTab && current && !current.pinned && isDocumentView(current.view) && isDocumentView(view)) {
              // Como en Obsidian, navegar entre notas (o desde el documento completo)
              // reutiliza la pestaña activa y guarda la vista anterior en su historial.
              next = {
                ...pane,
                tabs: pane.tabs.map((tab) => (tab.id === current.id ? navigateTab(tab, view) : tab)),
              };
            } else {
              // El documento completo se abre para leer; las notas, para editar.
              const tab = createTab(view, view.kind === "document" ? "read" : "edit");
              const at = pane.tabs.findIndex((item) => item.id === pane.activeTabId);
              next = { ...pane, tabs: pane.tabs.toSpliced(at + 1, 0, tab), activeTabId: tab.id };
            }
            return {
              panes: { ...state.panes, [pane.id]: next },
              activePaneId: pane.id,
              mobileDrawer: null,
            };
          });
        },
        openNote: (noteId, options) => get().open({ kind: "note", noteId }, options),

        activateTab: (paneId, tabId) =>
          set((state) => ({
            panes: { ...state.panes, [paneId]: { ...state.panes[paneId], activeTabId: tabId } },
            activePaneId: paneId,
          })),
        activatePane: (paneId) => {
          if (get().activePaneId !== paneId) set({ activePaneId: paneId });
        },
        closeTab: (paneId, tabId) =>
          set((state) => {
            const pane = state.panes[paneId];
            return commitPane(state, withTabs(pane, pane.tabs.filter((tab) => tab.id !== tabId)));
          }),
        closeOtherTabs: (paneId, tabId) =>
          set((state) => {
            const pane = state.panes[paneId];
            return commitPane(state, withTabs(pane, pane.tabs.filter((tab) => tab.id === tabId), tabId));
          }),
        moveTab: (from, tabId, to, index) =>
          set((state) => {
            const source = state.panes[from];
            const tab = source?.tabs.find((item) => item.id === tabId);
            if (!tab || !state.panes[to]) return state;
            const rest = source.tabs.filter((item) => item.id !== tabId);
            if (from === to) {
              const pane = { ...source, tabs: rest.toSpliced(index, 0, tab), activeTabId: tabId };
              return { panes: { ...state.panes, [from]: pane }, activePaneId: from };
            }
            const target = state.panes[to];
            const moved = { ...target, tabs: target.tabs.toSpliced(index, 0, tab), activeTabId: tabId };
            const next = { ...state, panes: { ...state.panes, [to]: moved }, activePaneId: to };
            return { activePaneId: to, ...commitPane(next, withTabs(source, rest)) };
          }),
        cycleTab: (step) =>
          set((state) => {
            const pane = state.panes[state.activePaneId];
            if (pane.tabs.length < 2) return state;
            const at = pane.tabs.findIndex((tab) => tab.id === pane.activeTabId);
            const next = pane.tabs[(at + step + pane.tabs.length) % pane.tabs.length];
            return { panes: { ...state.panes, [pane.id]: { ...pane, activeTabId: next.id } } };
          }),
        toggleMode: (paneId) =>
          set((state) => {
            const pane = state.panes[paneId ?? state.activePaneId];
            const tabs = pane.tabs.map((tab) =>
              tab.id === pane.activeTabId
                ? { ...tab, mode: tab.mode === "edit" ? ("read" as const) : ("edit" as const) }
                : tab,
            );
            return { panes: { ...state.panes, [pane.id]: { ...pane, tabs } } };
          }),
        split: (direction, paneId) =>
          set((state) => {
            const source = state.panes[paneId ?? state.activePaneId];
            const current = source.tabs.find((tab) => tab.id === source.activeTabId);
            const added = createPane([createTab(current?.view ?? { kind: "home" }, current?.mode)]);
            return {
              panes: { ...state.panes, [added.id]: added },
              layout: splitLayout(state.layout, source.id, added.id, direction),
              activePaneId: added.id,
            };
          }),
        closeMissingNotes: (existing) =>
          set((state) => {
            let next = state;
            for (const pane of Object.values(state.panes)) {
              const missing = (view: TabView) => view.kind === "note" && !existing.has(view.noteId);
              const stale = pane.tabs.some((t) => missing(t.view) || t.back?.some(missing) || t.forward?.some(missing));
              if (!stale) continue;
              const tabs = pane.tabs
                .filter((t) => !missing(t.view))
                .map((t) => ({ ...t, back: withoutMissing(t.back, existing), forward: withoutMissing(t.forward, existing) }));
              next = { ...next, ...commitPane(next, withTabs(pane, tabs)) };
            }
            return next;
          }),
        goBack: (paneId, steps = 1) => get().goForward(paneId, -steps),
        goForward: (paneId, steps = 1) =>
          set((state) => {
            const pane = state.panes[paneId ?? state.activePaneId];
            const tab = pane?.tabs.find((item) => item.id === pane.activeTabId);
            if (!tab) return state;
            const moved = stepTab(tab, steps);
            if (moved === tab) return state;
            const tabs = pane.tabs.map((item) => (item.id === tab.id ? moved : item));
            return { panes: { ...state.panes, [pane.id]: { ...pane, tabs } }, activePaneId: pane.id };
          }),
        togglePin: (paneId, tabId) =>
          set((state) => {
            const pane = state.panes[paneId];
            const tabs = pane.tabs.map((tab) => (tab.id === tabId ? { ...tab, pinned: !tab.pinned } : tab));
            // Las fijadas van primero, como en los navegadores.
            const ordered = [...tabs.filter((tab) => tab.pinned), ...tabs.filter((tab) => !tab.pinned)];
            return { panes: { ...state.panes, [paneId]: { ...pane, tabs: ordered } } };
          }),
        restoreSession: (vaultId) =>
          set((state) => {
            if (state.vaultId === vaultId) return state;
            // La primera vez se adoptan las pestañas guardadas antes de existir investigaciones.
            if (state.vaultId === null) return { vaultId };
            const { panes, layout, activePaneId } = state;
            const sessions = { ...state.sessions, [state.vaultId]: { panes, layout, activePaneId } };
            const restored = sessions[vaultId] ?? freshSession();
            delete sessions[vaultId];
            return { ...restored, sessions, vaultId, mobileDrawer: null };
          }),
        forgetSession: (vaultId) =>
          set((state) => {
            const sessions = { ...state.sessions };
            delete sessions[vaultId];
            return { sessions };
          }),

        showLeftPanel: (leftPanel) =>
          set((state) => ({
            leftPanel,
            leftOpen: !(state.leftOpen && state.leftPanel === leftPanel),
            mobileDrawer: "left",
          })),
        toggleLeft: () => set((state) => ({ leftOpen: !state.leftOpen })),
        toggleRight: () => set((state) => ({ rightOpen: !state.rightOpen })),
        setInspectorTab: (inspectorTab) => set({ inspectorTab }),
        showInspector: (inspectorTab) => set({ inspectorTab, rightOpen: true, mobileDrawer: "right" }),
        setMobileDrawer: (mobileDrawer) => set({ mobileDrawer }),
        setOverlay: (overlay) => set({ overlay }),
        searchFor: (searchQuery) =>
          set({ searchQuery, leftPanel: "search", leftOpen: true, mobileDrawer: "left", overlay: null }),
      };
    },
    {
      name: "open-notebook-labs:workspace",
      partialize: ({ panes, layout, activePaneId, vaultId, sessions, leftPanel, leftOpen, rightOpen, inspectorTab }) => ({
        panes,
        layout,
        activePaneId,
        vaultId,
        sessions,
        leftPanel,
        leftOpen,
        rightOpen,
        inspectorTab,
      }),
    },
  ),
);

export const useActiveTab = () =>
  useWorkspaceStore((state) => {
    const pane = state.panes[state.activePaneId];
    return pane?.tabs.find((tab) => tab.id === pane.activeTabId);
  });

export function useActiveNoteId(): NoteId | null {
  const view = useActiveTab()?.view;
  return view?.kind === "note" ? view.noteId : null;
}
