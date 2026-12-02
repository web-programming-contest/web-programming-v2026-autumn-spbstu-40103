import {calculateExpression} from './solution.js';

const form = document.querySelector('#calculator-form');
const input = document.querySelector('#expression');
const result = document.querySelector('#result');

form.addEventListener('submit', (event) => {
  event.preventDefault();
  try {
    const value = calculateExpression(input.value);
    result.textContent = `Результат: ${value}`;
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
