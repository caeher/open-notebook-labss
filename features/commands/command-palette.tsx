import { FileText, FlaskConical } from "lucide-react";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "ues-ui";
import { useVaultStore } from "@/features/vault/store";
import { useWorkspaceStore } from "@/features/workspace/store";
import { COMMANDS, formatShortcut, type Command } from "./registry";

const GROUPS: Command["group"][] = ["Notas", "Vista", "Paneles", "Aplicación"];

export function CommandPalette() {
  const open = useWorkspaceStore((state) => state.overlay === "commands");
  const { setOverlay, openNote } = useWorkspaceStore();
  const notes = useVaultStore((state) => state.notes);
  const { vaults, activeVaultId, switchVault } = useVaultStore();

  const run = (action: () => void) => {
    setOverlay(null);
    action();
  };

  return (
    <CommandDialog
      open={open}
      onOpenChange={(value) => setOverlay(value ? "commands" : null)}
      title="Paleta de comandos"
      description="Busca una acción o una nota"
    >
      <CommandInput placeholder="Escribe un comando o el título de una nota…" />
      <CommandList className="max-h-[min(420px,60vh)]">
        <CommandEmpty>Sin resultados.</CommandEmpty>
        {GROUPS.map((group) => (
          <CommandGroup key={group} heading={group}>
            {COMMANDS.filter((command) => command.group === group).map((command) => (
              <CommandItem key={command.id} value={`${command.title} ${command.id}`} onSelect={() => run(command.run)}>
                <command.icon />
                {command.title}
                {command.shortcut && <CommandShortcut>{formatShortcut(command.shortcut)}</CommandShortcut>}
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
        {vaults.length > 1 && (
          <CommandGroup heading="Cambiar de investigación">
            {vaults
              .filter((vault) => vault.id !== activeVaultId)
              .map((vault) => (
                <CommandItem key={vault.id} value={`investigación ${vault.name}`} onSelect={() => run(() => void switchVault(vault.id))}>
                  <FlaskConical />
                  {vault.name}
                </CommandItem>
              ))}
          </CommandGroup>
        )}
        <CommandSeparator />
        <CommandGroup heading="Ir a nota">
          {notes.map((note) => (
            <CommandItem key={note.id} value={`nota ${note.title}`} onSelect={() => run(() => openNote(note.id))}>
              <FileText />
              {note.title}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
