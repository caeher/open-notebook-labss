import { createCodePlugin } from "@streamdown/code";
import { createMathPlugin } from "@streamdown/math";
import "katex/dist/katex.min.css";
import { createContext, memo, useContext, type ComponentProps } from "react";
import { Streamdown, type Components } from "streamdown";
import { AiCitation } from "ues-ui";
import { useWorkspaceStore } from "@/features/workspace/store";
import { CODE_THEMES } from "@/lib/highlighter";
import type { SearchHit } from "@/lib/types";

const plugins = {
  code: createCodePlugin({ themes: [CODE_THEMES[0], CODE_THEMES[1]] }),
  math: createMathPlugin(),
};

const SourcesContext = createContext<SearchHit[]>([]);

/**
 * Las citas llegan como enlaces `#fuente-n`. AiCitation abre por defecto
 * una pestaña del navegador; aquí se intercepta para abrir la nota.
 */
function CitationLink({ href, children, ...rest }: ComponentProps<"a"> & { node?: unknown }) {
  // Streamdown añade el nodo hast, que no debe llegar al DOM.
  const { node, ...props } = rest;
  void node;
  const sources = useContext(SourcesContext);
  const openNote = useWorkspaceStore((state) => state.openNote);
  const n = Number(/^#fuente-(\d+)$/.exec(href ?? "")?.[1]);
  const source = sources[n - 1];
  if (!source) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className="text-info underline underline-offset-2" {...props}>
        {children}
      </a>
    );
  }
  return (
    <AiCitation
      n={n}
      title={source.title}
      href={href}
      target={undefined}
      onClick={(event) => {
        event.preventDefault();
        openNote(source.noteId, { newTab: true });
      }}
    />
  );
}

const components = { a: CitationLink } as Components;

interface AssistantMarkdownProps {
  text: string;
  sources: SearchHit[];
  streaming: boolean;
}

export const AssistantMarkdown = memo(function AssistantMarkdown({ text, sources, streaming }: AssistantMarkdownProps) {
  return (
    <SourcesContext value={sources}>
      <Streamdown
        plugins={plugins}
        isAnimating={streaming}
        components={components}
        linkSafety={{ enabled: false }}
        // Streamdown pinta tablas y código con bg-sidebar, que en ues-ui es siempre oscuro.
        className="text-[15px] leading-relaxed [--color-sidebar:var(--panel)] [--sidebar:var(--panel)] [&_table]:text-sm"
      >
        {text}
      </Streamdown>
    </SourcesContext>
  );
});
