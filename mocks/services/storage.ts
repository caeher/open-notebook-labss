import { toast } from "sonner";

/** Persistencia local de los mocks: sobrevive a recargas sin backend. */
export function createStorage<T>(key: string, initial: () => T, valid: (value: T) => boolean) {
  let cache: T | undefined;
  const save = (value: T) => {
    cache = value;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      toast.warning("Los cambios se conservan en memoria. Exporta tus notas antes de cerrar esta página.");
      throw new Error("El navegador no permite guardar los cambios.");
    }
    return value;
  };
  return {
    read(): T {
      if (cache !== undefined) return cache;
      try {
        const stored = localStorage.getItem(key);
        if (stored) {
          const value: T = JSON.parse(stored);
          if (!valid(value)) throw new Error("Datos locales dañados");
          return (cache = value);
        }
      } catch {
        toast.warning("No se pudieron leer los datos locales. Se restauró la copia inicial.");
        const restored = initial();
        try { return save(restored); } catch { return restored; }
      }
      return (cache = initial());
    },
    save,
    reset: () => save(initial()),
    remove() {
      cache = undefined;
      try {
        localStorage.removeItem(key);
      } catch {
        // Sin permiso: no queda nada que limpiar.
      }
    },
  };
}
