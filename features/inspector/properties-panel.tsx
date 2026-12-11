import { format } from "date-fns";
import { es } from "date-fns/locale";
import { Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button, Input, Switch } from "ues-ui";
import { IconButton } from "@/components/common/icon-button";
import { useVaultStore } from "@/features/vault/store";
import type { Note, PropertyValue } from "@/lib/types";

const formatDate = (iso: string) => format(new Date(iso), "d 'de' MMMM yyyy, HH:mm", { locale: es });

function ValueInput({ name, value, onChange }: { name: string; value: PropertyValue; onChange: (value: PropertyValue) => void }) {
  const [draft, setDraft] = useState(Array.isArray(value) ? value.join(", ") : String(value));
  if (typeof value === "boolean") return <Switch aria-label={name} checked={value} onCheckedChange={onChange} />;
  const commit = () => {
    if (Array.isArray(value)) onChange(draft.split(",").map((item) => item.trim()).filter(Boolean));
    else if (typeof value === "number") onChange(Number.isNaN(Number(draft)) ? value : Number(draft));
    else onChange(draft);
  };
  return (
    <Input
      aria-label={name}
      className="h-7 text-[13px]"
      inputMode={typeof value === "number" ? "decimal" : undefined}
      value={draft}
      onChange={(event) => setDraft(event.target.value)}
      onBlur={commit}
      onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
    />
  );
}

/** Frontmatter de la nota. */
export function PropertiesPanel({ note }: { note: Note }) {
  const updateNote = useVaultStore((state) => state.updateNote);
  const setProperties = (properties: Note["properties"]) => void updateNote(note.id, { properties });

  const add = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    const name = String(new FormData(form).get("name")).trim();
    if (name && !(name in note.properties)) setProperties({ ...note.properties, [name]: "" });
    form.reset();
  };

  return (
    <div className="flex flex-col gap-4 text-[13px]">
      <dl className="grid grid-cols-[minmax(5rem,auto)_1fr_auto] items-center gap-x-2 gap-y-1.5">
        {Object.entries(note.properties).map(([name, value]) => (
          <div key={`${note.id}:${name}`} className="contents">
            <dt className="truncate text-muted-foreground">{name}</dt>
            <dd>
              <ValueInput name={name} value={value} onChange={(next) => setProperties({ ...note.properties, [name]: next })} />
            </dd>
            <IconButton
              label={`Quitar ${name}`}
              size="icon-xs"
              onClick={() => setProperties(Object.fromEntries(Object.entries(note.properties).filter(([key]) => key !== name)))}
            >
              <Trash2 />
            </IconButton>
          </div>
        ))}
      </dl>
      <form onSubmit={add} className="flex gap-2">
        <Input name="name" aria-label="Nombre de la propiedad" placeholder="Nueva propiedad" className="h-8 text-[13px]" />
        <Button type="submit" size="sm" variant="outline">
          <Plus /> Añadir
        </Button>
      </form>
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 border-t pt-3 text-xs text-muted-foreground">
        <dt>Creada</dt>
        <dd className="text-foreground">{formatDate(note.createdAt)}</dd>
        <dt>Modificada</dt>
        <dd className="text-foreground">{formatDate(note.updatedAt)}</dd>
      </dl>
    </div>
  );
}
