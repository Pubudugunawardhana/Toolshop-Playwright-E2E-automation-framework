/** "$14.15" → 14.15 */
export function parsePrice(text: string): number {
  const value = Number(text.replace(/[^0-9.]/g, ''));
  if (Number.isNaN(value)) throw new Error(`Not a price: "${text}"`);
  return value;
}

/** Rounds to cents, so sums of prices compare cleanly (0.1 + 0.2 problem). */
export function toCents(value: number): number {
  return Math.round(value * 100);
}
