export function findMostFrequent(arr) {
  if (!Array.isArray(arr)) {
    throw new TypeError('Аргумент должен быть массивом.');
  }

  const counts = new Map();

  for (const value of arr) {
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }

  let result;
  let maxCount = 0;

  for (const [value, count] of counts) {
    if (count > maxCount) {
      result = value;
      maxCount = count;
    }
  }

  return result;
}
