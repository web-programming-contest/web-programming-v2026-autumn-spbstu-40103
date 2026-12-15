import React, {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {useShop, Modal, Field, money, api} from './store.jsx';
import {Quantity} from './Products.jsx';

function History() {
  const [orders, setOrders] = useState(null);
  const {setError} = useShop();
  useEffect(() => {
    api('orders')
      .then(setOrders)
      .catch((e) => {
        setOrders([]);
        setError(e.message);
      });
  }, []);
  if (!orders) {
    return <p>Загрузка…</p>;
  }
  return (
    <section className="box">
      {orders.length
        ? orders.map((o) => (
            <div key={o.id} className="order">
              <span>
                № {o.id} от {new Date(o.createdAt).toLocaleDateString('ru-RU')}
              </span>
              <span>{o.totalQuantity} шт.</span>
              <b>{money(o.totalPrice)}</b>
            </div>
          ))
        : 'Заказов пока нет'}
    </section>
  );
}
function Checkout({success}) {
  const {items, cart, setError} = useShop();
  const [delivery, setDelivery] = useState(false);
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  async function submit(e) {
    e.preventDefault();
    if (sending) {
      return;
    }
    const form = new FormData(e.currentTarget);
    const customer = Object.fromEntries(form);
    customer.packaging = form.has('packaging');
    const missing = {
      phone: !customer.phone.trim(),
      address: delivery && !customer.address.trim(),
    };
    setErrors(missing);
    if (missing.phone || missing.address) {
      return;
    }
    setSending(true);
    try {
      await api('orders', {
        customer,
        items: items.map((g) => ({productId: g.id, quantity: cart[g.id]})),
      });
      success();
    } catch (error) {
      setError(error.message);
      setSending(false);
    }
  }
  return (
    <>
      <h2>Оформление заказа</h2>
      <form className="box checkout" onSubmit={submit}>
        <div className="row">
          <Field label="Почта" name="email" />
          <Field
            label="Телефон *"
            name="phone"
            type="tel"
            error={errors.phone}
          />
        </div>
        <div className="row">
          <label>
            <input
              type="radio"
              name="deliveryMethod"
              value="pickup"
              checked={!delivery}
              onChange={() => setDelivery(false)}
            />
            Самовывоз
          </label>
          <label>
            <input
              type="radio"
              name="deliveryMethod"
              value="delivery"
              checked={delivery}
              onChange={() => setDelivery(true)}
            />
            Доставка
          </label>
        </div>
        {delivery && (
          <Field label="Адрес *" name="address" error={errors.address} />
        )}
        <label className="field">
          Способ оплаты
          <select name="paymentMethod">
            <option value="card">По карте</option>
            <option value="cash">Наличными</option>
          </select>
        </label>
        <label>
          <input type="checkbox" name="packaging" />
          Нужна упаковка
        </label>
        <button disabled={sending} className="primary">
          {sending ? 'Отправляем…' : 'Оформить заказ'}
        </button>
      </form>
    </>
  );
}
export default function Cart() {
  const {cart, items, count, update} = useShop();
  const [history, setHistory] = useState(false);
  const [selected, select] = useState([]);
  const [removing, remove] = useState([]);
  const [done, finish] = useState(false);
  const total = items.reduce((sum, g) => sum + g.price * cart[g.id], 0);
  function confirm() {
    const next = {...cart};
    removing.forEach((id) => delete next[id]);
    update(next);
    select(selected.filter((id) => !removing.includes(id)));
    remove([]);
  }
  return (
    <div className="cart">
      <div className="wrap content">
        <div className="tabs row">
          <button aria-pressed={!history} onClick={() => setHistory(false)}>
            Корзина
          </button>
          <button aria-pressed={history} onClick={() => setHistory(true)}>
            История заказов
          </button>
        </div>
        {history ? (
          <History />
        ) : !count ? (
          <div className="empty">
            <img width="154" alt="" src="/assets/design/empty.png" />
            <h1>Пока пусто</h1>
            <p>
              Ознакомьтесь с новинками и хитами на главной или найдите нужное в
              каталоге
            </p>
            <Link className="primary" to="/catalog">
              Перейти в каталог
            </Link>
          </div>
        ) : (
          <>
            <section className="box">
              <div className="row">
                <label>
                  <input
                    type="checkbox"
                    checked={items.length === selected.length}
                    onChange={(e) =>
                      select(e.target.checked ? items.map((g) => g.id) : [])
                    }
                  />
                  Выбрать все
                </label>
                {!!selected.length && (
                  <button className="danger" onClick={() => remove(selected)}>
                    Удалить выбранные
                  </button>
                )}
              </div>
              {items.map((g) => (
                <div className="item" key={g.id}>
                  <input
                    type="checkbox"
                    aria-label={g.name}
                    checked={selected.includes(g.id)}
                    onChange={(e) =>
                      select(
                        e.target.checked
                          ? [...selected, g.id]
                          : selected.filter((id) => id !== g.id),
                      )
                    }
                  />
                  <img src={g.image} alt="" />
                  <strong>{g.name}</strong>
                  <Quantity id={g.id} remove={() => remove([g.id])} />
                  <strong>{money(g.price * cart[g.id])}</strong>
                  <button className="danger" onClick={() => remove([g.id])}>
                    Удалить
                  </button>
                </div>
              ))}
              <h2 className="total">
                {count} шт. на {money(total)}
              </h2>
            </section>
            <Checkout
              success={() => {
                update({});
                select([]);
                finish(true);
              }}
            />
          </>
        )}
        {removing.length > 0 && (
          <Modal close={() => remove([])}>
            <h3>Вы уверены, что хотите удалить?</h3>
            <p>
              {items
                .filter((g) => removing.includes(g.id))
                .map((g) => g.name)
                .join(', ')}
            </p>
            <div className="row">
              <button className="danger" onClick={() => remove([])}>
                Отмена
              </button>
              <button className="primary" onClick={confirm}>
                Да, удалить
              </button>
            </div>
          </Modal>
        )}
        {done && (
          <Modal close={() => finish(false)}>
            <h2>Спасибо, ваш заказ успешно оформлен</h2>
            <button className="primary" onClick={() => finish(false)}>
              ОК
            </button>
          </Modal>
        )}
      </div>
    </div>
  );
}
