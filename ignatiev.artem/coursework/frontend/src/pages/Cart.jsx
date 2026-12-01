import {useContext, useState} from 'react';
import {Link, useSearchParams} from 'react-router-dom';
import {CartContext} from '../context/CartContext.jsx';
import {Quantity} from '../components/ProductCard.jsx';
import Modal from '../components/Modal.jsx';
import OrderForm from '../components/OrderForm.jsx';
import {countText, priceText, useList} from '../shop.js';

function History() {
  const {data: orders, error} = useList('/orders');
  if (error) {
    return (
      <p className="request-error" role="alert">
        {error}
      </p>
    );
  }
  if (!orders) {
    return (
      <p className="status" role="status">
        Загрузка заказов…
      </p>
    );
  }
  if (!orders.length) {
    return <p className="paper history-empty">У вас пока нет заказов</p>;
  }
  return (
    <ul className="paper history-list" aria-label="История заказов">
      {orders.map((order) => {
        const date = new Date(order.date);
        return (
          <li key={order.number} className="history-row">
            <span>
              № {order.number} от{' '}
              <time dateTime={order.date}>
                {date.toLocaleDateString('ru-RU')}
              </time>
            </span>
            <span>{countText(order.itemCount)}</span>
            <strong>{priceText(order.total)}</strong>
          </li>
        );
      })}
    </ul>
  );
}

function EmptyCart({ordered}) {
  return (
    <section className="empty-cart">
      <img src="/assets/empty-cart.webp" width="156" height="148" alt="" />
      <h1>{ordered ? 'Спасибо, ваш заказ успешно оформлен' : 'Пока пусто'}</h1>
      <p>
        Ознакомьтесь с новинками и хитами на главной
        <br />
        или найдите нужное в каталоге
      </p>
      <div className="empty-actions">
        <Link className="button" to="/catalog">
          Перейти в каталог
        </Link>
        <Link className="text-button" to="/">
          Главная страница
        </Link>
      </div>
    </section>
  );
}

export default function Cart() {
  const {items, changeQuantity, removeItems, storageError} =
    useContext(CartContext);
  const [params, setParams] = useSearchParams();
  const viewingHistory = params.get('tab') === 'history';
  const {data: products, error} = useList(items.length ? '/goods' : null);
  const [excluded, setExcluded] = useState([]);
  const [pending, setPending] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [success, setSuccess] = useState(null);
  const [ordered, setOrdered] = useState(false);
  const rows = items.map((item) => ({
    ...item,
    product: products?.find((entry) => entry.id === item.productId),
  }));
  const selected = rows.filter((item) => !excluded.includes(item.productId));
  const itemCount = selected.reduce((sum, item) => sum + item.quantity, 0);
  const total = selected.reduce(
    (sum, item) => sum + item.quantity * (item.product?.price ?? 0),
    0,
  );
  const allSelected = selected.length === rows.length;

  function select(id, checked) {
    if (checked) {
      setExcluded((current) => current.filter((entry) => entry !== id));
    } else {
      setExcluded((current) => [...current, id]);
    }
  }

  function showConfirm(productIds, name = '') {
    setConfirm({productIds, name});
  }

  function deleteItems() {
    removeItems(confirm.productIds);
    setExcluded((current) =>
      current.filter((id) => !confirm.productIds.includes(id)),
    );
    setConfirm(null);
  }

  function finishOrder(result, productIds) {
    removeItems(productIds);
    setOrdered(true);
    setSuccess(result);
  }

  return (
    <main
      className={viewingHistory ? 'cart-page history-page' : 'cart-page'}
      aria-label="Корзина и заказы"
    >
      <div className="cart-wrap">
        <nav className="cart-tabs" aria-label="Корзина и история">
          <button
            type="button"
            aria-current={!viewingHistory ? 'page' : undefined}
            onClick={() => setParams({})}
          >
            Корзина
          </button>
          <button
            type="button"
            aria-current={viewingHistory ? 'page' : undefined}
            onClick={() => setParams({tab: 'history'})}
          >
            История заказов
          </button>
        </nav>

        {viewingHistory && <History />}
        {!viewingHistory && storageError && (
          <p className="request-error" role="status">
            {storageError}
          </p>
        )}
        {!viewingHistory && !items.length && <EmptyCart ordered={ordered} />}
        {!viewingHistory &&
          items.length > 0 &&
          !products &&
          (error ? (
            <p className="request-error" role="alert">
              {error}
            </p>
          ) : (
            <p className="status" role="status">
              Загрузка товаров…
            </p>
          ))}
        {!viewingHistory && items.length > 0 && products && (
          <>
            <section className="paper basket" aria-label="Выбранные товары">
              <div className="basket-toolbar">
                <label className="choice">
                  <input
                    type="checkbox"
                    checked={allSelected}
                    disabled={pending}
                    ref={(element) => {
                      if (element) {
                        element.indeterminate =
                          !allSelected && selected.length > 0;
                      }
                    }}
                    onChange={(event) =>
                      setExcluded(
                        event.target.checked
                          ? []
                          : rows.map((item) => item.productId),
                      )
                    }
                  />
                  Выбрать все
                </label>
                {selected.length > 0 && (
                  <button
                    type="button"
                    className="text-button pink-text delete-button"
                    disabled={pending}
                    onClick={() =>
                      showConfirm(selected.map((item) => item.productId))
                    }
                  >
                    <span aria-hidden="true">×</span>
                    {allSelected ? 'Удалить все' : 'Удалить выбранные'}
                  </button>
                )}
              </div>
              <ul className="basket-list">
                {rows.map(({product, productId, quantity}) => {
                  const name = product?.name ?? 'Товар больше недоступен';
                  return (
                    <li key={productId} className="basket-row">
                      <input
                        type="checkbox"
                        checked={!excluded.includes(productId)}
                        onChange={(event) =>
                          select(productId, event.target.checked)
                        }
                        aria-label={`Выбрать: ${name}`}
                        disabled={pending}
                      />
                      <div className="basket-image">
                        {product && (
                          <img src={`/assets/goods/${product.image}`} alt="" />
                        )}
                      </div>
                      <p className="basket-name">{name}</p>
                      <Quantity
                        name={name}
                        quantity={quantity}
                        minimum={1}
                        disabled={pending}
                        onChange={(delta) => changeQuantity(productId, delta)}
                      />
                      <strong>
                        {product ? priceText(quantity * product.price) : '—'}
                      </strong>
                      <button
                        type="button"
                        className="text-button pink-text delete-button"
                        aria-label={`Удалить: ${name}`}
                        disabled={pending}
                        onClick={() => showConfirm([productId], name)}
                      >
                        <span aria-hidden="true">×</span>Удалить
                      </button>
                    </li>
                  );
                })}
              </ul>
              <p className="basket-total">
                {countText(itemCount)} на {priceText(total)}
              </p>
            </section>
            <OrderForm
              selectedItems={selected}
              pending={pending}
              setPending={setPending}
              onSuccess={finishOrder}
            />
          </>
        )}

        {confirm && (
          <Modal title="Удаление товара" onClose={() => setConfirm(null)}>
            <h2>
              Вы действительно хотите удалить{' '}
              {confirm.name || 'выбранные товары'}?
            </h2>
            <div className="modal-actions">
              <button
                type="button"
                className="text-button pink-text"
                onClick={deleteItems}
              >
                Удалить
              </button>
              <button
                type="button"
                className="button"
                onClick={() => setConfirm(null)}
              >
                Не удалять
              </button>
            </div>
          </Modal>
        )}
        {success && (
          <Modal
            title="Заказ оформлен"
            onClose={() => setSuccess(null)}
            type="order-success"
          >
            <img
              className="success-icon"
              src="/assets/order-success.webp"
              alt=""
            />
            <h2>Спасибо за заказ!</h2>
            <p>Ваш заказ успешно оформлен. Номер заказа {success.number}.</p>
            <div className="modal-actions">
              <button
                type="button"
                className="button"
                onClick={() => setSuccess(null)}
              >
                Ок
              </button>
            </div>
          </Modal>
        )}
      </div>
    </main>
  );
}
