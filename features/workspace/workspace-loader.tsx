"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "ues-ui";

function WorkspaceSkeleton() {
  return (
    <div className="flex h-dvh" aria-busy="true" aria-label="Cargando la bóveda">
      <div className="w-12 bg-sidebar" />
      <div className="hidden w-64 flex-col gap-2 border-r bg-panel p-3 md:flex">
        {Array.from({ length: 9 }, (_, i) => (
          <Skeleton key={i} className="h-5" style={{ width: `${55 + ((i * 17) % 40)}%` }} />
        ))}
      </div>
      <div className="flex flex-1 flex-col gap-4 p-10">
        <Skeleton className="h-9 w-1/2" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    </div>
  );
}

/** El espacio de trabajo depende de datos locales del navegador: no se renderiza en el servidor. */
export const WorkspaceLoader = dynamic(() => import("./workspace").then((m) => m.Workspace), {
  ssr: false,
  loading: WorkspaceSkeleton,
});
