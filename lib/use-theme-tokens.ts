import { useMemo, useSyncExternalStore } from "react";

const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributeFilter: ["class"] });
  return () => observer.disconnect();
};

/** Observa la clase de <html>, que es la que activa los tokens de ues-ui. */
export const useIsDark = () =>
  useSyncExternalStore(
    subscribe,
    () => document.documentElement.classList.contains("dark"),
    () => false,
  );

/** Valores resueltos de tokens CSS, para librerías que dibujan en canvas o SVG. */
export function useThemeTokens<const T extends string>(names: readonly T[]): Record<T, string> {
  const isDark = useIsDark();
  const key = names.join(",");
  return useMemo(() => {
    void isDark; // Vuelve a leer los tokens al cambiar de tema.
    const styles = getComputedStyle(document.documentElement);
    return Object.fromEntries(
      key.split(",").map((name) => [name, styles.getPropertyValue(`--${name}`).trim()]),
    ) as Record<T, string>;
  }, [isDark, key]);
}
