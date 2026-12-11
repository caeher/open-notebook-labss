import { format, formatDistanceToNow, startOfWeek } from "date-fns";
import { es } from "date-fns/locale";
import { FilePlus2, FileText, Hash, LibraryBig, Link2 } from "lucide-react";
import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  DocList,
  DocRow,
  PageHeader,
  StatCard,
  StatGrid,
  type ChartConfig,
} from "ues-ui";
import { createNoteHere } from "@/features/commands/registry";
import { topFolderOf } from "@/features/graph/build-graph";
import { useLinks, useTags, useVaultStore } from "@/features/vault/store";
import { useWorkspaceStore } from "@/features/workspace/store";

const notesConfig: ChartConfig = { notas: { label: "Notas", color: "var(--chart-1)" } };
const activityConfig: ChartConfig = { notas: { label: "Notas creadas", color: "var(--chart-2)" } };

/** Panel de inicio: estado general de la bóveda. */
export function HomeView() {
  const { notes, folders, references } = useVaultStore();
  const vaultName = useVaultStore((state) => state.vaults.find((vault) => vault.id === state.activeVaultId)?.name ?? "Open Notebook Labs");
  const links = useLinks();
  const tags = useTags();
  const openNote = useWorkspaceStore((state) => state.openNote);

  const linked = useMemo(() => new Set(links.flatMap((link) => [link.source, link.target])), [links]);
  const orphans = notes.filter((note) => !linked.has(note.id));
  const recent = [...notes].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 6);

  const byFolder = useMemo(() => {
    const counts = new Map<string, number>();
    for (const note of notes) {
      const name = topFolderOf(folders, note.folderId)?.name ?? "Raíz";
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }
    return [...counts].map(([carpeta, notas]) => ({ carpeta, notas })).sort((a, b) => b.notas - a.notas);
  }, [notes, folders]);

  const byWeek = useMemo(() => {
    const counts = new Map<string, number>();
    for (const note of notes) {
      const week = startOfWeek(new Date(note.createdAt), { weekStartsOn: 1 }).toISOString();
      counts.set(week, (counts.get(week) ?? 0) + 1);
    }
    return [...counts].sort(([a], [b]) => a.localeCompare(b)).map(([week, notas]) => ({ semana: format(new Date(week), "d MMM", { locale: es }), notas }));
  }, [notes]);

  // Consultas de contenedor: el panel central cambia de ancho sin que cambie la ventana.
  return (
    <div className="scrollbar-thin @container h-full overflow-y-auto">
      <div className="mx-auto flex max-w-5xl flex-col gap-6 p-6 sm:p-8">
        <PageHeader
          eyebrow="Investigación"
          title={vaultName}
          description={`${notes.length} ${notes.length === 1 ? "nota" : "notas"} en ${folders.length} ${folders.length === 1 ? "carpeta" : "carpetas"}.`}
          actions={
            <Button onClick={() => void createNoteHere(null)}>
              <FilePlus2 /> Nueva nota
            </Button>
          }
        />
        <StatGrid className="lg:grid-cols-2 @xl:grid-cols-4">
          <StatCard label="Notas" value={notes.length} icon={<FileText />} sub={`${folders.length} carpetas · ${orphans.length} ${orphans.length === 1 ? "huérfana" : "huérfanas"}`} />
          <StatCard label="Enlaces" value={links.length} icon={<Link2 />} sub="wikilinks resueltos" />
          <StatCard label="Etiquetas" value={tags.length} icon={<Hash />} />
          <StatCard label="Referencias" value={references.length} icon={<LibraryBig />} />
        </StatGrid>
        <div className="grid gap-4 @3xl:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Notas por carpeta</CardTitle>
              <CardDescription>Carpetas de primer nivel</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={notesConfig} className="aspect-auto h-56 w-full">
                <BarChart data={byFolder} layout="vertical" margin={{ left: 8, right: 16 }}>
                  <CartesianGrid horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tickLine={false} axisLine={false} />
                  <YAxis type="category" dataKey="carpeta" width={92} tickLine={false} axisLine={false} />
                  <ChartTooltip cursor={{ fillOpacity: 0.3 }} content={<ChartTooltipContent hideIndicator />} />
                  <Bar dataKey="notas" fill="var(--color-notas)" radius={[0, 4, 4, 0]} maxBarSize={22} isAnimationActive={false} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Actividad</CardTitle>
              <CardDescription>Notas creadas por semana</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={activityConfig} className="aspect-auto h-56 w-full">
                <BarChart data={byWeek} margin={{ right: 8 }}>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="semana" tickLine={false} axisLine={false} tickMargin={8} />
                  <YAxis allowDecimals={false} width={28} tickLine={false} axisLine={false} />
                  <ChartTooltip cursor={{ fillOpacity: 0.3 }} content={<ChartTooltipContent hideIndicator />} />
                  <Bar dataKey="notas" fill="var(--color-notas)" radius={[4, 4, 0, 0]} maxBarSize={28} isAnimationActive={false} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>
        <section aria-labelledby="recent-heading">
          <h2 id="recent-heading" className="text-eyebrow mb-2">
            Editadas recientemente
          </h2>
          <DocList>
            {recent.map((note) => (
              <DocRow
                key={note.id}
                icon={<FileText />}
                name={
                  <button type="button" className="text-left hover:underline" onClick={() => openNote(note.id)}>
                    {note.title}
                  </button>
                }
                meta={`${topFolderOf(folders, note.folderId)?.name ?? "Raíz"} · ${formatDistanceToNow(new Date(note.updatedAt), { addSuffix: true, locale: es })}`}
              />
            ))}
          </DocList>
        </section>
      </div>
    </div>
  );
}
