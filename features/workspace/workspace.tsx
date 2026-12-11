"use client";

import { useDefaultLayout } from "react-resizable-panels";
import { X } from "lucide-react";
import { useEffect } from "react";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
  Sheet,
  SheetContent,
  SheetClose,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "ues-ui";
import { CommandPalette } from "@/features/commands/command-palette";
import { QuickSwitcher } from "@/features/commands/quick-switcher";
import { useGlobalShortcuts } from "@/features/commands/use-global-shortcuts";
import { Inspector } from "@/features/inspector/inspector";
import { SettingsDialog } from "@/features/settings/settings-dialog";
import { useVaultStore } from "@/features/vault/store";
import { VaultDialogs } from "@/features/vault/vault-switcher";
import { useCompactLayout } from "@/lib/use-compact-layout";
import { LeftSidebar } from "./components/left-sidebar";
import { LayoutView } from "./components/layout-view";
import { MobileNav, MobileTopBar } from "./components/mobile-bars";
import { PaneView } from "./components/pane-view";
import { Ribbon } from "./components/ribbon";
import { StatusBar } from "./components/status-bar";
import { WorkspaceDnd } from "./components/workspace-dnd";
import { useWorkspaceStore } from "./store";

export function Workspace() {
  const isMobile = useCompactLayout();
  const { leftOpen, rightOpen, mobileDrawer, setMobileDrawer, layout, activePaneId } = useWorkspaceStore();
  const notes = useVaultStore((state) => state.notes);
  const sync = useVaultStore((state) => state.sync);
  const activeVaultId = useVaultStore((state) => state.activeVaultId);

  useGlobalShortcuts();
  useEffect(() => {
    void useVaultStore.getState().load();
  }, []);
  // Cada investigación conserva sus propias pestañas.
  useEffect(() => {
    if (activeVaultId) useWorkspaceStore.getState().restoreSession(activeVaultId);
  }, [activeVaultId]);
  // Cierra las pestañas de notas eliminadas.
  useEffect(() => {
    if (sync !== "loading") useWorkspaceStore.getState().closeMissingNotes(new Set(notes.map((n) => n.id)));
  }, [notes, sync]);

  const { defaultLayout, onLayoutChanged } = useDefaultLayout({
    id: "open-notebook-labs:panels",
    panelIds: [...(leftOpen ? ["left"] : []), "center", ...(rightOpen ? ["right"] : [])],
  });

  const center = (
    <main className="flex h-full min-w-0 flex-col" aria-label="Documentos">
      {/* En móvil solo cabe un panel: se muestra el activo, sin divisiones. */}
      {isMobile ? <PaneView paneId={activePaneId} compact /> : <LayoutView node={layout} />}
    </main>
  );

  return (
    <WorkspaceDnd>
      <div className="flex h-dvh flex-col bg-background">
        {isMobile && <MobileTopBar />}
        <div className="flex min-h-0 flex-1">
          {!isMobile && <Ribbon />}
          {isMobile ? (
            <>
              <div className="min-w-0 flex-1">{center}</div>
              <Sheet open={mobileDrawer !== null} onOpenChange={(open) => !open && setMobileDrawer(null)}>
                {/* El hueco a la derecha deja sitio al botón de cerrar de la hoja. */}
                <SheetContent
                  showCloseButton={false}
                  side={mobileDrawer === "right" ? "right" : "left"}
                  // Sin foco automático: en táctil abriría un tooltip y, en búsqueda, el teclado.
                  onOpenAutoFocus={(event) => event.preventDefault()}
                  className="w-[88vw] max-w-sm gap-0 p-0 [&_[role=tablist]]:pr-11 [&>aside>header]:pr-11 [&>aside>button:first-child]:pr-11"
                >
                  <SheetClose aria-label="Cerrar panel" className="absolute right-3 top-3"><X className="size-4" /></SheetClose>
                  <SheetHeader className="sr-only">
                    <SheetTitle>{mobileDrawer === "right" ? "Detalles de la nota" : "Navegación"}</SheetTitle>
                    <SheetDescription>Panel lateral</SheetDescription>
                  </SheetHeader>
                  {mobileDrawer === "right" ? <Inspector /> : <LeftSidebar />}
                </SheetContent>
              </Sheet>
            </>
          ) : (
            <ResizablePanelGroup orientation="horizontal" id="workspace" defaultLayout={defaultLayout} onLayoutChanged={onLayoutChanged}>
              {leftOpen && (
                <>
                  <ResizablePanel id="left" defaultSize="264px" minSize="200px" maxSize="40%">
                    <LeftSidebar />
                  </ResizablePanel>
                  <ResizableHandle />
                </>
              )}
              <ResizablePanel id="center" minSize="30%">
                {center}
              </ResizablePanel>
              {rightOpen && (
                <>
                  <ResizableHandle />
                  <ResizablePanel id="right" defaultSize="300px" minSize="240px" maxSize="40%">
                    <Inspector />
                  </ResizablePanel>
                </>
              )}
            </ResizablePanelGroup>
          )}
        </div>
        {isMobile ? <MobileNav /> : <StatusBar />}
      </div>
      <CommandPalette />
      <QuickSwitcher />
      <SettingsDialog />
      <VaultDialogs />
    </WorkspaceDnd>
  );
}
