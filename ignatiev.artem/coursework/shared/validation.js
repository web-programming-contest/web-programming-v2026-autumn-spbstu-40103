export const maxQuantity = 99;

export function validateOrder(order = {}) {
  const errors = {};
  const phone = typeof order.phone === 'string' ? order.phone.trim() : '';
  const digits = phone.replace(/\D/g, '');

  if (!phone) {
    errors.phone = 'Заполните обязательное поле';
  } else if (
    !/^\+?[\d ()-]+$/.test(phone) ||
    digits.length < 10 ||
    digits.length > 15 ||
    phone.length > 30
  ) {
    errors.phone = 'Введите телефон в правильном формате';
  }

  if (order.email !== undefined) {
    const email = typeof order.email === 'string' ? order.email.trim() : null;
    if (
      email === null ||
      (email &&
        (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)))
    ) {
      errors.email = 'Введите корректный E-mail';
    }
  }

  if (!['pickup', 'courier'].includes(order.delivery)) {
    errors.delivery = 'Выберите способ получения';
  }
  if (order.delivery === 'courier') {
    if (typeof order.address !== 'string' || !order.address.trim()) {
      errors.address = 'Заполните обязательное поле';
    } else if (order.address.trim().length > 250) {
      errors.address = 'Укажите адрес длиной до 250 символов';
    }
  }
  if (!['card', 'cash'].includes(order.payment)) {
    errors.payment = 'Выберите способ оплаты';
  }
  if (typeof order.packaging !== 'boolean') {
    errors.packaging = 'Укажите, нужна ли упаковка';
  }

  if (!Array.isArray(order.items) || !order.items.length) {
    errors.items = 'Выберите товары для заказа';
  } else {
    const ids = new Set();
    for (const item of order.items) {
      if (
        !item ||
        !Number.isInteger(item.productId) ||
        item.productId < 1 ||
        !Number.isInteger(item.quantity) ||
        item.quantity < 1 ||
        item.quantity > maxQuantity ||
        ids.has(item.productId)
      ) {
        errors.items = 'Проверьте товары и их количество';
        break;
      }
      ids.add(item.productId);
    }
  }
  return errors;
}
