import {createContext, useEffect, useState} from 'react';
import {maxQuantity} from '../../../shared/validation.js';

const storageKey = 'gadget-hub-cart';
export const CartContext = createContext(null);

function readCart() {
  try {
    const entries = JSON.parse(localStorage.getItem(storageKey));
    if (!Array.isArray(entries)) {
      return [];
    }
    return entries.filter(
      (entry) =>
        entry &&
        Number.isInteger(entry.productId) &&
        Number.isInteger(entry.quantity) &&
        entry.quantity > 0 &&
        entry.quantity <= maxQuantity,
    );
  } catch {
    return [];
  }
}

export function CartProvider({children}) {
  const [items, setItems] = useState(readCart);
  const [storageError, setStorageError] = useState('');

  useEffect(() => {
    try {
      if (items.length) {
        localStorage.setItem(storageKey, JSON.stringify(items));
      } else {
        localStorage.removeItem(storageKey);
      }
    } catch {
      setStorageError('Браузер не может сохранить корзину после перезагрузки.');
    }
  }, [items]);

  function changeQuantity(productId, delta) {
    setItems((current) => {
      const item = current.find((entry) => entry.productId === productId);
      const quantity = (item?.quantity ?? 0) + delta;
      if (quantity > maxQuantity || (!item && quantity <= 0)) {
        return current;
      }
      if (!item) {
        return [...current, {productId, quantity}];
      }
      if (quantity <= 0) {
        return current.filter((entry) => entry.productId !== productId);
      }
      return current.map((entry) =>
        entry.productId === productId ? {...entry, quantity} : entry,
      );
    });
  }

  function removeItems(productIds) {
    setItems((current) =>
      current.filter((item) => !productIds.includes(item.productId)),
    );
  }

  const count = items.reduce((sum, item) => sum + item.quantity, 0);
  return (
    <CartContext.Provider
      value={{items, changeQuantity, removeItems, count, storageError}}
    >
      {children}
    </CartContext.Provider>
  );
}
