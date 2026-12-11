import { NodeViewContent, NodeViewWrapper, type ReactNodeViewProps } from "@tiptap/react";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "ues-ui";
import { IconButton } from "@/components/common/icon-button";
import { CODE_LANGUAGES } from "@/lib/highlighter";

export function CodeBlockView({ node, editor, updateAttributes }: ReactNodeViewProps) {
  const language = (node.attrs.language as string | null) ?? "text";
  const label = CODE_LANGUAGES.find((item) => item.value === language)?.label ?? language;
  const copy = async () => {
    await navigator.clipboard.writeText(node.textContent);
    toast.success("Código copiado");
  };
  return (
    <NodeViewWrapper className="my-4 overflow-hidden rounded-lg border bg-card">
      <div contentEditable={false} className="flex h-9 items-center justify-between border-b bg-panel pr-1 pl-2">
        {editor.isEditable ? (
          <Select value={language} onValueChange={(value) => updateAttributes({ language: value })}>
            <SelectTrigger size="sm" aria-label="Lenguaje" className="h-7 border-0 bg-transparent px-1.5 text-xs shadow-none">
              <SelectValue>{label}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {CODE_LANGUAGES.map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        ) : (
          <span className="px-1.5 text-xs text-muted-foreground">{label}</span>
        )}
        <IconButton label="Copiar código" size="icon-xs" onClick={copy}>
          <Copy />
        </IconButton>
      </div>
      <pre className="scrollbar-thin overflow-x-auto px-4 py-3 font-mono text-[13px] leading-relaxed" spellCheck={false}>
        <NodeViewContent<"code"> as="code" />
      </pre>
    </NodeViewWrapper>
  );
}
