import { Hash } from "lucide-react";
import { EmptyState } from "@/components/common/empty-state";
import { PanelHeader } from "@/components/common/panel-header";
import { useTags } from "@/features/vault/store";
import { useWorkspaceStore } from "@/features/workspace/store";

export function TagsPanel() {
  const tags = useTags();
  const searchFor = useWorkspaceStore((state) => state.searchFor);
  return (
    <>
      <PanelHeader title="Etiquetas" />
      {tags.length === 0 ? (
        <EmptyState compact icon={Hash} title="Sin etiquetas" />
      ) : (
        <ul className="scrollbar-thin min-h-0 flex-1 overflow-y-auto p-1.5" aria-label="Etiquetas de la bóveda">
          {tags.map(({ tag, count }) => (
            <li key={tag}>
              <button
                type="button"
                onClick={() => searchFor(`#${tag}`)}
                className="flex h-7 w-full items-center gap-2 rounded-md px-2 text-[13px] text-muted-foreground hover:bg-accent hover:text-foreground"
              >
                <Hash className="size-3.5 text-subtle-foreground" />
                <span className="flex-1 truncate text-left">{tag}</span>
                <span className="tabular text-xs text-subtle-foreground">{count}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
