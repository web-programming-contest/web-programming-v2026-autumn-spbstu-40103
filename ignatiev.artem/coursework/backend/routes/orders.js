import {Router as createRouter} from 'express';
import {validateOrder} from '../../shared/validation.js';
import {requireAuth} from '../middleware/auth.js';
import {readJson, readOrders, writeJson} from '../utils/storage.js';

function orderSummary({number, date, itemCount, total}) {
  return {number, date, itemCount, total};
}

export function ordersRouter(ordersFile, productsFile) {
  const router = createRouter();
  let writes = Promise.resolve();

  router.get('/', requireAuth, async (req, res) => {
    const orders = await readOrders(ordersFile);
    const history = orders
      .filter((order) => order.userId === req.session.user.id)
      .reverse()
      .map(orderSummary);
    res.json(history);
  });

  router.post('/', requireAuth, async (req, res) => {
    const order = req.body ?? {};
    const {requestId} = order;
    if (
      requestId !== undefined &&
      (typeof requestId !== 'string' || !/^[\da-f-]{36}$/i.test(requestId))
    ) {
      return res.status(400).json({message: 'Некорректный номер запроса'});
    }

    const errors = validateOrder(order);
    if (Object.keys(errors).length) {
      return res.status(400).json({message: 'Проверьте данные заказа', errors});
    }

    const products = await readJson(productsFile);
    const items = [];
    for (const {productId, quantity} of order.items) {
      const product = products.find((entry) => entry.id === productId);
      if (!product) {
        return res.status(400).json({
          message: 'Проверьте состав корзины',
          errors: {items: 'Один из товаров отсутствует в каталоге'},
        });
      }
      items.push({
        productId,
        name: product.name,
        quantity,
        price: product.price,
      });
    }

    const date = new Date().toISOString();
    const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
    const total = items.reduce(
      (sum, item) => sum + item.quantity * item.price,
      0,
    );
    const userId = req.session.user.id;

    const save = writes.then(async () => {
      const orders = await readOrders(ordersFile);
      if (requestId) {
        const existing = orders.find(
          (entry) => entry.userId === userId && entry.requestId === requestId,
        );
        if (existing) {
          return {status: 200, order: orderSummary(existing)};
        }
      }
      const number = (orders.at(-1)?.number ?? 0) + 1;
      const saved = {
        number,
        date,
        userId,
        requestId,
        phone: order.phone.trim(),
        email: order.email?.trim() ?? '',
        delivery: order.delivery,
        address: order.delivery === 'courier' ? order.address.trim() : '',
        payment: order.payment,
        packaging: order.packaging,
        items,
        itemCount,
        total,
      };
      orders.push(saved);
      await writeJson(ordersFile, orders);
      return {status: 201, order: orderSummary(saved)};
    });
    writes = save.catch(() => {});
    const result = await save;
    res.status(result.status).json(result.order);
  });

  return router;
}
