import type { ReactNode } from "react";

/** Cabecera común de los paneles laterales. */
export function PanelHeader({ title, actions }: { title: string; actions?: ReactNode }) {
  return (
    <header className="flex h-10 shrink-0 items-center justify-between gap-2 border-b px-3">
      <h2 className="text-eyebrow truncate">{title}</h2>
      {actions && <div className="flex items-center">{actions}</div>}
    </header>
  );
}
