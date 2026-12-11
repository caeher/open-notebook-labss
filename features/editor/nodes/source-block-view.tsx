import { NodeViewWrapper, type ReactNodeViewProps } from "@tiptap/react";
import { Check, Copy, Pencil } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { cn, Textarea } from "ues-ui";
import { IconButton } from "@/components/common/icon-button";
import type { SourceBlockOptions } from "../extensions/source-block";

/** Vista previa en vivo con el código fuente debajo mientras se edita. */
export function SourceBlockView({ node, extension, editor, selected, updateAttributes, getPos }: ReactNodeViewProps) {
  const { Preview, label, icon: Icon, placeholder } = extension.options as SourceBlockOptions;
  const source = node.attrs.source as string;
  const [editing, setEditing] = useState(source === "");
  const showSource = editing && editor.isEditable;

  const finish = () => {
    setEditing(false);
    const pos = getPos();
    if (pos !== undefined) editor.chain().focus().setNodeSelection(pos).run();
  };

  return (
    <NodeViewWrapper
      className={cn(
        "group/source relative my-4 rounded-lg border border-transparent px-4 py-3 transition-colors",
        editor.isEditable && "hover:border-border",
        (selected || showSource) && "border-border-strong bg-card",
      )}
      onDoubleClick={() => editor.isEditable && setEditing(true)}
    >
      <div contentEditable={false}>
        {source.trim() ? (
          <Preview source={source} />
        ) : (
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Icon className="size-4" /> {label}
          </p>
        )}
        {editor.isEditable && (
          <div className="absolute top-2 right-2 opacity-0 transition-opacity group-hover/source:opacity-100 focus-within:opacity-100">
            <IconButton label="Copiar fuente" size="icon-xs" variant="outline" onClick={async () => {
              try { await navigator.clipboard.writeText(source); toast.success("Fuente copiada"); }
              catch { toast.error("No se pudo copiar la fuente"); }
            }}><Copy /></IconButton>
            <IconButton
              label={showSource ? "Terminar edición" : `Editar: ${label}`}
              size="icon-xs"
              variant="outline"
              onClick={() => (showSource ? finish() : setEditing(true))}
            >
              {showSource ? <Check /> : <Pencil />}
            </IconButton>
          </div>
        )}
        {showSource && (
          <Textarea
            autoFocus
            aria-label={`Código fuente: ${label}`}
            spellCheck={false}
            className="mt-3 font-mono text-[13px]"
            placeholder={placeholder}
            value={source}
            onChange={(event) => updateAttributes({ source: event.target.value })}
            onKeyDown={(event) => {
              if (event.key === "Escape" || (event.key === "Enter" && (event.ctrlKey || event.metaKey))) {
                event.preventDefault();
                finish();
              }
            }}
          />
        )}
      </div>
    </NodeViewWrapper>
  );
}
