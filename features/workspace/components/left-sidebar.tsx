import { FileExplorer } from "@/features/explorer/file-explorer";
import { SearchPanel } from "@/features/search/search-panel";
import { TagsPanel } from "@/features/search/tags-panel";
import { VaultSwitcher } from "@/features/vault/vault-switcher";
import { useWorkspaceStore } from "../store";

export function LeftSidebar() {
  const panel = useWorkspaceStore((state) => state.leftPanel);
  return (
    <aside aria-label="Navegación" className="flex h-full flex-col bg-panel">
      <VaultSwitcher />
      {panel === "files" && <FileExplorer />}
      {panel === "search" && <SearchPanel />}
      {panel === "tags" && <TagsPanel />}
    </aside>
  );
}
