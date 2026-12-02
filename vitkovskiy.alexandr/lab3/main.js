import {findMostFrequent} from './solution.js';

const form = document.querySelector('#frequency-form');
const input = document.querySelector('#array');
const result = document.querySelector('#result');

form.addEventListener('submit', (event) => {
  event.preventDefault();
  try {
    let arr;
    try {
      arr = JSON.parse(input.value);
    } catch {
      throw new SyntaxError('Введите корректный массив в формате JSON.');
    }
    if (!Array.isArray(arr)) {
      throw new TypeError('Введите массив.');
    }
    if (
      !arr.every(
        (value) =>
          value === null ||
          typeof value === 'string' ||
          typeof value === 'boolean' ||
          (typeof value === 'number' && Number.isFinite(value)),
      )
    ) {
      throw new TypeError(
        'Элементы массива должны быть конечными числами, строками, логическими значениями или null.',
      );
    }

    const value = findMostFrequent(arr);
    result.textContent =
      arr.length === 0 ? 'Массив пуст' : `Результат: ${JSON.stringify(value)}`;
    result.classList.remove('result-error');
    input.removeAttribute('aria-invalid');
  } catch (error) {
    result.textContent = `Ошибка: ${error.message}`;
    result.classList.add('result-error');
    input.setAttribute('aria-invalid', 'true');
  }
});

input.addEventListener('input', () => {
  input.removeAttribute('aria-invalid');
  result.classList.remove('result-error');
  result.textContent = '';
});
