import {useEffect, useMemo, useState} from 'react';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import OrderSuccessDialog from '../components/OrderSuccessDialog.jsx';
import QuantityControl from '../components/QuantityControl.jsx';
import {createOrder, getOrders} from '../services/api.js';
import {money, pluralize} from '../utils/format.js';

function EmptyCart() {
  return (
    <div className="cart-empty">
      <img
        className="cart-empty-illustration"
        src="/assets/design/cart-empty.png"
        alt=""
      />
      <h2>Пока пусто</h2>
      <p>
        Ознакомьтесь с новинками и хитами на главной
        <br />
        или найдите нужное в каталоге
      </p>
      <div className="cart-empty-actions">
        <a className="btn btn-primary" href="#/catalog">
          Перейти в каталог
        </a>
        <a className="cart-home-link" href="#/">
          Главная страница
        </a>
      </div>
    </div>
  );
}

function OrderHistory({orders, error}) {
  if (error) {
    return (
      <div className="empty-state">
        <strong>Не удалось загрузить историю</strong>
        {error}
      </div>
    );
  }
  if (!orders.length) {
    return (
      <div className="empty-state">
        <strong>У вас пока нет заказов</strong>После оформления покупки она
        появится здесь.
      </div>
    );
  }
  return (
    <div className="history-list">
      {orders.map((order) => (
        <article className="order-card" key={order.id}>
          <span>
            № {order.id} от {new Date(order.date).toLocaleDateString('ru-RU')}
          </span>
          <span>
            {order.itemCount}{' '}
            {pluralize(order.itemCount, ['товар', 'товара', 'товаров'])}
          </span>
          <strong>{money(order.total)}</strong>
        </article>
      ))}
    </div>
  );
}

export default function CartPage({
  goods,
  token,
  cart,
  setCart,
  count,
  total,
  onChangeQuantity,
  showToast,
}) {
  const [tab, setTab] = useState('cart');
  const [orders, setOrders] = useState([]);
  const [historyError, setHistoryError] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const [dialog, setDialog] = useState(null);
  const [success, setSuccess] = useState(null);
  const [form, setForm] = useState({
    phone: '',
    email: '',
    delivery: 'pickup',
    address: '',
    payment: '',
    giftWrap: false,
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const items = useMemo(
    () => goods.filter((product) => Number(cart[product.id]) > 0),
    [goods, cart],
  );

  useEffect(() => {
    if (tab !== 'history') {
      return undefined;
    }
    let active = true;
    getOrders(token)
      .then((data) => {
        if (active) {
          setOrders(data);
          setHistoryError('');
        }
      })
      .catch((error) => {
        if (active) {
          setHistoryError(error.message);
        }
      });
    return () => {
      active = false;
    };
  }, [tab, token]);

  function chooseTab(nextTab) {
    setTab(nextTab);
    if (nextTab === 'cart') {
      setSuccess(null);
    }
  }

  function updateForm(key, value) {
    setForm((current) => ({...current, [key]: value}));
    setErrors((current) => ({...current, [key]: ''}));
  }

  function askDelete(ids, message) {
    const existing = ids.filter((id) => Number(cart[id]) > 0);
    if (!existing.length) {
      return;
    }
    setDialog({ids: existing, message});
  }

  function confirmDelete() {
    setCart((current) => {
      const next = {...current};
      dialog.ids.forEach((id) => delete next[id]);
      return next;
    });
    setSelectedIds((current) =>
      current.filter((id) => !dialog.ids.includes(id)),
    );
    setDialog(null);
  }

  function toggleSelected(id) {
    setSelectedIds((current) =>
      current.includes(id)
        ? current.filter((value) => value !== id)
        : [...current, id],
    );
  }

  function submitOrder(event) {
    event.preventDefault();
    const nextErrors = {};
    if (!form.phone.trim()) {
      nextErrors.phone = 'Заполните обязательное поле';
    }
    if (form.delivery === 'delivery' && !form.address.trim()) {
      nextErrors.address = 'Заполните обязательное поле';
    }
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = 'Введите корректный адрес почты';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) {
      return;
    }
    if (!items.length) {
      return;
    }

    setSubmitting(true);
    createOrder(token, {
      items: items.map((product) => ({
        id: product.id,
        quantity: Number(cart[product.id]),
      })),
      customer: {
        ...form,
        email: form.email.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
      },
    })
      .then((order) => {
        setCart({});
        setSelectedIds([]);
        setSuccess(order);
        setDialog({type: 'success', order});
        setForm({
          phone: '',
          email: '',
          delivery: 'pickup',
          address: '',
          payment: '',
          giftWrap: false,
        });
        setErrors({});
      })
      .catch((error) => {
        showToast(error.message, true);
        setErrors((current) => ({...current, form: error.message}));
      })
      .finally(() => setSubmitting(false));
  }

  return (
    <div className="cart-page-inner">
      <div
        className="tabs"
        role="tablist"
        aria-label="Корзина и история заказов"
      >
        <button
          className={`tab ${tab === 'cart' ? 'active' : ''}`}
          type="button"
          role="tab"
          aria-selected={tab === 'cart'}
          onClick={() => chooseTab('cart')}
        >
          Корзина
        </button>
        <button
          className={`tab ${tab === 'history' ? 'active' : ''}`}
          type="button"
          role="tab"
          aria-selected={tab === 'history'}
          onClick={() => chooseTab('history')}
        >
          История заказов
        </button>
      </div>

      {tab === 'history' ? (
        <OrderHistory orders={orders} error={historyError} />
      ) : success ? (
        <>
          <div className="success-banner" role="status">
            ✓ Спасибо, ваш заказ успешно оформлен. Номер заказа {success.id}.
          </div>
          <div className="cart-empty">
            <h2>Заказ принят!</h2>
            <p>
              Товары уже отправлены на оформление. Историю заказа можно
              посмотреть во вкладке «История заказов».
            </p>
            <button
              className="btn btn-primary"
              type="button"
              onClick={() => chooseTab('history')}
            >
              Посмотреть историю заказов
            </button>
          </div>
        </>
      ) : items.length === 0 ? (
        <EmptyCart />
      ) : (
        <>
          <section className="cart-list-panel" aria-label="Товары в корзине">
            <div className="cart-selection">
              <label className="check-label">
                <input
                  type="checkbox"
                  checked={
                    selectedIds.length === items.length && items.length > 0
                  }
                  onChange={(event) =>
                    setSelectedIds(
                      event.target.checked
                        ? items.map((item) => String(item.id))
                        : [],
                    )
                  }
                />
                Выбрать все
              </label>
              <button
                className="delete-selected-btn"
                type="button"
                disabled={!selectedIds.length}
                onClick={() =>
                  askDelete(
                    selectedIds,
                    'Вы уверены, что хотите удалить выбранные товары?',
                  )
                }
              >
                Удалить выбранные
              </button>
              <button
                className="delete-all-btn"
                type="button"
                onClick={() =>
                  askDelete(
                    items.map((item) => String(item.id)),
                    'Вы уверены, что хотите удалить все товары из корзины?',
                  )
                }
              >
                × Удалить все
              </button>
            </div>
            <div className="cart-list">
              {items.map((product) => (
                <div className="cart-item" key={product.id}>
                  <input
                    type="checkbox"
                    className="select-cart"
                    checked={selectedIds.includes(String(product.id))}
                    onChange={() => toggleSelected(String(product.id))}
                    aria-label={`Выбрать ${product.name}`}
                  />
                  <img
                    src={`/assets/goods/${product.image}`}
                    alt={product.name}
                  />
                  <div className="cart-item-name">{product.name}</div>
                  <QuantityControl
                    quantity={cart[product.id]}
                    onDecrease={() => onChangeQuantity(product.id, -1)}
                    onIncrease={() => onChangeQuantity(product.id, 1)}
                    label={`Количество товара «${product.name}»`}
                  />
                  <strong className="cart-item-price">
                    {money(product.price * cart[product.id])}
                  </strong>
                  <button
                    className="remove-btn"
                    type="button"
                    onClick={() =>
                      askDelete(
                        [String(product.id)],
                        `Вы действительно хотите удалить ${product.name} из корзины`,
                      )
                    }
                    aria-label={`Удалить ${product.name}`}
                  >
                    × Удалить
                  </button>
                </div>
              ))}
            </div>
            <div className="cart-total">
              <span>
                {count} {pluralize(count, ['товар', 'товара', 'товаров'])} на
              </span>
              <strong>{money(total)}</strong>
            </div>
          </section>

          <section className="checkout-section">
            <h2>Оформление заказа</h2>
            <form className="checkout-form" noValidate onSubmit={submitOrder}>
              <div className="checkout-fields">
                <div className="form-row">
                  <label htmlFor="phone">
                    Телефон <span>*</span>
                  </label>
                  <input
                    id="phone"
                    className={`field ${errors.phone ? 'invalid' : ''}`}
                    type="tel"
                    autoComplete="tel"
                    placeholder="+7 (___) ___-__-__"
                    value={form.phone}
                    aria-invalid={Boolean(errors.phone)}
                    aria-describedby="phone-error"
                    onChange={(event) =>
                      updateForm('phone', event.target.value)
                    }
                  />
                  <div className="field-help" id="phone-error">
                    {errors.phone}
                  </div>
                </div>
                <div className="form-row">
                  <label htmlFor="email">E-mail</label>
                  <input
                    id="email"
                    className={`field ${errors.email ? 'invalid' : ''}`}
                    type="email"
                    autoComplete="email"
                    placeholder="Электронная почта"
                    value={form.email}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby="email-error"
                    onChange={(event) =>
                      updateForm('email', event.target.value)
                    }
                  />
                  <div className="field-help" id="email-error">
                    {errors.email}
                  </div>
                </div>
              </div>
              <div className="checkout-delivery">
                <span className="form-label">Получение заказа</span>
                <div className="radio-row">
                  <label>
                    <input
                      type="radio"
                      name="delivery"
                      value="pickup"
                      checked={form.delivery === 'pickup'}
                      onChange={() => updateForm('delivery', 'pickup')}
                    />{' '}
                    Самовывоз
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="delivery"
                      value="delivery"
                      checked={form.delivery === 'delivery'}
                      onChange={() => updateForm('delivery', 'delivery')}
                    />{' '}
                    Доставка
                  </label>
                </div>
              </div>
              {form.delivery === 'delivery' && (
                <div className="form-row address-row">
                  <label htmlFor="address">
                    Адрес доставки <span>*</span>
                  </label>
                  <input
                    id="address"
                    className={`field ${errors.address ? 'invalid' : ''}`}
                    autoComplete="street-address"
                    placeholder="Город, улица, дом"
                    value={form.address}
                    aria-invalid={Boolean(errors.address)}
                    aria-describedby="address-error"
                    onChange={(event) =>
                      updateForm('address', event.target.value)
                    }
                  />
                  <div className="field-help" id="address-error">
                    {errors.address}
                  </div>
                </div>
              )}
              <div className="form-row payment-row">
                <label htmlFor="payment">Способ оплаты</label>
                <select
                  id="payment"
                  className="field"
                  value={form.payment}
                  onChange={(event) =>
                    updateForm('payment', event.target.value)
                  }
                >
                  <option value="">Не выбрано</option>
                  <option value="card">По карте</option>
                  <option value="cash">Наличными</option>
                </select>
              </div>
              <div className="form-row gift-row">
                <label className="check-label">
                  <input
                    type="checkbox"
                    checked={form.giftWrap}
                    onChange={(event) =>
                      updateForm('giftWrap', event.target.checked)
                    }
                  />{' '}
                  Нужна упаковка
                </label>
              </div>
              {errors.form && (
                <div className="field-help" role="alert">
                  {errors.form}
                </div>
              )}
              <button
                className="btn btn-primary"
                type="submit"
                disabled={submitting}
              >
                {submitting ? 'Оформляем…' : 'Оформить заказ'}
              </button>
            </form>
          </section>
        </>
      )}

      {dialog?.type === 'success' && (
        <OrderSuccessDialog
          order={dialog.order}
          onClose={() => setDialog(null)}
        />
      )}
      {dialog && !dialog.type && (
        <ConfirmDialog
          message={dialog.message}
          onCancel={() => setDialog(null)}
          onConfirm={confirmDelete}
        />
      )}
    </div>
  );
}
