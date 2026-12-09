# Лабораторная работа 2

## Задание

Вариант 7. Написать функцию `findLongestPalindrome(str)`, которая находит и возвращает самую длинную подстроку-палиндром в переданной строке.

## Реализация

Алгоритм расширения от центра. Перебираем каждую позицию как потенциальный центр палиндрома и расширяемся в обе стороны, пока символы совпадают. Проверяем два типа центров:

- На символе — для нечётных палиндромов (`"aba"`)
- Между символами — для чётных (`"abba"`)

Сложность: O(n²) по времени, O(1) по памяти.

## Запуск

Импортируйте именованный export `findLongestPalindrome` из `solution.js` как ES module:

```javascript
import { findLongestPalindrome } from "./solution.js";

console.log(findLongestPalindrome("babad")); // "bab" или "aba"
console.log(findLongestPalindrome("cbbd")); // "bb"
```
