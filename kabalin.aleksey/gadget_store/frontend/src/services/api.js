const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export async function api(path, {token, ...options} = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      ...(options.body ? {'Content-Type': 'application/json'} : {}),
      ...(token ? {Authorization: `Bearer ${token}`} : {}),
      ...options.headers,
    },
  });

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      payload.detail || payload.error || 'Не удалось выполнить запрос';
    throw new Error(
      Array.isArray(message)
        ? message.map((item) => item.msg).join(', ')
        : message,
    );
  }
  return payload;
}

export const login = (credentials) =>
  api('/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });

export const logout = (token) => api('/logout', {token, method: 'POST'});
export const getGoods = () => api('/goods');
export const getOrders = (token) => api('/orders', {token});
export const createOrder = (token, order) =>
  api('/orders', {
    token,
    method: 'POST',
    body: JSON.stringify(order),
  });
