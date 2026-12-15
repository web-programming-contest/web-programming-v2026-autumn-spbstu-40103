import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
} from 'react';
export const Store = createContext(null);
export const useShop = () => useContext(Store);

export async function api(path, body) {
  const res = await fetch(
    `/api/${path}`,
    body
      ? {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify(body),
        }
      : {},
  );
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(data?.message || 'Сервер недоступен. Повторите попытку.');
  }
  return data;
}

export function Provider({children}) {
  const [goods, setGoods] = useState([]);
  const [user, setUser] = useState(null);
  const [error, setError] = useState('');
  const [cart, setCart] = useState({});
  const [ready, setReady] = useState(false);
  function authorize(account) {
    setUser(account);
    let saved = {};
    if (account) {
      try {
        saved = JSON.parse(localStorage.getItem(`cart-${account.id}`)) || {};
      } catch {
        saved = {};
      }
    }
    setCart(saved);
  }
  useEffect(() => {
    Promise.all([api('goods'), api('session')])
      .then(([products, account]) => {
        setGoods(products);
        authorize(account);
        setReady(true);
      })
      .catch(() =>
        setError(
          'Сервер недоступен. Проверьте подключение и обновите страницу.',
        ),
      );
  }, []);
  function update(next) {
    if (Object.keys(next).length) {
      localStorage.setItem(`cart-${user.id}`, JSON.stringify(next));
    } else {
      localStorage.removeItem(`cart-${user.id}`);
    }
    setCart(next);
  }
  function change(id, delta) {
    const next = {...cart, [id]: (cart[id] || 0) + delta};
    if (next[id] <= 0) {
      delete next[id];
    }
    update(next);
  }
  const items = goods.filter((g) => cart[g.id] > 0);
  const count = items.reduce((sum, g) => sum + cart[g.id], 0);
  return (
    <Store.Provider
      value={{
        user,
        authorize,
        goods,
        cart,
        change,
        update,
        items,
        count,
        setError,
      }}
    >
      {ready ? children : <p className="wrap">{error || 'Загрузка…'}</p>}
      {ready && error && (
        <Modal close={() => setError('')}>
          <p role="alert">{error}</p>
        </Modal>
      )}
    </Store.Provider>
  );
}

export function Modal({close, children}) {
  const ref = useRef(null);
  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={ref} onCancel={close}>
      <button className="close" aria-label="Закрыть" onClick={close}>
        ×
      </button>
      {children}
    </dialog>
  );
}
export const money = (value) => `${value.toLocaleString('ru-RU')} ₽`;
export function Field({label, error, ...props}) {
  return (
    <label className="field">
      {label}
      <input {...props} aria-invalid={Boolean(error)} />
      {error && <small role="alert">Заполните обязательное поле</small>}
    </label>
  );
}
