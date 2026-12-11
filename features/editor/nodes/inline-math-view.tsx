import { NodeViewWrapper, type ReactNodeViewProps } from "@tiptap/react";
import { cn, Input, Popover, PopoverContent, PopoverTrigger } from "ues-ui";
import { MathPreview } from "../previews";

export function InlineMathView({ node, editor, selected, updateAttributes }: ReactNodeViewProps) {
  const source = node.attrs.source as string;
  const math = <MathPreview source={source} inline />;
  if (!editor.isEditable) return <NodeViewWrapper as="span">{math}</NodeViewWrapper>;
  return (
    <NodeViewWrapper as="span">
      <Popover>
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label={`Editar ecuación ${source}`}
            className={cn("cursor-pointer rounded-sm px-0.5 hover:bg-accent", selected && "bg-accent")}
          >
            {math}
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-72 p-2">
          <Input
            aria-label="Código LaTeX"
            spellCheck={false}
            className="font-mono text-[13px]"
            value={source}
            onChange={(event) => updateAttributes({ source: event.target.value })}
          />
        </PopoverContent>
      </Popover>
    </NodeViewWrapper>
  );
}
