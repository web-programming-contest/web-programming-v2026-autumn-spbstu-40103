export const money = (amount) =>
  `${new Intl.NumberFormat('ru-RU').format(amount)} ₽`;

export function pluralize(value, forms) {
  const n = Math.abs(value) % 100;
  const lastDigit = n % 10;
  if (n > 10 && n < 20) {
    return forms[2];
  }
  if (lastDigit > 1 && lastDigit < 5) {
    return forms[1];
  }
  if (lastDigit === 1) {
    return forms[0];
  }
  return forms[2];
}

export function readCart() {
  try {
    const value = JSON.parse(localStorage.getItem('gh_cart') || '{}');
    return value && typeof value === 'object' && !Array.isArray(value)
      ? value
      : {};
  } catch {
    return {};
  }
}
