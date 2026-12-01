import {useRef, useState} from 'react';
import {validateOrder} from '../../../shared/validation.js';
import {api} from '../api.js';

export default function OrderForm({
  selectedItems,
  pending,
  setPending,
  onSuccess,
}) {
  const [values, setValues] = useState({
    phone: '',
    email: '',
    delivery: 'pickup',
    address: '',
    payment: '',
    packaging: true,
  });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const previousRequest = useRef(null);

  function change(event) {
    const {name, value, type, checked} = event.target;
    setValues({...values, [name]: type === 'checkbox' ? checked : value});
    setErrors({
      ...errors,
      [name]: '',
      ...(name === 'delivery' ? {address: ''} : {}),
    });
  }

  async function submit(event) {
    event.preventDefault();
    if (pending) {
      return;
    }
    const items = selectedItems.map(({productId, quantity}) => ({
      productId,
      quantity,
    }));
    const order = {...values, items};
    const nextErrors = validateOrder(order);
    setErrors(nextErrors);
    setServerError('');
    if (Object.keys(nextErrors).length) {
      return;
    }

    setPending(true);
    try {
      const payload = JSON.stringify(order);
      if (previousRequest.current?.payload !== payload) {
        previousRequest.current = {payload, id: crypto.randomUUID()};
      }
      const result = await api('/orders', {
        data: {...order, requestId: previousRequest.current.id},
      });
      previousRequest.current = null;
      onSuccess(
        result,
        items.map((item) => item.productId),
      );
      setValues({
        phone: '',
        email: '',
        delivery: 'pickup',
        address: '',
        payment: '',
        packaging: true,
      });
    } catch (error) {
      setServerError(error.message);
      setErrors(error.fields);
    } finally {
      setPending(false);
    }
  }

  function field(name, label, type, required, maxLength) {
    return (
      <div className="field">
        <label htmlFor={`order-${name}`}>{label}</label>
        <div className={required ? 'required-field' : ''}>
          <input
            id={`order-${name}`}
            name={name}
            type={type}
            required={required}
            maxLength={maxLength}
            autoComplete={name === 'address' ? 'street-address' : type}
            value={values[name]}
            onChange={change}
            aria-invalid={Boolean(errors[name])}
            aria-describedby={errors[name] ? `order-error-${name}` : undefined}
          />
        </div>
        {errors[name] && (
          <span className="field-error" id={`order-error-${name}`}>
            {errors[name]}
          </span>
        )}
      </div>
    );
  }

  return (
    <section className="checkout" aria-labelledby="checkout-title">
      <h2 id="checkout-title">Оформление заказа</h2>
      <form className="paper checkout-form" onSubmit={submit} noValidate>
        <fieldset disabled={pending}>
          <div className="checkout-fields">
            {field('phone', 'Телефон', 'tel', true, 30)}
            {field('email', 'E-mail', 'email', false, 254)}
            <div
              className="delivery-options"
              role="group"
              aria-label="Способ получения"
            >
              <label className="choice">
                <input
                  type="radio"
                  name="delivery"
                  value="pickup"
                  checked={values.delivery === 'pickup'}
                  onChange={change}
                />
                Самовывоз
              </label>
              <label className="choice">
                <input
                  type="radio"
                  name="delivery"
                  value="courier"
                  checked={values.delivery === 'courier'}
                  onChange={change}
                />
                Доставка
              </label>
              {errors.delivery && (
                <span className="field-error">{errors.delivery}</span>
              )}
            </div>
            {values.delivery === 'courier' && (
              <div className="address-field">
                {field('address', 'Адрес доставки', 'text', true, 250)}
              </div>
            )}
            <div className="field payment-field">
              <label htmlFor="order-payment">Способ оплаты</label>
              <select
                id="order-payment"
                name="payment"
                value={values.payment}
                onChange={change}
                required
                aria-invalid={Boolean(errors.payment)}
                aria-describedby={
                  errors.payment ? 'order-payment-error' : undefined
                }
              >
                <option value="" disabled>
                  Не выбрано
                </option>
                <option value="card">По карте</option>
                <option value="cash">Наличными</option>
              </select>
              {errors.payment && (
                <span className="field-error" id="order-payment-error">
                  {errors.payment}
                </span>
              )}
            </div>
            <label className="choice packaging">
              <input
                type="checkbox"
                name="packaging"
                checked={values.packaging}
                onChange={change}
              />
              Нужна упаковка
            </label>
          </div>
          {errors.items && (
            <p className="field-error" role="alert">
              {errors.items}
            </p>
          )}
          {errors.packaging && (
            <p className="field-error" role="alert">
              {errors.packaging}
            </p>
          )}
          {serverError && (
            <p className="request-error" role="alert">
              {serverError}
            </p>
          )}
          <button type="submit" className="button">
            {pending ? 'Оформляем…' : 'Оформить заказ'}
          </button>
        </fieldset>
      </form>
    </section>
  );
}
