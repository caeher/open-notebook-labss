import { NodeViewWrapper, useEditorState, type ReactNodeViewProps } from "@tiptap/react";
import { cn, Tooltip, TooltipContent, TooltipTrigger } from "ues-ui";
import { authorsOf, yearOf } from "@/features/references/lib/citations";
import { useVaultStore } from "@/features/vault/store";
import { citedKeys } from "../extensions/citation";

export function CitationView({ node, editor, selected }: ReactNodeViewProps) {
  const key = node.attrs.key as string;
  const reference = useVaultStore((state) => state.references.find((item) => item.id === key));
  const number = useEditorState({ editor, selector: ({ editor }) => citedKeys(editor).indexOf(key) + 1 });
  const detail = reference
    ? `${authorsOf(reference)} (${yearOf(reference) ?? "s. f."}). ${reference.title}`
    : `No existe la referencia «${key}»`;
  return (
    <NodeViewWrapper as="span">
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            aria-label={`Cita ${number}: ${detail}`}
            onClick={() =>
              editor.view.dom
                .closest("[data-note-view]")
                ?.querySelector(`[data-reference="${CSS.escape(key)}"]`)
                ?.scrollIntoView({ block: "center", behavior: "smooth" })
            }
            className={cn(
              "cursor-pointer rounded-xs text-[0.9em] text-info tabular-nums hover:underline",
              !reference && "text-destructive",
              selected && "bg-info-subtle",
            )}
          >
            [{reference ? number : "?"}]
          </button>
        </TooltipTrigger>
        <TooltipContent className="max-w-xs">{detail}</TooltipContent>
      </Tooltip>
    </NodeViewWrapper>
  );
}
