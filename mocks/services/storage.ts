/** Persistencia local de los mocks: sobrevive a recargas sin backend. */
export function createStorage<T>(key: string, initial: () => T) {
  let cache: T | undefined;
  const save = (value: T) => {
    cache = value;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Sin espacio o sin permiso: se conserva en memoria.
    }
    return value;
  };
  return {
    read(): T {
      if (cache !== undefined) return cache;
      try {
        const stored = localStorage.getItem(key);
        if (stored) return (cache = JSON.parse(stored) as T);
      } catch {
        // Almacenamiento no disponible o dañado: se parte de los datos iniciales.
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
