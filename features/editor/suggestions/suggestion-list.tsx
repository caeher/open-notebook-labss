import { useEffect, useImperativeHandle, useRef, useState, type Ref } from "react";
import { cn } from "ues-ui";
import type { SuggestionItem } from "./renderer";

export interface SuggestionListHandle {
  onKeyDown: (event: KeyboardEvent) => boolean;
}

interface SuggestionListProps {
  items: SuggestionItem[];
  command: (item: SuggestionItem) => void;
  label: string;
  ref?: Ref<SuggestionListHandle>;
}

/**
 * El foco permanece en el editor, por eso no usa Command de ues-ui:
 * cmdk necesita su propio campo de texto para la navegación.
 */
export function SuggestionList({ items, command, label, ref }: SuggestionListProps) {
  const [selection, setSelection] = useState({ items, index: 0 });
  const index = selection.items === items ? selection.index : 0;
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [index]);

  useImperativeHandle(ref, () => ({
    onKeyDown: (event) => {
      if (items.length === 0) return false;
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        const step = event.key === "ArrowDown" ? 1 : -1;
        setSelection({ items, index: (index + step + items.length) % items.length });
        return true;
      }
      if (event.key === "Enter" || event.key === "Tab") {
        command(items[index]);
        return true;
      }
      return false;
    },
  }));

  return (
    <div
      ref={listRef}
      role="listbox"
      aria-label={label}
      className="scrollbar-thin max-h-72 w-72 overflow-y-auto rounded-md border bg-popover p-1 text-popover-foreground shadow-ues-md"
    >
      {items.length === 0 && <p className="px-2 py-3 text-center text-sm text-muted-foreground">Sin resultados</p>}
      {items.map((item, i) => (
        <button
          key={item.id}
          type="button"
          role="option"
          aria-selected={i === index}
          // Evita que el editor pierda la selección antes de ejecutar el comando.
          onMouseDown={(event) => event.preventDefault()}
          onMouseEnter={() => setSelection({ items, index: i })}
          onClick={() => command(item)}
          className={cn("flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm", i === index && "bg-accent")}
        >
          <item.icon className="size-4 shrink-0 text-muted-foreground" />
          <span className="min-w-0 flex-1 truncate">{item.title}</span>
          {item.hint && <span className="max-w-28 truncate text-xs text-subtle-foreground">{item.hint}</span>}
        </button>
      ))}
    </div>
  );
}
