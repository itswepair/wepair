export function calcReadTime(text: string, wordsPerMin = 220): number {
  const words = text
    .replace(/<[^>]+>/g, " ") // si tu passes du HTML
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / wordsPerMin));
}
