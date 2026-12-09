import {useCallback, useEffect, useMemo, useState} from 'react';
import {
  getGoods,
  getOrders,
  login as loginRequest,
  logout as logoutRequest,
} from '../services/api.js';
import {readCart} from '../utils/format.js';

export default function useShopState(showToast) {
  const [goods, setGoods] = useState([]);
  const [goodsError, setGoodsError] = useState('');
  const [token, setToken] = useState(
    () => localStorage.getItem('gh_token') || '',
  );
  const [user, setUser] = useState(() => localStorage.getItem('gh_user') || '');
  const [cart, setCart] = useState(readCart);

  useEffect(() => {
    let active = true;
    getGoods()
      .then((data) => {
        if (active) {
          setGoods(data);
        }
      })
      .catch((error) => {
        if (active) {
          setGoodsError(error.message);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    localStorage.setItem('gh_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    if (!token) {
      return undefined;
    }
    let active = true;
    getOrders(token).catch(() => {
      if (!active) {
        return;
      }
      setToken('');
      setUser('');
      localStorage.removeItem('gh_token');
      localStorage.removeItem('gh_user');
    });
    return () => {
      active = false;
    };
  }, [token]);

  const count = useMemo(
    () =>
      Object.values(cart).reduce(
        (sum, quantity) => sum + Number(quantity || 0),
        0,
      ),
    [cart],
  );
  const total = useMemo(
    () =>
      goods.reduce(
        (sum, product) => sum + product.price * (cart[product.id] || 0),
        0,
      ),
    [goods, cart],
  );

  const changeQuantity = useCallback(
    (id, change) => {
      if (!token) {
        location.hash = '/login';
        return;
      }
      setCart((current) => {
        const next = {...current};
        const quantity = (Number(next[id]) || 0) + change;
        if (quantity <= 0) {
          delete next[id];
        } else {
          next[id] = Math.min(quantity, 999);
        }
        return next;
      });
    },
    [token],
  );

  async function signIn(credentials) {
    const result = await loginRequest(credentials);
    setToken(result.token);
    setUser(result.user.username);
    localStorage.setItem('gh_token', result.token);
    localStorage.setItem('gh_user', result.user.username);
    location.hash = '/';
    showToast('Вы успешно вошли в аккаунт');
  }

  async function signOut() {
    try {
      await logoutRequest(token);
    } catch {
      /* local logout still clears an expired session */
    }
    setToken('');
    setUser('');
    setCart({});
    localStorage.removeItem('gh_token');
    localStorage.removeItem('gh_user');
    location.hash = '/';
    showToast('Вы вышли из аккаунта');
  }

  return {
    goods,
    goodsError,
    token,
    user,
    cart,
    count,
    total,
    isLoggedIn: Boolean(token),
    setCart,
    changeQuantity,
    signIn,
    signOut,
  };
}
