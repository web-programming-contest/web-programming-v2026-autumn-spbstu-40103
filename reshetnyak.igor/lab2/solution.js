export function runLengthEncode(text) {
  let result = '';
  let current = '';
  let count = 0;

  for (const symbol of text) {
    if (symbol === current) {
      count += 1;
    } else {
      if (count > 0) {
        result += `${count}${current}`;
      }
      current = symbol;
      count = 1;
    }
  }

  if (count > 0) {
    result += `${count}${current}`;
  }

  return result;
}
