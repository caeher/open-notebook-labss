export const isMac = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.userAgent);

/** Nombre visible de la tecla modificadora principal. */
export const modKey = isMac ? "⌘" : "Ctrl";
