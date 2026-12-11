import { ChevronRight, CornerUpLeft } from "lucide-react";
import { Fragment } from "react";
import type { Tab, TabView } from "../layout";
import { useWorkspaceStore } from "../store";
import { useTabMeta } from "../use-tab-meta";

/** Cuántas vistas anteriores se muestran antes de resumirlas con «…». */
const VISIBLE = 3;

function Crumb({ view, onClick }: { view: TabView; onClick: () => void }) {
  const { title, icon: Icon } = useTabMeta(view);
  return (
    <button
      type="button"
      onClick={onClick}
      title={`Volver a «${title}»`}
      className="flex min-w-0 shrink items-center gap-1 rounded-sm px-1 py-0.5 hover:bg-accent hover:text-foreground"
    >
      <Icon className="size-3 shrink-0" />
      <span className="max-w-40 truncate">{title}</span>
    </button>
  );
}

/**
 * Ruta de navegación de la pestaña: muestra de qué notas vienes al seguir
 * enlaces o backlinks y permite volver a cualquiera de ellas con un clic.
 */
export function NavigationTrail({ paneId, tab }: { paneId: string; tab: Tab }) {
  const goBack = useWorkspaceStore((state) => state.goBack);
  const { title } = useTabMeta(tab.view);
  const back = tab.back ?? [];
  if (back.length === 0) return null;
  const origin = back[0];
  const recent = back.slice(-VISIBLE);
  const hidden = back.length - recent.length;

  return (
    <nav
      aria-label="Ruta de navegación"
      className="flex h-8 shrink-0 items-center gap-0.5 overflow-hidden border-b bg-panel/60 px-2 text-xs text-muted-foreground"
    >
      <button
        type="button"
        onClick={() => goBack(paneId, back.length)}
        title="Volver al documento de origen"
        className="mr-1 flex shrink-0 items-center gap-1 rounded-sm px-1 py-0.5 font-medium text-brand-foreground hover:bg-brand-subtle"
      >
        <CornerUpLeft className="size-3.5" />
        <span className="hidden sm:inline">Origen</span>
      </button>
      {hidden > 0 && (
        <>
          <Crumb view={origin} onClick={() => goBack(paneId, back.length)} />
          <ChevronRight className="size-3 shrink-0 opacity-50" />
          {hidden > 1 && (
            <>
              <span aria-hidden className="px-0.5">…</span>
              <ChevronRight className="size-3 shrink-0 opacity-50" />
            </>
          )}
        </>
      )}
      {recent.map((view, i) => {
        const steps = recent.length - i;
        return (
          <Fragment key={`${back.length - steps}`}>
            <Crumb view={view} onClick={() => goBack(paneId, steps)} />
            <ChevronRight className="size-3 shrink-0 opacity-50" />
          </Fragment>
        );
      })}
      <span aria-current="page" className="min-w-0 truncate px-1 font-medium text-foreground">
        {title}
      </span>
    </nav>
  );
}
