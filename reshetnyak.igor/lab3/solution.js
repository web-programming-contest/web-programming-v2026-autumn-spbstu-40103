export function findPairsWithSum(arr, sum) {
  const seen = new Set();
  const usedPairs = new Set();
  const pairs = [];

  for (const num of arr) {
    const complement = sum - num;

    if (seen.has(complement)) {
      const pair = [Math.min(num, complement), Math.max(num, complement)];
      const key = pair.join(',');

      if (!usedPairs.has(key)) {
        usedPairs.add(key);
        pairs.push(pair);
      }
    }

    seen.add(num);
  }

  return pairs;
}
