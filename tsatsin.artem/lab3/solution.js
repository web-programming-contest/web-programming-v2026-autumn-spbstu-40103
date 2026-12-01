export function sortArrayByParity(arr) {
  const even = arr.filter((number) => number % 2 === 0);
  const odd = arr.filter((number) => number % 2 !== 0);

  return [...even, ...odd];
}
