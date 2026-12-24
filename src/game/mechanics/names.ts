/** Comprobaciones de los nombres que dan de alta los mundos. TypeScript puro. */

/** Nombres que salen más de una vez. */
export function duplicates(names: readonly string[]): string[] {
  return [...new Set(names.filter((n, i) => names.indexOf(n) !== i))];
}

/** Nombres que no empiezan por el prefijo (`<id>-`) de ninguno de los mundos. */
export function unprefixed(names: readonly string[], worlds: readonly string[]): string[] {
  return names.filter((n) => !worlds.some((w) => n.startsWith(`${w}-`)));
}
