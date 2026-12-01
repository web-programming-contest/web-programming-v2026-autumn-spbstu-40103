import {useEffect, useState} from 'react';
import {api} from './api.js';

export function useList(path) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!path) {
      return undefined;
    }
    const controller = new AbortController();
    api(path, {signal: controller.signal})
      .then(setData)
      .catch((requestError) => {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message);
        }
      });
    return () => controller.abort();
  }, [path]);

  return {data, error};
}

export function priceText(price) {
  return `${price} ₽`;
}

const countRules = new Intl.PluralRules('ru');
export function countText(count) {
  const words = {one: 'товар', few: 'товара', many: 'товаров', other: 'товара'};
  return `${count} ${words[countRules.select(count)]}`;
}
