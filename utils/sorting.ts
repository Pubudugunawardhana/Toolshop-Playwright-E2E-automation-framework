export type SortOrder = 'asc' | 'desc';

/** A sorted copy: numbers numerically, text alphabetically (locale-aware, as the shop sorts names). */
export function sortedCopy(values: readonly (string | number)[], order: SortOrder): (string | number)[] {
  const sorted = [...values].sort((a, b) =>
    typeof a === 'number' && typeof b === 'number' ? a - b : String(a).localeCompare(String(b)),
  );
  return order === 'desc' ? sorted.reverse() : sorted;
}
