export function sortByFrequency(arr) {
  const counts = new Map();

  for (const value of arr) {
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }

  return arr
    .map((value, index) => ({ value, index }))
    .sort(
      (a, b) =>
        counts.get(b.value) - counts.get(a.value) || a.index - b.index,
    )
    .map(({ value }) => value);
}