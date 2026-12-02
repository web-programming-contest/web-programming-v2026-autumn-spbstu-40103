function tokenize(source) {
  const tokens = [];
  let position = 0;

  while (position < source.length) {
    const character = source[position];
    if (/\s/.test(character)) {
      position += 1;
      continue;
    }
    if ('+-*/()'.includes(character)) {
      tokens.push({type: character, position});
      position += 1;
      continue;
    }
    const match = source.slice(position).match(/^(?:\d+(?:\.\d*)?|\.\d+)/);
    if (!match) {
      throw new SyntaxError(
        `Недопустимый символ «${character}» в позиции ${position + 1}.`,
      );
    }
    const value = Number(match[0]);
    if (!Number.isFinite(value)) {
      throw new RangeError('Число выходит за допустимый диапазон.');
    }
    tokens.push({type: 'number', value, position});
    position += match[0].length;
  }

  tokens.push({type: 'end', position: source.length});
  return tokens;
}

/** Вычисляет выражение с +, -, *, /, скобками и унарными знаками. */
export function calculateExpression(expr) {
  if (typeof expr !== 'string') {
    throw new TypeError('Выражение должно быть строкой.');
  }
  if (!expr.trim()) {
    throw new SyntaxError('Введите выражение.');
  }

  const tokens = tokenize(expr);
  let index = 0;
  const current = () => tokens[index];

  function finite(value) {
    if (!Number.isFinite(value)) {
      throw new RangeError('Результат выходит за допустимый диапазон.');
    }
    return value;
  }

  // expression = term (("+" | "-") term)*
  function parseExpression() {
    let value = parseTerm();
    while (current().type === '+' || current().type === '-') {
      const operator = tokens[index++].type;
      const right = parseTerm();
      value = finite(operator === '+' ? value + right : value - right);
    }
    return value;
  }

  // term = unary (("*" | "/") unary)*
  function parseTerm() {
    let value = parseUnary();
    while (current().type === '*' || current().type === '/') {
      const operator = tokens[index++].type;
      const right = parseUnary();
      if (operator === '/' && right === 0) {
        throw new RangeError('Деление на ноль невозможно.');
      }
      value = finite(operator === '*' ? value * right : value / right);
    }
    return value;
  }

  // unary = ("+" | "-")* primary
  function parseUnary() {
    let sign = 1;
    while (current().type === '+' || current().type === '-') {
      if (tokens[index++].type === '-') {
        sign *= -1;
      }
    }
    return sign * parsePrimary();
  }

  // primary = number | "(" expression ")"
  function parsePrimary() {
    if (current().type === 'number') {
      return tokens[index++].value;
    }
    if (current().type === '(') {
      const opening = tokens[index++];
      const value = parseExpression();
      if (current().type !== ')') {
        throw new SyntaxError(
          `Нет закрывающей скобки для позиции ${opening.position + 1}.`,
        );
      }
      index += 1;
      return value;
    }
    throw new SyntaxError(
      `Ожидалось число или открывающая скобка в позиции ${current().position + 1}.`,
    );
  }

  const result = parseExpression();
  if (current().type !== 'end') {
    throw new SyntaxError(
      `Лишний элемент в позиции ${current().position + 1}: проверьте операторы и скобки.`,
    );
  }
  return result;
}
