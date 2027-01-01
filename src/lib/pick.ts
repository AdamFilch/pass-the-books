export function pick<T>(id: string, options: readonly T[]): T {
  const hash = [...id].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) >>> 0, 0);
  return options[hash % options.length];
}
