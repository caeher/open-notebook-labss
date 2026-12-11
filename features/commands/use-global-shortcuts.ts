import { useTheme } from "next-themes";
import { useEffect } from "react";
import { COMMANDS, matchesShortcut } from "./registry";

const isTyping = (target: EventTarget | null) =>
  target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));

/** Atajos de teclado al estilo Obsidian, en fase de captura para ganar al editor. */
export function useGlobalShortcuts() {
  const { resolvedTheme, setTheme } = useTheme();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat && !event.key.startsWith("Arrow")) return;
      const command = COMMANDS.find((item) => item.shortcut && matchesShortcut(event, item.shortcut));
      if (!command || (!command.global && isTyping(event.target))) return;
      event.preventDefault();
      event.stopPropagation();
      command.run();
    };
    window.addEventListener("keydown", onKeyDown, { capture: true });
    return () => window.removeEventListener("keydown", onKeyDown, { capture: true });
  }, []);

  useEffect(() => {
    const toggle = () => setTheme(resolvedTheme === "dark" ? "light" : "dark");
    document.addEventListener("open-notebook-labs:toggle-theme", toggle);
    return () => document.removeEventListener("open-notebook-labs:toggle-theme", toggle);
  }, [resolvedTheme, setTheme]);
}
