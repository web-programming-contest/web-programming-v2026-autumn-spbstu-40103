export function generateParentheses(n) {
  const combinations = [];

  function build(sequence, opened, closed) {
    if (closed === n) {
      combinations.push(sequence);
      return;
    }

    if (opened < n) {
      build(`${sequence}(`, opened + 1, closed);
    }

    if (closed < opened) {
      build(`${sequence})`, opened, closed + 1);
    }
  }

  build('', 0, 0);
  return combinations;
}
