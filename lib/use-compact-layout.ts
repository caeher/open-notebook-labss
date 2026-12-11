import { useSyncExternalStore } from "react";

/**
 * Teléfonos (también en horizontal) y tabletas estrechas: por debajo de este
 * ancho no caben el árbol, el documento y el panel de detalles a la vez.
 */
const QUERY = "(max-width: 899px)";

const subscribe = (onChange: () => void) => {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
};

export function useCompactLayout(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}
