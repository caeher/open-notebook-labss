const fold = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();

/** Resalta las apariciones de `query` sin distinguir tildes ni mayúsculas. */
export function HighlightText({ text, query }: { text: string; query: string }) {
  const haystack = fold(text);
  const needle = fold(query.trim());
  // Si al quitar tildes cambia la longitud, los índices dejan de corresponder.
  if (!needle || haystack.length !== text.length) return text;
  const parts = [];
  let from = 0;
  for (let at = haystack.indexOf(needle); at >= 0; at = haystack.indexOf(needle, from)) {
    parts.push(
      text.slice(from, at),
      <mark key={at} className="rounded-xs bg-brand-muted text-foreground">
        {text.slice(at, at + needle.length)}
      </mark>,
    );
    from = at + needle.length;
  }
  return [...parts, text.slice(from)];
}
