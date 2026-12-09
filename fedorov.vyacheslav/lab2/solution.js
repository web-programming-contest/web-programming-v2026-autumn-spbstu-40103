export function findLongestPalindrome(str) {
  if (!str || str.length < 2) {
    return str || "";
  }

  let start = 0;
  let maxLen = 1;

  function expandAroundCenter(left, right) {
    while (left >= 0 && right < str.length && str[left] === str[right]) {
      const currentLen = right - left + 1;
      if (currentLen > maxLen) {
        start = left;
        maxLen = currentLen;
      }
      left--;
      right++;
    }
  }

  for (let i = 0; i < str.length; i++) {
    expandAroundCenter(i, i);

    expandAroundCenter(i, i + 1);
  }

  return str.slice(start, start + maxLen);
}
