import type { ChainedCommands, Editor } from "@tiptap/core";
import { useEditorState } from "@tiptap/react";
import {
  Bold,
  Code,
  Columns3,
  Highlighter,
  ImageIcon,
  Italic,
  Link2,
  Quote,
  Redo2,
  Rows3,
  Strikethrough,
  Trash2,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button, cn, Input, Popover, PopoverContent, PopoverTrigger, Separator } from "ues-ui";
import { IconButton } from "@/components/common/icon-button";
import { modKey } from "@/lib/platform";
import { BLOCKS } from "../blocks";

interface MarkCommand {
  name: string;
  label: string;
  shortcut?: string;
  icon: LucideIcon;
  apply: (chain: ChainedCommands) => ChainedCommands;
}

const MARKS: MarkCommand[] = [
  { name: "bold", label: "Negrita", shortcut: `${modKey}+B`, icon: Bold, apply: (c) => c.toggleBold() },
  { name: "italic", label: "Cursiva", shortcut: `${modKey}+I`, icon: Italic, apply: (c) => c.toggleItalic() },
  { name: "strike", label: "Tachado", icon: Strikethrough, apply: (c) => c.toggleStrike() },
  { name: "highlight", label: "Resaltado", icon: Highlighter, apply: (c) => c.toggleHighlight() },
  { name: "code", label: "Código en línea", icon: Code, apply: (c) => c.toggleCode() },
];

/** Campo emergente de una sola URL, para enlaces e imágenes. */
function UrlPopover({
  label,
  icon: Icon,
  active,
  initial = "",
  onSubmit,
}: {
  label: string;
  icon: LucideIcon;
  active?: boolean;
  initial?: string;
  onSubmit: (url: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSubmit(String(new FormData(event.currentTarget).get("url")).trim());
    setOpen(false);
  };
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant="ghost" size="icon-sm" aria-label={label} title={label} className={cn(active && "bg-accent text-foreground")}>
          <Icon />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-2">
        <form onSubmit={submit} className="flex gap-2">
          <Input name="url" type="text" inputMode="url" aria-label="URL" placeholder="https://…" defaultValue={initial} autoFocus />
          <Button type="submit">Aplicar</Button>
        </form>
      </PopoverContent>
    </Popover>
  );
}

export function EditorToolbar({ editor }: { editor: Editor }) {
  const state = useEditorState({
    editor,
    selector: ({ editor }) => ({
      active: [
        ...MARKS.filter((mark) => editor.isActive(mark.name)).map((mark) => mark.name),
        ...BLOCKS.filter((block) => block.isActive?.(editor)).map((block) => block.id),
      ],
      href: (editor.getAttributes("link").href as string | undefined) ?? "",
      inTable: editor.isActive("table"),
      canUndo: editor.can().undo(),
      canRedo: editor.can().redo(),
    }),
  });

  const run = (apply: (chain: ChainedCommands) => ChainedCommands) => apply(editor.chain().focus()).run();
  const toggle = (id: string, label: string, Icon: LucideIcon, apply: MarkCommand["apply"], shortcut?: string) => (
    <IconButton
      key={id}
      label={label}
      shortcut={shortcut}
      aria-pressed={state.active.includes(id)}
      className="aria-pressed:bg-accent aria-pressed:text-foreground"
      onClick={() => run(apply)}
    >
      <Icon />
    </IconButton>
  );
  const divider = <Separator orientation="vertical" className="mx-1 h-5!" />;

  return (
    <div
      role="toolbar"
      aria-label="Formato"
      className="flex h-11 shrink-0 items-center gap-0.5 overflow-x-auto border-b px-2 [scrollbar-width:none]"
    >
      <IconButton label="Deshacer" shortcut={`${modKey}+Z`} disabled={!state.canUndo} onClick={() => run((c) => c.undo())}>
        <Undo2 />
      </IconButton>
      <IconButton label="Rehacer" disabled={!state.canRedo} onClick={() => run((c) => c.redo())}>
        <Redo2 />
      </IconButton>
      {divider}
      {MARKS.map((mark) => toggle(mark.name, mark.label, mark.icon, mark.apply, mark.shortcut))}
      <UrlPopover
        key={state.href}
        label="Enlace"
        icon={Link2}
        active={state.href !== ""}
        initial={state.href}
        onSubmit={(href) =>
          run((c) => (href ? c.extendMarkRange("link").setLink({ href }) : c.extendMarkRange("link").unsetLink()))
        }
      />
      {divider}
      {BLOCKS.map((block) => toggle(block.id, block.title, block.icon, block.apply))}
      <UrlPopover label="Imagen" icon={ImageIcon} onSubmit={(src) => src && run((c) => c.setImage({ src }))} />
      <IconButton label="Insertar cita bibliográfica" onClick={() => run((c) => c.insertContent(" @"))}>
        <Quote />
      </IconButton>
      {state.inTable && (
        <>
          {divider}
          <IconButton label="Añadir fila" onClick={() => run((c) => c.addRowAfter())}>
            <Rows3 />
          </IconButton>
          <IconButton label="Añadir columna" onClick={() => run((c) => c.addColumnAfter())}>
            <Columns3 />
          </IconButton>
          <IconButton label="Eliminar tabla" onClick={() => run((c) => c.deleteTable())}>
            <Trash2 />
          </IconButton>
        </>
      )}
    </div>
  );
}
