import { Monitor, Moon, RotateCcw, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Field,
  FieldDescription,
  FieldGroup,
  FieldLabel,
  Kbd,
  SelectField,
  Slider,
  Table,
  TableBody,
  TableCell,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  ToggleGroup,
  ToggleGroupItem,
} from "ues-ui";
import { COMMANDS, formatShortcut } from "@/features/commands/registry";
import { useVaultStore } from "@/features/vault/store";
import { useWorkspaceStore } from "@/features/workspace/store";
import { FONT_OPTIONS, useSettingsStore, WIDTH_OPTIONS, type EditorFont, type ReadingWidth } from "./store";

const EDITOR_SHORTCUTS = [
  ["/", "Insertar bloque"],
  ["[[", "Enlazar nota"],
  ["@", "Insertar cita"],
  ["$…$", "Ecuación en línea"],
];

function Appearance() {
  const { theme, setTheme } = useTheme();
  const { font, width, fontSize, set } = useSettingsStore();
  return (
    <FieldGroup>
      <Field>
        <FieldLabel id="theme-label">Tema</FieldLabel>
        <ToggleGroup type="single" variant="outline" aria-labelledby="theme-label" value={theme} onValueChange={(value) => value && setTheme(value)}>
          <ToggleGroupItem value="light"><Sun /> Claro</ToggleGroupItem>
          <ToggleGroupItem value="dark"><Moon /> Oscuro</ToggleGroupItem>
          <ToggleGroupItem value="system"><Monitor /> Sistema</ToggleGroupItem>
        </ToggleGroup>
      </Field>
      <SelectField label="Fuente del editor" options={FONT_OPTIONS} value={font} onValueChange={(value) => set({ font: value as EditorFont })} />
      <SelectField
        label="Ancho de lectura"
        hint="Longitud de línea del texto de las notas."
        options={WIDTH_OPTIONS}
        value={width}
        onValueChange={(value) => set({ width: value as ReadingWidth })}
      />
      <Field>
        <FieldLabel id="size-label">Tamaño de letra: {fontSize} px</FieldLabel>
        <Slider aria-labelledby="size-label" min={14} max={20} step={1} value={[fontSize]} onValueChange={([value]) => set({ fontSize: value })} />
      </Field>
    </FieldGroup>
  );
}

function Shortcuts() {
  const rows = [
    ...COMMANDS.filter((command) => command.shortcut).map((command) => [formatShortcut(command.shortcut) ?? "", command.title]),
    ...EDITOR_SHORTCUTS,
  ];
  return (
    <Table>
      <TableBody>
        {rows.map(([keys, title]) => (
          <TableRow key={title}>
            <TableCell className="text-[13px]">{title}</TableCell>
            <TableCell className="text-right">
              <Kbd>{keys}</Kbd>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function Vault() {
  const reset = useVaultStore((state) => state.reset);
  return (
    <Field>
      <FieldLabel>Investigación activa</FieldLabel>
      <FieldDescription>Los cambios se guardan en este navegador. Puedes devolver la investigación activa a su contenido inicial (la de ejemplo recupera sus 18 notas).</FieldDescription>
      <AlertDialog>
        <AlertDialogTrigger asChild>
          <Button variant="destructive" className="w-fit">
            <RotateCcw /> Restaurar la investigación
          </Button>
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Restaurar la investigación?</AlertDialogTitle>
            <AlertDialogDescription>Se perderán las notas y carpetas de esta investigación que hayas creado o modificado.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => void reset()}>Restaurar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Field>
  );
}

export function SettingsDialog() {
  const open = useWorkspaceStore((state) => state.overlay === "settings");
  const setOverlay = useWorkspaceStore((state) => state.setOverlay);
  return (
    <Dialog open={open} onOpenChange={(value) => setOverlay(value ? "settings" : null)}>
      <DialogContent className="max-h-[85dvh] overflow-y-auto sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>Ajustes</DialogTitle>
          <DialogDescription>Apariencia, atajos y datos de la bóveda.</DialogDescription>
        </DialogHeader>
        <Tabs defaultValue="appearance">
          <TabsList variant="line">
            <TabsTrigger value="appearance">Apariencia</TabsTrigger>
            <TabsTrigger value="shortcuts">Atajos</TabsTrigger>
            <TabsTrigger value="vault">Bóveda</TabsTrigger>
          </TabsList>
          <TabsContent value="appearance" className="pt-4"><Appearance /></TabsContent>
          <TabsContent value="shortcuts" className="pt-2"><Shortcuts /></TabsContent>
          <TabsContent value="vault" className="pt-4"><Vault /></TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
