import { Copy, Download, ExternalLink, MoreHorizontal, Quote, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Badge,
  Button,
  DataTable,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  PageHeader,
  SelectField,
  type ColumnDef,
} from "ues-ui";
import { insertCitation } from "@/features/editor/store";
import { useVaultStore } from "@/features/vault/store";
import type { Reference } from "@/lib/types";
import { ImportDialog } from "./import-dialog";
import { authorsOf, STYLE_OPTIONS, toBibtex, yearOf, type CitationStyle } from "./lib/citations";
import { useFormattedReferences } from "./use-formatted-references";

type Row = Reference & { uses: number };

function RowActions({ reference, formatted }: { reference: Reference; formatted?: string }) {
  const removeReference = useVaultStore((state) => state.removeReference);
  const copy = async (text: string, label: string) => {
    await navigator.clipboard.writeText(text);
    toast.success(`${label} copiado`);
  };
  return (
    <div className="flex justify-end gap-1">
      <Button size="xs" variant="outline" onClick={() => insertCitation(reference.id)}>
        <Quote /> Citar
      </Button>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button size="icon-xs" variant="ghost" aria-label={`Más acciones para ${reference.id}`}>
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => copy(`[@${reference.id}]`, "Marcador de cita")}>
            <Quote /> Copiar marcador [@{reference.id}]
          </DropdownMenuItem>
          {formatted && (
            <DropdownMenuItem onSelect={() => copy(formatted, "Texto de la referencia")}>
              <Copy /> Copiar referencia formateada
            </DropdownMenuItem>
          )}
          {reference.DOI && (
            <DropdownMenuItem asChild>
              <a href={`https://doi.org/${reference.DOI}`} target="_blank" rel="noopener noreferrer">
                <ExternalLink /> Abrir DOI
              </a>
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onSelect={() => void removeReference(reference.id)}>
            <Trash2 /> Eliminar
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export function ReferencesView() {
  const references = useVaultStore((state) => state.references);
  const notes = useVaultStore((state) => state.notes);
  const [style, setStyle] = useState<CitationStyle>("ieee");
  const formatted = useFormattedReferences(references, style);

  const rows = useMemo<Row[]>(
    () => references.map((reference) => ({ ...reference, uses: notes.filter((note) => note.content.includes(`[@${reference.id}]`)).length })),
    [references, notes],
  );

  const columns = useMemo<ColumnDef<Row>[]>(
    () => [
      {
        // El texto formateado ya incluye autores y año; también es lo que filtra la búsqueda.
        id: "reference",
        accessorFn: (row) => `${formatted[row.id] ?? row.title} ${authorsOf(row)} ${row.id}`,
        header: "Referencia",
        cell: ({ row }) => (
          <div className="flex max-w-2xl min-w-64 flex-col gap-1 py-1 whitespace-normal">
            <span className="text-[13px] leading-snug">{formatted[row.original.id] ?? row.original.title}</span>
            <Badge variant="mono" size="sm">[@{row.original.id}]</Badge>
          </div>
        ),
      },
      { id: "year", accessorFn: (row) => yearOf(row) ?? "", header: "Año" },
      {
        accessorKey: "uses",
        header: "Citada en",
        cell: ({ row }) => <span className="whitespace-nowrap tabular-nums">{row.original.uses} {row.original.uses === 1 ? "nota" : "notas"}</span>,
      },
      { id: "actions", header: "", enableSorting: false, cell: ({ row }) => <RowActions reference={row.original} formatted={formatted[row.original.id]} /> },
    ],
    [formatted],
  );

  const download = async () => {
    const url = URL.createObjectURL(new Blob([await toBibtex(references)], { type: "application/x-bibtex" }));
    const link = Object.assign(document.createElement("a"), { href: url, download: "referencias.bib" });
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="scrollbar-thin h-full overflow-y-auto">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 p-6 sm:p-8">
        <PageHeader
          eyebrow="Bibliografía"
          title="Gestor de referencias"
          description="Cita en una nota con @ o con el botón Citar. La bibliografía de cada nota se genera sola."
          actions={
            <div className="flex flex-wrap items-end gap-2">
              <SelectField
                label="Estilo"
                size="sm"
                className="w-32"
                options={STYLE_OPTIONS}
                value={style}
                onValueChange={(value) => setStyle(value as CitationStyle)}
              />
              <Button variant="outline" onClick={download} disabled={references.length === 0}>
                <Download /> BibTeX
              </Button>
              <ImportDialog />
            </div>
          }
        />
        <DataTable data={rows} columns={columns} searchable searchPlaceholder="Filtrar referencias…" pageSize={10} />
      </div>
    </div>
  );
}
