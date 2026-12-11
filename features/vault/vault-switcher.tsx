import { Check, ChevronsUpDown, FlaskConical, Pencil, Plus, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Input,
} from "ues-ui";
import { create } from "zustand";
import { useVaultStore } from "./store";

type VaultDialog = { kind: "create" } | { kind: "rename"; id: string } | { kind: "delete"; id: string } | null;

/** Diálogos compartidos por el selector y la paleta de comandos. */
export const useVaultDialog = create<{ dialog: VaultDialog; show: (dialog: VaultDialog) => void }>()((set) => ({
  dialog: null,
  show: (dialog) => set({ dialog }),
}));

function NameDialog() {
  const { dialog, show } = useVaultDialog();
  const { vaults, createVault, renameVault } = useVaultStore();
  const renaming = dialog?.kind === "rename" ? vaults.find((vault) => vault.id === dialog.id) : undefined;
  const open = dialog?.kind === "create" || !!renaming;
  const [name, setName] = useState("");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return;
    if (renaming) await renameVault(renaming.id, name);
    else if (!(await createVault(name))) return;
    show(null);
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!value) show(null);
      }}
    >
      <DialogContent
        className="sm:max-w-md"
        onOpenAutoFocus={() => setName(renaming?.name ?? "")}
      >
        <form onSubmit={submit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>{renaming ? "Renombrar investigación" : "Nueva investigación"}</DialogTitle>
            <DialogDescription>
              {renaming
                ? "El nombre aparece en el selector y en la página de inicio."
                : "Cada investigación tiene su propio árbol de notas, grafo y pestañas. Las referencias bibliográficas se comparten."}
            </DialogDescription>
          </DialogHeader>
          <Input
            autoFocus
            aria-label="Nombre de la investigación"
            placeholder="p. ej. Microbioma del suelo"
            value={name}
            maxLength={80}
            onChange={(event) => setName(event.target.value)}
          />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => show(null)}>
              Cancelar
            </Button>
            <Button type="submit" disabled={!name.trim()}>
              {renaming ? "Guardar" : "Crear"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function DeleteDialog() {
  const { dialog, show } = useVaultDialog();
  const { vaults, deleteVault } = useVaultStore();
  const target = dialog?.kind === "delete" ? vaults.find((vault) => vault.id === dialog.id) : undefined;
  return (
    <AlertDialog open={!!target} onOpenChange={(value) => !value && show(null)}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Eliminar «{target?.name}»?</AlertDialogTitle>
          <AlertDialogDescription>
            Se eliminarán todas sus notas y carpetas. Las referencias bibliográficas se conservan.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={() => target && void deleteVault(target.id)}>Eliminar</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function VaultDialogs() {
  return (
    <>
      <NameDialog />
      <DeleteDialog />
    </>
  );
}

/** Selector de investigación en la cabecera del panel izquierdo. */
export function VaultSwitcher() {
  const { vaults, activeVaultId, switchVault } = useVaultStore();
  const show = useVaultDialog((state) => state.show);
  const active = vaults.find((vault) => vault.id === activeVaultId);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={`Investigación: ${active?.name ?? "cargando"}. Cambiar de investigación`}
          className="flex h-12 w-full shrink-0 items-center gap-2.5 border-b px-3 text-left hover:bg-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:ring-inset"
        >
          <span className="grid size-7 shrink-0 place-items-center rounded-md bg-brand-subtle text-brand-foreground">
            <FlaskConical className="size-4" />
          </span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="text-[11px] leading-tight text-muted-foreground">Investigación</span>
            <span className="truncate text-sm leading-tight font-medium">{active?.name ?? "…"}</span>
          </span>
          <ChevronsUpDown className="size-4 shrink-0 text-muted-foreground" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-(--radix-dropdown-menu-trigger-width) min-w-60">
        <DropdownMenuLabel>Investigaciones</DropdownMenuLabel>
        {vaults.map((vault) => (
          <DropdownMenuItem key={vault.id} onSelect={() => void switchVault(vault.id)}>
            <FlaskConical />
            <span className="min-w-0 flex-1 truncate">{vault.name}</span>
            {vault.id === activeVaultId && <Check className="ml-auto" aria-label="Activa" />}
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => show({ kind: "create" })}>
          <Plus /> Nueva investigación…
        </DropdownMenuItem>
        {active && (
          <>
            <DropdownMenuItem onSelect={() => show({ kind: "rename", id: active.id })}>
              <Pencil /> Renombrar «{active.name}»…
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              disabled={vaults.length <= 1}
              onSelect={() => show({ kind: "delete", id: active.id })}
            >
              <Trash2 /> Eliminar investigación…
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
